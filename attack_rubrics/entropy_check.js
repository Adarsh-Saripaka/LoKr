#!/usr/bin/env node
// entropy-check.js — quantifies "does this look like random ciphertext or
// structured data" using Shannon entropy, in bits per byte (max = 8.0).
//
// Properly encrypted data (AES-GCM, ASCON, etc.) sits at ~7.9-8.0 bits/byte —
// statistically indistinguishable from random. Plaintext, base64, or any
// structured encoding sits meaningfully lower (English text: ~4.0-4.5,
// base64: ~6.0, JSON: ~4.5-5.5).
//
// USAGE:
//   In Wireshark: click the field in the PostgreSQL parameter tree
//   (e.g. Parameter[2], the encrypted_payload) -> right-click -> Copy ->
//   ...as Hex Stream. Paste that hex string as the argument below.
//
//   node entropy-check.js <hex-string> [label]
//   node entropy-check.js <hex-string-ciphertext> <hex-string-plaintext-for-contrast>

function shannonEntropy(bytes) {
  const freq = new Array(256).fill(0);
  for (const b of bytes) freq[b]++;

  let entropy = 0;
  for (const count of freq) {
    if (count === 0) continue;
    const p = count / bytes.length;
    entropy -= p * Math.log2(p);
  }
  return entropy;
}

function analyze(hexString, label) {
  const clean = hexString.replace(/[^0-9a-fA-F]/g, "");
  if (clean.length % 2 !== 0 || clean.length === 0) {
    console.error(`Invalid hex string for "${label}"`);
    return;
  }
  const bytes = Buffer.from(clean, "hex");
  const entropy = shannonEntropy(bytes);

  // With N bytes, entropy can never exceed log2(min(256, N)) — a small sample
  // can't reach 8.0 bits/byte even if the source is perfectly random. Compare
  // against that ceiling, not against 8.0 directly, or a short ciphertext
  // blob will look artificially "weak."
  const ceiling = Math.log2(Math.min(256, bytes.length));
  const ratio = entropy / ceiling;

  const verdict =
    ratio >= 0.9
      ? "consistent with random/encrypted data (near the ceiling for this sample size)"
      : ratio >= 0.65
      ? "somewhat structured — inconclusive at this sample size, capture a longer run"
      : "consistent with structured text/plaintext";

  console.log(`\n--- ${label} ---`);
  console.log(`  Length:          ${bytes.length} bytes`);
  console.log(`  Entropy:         ${entropy.toFixed(3)} bits/byte`);
  console.log(`  Ceiling for N=${bytes.length}: ${ceiling.toFixed(3)} bits/byte (theoretical max for this sample size)`);
  console.log(`  Ratio to ceiling: ${(ratio * 100).toFixed(1)}%`);
  console.log(`  Verdict: ${verdict}`);
  if (bytes.length < 200) {
    console.log(`  Note: sample is small — for a rigorous claim, capture 3-5 add-credential`);
    console.log(`        actions and concatenate their ciphertext bytes into one longer sample.`);
  }
}

const [, , hex1, hex2] = process.argv;

if (!hex1) {
  console.log("Usage: node entropy-check.js <hex-string> [second-hex-string-to-compare]");
  process.exit(1);
}

analyze(hex1, "Sample A");
if (hex2) analyze(hex2, "Sample B");