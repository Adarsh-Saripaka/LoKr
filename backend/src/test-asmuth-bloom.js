const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const crypto = require("crypto");
const express = require("express");
const cookieParser = require("cookie-parser");
const pool = require("./db");
const authRoutes = require("./routes/auth");
const cipherRoutes = require("./routes/ciphers");
const vaultRoutes = require("./routes/vault");
const {
  splitSecret,
  combineShares,
  bigIntTo16ByteBuffer,
} = require("./crypto/asmuthBloom");

async function setupTestDb() {
  await pool.query(`
    CREATE EXTENSION IF NOT EXISTS pgcrypto;
    DROP TABLE IF EXISTS credentials CASCADE;
    DROP TABLE IF EXISTS api_keys CASCADE;
    DROP TABLE IF EXISTS secure_notes CASCADE;
    DROP TABLE IF EXISTS users CASCADE;

    CREATE TABLE users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      auth_verifier TEXT NOT NULL,
      kdf_salt BYTEA NOT NULL,
      wrapped_dek BYTEA NOT NULL,
      wrapped_dek_iv BYTEA NOT NULL,
      wrapped_dek_via_rk BYTEA NOT NULL,
      wrapped_dek_via_rk_iv BYTEA NOT NULL,
      rk_m0 TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE credentials (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      site_name TEXT NOT NULL,
      site_url TEXT,
      username TEXT,
      email TEXT,
      category TEXT,
      is_favorite BOOLEAN NOT NULL DEFAULT false,
      strength_score SMALLINT,
      encrypted_payload BYTEA NOT NULL,
      encryption_iv BYTEA NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
}

async function runAsmuthBloomTests() {
  console.log("=== Starting Asmuth-Bloom Threshold Recovery Tests ===\n");

  // Part A & B: Split and Combine 2-of-3 combinations
  console.log("Test 1: Split 16-byte secret and test all 2-of-3 share pairs");
  const rawRk = crypto.randomBytes(16);
  const secretBigInt = BigInt("0x" + rawRk.toString("hex"));

  const { m0, shares } = splitSecret(secretBigInt, 2, 3);

  const r01 = combineShares([shares[0], shares[1]], m0, 2);
  const r02 = combineShares([shares[0], shares[2]], m0, 2);
  const r12 = combineShares([shares[1], shares[2]], m0, 2);

  const r01Buf = bigIntTo16ByteBuffer(r01);
  const r02Buf = bigIntTo16ByteBuffer(r02);
  const r12Buf = bigIntTo16ByteBuffer(r12);

  const pairsMatch =
    r01 === secretBigInt &&
    r02 === secretBigInt &&
    r12 === secretBigInt &&
    r01Buf.equals(rawRk) &&
    r02Buf.equals(rawRk) &&
    r12Buf.equals(rawRk);

  if (pairsMatch) {
    console.log("PASS: All 3 pairs {0,1}, {0,2}, {1,2} recovered identical secret");
  } else {
    console.log("FAIL: Share reconstruction mismatch");
  }

  // Part C: 1-share ambiguity check
  console.log("\nTest 2: Single-share ambiguity test (information theoretic privacy)");
  const singleShare = shares[0];
  const m1 = BigInt(singleShare.modulus);
  const residue = BigInt(singleShare.residue);
  const m0Big = BigInt(m0);

  const candidateSecrets = new Set();
  // Check the first 20 potential k values: y = residue + k*m1, S_candidate = y mod m0
  for (let k = 0n; k < 20n; k++) {
    const yCandidate = residue + k * m1;
    const sCandidate = yCandidate % m0Big;
    candidateSecrets.add(sCandidate.toString(16));
  }

  console.log(`Found ${candidateSecrets.size} distinct candidate secrets from first 20 multiples of single share`);
  if (candidateSecrets.size > 1) {
    console.log("PASS: 1 share alone cannot deterministically recover the secret (ambiguity confirmed)");
  } else {
    console.log("FAIL: Single share gave deterministic secret");
  }

  // Part D: Full end-to-end recovery flow
  console.log("\nTest 3: End-to-end Vault Recovery Flow (Setup -> Add Credential -> Lost Password -> Recover -> Login -> Verify Credential)");
  await setupTestDb();

  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use("/api/auth", authRoutes);
  app.use("/api/vault/ciphers", cipherRoutes);
  app.use("/api/vault", vaultRoutes);

  const server = app.listen(0);
  const port = server.address().port;
  const baseUrl = `http://localhost:${port}`;

  try {
    // 1. Setup vault
    const setupRes = await fetch(`${baseUrl}/api/auth/setup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ masterPassword: "initialMasterPassword123!" }),
    });

    const setupData = await setupRes.json();
    if (!setupRes.ok || !setupData.shares || setupData.shares.length !== 3) {
      throw new Error(`Setup failed or shares missing: ${JSON.stringify(setupData)}`);
    }

    const savedShares = setupData.shares;
    const initialCookie = setupRes.headers.get("set-cookie")?.split(";")[0];

    // 2. Add credential
    const addCredRes = await fetch(`${baseUrl}/api/vault/ciphers`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: initialCookie,
      },
      body: JSON.stringify({
        name: "ProtonMail",
        domain: "proton.me",
        username: "security_expert",
        password: "SuperSecretProtonPassword777!",
      }),
    });

    if (!addCredRes.ok) {
      throw new Error("Failed to add credential before recovery test");
    }

    // 3. Simulate forgotten password -> call /api/auth/recover with shares {0, 2}
    const recoverRes = await fetch(`${baseUrl}/api/auth/recover`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        shares: [savedShares[0], savedShares[2]],
        newMasterPassword: "newRecoveredMasterPassword456!",
      }),
    });

    const recoverData = await recoverRes.json();
    if (!recoverRes.ok || !recoverData.success) {
      throw new Error(`Recovery endpoint failed: ${JSON.stringify(recoverData)}`);
    }

    // 4. Test invalid shares failure case
    const badSharesRes = await fetch(`${baseUrl}/api/auth/recover`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        shares: [
          { index: 0, modulus: "12345678901", residue: "99" },
          { index: 1, modulus: "98765432101", residue: "88" },
        ],
        newMasterPassword: "anotherPassword789!",
      }),
    });

    const badSharesData = await badSharesRes.json();
    const badSharesRejected =
      badSharesRes.status === 400 &&
      badSharesData.error === "Recovery failed — shares may be invalid or insufficient.";

    if (badSharesRejected) {
      console.log("PASS: Invalid recovery shares rejected with 400");
    } else {
      console.log("FAIL: Invalid recovery shares were not rejected as expected:", badSharesRes.status, badSharesData);
    }

    // 5. Test logging in with the NEW master password
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ masterPassword: "newRecoveredMasterPassword456!" }),
    });

    const loginData = await loginRes.json();
    const loginCookie = loginRes.headers.get("set-cookie")?.split(";")[0];

    if (!loginRes.ok || !loginData.success || !loginCookie) {
      throw new Error(`Login with new password failed: ${JSON.stringify(loginData)}`);
    }

    // 6. Read and decrypt credentials using new session
    const credsRes = await fetch(`${baseUrl}/api/vault/ciphers`, {
      headers: { Cookie: loginCookie },
    });
    const creds = await credsRes.json();

    if (
      credsRes.ok &&
      Array.isArray(creds) &&
      creds.length === 1 &&
      creds[0].password === "SuperSecretProtonPassword777!"
    ) {
      console.log("PASS: Full recovery flow succeeded — credential decrypted cleanly with new master password session");
    } else {
      console.log("FAIL: Recovered vault credentials check failed:", creds);
    }

    // Test 4: Regression test — Reuse of old shares after recovery MUST be rejected
    console.log("\nTest 4: Regression Test — Attempt recovery again with the old setup shares");
    const replayedRecoveryRes = await fetch(`${baseUrl}/api/auth/recover`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        shares: [savedShares[0], savedShares[2]], // OLD shares from setup
        newMasterPassword: "attackerHijackPassword999!",
      }),
    });
    const replayedRecoveryData = await replayedRecoveryRes.json();
    if (replayedRecoveryRes.status === 400) {
      console.log("PASS: Replay recovery attack with old shares rejected with 400 (Old shares successfully invalidated)");
    } else {
      console.log("FAIL: Replay recovery attack with old shares succeeded or returned non-400:", replayedRecoveryRes.status, replayedRecoveryData);
    }

    // Also verify that the newly rotated shares from recovery DO work!
    const newRotatedShares = recoverData.shares;
    const secondRecoveryWithNewSharesRes = await fetch(`${baseUrl}/api/auth/recover`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        shares: [newRotatedShares[0], newRotatedShares[1]],
        newMasterPassword: "validSecondRecoveryPassword000!",
      }),
    });
    const secondRecoveryData = await secondRecoveryWithNewSharesRes.json();
    if (secondRecoveryWithNewSharesRes.ok && secondRecoveryData.success && secondRecoveryData.shares) {
      console.log("PASS: Recovery with new rotated shares succeeded and produced another fresh set of shares");
    } else {
      console.log("FAIL: Recovery with new rotated shares failed:", secondRecoveryWithNewSharesRes.status, secondRecoveryData);
    }

    // Test 5: /change-password rotation test
    console.log("\nTest 5: Routine /change-password rotates recovery shares and invalidates prior shares");
    // Login with validSecondRecoveryPassword000!
    const postSecondRecoveryLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ masterPassword: "validSecondRecoveryPassword000!" }),
    });
    const postLoginCookie = postSecondRecoveryLogin.headers.get("set-cookie")?.split(";")[0];

    // Call change-password
    const changePwRes = await fetch(`${baseUrl}/api/auth/change-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: postLoginCookie,
      },
      body: JSON.stringify({
        currentPassword: "validSecondRecoveryPassword000!",
        newPassword: "routineRotatedPassword111!",
      }),
    });
    const changePwData = await changePwRes.json();
    if (!changePwRes.ok || !changePwData.shares) {
      throw new Error(`Change password failed: ${JSON.stringify(changePwData)}`);
    }

    // Prior shares (secondRecoveryData.shares) should now be rejected for recovery!
    const oldPriorSharesRes = await fetch(`${baseUrl}/api/auth/recover`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        shares: [secondRecoveryData.shares[0], secondRecoveryData.shares[1]],
        newMasterPassword: "hijackAttemptAfterChangePw222!",
      }),
    });
    const oldPriorSharesData = await oldPriorSharesRes.json();
    if (oldPriorSharesRes.status === 400) {
      console.log("PASS: Recovery with pre-change-password shares rejected with 400 (Routine password change rotated recovery key)");
    } else {
      console.log("FAIL: Old shares after change-password were not rejected:", oldPriorSharesRes.status, oldPriorSharesData);
    }
  } catch (err) {
    console.error("FAIL: Error in end-to-end recovery test:", err);
  } finally {
    server.close();
    await pool.end();
  }
}

runAsmuthBloomTests();
