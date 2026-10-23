/**
 * LoKr Cryptographic Performance Benchmark
 * Run from: c:\Users\Surface\OneDrive\Desktop\LoKr\backend
 * node benchmark.js
 */
const crypto = require("crypto");
const argon2 = require("argon2");
const JsAscon = require("js-ascon");
const { blake3 } = require("hash-wasm");
const { splitSecret, combineShares, bigIntTo16ByteBuffer } = require("./src/crypto/asmuthBloom");
const { deriveKey, deriveSubkey, encrypt, decrypt } = require("./src/crypto");

const ITERATIONS = 5;

function hrToMs(hrtime) {
  return ((hrtime[0] * 1e9 + hrtime[1]) / 1e6).toFixed(3);
}

async function bench(label, fn, n = ITERATIONS) {
  await fn(); // warmup
  const times = [];
  for (let i = 0; i < n; i++) {
    const start = process.hrtime();
    await fn();
    const end = process.hrtime(start);
    times.push(Number(hrToMs(end)));
  }
  const avg = (times.reduce((a, b) => a + b, 0) / n).toFixed(3);
  const min = Math.min(...times).toFixed(3);
  const max = Math.max(...times).toFixed(3);
  const stddev = Math.sqrt(times.reduce((s, t) => s + Math.pow(t - avg, 2), 0) / n).toFixed(3);
  console.log(`${label.padEnd(48)} | avg=${avg}ms  min=${min}ms  max=${max}ms  σ=${stddev}ms`);
  return { label, avg: Number(avg), min: Number(min), max: Number(max), stddev: Number(stddev) };
}

function benchSync(label, fn, n = 100) {
  fn(); // warmup
  const times = [];
  for (let i = 0; i < n; i++) {
    const start = process.hrtime();
    fn();
    const end = process.hrtime(start);
    times.push(Number(hrToMs(end)));
  }
  const avg = (times.reduce((a, b) => a + b, 0) / n).toFixed(4);
  const min = Math.min(...times).toFixed(4);
  const max = Math.max(...times).toFixed(4);
  const stddev = Math.sqrt(times.reduce((s, t) => s + Math.pow(t - avg, 2), 0) / n).toFixed(4);
  console.log(`${label.padEnd(48)} | avg=${avg}ms  min=${min}ms  max=${max}ms  σ=${stddev}ms`);
  return { label, avg: Number(avg), min: Number(min), max: Number(max), stddev: Number(stddev) };
}

