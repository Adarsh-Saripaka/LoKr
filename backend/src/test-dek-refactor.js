const crypto = require("crypto");
const { deriveKey, deriveSubkey, encrypt, decrypt } = require("./crypto");

async function runTest() {
  try {
    console.log("Starting Envelope Encryption Test (DEK Refactor)...");

    // 1. Setup Vault
    const oldPassword = "oldPassword123";
    const oldSalt = crypto.randomBytes(16);
    
    // We now use K_auth for verification, replacing hashPassword
    const oldKMaster = await deriveKey(oldPassword, oldSalt);
    const oldKAuth = await deriveSubkey(oldKMaster, "lokr:auth:v1");
    const oldKek = await deriveSubkey(oldKMaster, "lokr:kek:v1");
    console.log("oldKek hex:", oldKek.toString('hex'));

    const originalDek = crypto.randomBytes(16); // Must be 16 bytes
    const { encryptedPayload: wrappedDek, iv: wrappedDekIv } = encrypt(originalDek, oldKek); // Wrap RAW DEK

    console.log("Vault setup complete. DEK wrapped with old KEK.");

    // 2. Add Credential
    const credentialPlaintext = { password: "mySuperSecretSitePassword" };
    const { encryptedPayload: credPayload, iv: credIv } = encrypt(credentialPlaintext, originalDek);

    console.log("Credential encrypted with DEK.");
    console.log("originalDek hex:", originalDek.toString('hex'));

    // 3. Change Master Password
    const newPassword = "newPassword456";
    // Decrypting raw DEK wrapped with KEK returns JSON parsed string if we passed base64, but we passed raw Buffer? 
    // Wait, encrypt() in crypto.js JSON.stringifies objects. 
    // Let's pass Buffer directly? Buffer is an object. `JSON.stringify(Buffer.from(...))` -> `{"type":"Buffer","data":[...]}`
    // Then decrypt parses it back to that. It's safer to use base64 for tests if we want raw buffers out easily without json digging.
    // Let's modify the test to use base64 strings for wrapping DEK, exactly like auth.js does.
    const originalDekBase64 = originalDek.toString("base64");
    const { encryptedPayload: wrappedDek2, iv: wrappedDekIv2 } = encrypt(originalDekBase64, oldKek);

    const unwrappedDekBase64 = decrypt(wrappedDek2, wrappedDekIv2, oldKek);
    
    const newSalt = crypto.randomBytes(16);
    const newKMaster = await deriveKey(newPassword, newSalt);
    const newKek = await deriveSubkey(newKMaster, "lokr:kek:v1");
    console.log("newKek hex:", newKek.toString('hex'));
    
    const { encryptedPayload: newWrappedDek, iv: newWrappedDekIv } = encrypt(unwrappedDekBase64, newKek);

    console.log("Master password changed. DEK re-wrapped with new KEK.");

    // 4. Verify Credential with new KEK flow
    const loginKMaster = await deriveKey(newPassword, newSalt);
    const loginKek = await deriveSubkey(loginKMaster, "lokr:kek:v1");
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
