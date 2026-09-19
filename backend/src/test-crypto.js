const crypto = require("crypto");
const { deriveKey, deriveSubkey, encrypt, decrypt } = require("./crypto");

async function runTest() {
  try {
    const password = "mySuperSecretPassword";
    const salt = crypto.randomBytes(16);
    
    // 1. Derive K_master and 16-byte purpose-specific subkey
    const kMaster = await deriveKey(password, salt);
    const key = await deriveSubkey(kMaster, "lokr:test:v1");
    
    // 2. Encrypt sample JSON object
    const originalObject = { username: "admin", vaultData: "superSecret123" };
    const { encryptedPayload, iv } = encrypt(originalObject, key);
    
    // 3. Decrypt it back
    const decryptedObject = decrypt(encryptedPayload, iv, key);
    
    // 4. Assert
    if (JSON.stringify(originalObject) === JSON.stringify(decryptedObject)) {
      console.log("PASS");
    } else {
      console.log("FAIL - Data mismatch");
      console.error("Expected:", originalObject);
      console.error("Got:", decryptedObject);
    }
  } catch (error) {
    console.log("FAIL - Exception thrown");
    console.error(error);
  }
}

runTest();
