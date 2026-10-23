const crypto = require("crypto");

function egcd(a, b) {
  if (b === 0n) return [a, 1n, 0n];
  const [g, x1, y1] = egcd(b, a % b);
  return [g, y1, x1 - (a / b) * y1];
}

function modInverse(a, m) {
  const [g, x] = egcd(((a % m) + m) % m, m);
  if (g !== 1n) throw new Error("no modular inverse exists");
  return ((x % m) + m) % m;
}

function crtPair(a1, n1, a2, n2) {
  const N = n1 * n2;
  const n1inv_mod_n2 = modInverse(n1, n2);
  const diff = ((a2 - a1) % n2 + n2) % n2;
  const t = (diff * n1inv_mod_n2) % n2;
  const x = a1 + n1 * t;
  return ((x % N) + N) % N;
}

function crtCombine(residues, moduli) {
  let x = residues[0];
  let n = moduli[0];
  for (let i = 1; i < residues.length; i++) {
    x = crtPair(x, n, residues[i], moduli[i]);
    n = n * moduli[i];
  }
  return x;
}

function randomBigIntBelow(max) {
  if (max <= 1n) return 0n;
  const hex = max.toString(16);
  const byteLen = Math.ceil(hex.length / 2) + 8;
  const buf = crypto.randomBytes(byteLen);
  const val = BigInt("0x" + buf.toString("hex"));
  return val % max;
}

function splitSecret(secretBigInt, threshold = 2, totalShares = 3, options = {}) {
  const { hmacSecretKey } = options;
  if (typeof secretBigInt !== "bigint") {
    secretBigInt = BigInt(secretBigInt);
  }

  const secretHex = secretBigInt.toString(16);
  const secretBits = Math.max(128, secretHex.length * 4);
  const m0Bits = secretBits + 2;
  const miBits = m0Bits + 64;

  let m0, moduli;
  while (true) {
    m0 = crypto.generatePrimeSync(m0Bits, { bigint: true });
    if (m0 <= secretBigInt) continue;

    const modSet = new Set();
    while (modSet.size < totalShares) {
      const p = crypto.generatePrimeSync(miBits, { bigint: true });
      if (p > m0) modSet.add(p);
    }
    moduli = Array.from(modSet).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

    // Calculate product of threshold smallest
    let prodSmallestT = 1n;
    for (let i = 0; i < threshold; i++) prodSmallestT *= moduli[i];

    // Calculate product of (threshold-1) largest
    let prodLargestTMinus1 = 1n;
    for (let i = totalShares - (threshold - 1); i < totalShares; i++) {
      prodLargestTMinus1 *= moduli[i];
    }

    if (m0 * prodLargestTMinus1 < prodSmallestT) {
      break;
    }
  }

  let prodSmallestT = 1n;
  for (let i = 0; i < threshold; i++) prodSmallestT *= moduli[i];

  const maxA = (prodSmallestT - 1n - secretBigInt) / m0;
  const A = 1n + randomBigIntBelow(maxA - 1n);
  const y = secretBigInt + A * m0;

  // in both splitSecret and combineShares: no fallback key
  if (!hmacSecretKey || (typeof hmacSecretKey === "string" ? hmacSecretKey.length < 16 : hmacSecretKey.length < 16)) {
    throw new Error("hmacSecretKey is required and must be at least 16 bytes");
  }
  const hmacKey = typeof hmacSecretKey === "string" ? Buffer.from(hmacSecretKey) : hmacSecretKey;

  const shares = moduli.map((m, idx) => {
    const modulusStr = m.toString();
    const residueStr = (y % m).toString();
    const hmac = crypto
      .createHmac("sha256", hmacKey)
      .update(`${m0.toString()}:${idx}:${modulusStr}:${residueStr}`)
      .digest("hex");

    return {
      index: idx,
      modulus: modulusStr,
      residue: residueStr,
      hash: hmac,
    };
  });

  // Generate cryptographic commitment to secret: SHA-256(secretHex || salt)
  const commitmentSalt = crypto.randomBytes(16).toString("hex");
  const paddedSecretHex = secretHex.padStart(32, "0");
  const commitment = crypto
    .createHash("sha256")
    .update(`${paddedSecretHex}:${commitmentSalt}`)
    .digest("hex");

  return {
    m0: m0.toString(),
    moduli: moduli.map((m) => m.toString()),
    commitment,
    commitmentSalt,
    shares,
  };
}

