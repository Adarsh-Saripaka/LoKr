const express = require("express");
const crypto = require("crypto");
const { blake3 } = require("hash-wasm");
const pool = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

function toBuffer(val) {
  if (!val) return null;
  if (Buffer.isBuffer(val)) return val;
  if (val.type === "Buffer" && Array.isArray(val.data)) return Buffer.from(val.data);
  if (typeof val === "string") return Buffer.from(val, "base64");
  return Buffer.from(val);
}

// GET /api/vault/export
router.get("/export", async (req, res) => {
  if (!req.kMac || !Buffer.isBuffer(req.kMac) || req.kMac.length !== 32) {
    return res.status(500).json({ error: "Session MAC key is missing or invalid" });
  }

  try {
    const userRes = await pool.query(
      "SELECT wrapped_dek, wrapped_dek_iv, kdf_salt FROM users WHERE id = $1",
      [req.user.id]
    );

    if (userRes.rowCount === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    const credRes = await pool.query(
      `SELECT site_name, site_url, username, email, category,
              is_favorite, strength_score, encrypted_payload, encryption_iv,
              created_at, updated_at
       FROM credentials
       WHERE user_id = $1
       ORDER BY created_at ASC`,
      [req.user.id]
    );

    const bundle = {
      version: 1,
      user: {
        wrapped_dek: userRes.rows[0].wrapped_dek,
        wrapped_dek_iv: userRes.rows[0].wrapped_dek_iv,
        kdf_salt: userRes.rows[0].kdf_salt,
      },
      credentials: credRes.rows,
    };

    const mac = await blake3(JSON.stringify(bundle), 256, req.kMac);
    res.json({ bundle, mac });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/vault/import
router.post("/import", async (req, res) => {
  if (!req.kMac || !Buffer.isBuffer(req.kMac) || req.kMac.length !== 32) {
    return res.status(500).json({ error: "Session MAC key is missing or invalid" });
  }

  const { bundle, mac } = req.body;
  if (!bundle || !mac || typeof mac !== "string") {
    return res.status(400).json({ error: "Missing bundle or mac" });
  }

  try {
    const computedMac = await blake3(JSON.stringify(bundle), 256, req.kMac);
    const macBuffer = Buffer.from(mac, "hex");
    const computedBuffer = Buffer.from(computedMac, "hex");

    if (
      macBuffer.length !== computedBuffer.length ||
      !crypto.timingSafeEqual(macBuffer, computedBuffer)
    ) {
      return res.status(400).json({
        error: "Backup integrity check failed — the file may be corrupted or tampered with",
      });
    }

    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      // Overwrite this user's wrapped_dek, wrapped_dek_iv, kdf_salt
      if (bundle.user) {
        await client.query(
          "UPDATE users SET wrapped_dek = $1, wrapped_dek_iv = $2, kdf_salt = $3 WHERE id = $4",
          [
            toBuffer(bundle.user.wrapped_dek),
            toBuffer(bundle.user.wrapped_dek_iv),
            toBuffer(bundle.user.kdf_salt),
            req.user.id,
          ]
        );
      }

      // Replace all their credentials rows with the bundle's contents
      await client.query("DELETE FROM credentials WHERE user_id = $1", [req.user.id]);

      if (Array.isArray(bundle.credentials)) {
        for (const cred of bundle.credentials) {
          await client.query(
            `INSERT INTO credentials (
              user_id, site_name, site_url, username, email, category,
              is_favorite, strength_score, encrypted_payload, encryption_iv,
              created_at, updated_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
            [
              req.user.id,
              cred.site_name,
              cred.site_url || null,
              cred.username || null,
              cred.email || null,
              cred.category || "logins",
              Boolean(cred.is_favorite),
              cred.strength_score || 0,
              toBuffer(cred.encrypted_payload),
              toBuffer(cred.encryption_iv),
              cred.created_at || new Date(),
              cred.updated_at || new Date(),
            ]
          );
        }
      }

      await client.query("COMMIT");
      res.json({ success: true, message: "Vault restored successfully" });
    } catch (txErr) {
      await client.query("ROLLBACK");
      throw txErr;
    } finally {
      client.release();
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
