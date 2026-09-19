// Vault encryption: ASCON-128a (NIST SP 800-232), replacing AES-256-GCM.
// Master password KDF: Argon2id → 32-byte K_master.
// All subkeys (K_KEK, K_auth) derived via BLAKE3 keyed mode with domain context strings.
const crypto = require("crypto");
const argon2 = require("argon2");
const JsAscon = require("js-ascon");

const NONCE_LENGTH = 16;
const KMASTER_LENGTH = 32; // Argon2id output: 256-bit K_master seed
const SUBKEY_LENGTH = 16;  // BLAKE3 subkey output: 128-bit, matches ASCON-128a key size

// Derives K_master: 32-byte raw key from master password via Argon2id.
// Output is NOT used directly for encryption — use deriveSubkey() to get purpose-specific keys.
async function deriveKey(masterPassword, salt) {
  return await argon2.hash(masterPassword, {
    type: argon2.argon2id,
    salt: salt,
    hashLength: KMASTER_LENGTH,
    raw: true,
    memoryCost: 262144,
    timeCost: 4,
    parallelism: 2,
  });
}

// Derives a purpose-specific subkey from K_master via BLAKE3 keyed mode.
// contextString must be unique per purpose (e.g. "lokr:kek:v1", "lokr:auth:v1", "lokr:mac:v1").
// Returns 16 bytes for ASCON subkeys, or 32 bytes for BLAKE3 keyed MAC.
// Throws if masterKey is not exactly 32 bytes — hash-wasm gives unhelpful errors otherwise.
async function deriveSubkey(masterKey, contextString, subkeyLength = (contextString === "lokr:mac:v1" ? 32 : SUBKEY_LENGTH)) {
  if (!Buffer.isBuffer(masterKey) || masterKey.length !== KMASTER_LENGTH) {
    throw new Error(`masterKey must be exactly a ${KMASTER_LENGTH}-byte Buffer, got ${masterKey?.length}`);
  }
  const { blake3 } = require("hash-wasm");
  // blake3(message, outputBits, key) — key must be raw 32-byte Buffer
  const hex = await blake3(contextString, subkeyLength * 8, masterKey);
  return Buffer.from(hex, "hex");
}

// hashPassword / verifyPassword are intentionally removed.
// The login verifier is now K_auth = deriveSubkey(K_master, "lokr:auth:v1"),
// stored as a hex string. No Argon2 encoded string is stored for verification —
// Argon2 is used only for deriveKey (K_master derivation).

function encrypt(data, key) {
  if (!Buffer.isBuffer(key) || key.length !== SUBKEY_LENGTH) {
    throw new Error(`encrypt: key must be exactly ${SUBKEY_LENGTH} bytes, got ${key?.length}`);
  }
  const nonce = crypto.randomBytes(NONCE_LENGTH);
  const payloadString = typeof data === "object" ? JSON.stringify(data) : String(data);
  // Clone into fresh Uint8Arrays — js-ascon mutates its inputs internally
  const asconKey   = Uint8Array.from(key);
  const asconNonce = Uint8Array.from(nonce);

  const ciphertextByteArray = JsAscon.encrypt(asconKey, asconNonce, "", payloadString);
  return {
    encryptedPayload: Buffer.from(ciphertextByteArray),
    iv: nonce,
  };
}

function decrypt(encryptedPayload, iv, key) {
  if (!Buffer.isBuffer(key) || key.length !== SUBKEY_LENGTH) {
    throw new Error(`decrypt: key must be exactly ${SUBKEY_LENGTH} bytes, got ${key?.length}`);
  }
  // Clone into fresh Uint8Arrays — js-ascon mutates its inputs internally
  const asconKey     = Uint8Array.from(key);
  const asconIv      = Uint8Array.from(iv);
  const asconPayload = Uint8Array.from(encryptedPayload);

  const decryptedBytes = JsAscon.decrypt(asconKey, asconIv, "", asconPayload);
  if (!decryptedBytes) {
    throw new Error("Decryption failed — ciphertext is corrupt or key/nonce is wrong");
  }
  const decodedStr = Buffer.from(decryptedBytes).toString("utf8");
  try {
    return JSON.parse(decodedStr);
  } catch {
    return decodedStr;
  }
}

module.exports = {
  deriveKey,
  deriveSubkey,
  encrypt,
  decrypt,
};