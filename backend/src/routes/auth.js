const express = require("express");
const crypto = require("crypto");
const pool = require("../db");
const { hashPassword, verifyPassword, deriveKey } = require("../crypto");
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

    const result = await pool.query(
      "INSERT INTO users (master_password_hash, kdf_salt) VALUES ($1, $2) RETURNING id",
      [passwordHash, salt]
    );

    const userId = result.rows[0].id;
    const derivedKey = await deriveKey(masterPassword, salt);
    const sessionId = createSession(userId, derivedKey);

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

router.post("/login", async (req, res) => {
  const { masterPassword } = req.body;
  if (!masterPassword) {
    return res.status(400).json({ error: "Master password required" });
  }

  try {
    const userRes = await pool.query("SELECT id, master_password_hash, kdf_salt FROM users LIMIT 1");
    if (userRes.rowCount === 0) {
      return res.status(400).json({ error: "Vault not set up yet" });
    }

    const user = userRes.rows[0];
    const valid = await verifyPassword(user.master_password_hash, masterPassword);

    if (!valid) {
      return res.status(401).json({ error: "Invalid master password" });
    }

    const derivedKey = await deriveKey(masterPassword, user.kdf_salt);
    const sessionId = createSession(user.id, derivedKey);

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

module.exports = router;