async function main() {
  const password = "BenchmarkPass@2024!";
  const salt = crypto.randomBytes(16);
  const plaintextSizes = [128, 1024, 65536];

  console.log("=".repeat(100));
  console.log(" LoKr Cryptographic Performance Benchmark");
  console.log(` Platform: ${process.platform} | Node: ${process.version} | Arch: ${process.arch}`);
  console.log(` CPU: ${require("os").cpus()[0].model}`);
  console.log(` Logical CPUs: ${require("os").cpus().length} | RAM: ${(require("os").totalmem() / (1024 ** 3)).toFixed(1)} GB`);
  console.log("=".repeat(100));

  const results = {};

  // ── 1. KDF ────────────────────────────────────────────────────────────────
  console.log("\n[1] KEY DERIVATION FUNCTIONS");
  console.log("-".repeat(100));
  results["argon2id_256mib"] = await bench("Argon2id (256MiB, t=4, p=2)  [LoKr backend]", () =>
    argon2.hash(password, { type: argon2.argon2id, salt, hashLength: 32, raw: true, memoryCost: 262144, timeCost: 4, parallelism: 2 }), 3);

  results["argon2id_64mib"] = await bench("Argon2id (64MiB,  t=3, p=1)  [OWASP 2024 min]", () =>
    argon2.hash(password, { type: argon2.argon2id, salt, hashLength: 32, raw: true, memoryCost: 65536, timeCost: 3, parallelism: 1 }), 3);

  results["pbkdf2_600k"] = await bench("PBKDF2-SHA256 (600k iter)    [LoKr client-side]", () =>
    new Promise((res, rej) => crypto.pbkdf2(password, salt, 600000, 32, "sha256", (e, k) => e ? rej(e) : res(k))), 3);

  results["pbkdf2_100k"] = await bench("PBKDF2-SHA256 (100k iter)    [OWASP 2024 min]", () =>
    new Promise((res, rej) => crypto.pbkdf2(password, salt, 100000, 32, "sha256", (e, k) => e ? rej(e) : res(k))), 5);

  const kMaster = await deriveKey(password, salt);
  const kKek = await deriveSubkey(kMaster, "lokr:kek:v1");

  results["blake3_subkey"] = await bench("BLAKE3 keyed subkey derivation         [LoKr]", () =>
    deriveSubkey(kMaster, "lokr:kek:v1"), 30);

  // ── 2. ASCON-128a ─────────────────────────────────────────────────────────
  console.log("\n[2] ASCON-128a AEAD CIPHER (NIST SP 800-232)  — LoKr Backend");
  console.log("-".repeat(100));
  for (const size of plaintextSizes) {
    const payload = crypto.randomBytes(size).toString("hex");
    const iters = size > 4096 ? 5 : 50;
    results[`ascon_enc_${size}`] = await bench(`ASCON-128a Encrypt  ${String(size).padStart(6)} bytes`, () => {
      const key = Uint8Array.from(kKek);
      const nonce = Uint8Array.from(crypto.randomBytes(16));
      JsAscon.encrypt(key, nonce, "", payload);
    }, iters);
    const { encryptedPayload, iv } = encrypt(payload, kKek);
    results[`ascon_dec_${size}`] = await bench(`ASCON-128a Decrypt  ${String(size).padStart(6)} bytes`, () => {
      decrypt(encryptedPayload, iv, kKek);
    }, iters);
  }

  // ── 3. AES-256-GCM ────────────────────────────────────────────────────────
  console.log("\n[3] AES-256-GCM AEAD CIPHER (NIST SP 800-38D)  — comparison baseline");
  console.log("-".repeat(100));
  const aesKey = crypto.randomBytes(32);
  for (const size of plaintextSizes) {
    const pt = crypto.randomBytes(size);
    results[`aes_enc_${size}`] = benchSync(`AES-256-GCM Encrypt ${String(size).padStart(6)} bytes`, () => {
      const iv = crypto.randomBytes(12);
      const c = crypto.createCipheriv("aes-256-gcm", aesKey, iv);
      c.update(pt); c.final(); c.getAuthTag();
    }, 500);

    let ctBuf, tagBuf, ivBuf;
    (() => {
      const iv = crypto.randomBytes(12);
      const c = crypto.createCipheriv("aes-256-gcm", aesKey, iv);
      ctBuf = Buffer.concat([c.update(pt), c.final()]);
      tagBuf = c.getAuthTag(); ivBuf = iv;
    })();
    results[`aes_dec_${size}`] = benchSync(`AES-256-GCM Decrypt ${String(size).padStart(6)} bytes`, () => {
      const d = crypto.createDecipheriv("aes-256-gcm", aesKey, ivBuf);
      d.setAuthTag(tagBuf); d.update(ctBuf); d.final();
    }, 500);
  }

  // ── 4. Hash / HMAC ────────────────────────────────────────────────────────
  console.log("\n[4] HASH / MAC OPERATIONS");
  console.log("-".repeat(100));
  const hmacKey = crypto.randomBytes(32);
  const msg32 = crypto.randomBytes(32);
  const msg1k = crypto.randomBytes(1024);
  results["sha256_32B"]     = benchSync("SHA-256              32 bytes", () => crypto.createHash("sha256").update(msg32).digest(), 5000);
  results["sha256_1kB"]     = benchSync("SHA-256            1024 bytes", () => crypto.createHash("sha256").update(msg1k).digest(), 5000);
  results["hmacsha256_32B"] = benchSync("HMAC-SHA256          32 bytes", () => crypto.createHmac("sha256", hmacKey).update(msg32).digest(), 5000);
  results["hmacsha256_1kB"] = benchSync("HMAC-SHA256        1024 bytes", () => crypto.createHmac("sha256", hmacKey).update(msg1k).digest(), 5000);

  // ── 5. Asmuth-Bloom ───────────────────────────────────────────────────────
  console.log("\n[5] ASMUTH-BLOOM THRESHOLD SECRET SHARING  (CRT-based)");
  console.log("-".repeat(100));
  const rk = crypto.randomBytes(16);
  const rkBigInt = BigInt("0x" + rk.toString("hex"));
  const hmacSecretKey = crypto.randomBytes(32).toString("hex");

  let splitResult;
  results["ab_split_2of3"] = await bench("Asmuth-Bloom split   (t=2, n=3)  128-bit secret", async () => {
    splitResult = splitSecret(rkBigInt, 2, 3, { hmacSecretKey });
  }, 5);

  const { m0, shares, commitment, commitmentSalt, moduli } = splitResult;
  results["ab_combine_2of3"] = await bench("Asmuth-Bloom combine (t=2, n=3)  via CRT", async () => {
    combineShares(shares.slice(0, 2), m0, 2, { hmacSecretKey, commitment, commitmentSalt, allowedModuli: moduli });
  }, 20);

  results["ab_split_3of5"] = await bench("Asmuth-Bloom split   (t=3, n=5)  128-bit secret", async () => {
    splitSecret(rkBigInt, 3, 5, { hmacSecretKey });
  }, 5);

  // ── 6. Throughput ─────────────────────────────────────────────────────────
  const tp = (bytes, avgMs) => ((bytes / (avgMs / 1000)) / (1024 * 1024)).toFixed(2);
  console.log("\n" + "=".repeat(100));
  console.log(" THROUGHPUT COMPARISON (Encrypt)");
  console.log("=".repeat(100));
  console.log(`${"Payload Size".padEnd(14)} | ${"ASCON-128a (MB/s)".padEnd(20)} | ${"AES-256-GCM (MB/s)".padEnd(20)} | Ratio`);
  console.log("-".repeat(70));
  for (const size of plaintextSizes) {
    const a = results[`ascon_enc_${size}`]?.avg;
    const g = results[`aes_enc_${size}`]?.avg;
    if (a && g) {
      const ratio = (Number(tp(size, g)) / Number(tp(size, a))).toFixed(1);
      console.log(`${(size + " bytes").padEnd(14)} | ${tp(size, a).padEnd(20)} | ${tp(size, g).padEnd(20)} | AES ${ratio}x faster (AES-NI hw)`);
    }
  }

  // ── 7. Security summary ───────────────────────────────────────────────────
  console.log("\n" + "=".repeat(100));
  console.log(" SECURITY vs PERFORMANCE TRADE-OFFS");
  console.log("=".repeat(100));
  console.log(`  Argon2id  LoKr (256MiB,t=4)  : ${results["argon2id_256mib"]?.avg} ms/hash`);
  console.log(`  Argon2id  OWASP min (64MiB,t=3): ${results["argon2id_64mib"]?.avg} ms/hash   (${(results["argon2id_256mib"]?.avg / results["argon2id_64mib"]?.avg).toFixed(1)}x LoKr cost)`);
  console.log(`  PBKDF2    LoKr (600k)         : ${results["pbkdf2_600k"]?.avg} ms/hash`);
  console.log(`  PBKDF2    OWASP min (100k)    : ${results["pbkdf2_100k"]?.avg} ms/hash   (${(results["pbkdf2_600k"]?.avg / results["pbkdf2_100k"]?.avg).toFixed(1)}x LoKr cost)`);
  console.log(`  BLAKE3    subkey derivation   : ${results["blake3_subkey"]?.avg} ms`);
  console.log(`  AB split  (2-of-3)            : ${results["ab_split_2of3"]?.avg} ms  (prime gen included)`);
  console.log(`  AB combine(2-of-3) via CRT    : ${results["ab_combine_2of3"]?.avg} ms`);
  console.log("=".repeat(100));
}

main().catch(console.error);
