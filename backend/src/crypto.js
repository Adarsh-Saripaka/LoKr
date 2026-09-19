// Vault encryption: ASCON-128a (NIST SP 800-232), replacing AES-256-GCM. Master password KDF: Argon2id (unchanged).
const crypto = require("crypto");
const argon2 = require("argon2");
const JsAscon = require("js-ascon");

const NONCE_LENGTH = 16; 
const KEY_LENGTH = 32; // Kept at 32 for deriveKey compatibility

async function deriveKey(masterPassword, salt) {
  return await argon2.hash(masterPassword, {
    type: argon2.argon2id,
    salt: salt,
    hashLength: KEY_LENGTH,
    raw: true,
  });
}

async function hashPassword(masterPassword, salt) {
  return await argon2.hash(masterPassword, {
    type: argon2.argon2id,
    salt: salt,
  });
}

async function verifyPassword(hash, masterPassword) {
  return await argon2.verify(hash, masterPassword);
}

function encrypt(data, key) {
  const nonce = crypto.randomBytes(NONCE_LENGTH);
  const payloadString = typeof data === "object" ? JSON.stringify(data) : String(data);
  const asconKey = Uint8Array.from(key.subarray(0, 16));
  const asconNonce = Uint8Array.from(nonce);
  
  const ciphertextByteArray = JsAscon.encrypt(asconKey, asconNonce, "", payloadString);
  const encryptedPayload = Buffer.from(ciphertextByteArray);

  return {
    encryptedPayload: encryptedPayload,
    iv: nonce,
  };
}

function decrypt(encryptedPayload, iv, key) {
  const asconKey = Uint8Array.from(key.subarray(0, 16));
  const asconIv = Uint8Array.from(iv);
  const asconPayload = Uint8Array.from(encryptedPayload);
  
  const decryptedBytes = JsAscon.decrypt(asconKey, asconIv, "", asconPayload);
  if (!decryptedBytes) {
      throw new Error("Decryption failed");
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
  hashPassword,
  verifyPassword,
  encrypt,
  decrypt,
};