const express = require("express");
const crypto = require("crypto");
const pool = require("../db");
const { deriveKey, deriveSubkey, encrypt, decrypt } = require("../crypto");
const { splitSecret, combineShares, bigIntTo16ByteBuffer } = require("../crypto/asmuthBloom");
const { requireAuth } = require("../middleware/auth");
const { createSession, destroySession, getSession } = require("../session");
const ratelimit = require("express-rate-limit");

const router = express.Router();

const loginlimiter = ratelimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: "Too many login attempts. Try again later." }
});

router.get("/status", async (req, res) => {
  try {
    const userCheck = await pool.query("SELECT id, created_at FROM users ORDER BY created_at ASC");
    const isSetup = userCheck.rowCount > 0;
    const session = getSession(req.cookies?.lokr_session);
    const activeUserId = session ? session.userId : null;

    const vaults = userCheck.rows.map((row, idx) => ({
      id: row.id,
      name: idx === 0 ? "Primary Device Vault" : `Encrypted Enclave #${idx + 1}`,
      cipher: "ASCON-128a AEAD",
      kdf: "Argon2id (256 MiB RAM, 4 Passes)",
      createdAt: row.created_at,
      isUnlocked: Boolean(session && activeUserId === row.id),
      isActive: Boolean(session && activeUserId === row.id),
    }));

    res.json({ isSetup, isUnlocked: Boolean(session), vaults, activeVaultId: activeUserId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/setup", async (req, res) => {
  const { masterPassword } = req.body;
  if (!masterPassword || masterPassword.length < 8) {
    return res.status(400).json({ error: "Master password must be at least 8 characters" });
  }

  try {
    const salt = crypto.randomBytes(16);
    
    // 1. Derive K_master
    const kMaster = await deriveKey(masterPassword, salt);
    
    // 2. Derive K_auth (verifier) and store as hex
    const kAuth = await deriveSubkey(kMaster, "lokr:auth:v1");
    const authVerifier = kAuth.toString("hex");

    // 3. Derive K_KEK
    const kKek = await deriveSubkey(kMaster, "lokr:kek:v1");

    // 4. Derive K_mac
    const kMac = await deriveSubkey(kMaster, "lokr:mac:v1");

    // 5. Generate random 16-byte DEK
    const dek = crypto.randomBytes(16);
    
    // 6. Wrap DEK with K_KEK
    const { encryptedPayload: wrappedDek, iv: wrappedDekIv } = encrypt(dek.toString("base64"), kKek);

    // 7. Generate random 16-byte Recovery Key (RK)
    const rk = crypto.randomBytes(16);

    // 8. Wrap DEK a second time under RK
    const { encryptedPayload: wrappedDekViaRk, iv: wrappedDekViaRkIv } = encrypt(
      dek.toString("base64"),
      rk
    );

    // 9. Split RK using Asmuth-Bloom (t=2, n=3)
    const rkBigInt = BigInt("0x" + rk.toString("hex"));
    const { m0, shares, commitment, commitmentSalt } = splitSecret(rkBigInt, 2, 3);

    const result = await pool.query(
      `INSERT INTO users (
        auth_verifier, kdf_salt, wrapped_dek, wrapped_dek_iv,
        wrapped_dek_via_rk, wrapped_dek_via_rk_iv, rk_m0,
        recovery_commitment, recovery_commitment_salt
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
      [authVerifier, salt, wrappedDek, wrappedDekIv, wrappedDekViaRk, wrappedDekViaRkIv, m0, commitment, commitmentSalt]
    );

    const userId = result.rows[0].id;
    const sessionId = createSession(userId, dek, kMac);

    res.cookie("lokr_session", sessionId, {
      httpOnly: true,
      sameSite: "strict",
      secure: false,
    });

    res.json({
      success: true,
      message: "Vault initialized and unlocked",
      vaultId: userId,
      shares,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/recover", async (req, res) => {
  const { shares, newMasterPassword, vaultId } = req.body;
  if (!Array.isArray(shares) || shares.length < 2) {
    return res.status(400).json({ error: "At least 2 recovery shares are required" });
  }
  if (!newMasterPassword || newMasterPassword.length < 8) {
    return res.status(400).json({ error: "New master password must be at least 8 characters" });
  }

  try {
    let user;
    let dek;

    const candidates = vaultId
      ? (await pool.query(
          "SELECT id, rk_m0, recovery_commitment, recovery_commitment_salt, wrapped_dek_via_rk, wrapped_dek_via_rk_iv FROM users WHERE id = $1",
          [vaultId]
        )).rows
      : (await pool.query(
          "SELECT id, rk_m0, recovery_commitment, recovery_commitment_salt, wrapped_dek_via_rk, wrapped_dek_via_rk_iv FROM users ORDER BY created_at DESC"
        )).rows;

    if (candidates.length === 0) {
      return res.status(400).json({ error: "No vaults found on this device" });
    }

    for (const candidate of candidates) {
      if (!candidate.rk_m0 || !candidate.recovery_commitment || !candidate.recovery_commitment_salt || !candidate.wrapped_dek_via_rk || !candidate.wrapped_dek_via_rk_iv) continue;
      try {
        const recoveredRkBigInt = combineShares(shares, candidate.rk_m0, 2, {
          commitment: candidate.recovery_commitment,
          commitmentSalt: candidate.recovery_commitment_salt,
        });
        const rkBuffer = bigIntTo16ByteBuffer(recoveredRkBigInt);

        const dekBase64 = decrypt(candidate.wrapped_dek_via_rk, candidate.wrapped_dek_via_rk_iv, rkBuffer);
        const candidateDek = Buffer.from(dekBase64, "base64");
        if (candidateDek.length === 16) {
          user = candidate;
          dek = candidateDek;
          break;
        }
      } catch (recErr) {
        // Try next vault
      }
    }

    if (!user || !dek) {
      return res.status(400).json({
        error: "Recovery failed — shares may be invalid or insufficient.",
      });
    }

    // 1. Generate a brand-new random 16-byte RK (do not reuse the old one).
    const newRk = crypto.randomBytes(16);

    // 2. Wrap the (already-recovered) DEK under this new RK, producing new wrapped_dek_via_rk / _iv.
    const { encryptedPayload: newWrappedDekViaRk, iv: newWrappedDekViaRkIv } = encrypt(
      dek.toString("base64"),
      newRk
    );

    // 3. Call splitSecret on the new RK to get a new m0 and new shares.
    const newRkBigInt = BigInt("0x" + newRk.toString("hex"));
    const {
      m0: newM0,
      shares: newShares,
      commitment: newCommitment,
      commitmentSalt: newCommitmentSalt,
    } = splitSecret(newRkBigInt, 2, 3);

    // Derive new keys from newMasterPassword
    const newSalt = crypto.randomBytes(16);
    const newKMaster = await deriveKey(newMasterPassword, newSalt);
    const newKAuth = await deriveSubkey(newKMaster, "lokr:auth:v1");
    const newAuthVerifier = newKAuth.toString("hex");
    const newKek = await deriveSubkey(newKMaster, "lokr:kek:v1");
    const newKMac = await deriveSubkey(newKMaster, "lokr:mac:v1");

    // Re-wrap recovered DEK under new KEK
    const { encryptedPayload: newWrappedDek, iv: newWrappedDekIv } = encrypt(
      dek.toString("base64"),
      newKek
    );

    // 4. Include ALL of these updates in the SAME database UPDATE statement
    await pool.query(
      `UPDATE users SET 
        auth_verifier = $1, 
        kdf_salt = $2, 
        wrapped_dek = $3, 
        wrapped_dek_iv = $4,
        wrapped_dek_via_rk = $5,
        wrapped_dek_via_rk_iv = $6,
        rk_m0 = $7,
        recovery_commitment = $8,
        recovery_commitment_salt = $9
       WHERE id = $10`,
      [
        newAuthVerifier,
        newSalt,
        newWrappedDek,
        newWrappedDekIv,
        newWrappedDekViaRk,
        newWrappedDekViaRkIv,
        newM0,
        newCommitment,
        newCommitmentSalt,
        user.id,
      ]
    );

    const sessionId = createSession(user.id, dek, newKMac);

    res.cookie("lokr_session", sessionId, {
      httpOnly: true,
      sameSite: "strict",
      secure: false,
    });

    // 5. Return the NEW shares in the /recover response with warning
    res.json({
      success: true,
      message: "Vault recovered and unlocked with new master password. Your old recovery shares are now permanently invalid — securely store these new ones.",
      shares: newShares,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/login", loginlimiter, async (req, res) => {
  const { masterPassword, vaultId } = req.body;
  if (!masterPassword) {
    return res.status(400).json({ error: "Master password required" });
  }

  try {
    let user;
    if (vaultId) {
      const userRes = await pool.query(
        "SELECT id, auth_verifier, kdf_salt, wrapped_dek, wrapped_dek_iv FROM users WHERE id = $1",
        [vaultId]
      );
      if (userRes.rowCount === 0) {
        return res.status(404).json({ error: "Selected vault not found" });
      }
      user = userRes.rows[0];
    } else {
      const usersRes = await pool.query(
        "SELECT id, auth_verifier, kdf_salt, wrapped_dek, wrapped_dek_iv FROM users ORDER BY created_at ASC"
      );
      if (usersRes.rowCount === 0) {
        return res.status(400).json({ error: "No vaults found on this device" });
      }

      // Check all vaults to see if password matches any of them
      for (const u of usersRes.rows) {
        const kMaster = await deriveKey(masterPassword, u.kdf_salt);
        const kAuth = await deriveSubkey(kMaster, "lokr:auth:v1");
        const storedVerifier = Buffer.from(u.auth_verifier, "hex");
        if (kAuth.length === storedVerifier.length && crypto.timingSafeEqual(kAuth, storedVerifier)) {
          user = u;
          break;
        }
      }

      if (!user) {
        return res.status(401).json({ error: "Invalid master password" });
      }
    }

    // 1. Derive K_master
    const kMaster = await deriveKey(masterPassword, user.kdf_salt);
    
    // 2. Derive K_auth and verify
    const kAuth = await deriveSubkey(kMaster, "lokr:auth:v1");
    
    const storedVerifier = Buffer.from(user.auth_verifier, "hex");
    if (kAuth.length !== storedVerifier.length || !crypto.timingSafeEqual(kAuth, storedVerifier)) {
      return res.status(401).json({ error: "Invalid master password" });
    }

    // 3. Derive K_KEK
    const kKek = await deriveSubkey(kMaster, "lokr:kek:v1");
    
    // 4. Derive K_mac
    const kMac = await deriveSubkey(kMaster, "lokr:mac:v1");

    // 5. Unwrap DEK
    const dekBase64 = decrypt(user.wrapped_dek, user.wrapped_dek_iv, kKek);
    const dek = Buffer.from(dekBase64, "base64");

    const sessionId = createSession(user.id, dek, kMac);

    res.cookie("lokr_session", sessionId, {
      httpOnly: true,
      sameSite: "strict",
      secure: false,
    });

    res.json({ success: true, message: "Vault unlocked", vaultId: user.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/logout", (req, res) => {
  destroySession(req.cookies?.lokr_session);
  res.clearCookie("lokr_session");
  res.json({ success: true, message: "Vault locked" });
});

router.post("/change-password", requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 8) {
    return res.status(400).json({ error: "Current password and new password (min 8 chars) required" });
  }

  try {
    const userRes = await pool.query("SELECT id, auth_verifier, kdf_salt, wrapped_dek, wrapped_dek_iv FROM users WHERE id = $1", [req.user.id]);
    if (userRes.rowCount === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    const user = userRes.rows[0];
    
    // 1. Verify current password
    const currentKMaster = await deriveKey(currentPassword, user.kdf_salt);
    const currentKAuth = await deriveSubkey(currentKMaster, "lokr:auth:v1");
    
    const storedVerifier = Buffer.from(user.auth_verifier, "hex");
    if (currentKAuth.length !== storedVerifier.length || !crypto.timingSafeEqual(currentKAuth, storedVerifier)) {
      return res.status(401).json({ error: "Invalid current master password" });
    }

    // 2. Unwrap DEK using old KEK
    const currentKek = await deriveSubkey(currentKMaster, "lokr:kek:v1");
    const dekBase64 = decrypt(user.wrapped_dek, user.wrapped_dek_iv, currentKek);

    // 3. Derive new parameters for new password
    const newSalt = crypto.randomBytes(16);
    const newKMaster = await deriveKey(newPassword, newSalt);
    const newKAuth = await deriveSubkey(newKMaster, "lokr:auth:v1");
    const newAuthVerifier = newKAuth.toString("hex");
    const newKek = await deriveSubkey(newKMaster, "lokr:kek:v1");
    const newKMac = await deriveSubkey(newKMaster, "lokr:mac:v1");

    // 4. Re-wrap DEK under new KEK
    const { encryptedPayload: newWrappedDek, iv: newWrappedDekIv } = encrypt(dekBase64, newKek);

    // 5. Generate a brand-new random 16-byte RK and rotate recovery material
    const newRk = crypto.randomBytes(16);
    const { encryptedPayload: newWrappedDekViaRk, iv: newWrappedDekViaRkIv } = encrypt(
      dekBase64,
      newRk
    );
    const newRkBigInt = BigInt("0x" + newRk.toString("hex"));
    const {
      m0: newM0,
      shares: newShares,
      commitment: newCommitment,
      commitmentSalt: newCommitmentSalt,
    } = splitSecret(newRkBigInt, 2, 3);

    // 6. Atomically update users table with new password AND new RK material
    await pool.query(
      `UPDATE users SET 
        auth_verifier = $1, 
        kdf_salt = $2, 
        wrapped_dek = $3, 
        wrapped_dek_iv = $4,
        wrapped_dek_via_rk = $5,
        wrapped_dek_via_rk_iv = $6,
        rk_m0 = $7,
        recovery_commitment = $8,
        recovery_commitment_salt = $9
       WHERE id = $10`,
      [
        newAuthVerifier,
        newSalt,
        newWrappedDek,
        newWrappedDekIv,
        newWrappedDekViaRk,
        newWrappedDekViaRkIv,
        newM0,
        newCommitment,
        newCommitmentSalt,
        req.user.id,
      ]
    );

    const session = getSession(req.cookies?.lokr_session);
    if (session) {
      session.kMac = newKMac;
    }

    res.json({
      success: true,
      message: "Master password changed successfully. Your old recovery shares are now permanently invalid — securely store these new ones.",
      shares: newShares,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;