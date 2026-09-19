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

function splitSecret(secretBigInt, threshold = 2, totalShares = 3) {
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

  const shares = moduli.map((m, idx) => ({
    index: idx,
    modulus: m.toString(),
    residue: (y % m).toString(),
  }));

  return { m0: m0.toString(), shares };
}

function combineShares(shares, m0Input, threshold = 2) {
  if (!Array.isArray(shares) || shares.length < threshold) {
    throw new Error(`At least ${threshold} shares required`);
  }

  const m0 = typeof m0Input === "bigint" ? m0Input : BigInt(m0Input);
  const selectedShares = shares.slice(0, threshold);
  const residues = selectedShares.map((s) => BigInt(s.residue));
  const moduli = selectedShares.map((s) => BigInt(s.modulus));

  const y = crtCombine(residues, moduli);
  return y % m0;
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
