const express = require("express");
const crypto = require("crypto");
const pool = require("../db");
const { requireAuth } = require("../middleware/auth");
const { createSession, destroySession, getSession } = require("../session");

const router = express.Router();

router.get("/status", async (req, res) => {
  try {
    const userCheck = await pool.query("SELECT id FROM users LIMIT 1");
    const isSetup = userCheck.rowCount > 0;
    const session = getSession(req.cookies.lokr_session);

    res.json({ isSetup, isUnlocked: Boolean(session) });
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
    const userCheck = await pool.query("SELECT id FROM users LIMIT 1");
    if (userCheck.rowCount > 0) {
      return res.status(400).json({ error: "Vault is already initialized" });
    }

    const salt = crypto.randomBytes(16);
    const passwordHash = await hashPassword(masterPassword, salt);
    const kek = await deriveKey(masterPassword, salt);

    // Generate DEK
    const dek = crypto.randomBytes(16);
    // Wrap DEK with KEK
    const { encryptedPayload: wrappedDek, iv: wrappedDekIv } = encrypt(dek.toString("base64"), kek);

    const result = await pool.query(
      "INSERT INTO users (master_password_hash, kdf_salt, wrapped_dek, wrapped_dek_iv) VALUES ($1, $2, $3, $4) RETURNING id",
      [passwordHash, salt, wrappedDek, wrappedDekIv]
    );

    const userId = result.rows[0].id;
    const sessionId = createSession(userId, dek);

    res.cookie("lokr_session", sessionId, {
      httpOnly: true,
      sameSite: "strict",
      secure: false,
    });

    res.json({ success: true, message: "Vault initialized and unlocked" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
const ratelimit = require("express-rate-limit");
const loginlimiter = ratelimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: "Too many login attempts. Try again later." }
});
router.post("/login", loginlimiter, async (req, res) => {
  const { masterPassword } = req.body;
  if (!masterPassword) {
    return res.status(400).json({ error: "Master password required" });
  }

  try {
    const userRes = await pool.query("SELECT id, master_password_hash, kdf_salt, wrapped_dek, wrapped_dek_iv FROM users LIMIT 1");
    if (userRes.rowCount === 0) {
      return res.status(400).json({ error: "Vault not set up yet" });
    }

    const user = userRes.rows[0];
    const valid = await verifyPassword(user.master_password_hash, masterPassword);

    if (!valid) {
      return res.status(401).json({ error: "Invalid master password" });
    }

    const kek = await deriveKey(masterPassword, user.kdf_salt);

    // Unwrap DEK
    const dekBase64 = decrypt(user.wrapped_dek, user.wrapped_dek_iv, kek);
    const dek = Buffer.from(dekBase64, "base64");

    const sessionId = createSession(user.id, dek);

    res.cookie("lokr_session", sessionId, {
      httpOnly: true,
      sameSite: "strict",
      secure: false,
    });

    res.json({ success: true, message: "Vault unlocked" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/logout", (req, res) => {
  destroySession(req.cookies.lokr_session);
  res.clearCookie("lokr_session");
  res.json({ success: true, message: "Vault locked" });
});

router.post("/change-password", requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 8) {
    return res.status(400).json({ error: "Current password and new password (min 8 chars) required" });
  }

  try {
    const userRes = await pool.query("SELECT id, master_password_hash, kdf_salt, wrapped_dek, wrapped_dek_iv FROM users WHERE id = $1", [req.user.id]);
    if (userRes.rowCount === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    const user = userRes.rows[0];
    const valid = await verifyPassword(user.master_password_hash, currentPassword);

    if (!valid) {
      return res.status(401).json({ error: "Invalid current master password" });
    }

    const currentKek = await deriveKey(currentPassword, user.kdf_salt);
    const dekBase64 = decrypt(user.wrapped_dek, user.wrapped_dek_iv, currentKek);

    // Derive new KEK
    const newSalt = crypto.randomBytes(16);
    const newPasswordHash = await hashPassword(newPassword, newSalt);
    const newKek = await deriveKey(newPassword, newSalt);

    // Re-wrap DEK
    const { encryptedPayload: newWrappedDek, iv: newWrappedDekIv } = encrypt(dekBase64, newKek);

    await pool.query(
      "UPDATE users SET master_password_hash = $1, kdf_salt = $2, wrapped_dek = $3, wrapped_dek_iv = $4 WHERE id = $5",
      [newPasswordHash, newSalt, newWrappedDek, newWrappedDekIv, req.user.id]
    );

    res.json({ success: true, message: "Master password changed successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;