const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const pool = require("./db");

const authRoutes = require("./routes/auth");
const cipherRoutes = require("./routes/ciphers");
const vaultRoutes = require("./routes/vault");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use("/api/auth", authRoutes);
app.use("/api/vault/ciphers", cipherRoutes);
app.use("/api/vault", vaultRoutes);

app.get("/api/health", async (_req, res) => {
  try {
    const dbRes = await pool.query("SELECT NOW()");
    res.json({ status: "healthy", databaseTime: dbRes.rows[0].now });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`LoKr backend active on http://localhost:${PORT}`);
});