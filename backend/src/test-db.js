require("dotenv").config();

const pool = require("./db");

async function testConnection() {
    try {
        const result = await pool.query("SELECT NOW()");

        console.log("✅ PostgreSQL connected!");
        console.log("Database:", process.env.DB_NAME);
        console.log("User:", process.env.DB_USER);
        console.log("Server time:", result.rows[0].now);
    } catch (error) {
        console.error("❌ PostgreSQL connection failed:");
        console.error(error.message);
    } finally {
        await pool.end();
    }
}

testConnection();