const crypto = require("crypto");
const argon2 = require("argon2");

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12; // 96 bits for GCM
const KEY_LENGTH = 32; // 256 bits
const TAG_LENGTH = 16; // 128-bit authentication tag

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
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  const payloadString = typeof data === "object" ? JSON.stringify(data) : String(data);
  const encrypted = Buffer.concat([cipher.update(payloadString, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();

  // Concatenate ciphertext + tag into one payload
  const combinedPayload = Buffer.concat([encrypted, authTag]);

  return {
    encryptedPayload: combinedPayload,
    iv: iv,
  };
}

function decrypt(encryptedPayload, iv, key) {
  const authTag = encryptedPayload.subarray(encryptedPayload.length - TAG_LENGTH);
  const ciphertext = encryptedPayload.subarray(0, encryptedPayload.length - TAG_LENGTH);

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  const decodedStr = decrypted.toString("utf8");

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