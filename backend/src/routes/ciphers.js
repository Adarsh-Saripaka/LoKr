const express = require("express");
const pool = require("../db");
const { encrypt, decrypt } = require("../crypto");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

// GET all ciphers
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, site_name, site_url, username, email, category,
              is_favorite, strength_score, encrypted_payload, encryption_iv,
              created_at, updated_at
       FROM credentials
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    const ciphers = result.rows.map((row) => {
      const decryptedData = decrypt(row.encrypted_payload, row.encryption_iv, req.derivedKey);

      return {
        id: row.id,
        name: row.site_name,
        domain: row.site_url || "",
        username: row.username || "",
        email: row.email || "",
        categoryId: row.category || "logins",
        isFavorite: row.is_favorite,
        securityScore: row.strength_score || 0,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        ...(typeof decryptedData === "object" ? decryptedData : { password: decryptedData }),
      };
    });

    res.json(ciphers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CREATE cipher
router.post("/", async (req, res) => {
  const cipher = req.body;
  if (!cipher.name) {
    return res.status(400).json({ error: "Cipher name is required" });
  }

  try {
    const sensitivePayload = {
      password: cipher.password || "",
      notes: cipher.notes || "",
      totpSecret: cipher.totpSecret || null,
      totpPeriod: cipher.totpPeriod || 30,
      tags: cipher.tags || [],
      customFields: cipher.customFields || [],
      partitionId: cipher.partitionId || "personal",
      entropyBits: cipher.entropyBits || 0,
      crackTimeText: cipher.crackTimeText || "Instant",
    };

    const { encryptedPayload, iv } = encrypt(sensitivePayload, req.derivedKey);

    const result = await pool.query(
      `INSERT INTO credentials (
        user_id, site_name, site_url, username, email, category,
        is_favorite, strength_score, encrypted_payload, encryption_iv
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING id, created_at, updated_at`,
      [
        req.user.id,
        cipher.name,
        cipher.domain || null,
        cipher.username || null,
        cipher.email || null,
        cipher.categoryId || "logins",
        Boolean(cipher.isFavorite),
        cipher.securityScore || 0,
        encryptedPayload,
        iv,
      ]
    );

    res.status(201).json({
      ...cipher,
      id: result.rows[0].id,
      createdAt: result.rows[0].created_at,
      updatedAt: result.rows[0].updated_at,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE cipher
router.put("/:id", async (req, res) => {
  const cipher = req.body;
  const { id } = req.params;

  try {
    const sensitivePayload = {
      password: cipher.password || "",
      notes: cipher.notes || "",
      totpSecret: cipher.totpSecret || null,
      totpPeriod: cipher.totpPeriod || 30,
      tags: cipher.tags || [],
      customFields: cipher.customFields || [],
      partitionId: cipher.partitionId || "personal",
      entropyBits: cipher.entropyBits || 0,
      crackTimeText: cipher.crackTimeText || "Instant",
    };

    const { encryptedPayload, iv } = encrypt(sensitivePayload, req.derivedKey);

    const result = await pool.query(
      `UPDATE credentials
       SET site_name = $1, site_url = $2, username = $3, email = $4,
           category = $5, is_favorite = $6, strength_score = $7,
           encrypted_payload = $8, encryption_iv = $9, updated_at = now()
       WHERE id = $10 AND user_id = $11
       RETURNING id, updated_at`,
      [
        cipher.name,
        cipher.domain || null,
        cipher.username || null,
        cipher.email || null,
        cipher.categoryId || "logins",
        Boolean(cipher.isFavorite),
        cipher.securityScore || 0,
        encryptedPayload,
        iv,
        id,
        req.user.id,
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Cipher not found" });
    }

    res.json({ ...cipher, id, updatedAt: result.rows[0].updated_at });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE cipher
router.delete("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM credentials WHERE id = $1 AND user_id = $2 RETURNING id",
      [req.params.id, req.user.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Cipher not found" });
    }

    res.json({ success: true, id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// TOGGLE Favorite
router.patch("/:id/favorite", async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE credentials
       SET is_favorite = NOT is_favorite, updated_at = now()
       WHERE id = $1 AND user_id = $2
       RETURNING is_favorite`,
      [req.params.id, req.user.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Cipher not found" });
    }

    res.json({ isFavorite: result.rows[0].is_favorite });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;