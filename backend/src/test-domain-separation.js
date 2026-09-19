const crypto = require("crypto");
const { deriveKey, deriveSubkey, encrypt, decrypt } = require("./crypto");

async function runTest() {
  try {
    console.log("Starting Domain Separation Test...");

    const password = "mySecurePassword!";
    const salt = crypto.randomBytes(16);

    // 1. Derive K_master
    const kMaster = await deriveKey(password, salt);
    console.log("K_master derived (length):", kMaster.length);

    // 2. Deterministic Check
    const kKek1 = await deriveSubkey(kMaster, "lokr:kek:v1");
    const kKek2 = await deriveSubkey(kMaster, "lokr:kek:v1");
    if (kKek1.equals(kKek2)) {
      console.log("PASS - Deterministic derivation works");
    } else {
      console.log("FAIL - Deterministic derivation failed");
    }

    // 3. Domain Separation Check
    const kAuth = await deriveSubkey(kMaster, "lokr:auth:v1");
    if (!kKek1.equals(kAuth)) {
      console.log("PASS - Domain separation works");
    } else {
      console.log("FAIL - Domain separation failed");
    }

    // 4. End-to-End Envelope Encryption Round-Trip
    console.log("Testing end-to-end envelope encryption with derived K_kek...");
    
    // Setup
    const originalDek = crypto.randomBytes(16); // Must be 16 bytes!
    const { encryptedPayload: wrappedDek, iv: wrappedDekIv } = encrypt(originalDek.toString("base64"), kKek1);
    
    // Add Credential
    const credentialPlaintext = { password: "mySuperSecretSitePassword" };
    const { encryptedPayload: credPayload, iv: credIv } = encrypt(credentialPlaintext, originalDek);

    // Change Password
    const newPassword = "newPassword!";
    const newSalt = crypto.randomBytes(16);
    
    // Unwrap with old KEK
    const unwrappedDekBase64 = decrypt(wrappedDek, wrappedDekIv, kKek1);
    
    // Derive new K_master and new K_kek
    const newKMaster = await deriveKey(newPassword, newSalt);
    const newKek = await deriveSubkey(newKMaster, "lokr:kek:v1");
    
    // Re-wrap DEK
    const { encryptedPayload: newWrappedDek, iv: newWrappedDekIv } = encrypt(unwrappedDekBase64, newKek);

    // Recover DEK
    const recoveredKMaster = await deriveKey(newPassword, newSalt);
    const recoveredKKek = await deriveSubkey(recoveredKMaster, "lokr:kek:v1");
    const recoveredDekBase64 = decrypt(newWrappedDek, newWrappedDekIv, recoveredKKek);
    const recoveredDek = Buffer.from(recoveredDekBase64, "base64");
    
    // Decrypt Credential
    const decryptedCred = decrypt(credPayload, credIv, recoveredDek);
    if (decryptedCred.password === credentialPlaintext.password && originalDek.equals(recoveredDek)) {
      console.log("PASS - Envelope round-trip succeeded");
    } else {
      console.log("FAIL - Envelope round-trip failed");
    }

  } catch (err) {
    console.error("FAIL - Error occurred", err);
  }
}

runTest();
