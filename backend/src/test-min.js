const crypto = require("crypto");
const { encrypt, decrypt } = require("./crypto");

const originalDek = crypto.randomBytes(32);
const credentialPlaintext = { password: "test" };

const { encryptedPayload: credPayload, iv: credIv } = encrypt(credentialPlaintext, originalDek);

// Create a completely new Buffer instance with the same bytes
const recoveredDek = Buffer.from(originalDek.toString('hex'), 'hex');

console.log(originalDek.equals(recoveredDek)); // Should be true

try {
  const decryptedCred = decrypt(credPayload, credIv, recoveredDek);
  console.log("PASS", decryptedCred);
} catch(e) {
  console.log("FAIL", e);
}