function verifyShareHmac(share, m0, hmacKey) {
  if (!share || typeof share !== "object") return false;
  if (!share.hash || typeof share.hash !== "string") return false;

  const expectedHmac = crypto
    .createHmac("sha256", hmacKey)
    .update(`${m0.toString()}:${share.index}:${share.modulus}:${share.residue}`)
    .digest("hex");

  const hashBuf = Buffer.from(share.hash, "hex");
  const expectedBuf = Buffer.from(expectedHmac, "hex");

  // Strict length check before timingSafeEqual
  if (hashBuf.length !== 32 || expectedBuf.length !== 32 || hashBuf.length !== expectedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(hashBuf, expectedBuf);
}

function combineShares(shares, m0Input, threshold = 2, options = {}) {
  const { hmacSecretKey, commitment, commitmentSalt, allowedModuli } = options;

  // in both splitSecret and combineShares: no fallback key
  if (!hmacSecretKey || (typeof hmacSecretKey === "string" ? hmacSecretKey.length < 16 : hmacSecretKey.length < 16)) {
    throw new Error("hmacSecretKey is required and must be at least 16 bytes");
  }
  const hmacKey = typeof hmacSecretKey === "string" ? Buffer.from(hmacSecretKey) : hmacSecretKey;

  // make the commitment mandatory
  if (!commitment || !commitmentSalt) {
    throw new Error("commitment and commitmentSalt are required");
  }

  if (!Array.isArray(shares) || shares.length < threshold) {
    throw new Error(`At least ${threshold} shares required`);
  }

  const m0 = typeof m0Input === "bigint" ? m0Input : BigInt(m0Input);

  // 1. Mandatory HMAC & validation of indices and residues
  const seenIndices = new Set();
  const allowedModuliSet = Array.isArray(allowedModuli) ? new Set(allowedModuli.map(String)) : null;

  for (const s of shares) {
    // Make HMAC mandatory
    if (!s || !s.hash) {
      throw new Error(`Mandatory share HMAC missing for share index ${s?.index ?? "unknown"}. Rejected.`);
    }

    if (!verifyShareHmac(s, m0, hmacKey)) {
      throw new Error(`HMAC authentication failed for share index ${s.index}. Forgery or tampering detected.`);
    }

    // duplicate check with normalized string
    const idx = String(s.index);
    if (seenIndices.has(idx)) {
      throw new Error(`Duplicate share index detected: ${idx}`);
    }
    seenIndices.add(idx);

    // Validate modulus belongs to known moduli list if provided
    if (allowedModuliSet && !allowedModuliSet.has(String(s.modulus))) {
      throw new Error(`Unrecognized modulus for share index ${s.index}`);
    }

    // Validate residue is in valid range: 0 <= residue < modulus
    const modBig = BigInt(s.modulus);
    const resBig = BigInt(s.residue);
    if (resBig < 0n || resBig >= modBig) {
      throw new Error(`Residue out of range for share index ${s.index}`);
    }
  }

  const selectedShares = shares.slice(0, threshold);
  const residues = selectedShares.map((s) => BigInt(s.residue));
  const moduli = selectedShares.map((s) => BigInt(s.modulus));

  const y = crtCombine(residues, moduli);
  const recoveredSecret = y % m0;

  // 2. Mandatory commitment verification: SHA-256(secretHex || salt)
  const recoveredHex = recoveredSecret.toString(16).padStart(32, "0");
  const expectedCommitment = crypto
    .createHash("sha256")
    .update(`${recoveredHex}:${commitmentSalt}`)
    .digest("hex");

  const commBuf = Buffer.from(commitment, "hex");
  const expBuf = Buffer.from(expectedCommitment, "hex");

  if (commBuf.length !== 32 || expBuf.length !== 32 || !crypto.timingSafeEqual(commBuf, expBuf)) {
    throw new Error("Secret commitment verification failed: reconstructed secret does not match the original commitment.");
  }

  return recoveredSecret;
}

function bigIntTo16ByteBuffer(bigIntVal) {
  let hex = bigIntVal.toString(16);
  if (hex.length % 2 !== 0) hex = "0" + hex;
  if (hex.length > 32) {
    throw new Error("Recovered secret exceeds 16 bytes");
  }
  hex = hex.padStart(32, "0");
  return Buffer.from(hex, "hex");
}

module.exports = {
  egcd,
  modInverse,
  crtPair,
  crtCombine,
  splitSecret,
  combineShares,
  bigIntTo16ByteBuffer,
};
