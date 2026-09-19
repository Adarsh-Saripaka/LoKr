const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const express = require("express");
const cookieParser = require("cookie-parser");
const pool = require("./db");
const authRoutes = require("./routes/auth");
const cipherRoutes = require("./routes/ciphers");
const vaultRoutes = require("./routes/vault");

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

async function runTest() {
  console.log("Starting Vault Export/Import Tamper Detection Test...");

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

  let sessionCookie = "";

  try {
    // 1. Setup vault
    const setupRes = await fetch(`${baseUrl}/api/auth/setup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ masterPassword: "masterSecretPassword123!" }),
    });

    const setupJson = await setupRes.json();
    if (!setupRes.ok) {
      throw new Error(`Setup failed: ${JSON.stringify(setupJson)}`);
    }

    const rawCookie = setupRes.headers.get("set-cookie");
    if (rawCookie) {
      sessionCookie = rawCookie.split(";")[0];
    }

    // 2. Add one credential
    const addCredRes = await fetch(`${baseUrl}/api/vault/ciphers`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: sessionCookie,
      },
      body: JSON.stringify({
        name: "GitHub",
        domain: "github.com",
        username: "octocat",
        password: "SuperSecretSitePassword99!",
      }),
    });

    const addCredJson = await addCredRes.json();
    if (!addCredRes.ok) {
      throw new Error(`Add credential failed: ${JSON.stringify(addCredJson)}`);
    }

    // 3. Export vault
    const exportRes = await fetch(`${baseUrl}/api/vault/export`, {
      headers: { Cookie: sessionCookie },
    });
    const exportData = await exportRes.json();
    if (!exportRes.ok) {
      throw new Error(`Export failed: ${JSON.stringify(exportData)}`);
    }

    const { bundle, mac } = exportData;
    console.log("Vault exported successfully. MAC:", mac);

    // Verify session actually stores a 32-byte Buffer kMac
    const { getSession } = require("./session");
    const sessionId = sessionCookie.split("=")[1];
    const activeSession = getSession(sessionId);
    if (!activeSession || !activeSession.kMac || !Buffer.isBuffer(activeSession.kMac) || activeSession.kMac.length !== 32) {
      console.log("FAIL: activeSession.kMac is missing or not a 32-byte Buffer:", activeSession?.kMac);
      return;
    } else {
      console.log("PASS: activeSession.kMac is verified as a valid 32-byte Buffer in memory");
    }

    // 4. Tamper with bundle: flip a byte in encrypted_payload
    const tamperedBundle = JSON.parse(JSON.stringify(bundle));
    const firstCred = tamperedBundle.credentials[0];
    if (firstCred.encrypted_payload.data) {
      firstCred.encrypted_payload.data[0] ^= 0xff; // Flip byte
    } else if (typeof firstCred.encrypted_payload === "string") {
      const chars = firstCred.encrypted_payload.split("");
      chars[0] = chars[0] === "A" ? "B" : "A";
      firstCred.encrypted_payload = chars.join("");
    }

    // 5. Test Case 1: Import tampered bundle + original MAC (assert 400 rejection - Corruption detection)
    const tamperedImportRes = await fetch(`${baseUrl}/api/vault/import`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: sessionCookie,
      },
      body: JSON.stringify({ bundle: tamperedBundle, mac }),
    });

    const tamperedImportJson = await tamperedImportRes.json();
    if (
      tamperedImportRes.status === 400 &&
      tamperedImportJson.error ===
        "Backup integrity check failed — the file may be corrupted or tampered with"
    ) {
      console.log("PASS: Tampered backup rejected with 400 (Corruption detected)");
    } else {
      console.log(
        "FAIL: Expected 400 rejection for tampered backup, got:",
        tamperedImportRes.status,
        tamperedImportJson
      );
    }

    // 5b. Test Case 1b: Forgery test with unkeyed BLAKE3 hash (assert 400 rejection - Forgery detection)
    const { blake3 } = require("hash-wasm");
    const unkeyedForgedMac = await blake3(JSON.stringify(tamperedBundle), 256);
    const unkeyedImportRes = await fetch(`${baseUrl}/api/vault/import`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: sessionCookie,
      },
      body: JSON.stringify({ bundle: tamperedBundle, mac: unkeyedForgedMac }),
    });

    const unkeyedImportJson = await unkeyedImportRes.json();
    if (
      unkeyedImportRes.status === 400 &&
      unkeyedImportJson.error ===
        "Backup integrity check failed — the file may be corrupted or tampered with"
    ) {
      console.log("PASS: Unkeyed forged MAC rejected with 400 (Forgery resisted)");
    } else {
      console.log(
        "FAIL: Unkeyed forged MAC was NOT rejected! Server accepted unauthenticated checksum:",
        unkeyedImportRes.status,
        unkeyedImportJson
      );
    }

    // 5c. Test Case 1c: Forgery test with arbitrary attacker key
    const attackerKey = require("crypto").randomBytes(32);
    const attackerKeyedMac = await blake3(JSON.stringify(tamperedBundle), 256, attackerKey);
    const attackerKeyedRes = await fetch(`${baseUrl}/api/vault/import`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: sessionCookie,
      },
      body: JSON.stringify({ bundle: tamperedBundle, mac: attackerKeyedMac }),
    });

    if (attackerKeyedRes.status === 400) {
      console.log("PASS: Attacker-keyed forged MAC rejected with 400 (Key secrecy verified)");
    } else {
      console.log("FAIL: Attacker-keyed MAC was NOT rejected:", attackerKeyedRes.status);
    }

    // 6. Test Case 2: Import original untampered bundle + correct MAC
    const untamperedImportRes = await fetch(`${baseUrl}/api/vault/import`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: sessionCookie,
      },
      body: JSON.stringify({ bundle, mac }),
    });

    const untamperedImportJson = await untamperedImportRes.json();
    if (untamperedImportRes.status !== 200 || !untamperedImportJson.success) {
      console.log("FAIL: Untampered backup import failed:", untamperedImportJson);
      return;
    }

    // 7. Verify credential is still readable
    const listCredRes = await fetch(`${baseUrl}/api/vault/ciphers`, {
      headers: { Cookie: sessionCookie },
    });
    const listCreds = await listCredRes.json();

    if (
      listCredRes.ok &&
      Array.isArray(listCreds) &&
      listCreds.length === 1 &&
      listCreds[0].password === "SuperSecretSitePassword99!"
    ) {
      console.log(
        "PASS: Untampered backup restored successfully and credential is readable"
      );
    } else {
      console.log("FAIL: Could not read restored credential:", listCreds);
    }
  } catch (err) {
    console.error("FAIL: Error in test execution:", err);
  } finally {
    server.close();
    await pool.end();
  }
}

runTest();
