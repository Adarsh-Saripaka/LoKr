const crypto = require("crypto");
const JsAscon = require("js-ascon");

const key32 = crypto.randomBytes(32);
const key16 = crypto.randomBytes(16);
const nonce = crypto.randomBytes(16);

try {
  JsAscon.encrypt(key16, nonce, "", "hello");
  console.log("key16 works");
} catch(e) { console.error("key16 failed", e.message); }

try {
  JsAscon.encrypt(key32, nonce, "", "hello");
  console.log("key32 works");
} catch(e) { console.error("key32 failed", e.message); }
