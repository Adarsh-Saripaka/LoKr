const pool = require("./db");
const fs = require("fs");
const path = require("path");

async function migrate() {
  try {
    console.log("Checking database tables and schema...");

    // 1. Run schema.sql to ensure extension and all tables exist
    const schemaSql = fs.readFileSync(path.resolve(__dirname, "../../db/schema.sql"), "utf8");
    await pool.query(schemaSql);

    // 2. Check columns in 'users' table
    const colRes = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'users'
    `);
    
    const cols = new Set(colRes.rows.map(r => r.column_name));

    // If master_password_hash exists and auth_verifier does not, rename
    if (cols.has("master_password_hash") && !cols.has("auth_verifier")) {
      console.log("Renaming master_password_hash -> auth_verifier...");
      await pool.query(`ALTER TABLE users RENAME COLUMN master_password_hash TO auth_verifier;`);
    }

    // Ensure recovery columns exist
    if (!cols.has("wrapped_dek_via_rk")) {
      console.log("Adding column wrapped_dek_via_rk...");
      await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS wrapped_dek_via_rk BYTEA;`);
    }

    if (!cols.has("wrapped_dek_via_rk_iv")) {
      console.log("Adding column wrapped_dek_via_rk_iv...");
      await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS wrapped_dek_via_rk_iv BYTEA;`);
    }

    if (!cols.has("rk_m0")) {
      console.log("Adding column rk_m0...");
      await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS rk_m0 TEXT;`);
    }

    console.log("Database schema is fully up to date and verified!");
  } catch (err) {
    console.error("Migration error:", err.message);
  } finally {
    await pool.end();
  }
}

migrate();
