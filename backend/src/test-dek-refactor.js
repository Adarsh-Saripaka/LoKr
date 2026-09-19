const crypto = require("crypto");
const { hashPassword, verifyPassword, deriveKey, encrypt, decrypt } = require("./crypto");

async function runTest() {
  try {
    console.log("Starting Envelope Encryption Test...");

    // 1. Setup Vault
    const oldPassword = "oldPassword123";
    const oldSalt = crypto.randomBytes(16);
    const oldPasswordHash = await hashPassword(oldPassword, oldSalt);
    const oldKek = await deriveKey(oldPassword, oldSalt);
    console.log("oldKek hex:", oldKek.toString('hex'));

    const originalDek = crypto.randomBytes(32);
    const { encryptedPayload: wrappedDek, iv: wrappedDekIv } = encrypt(originalDek.toString("base64"), oldKek);

    console.log("Vault setup complete. DEK wrapped with old KEK.");

    // 2. Add Credential
    const credentialPlaintext = { password: "mySuperSecretSitePassword" };
    const { encryptedPayload: credPayload, iv: credIv } = encrypt(credentialPlaintext, originalDek);

    console.log("Credential encrypted with DEK.");
    console.log("originalDek hex:", originalDek.toString('hex'));

    // 3. Change Master Password
    const newPassword = "newPassword456";
    const unwrappedDekBase64 = decrypt(wrappedDek, wrappedDekIv, oldKek);
    const newSalt = crypto.randomBytes(16);
    const newKek = await deriveKey(newPassword, newSalt);
    console.log("newKek hex:", newKek.toString('hex'));
    const { encryptedPayload: newWrappedDek, iv: newWrappedDekIv } = encrypt(unwrappedDekBase64, newKek);

    console.log("Master password changed. DEK re-wrapped with new KEK.");

    // 4. Verify Credential with new KEK flow
    const loginKek = await deriveKey(newPassword, newSalt);
    const recoveredDekBase64 = decrypt(newWrappedDek, newWrappedDekIv, loginKek);
    const recoveredDek = Buffer.from(recoveredDekBase64, "base64");

    console.log("recoveredDek hex:", recoveredDek.toString('hex'));

    if (recoveredDek.toString("hex") !== originalDek.toString("hex")) {
       throw new Error("Recovered DEK does not match original DEK!");
    }

    try {
      console.log("Attempting to decrypt credential...");
      const decryptedCred = decrypt(credPayload, credIv, recoveredDek);
      if (decryptedCred.password === credentialPlaintext.password) {
        console.log("PASS");
      } else {
        console.log("FAIL - Decrypted credential does not match");
      }
    } catch(e) {
      console.log("FAIL - Decryption threw an error:", e);
    }

  } catch (err) {
    console.log("FAIL - Error occurred in main try block");
    console.error(err);
  }
}

runTest();
