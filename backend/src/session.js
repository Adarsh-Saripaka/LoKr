const crypto = require("crypto");

const TIMEOUT_MS = (parseInt(process.env.SESSION_TIMEOUT_MINUTES, 10) || 15) * 60 * 1000;
const sessions = new Map();

function createSession(userId, dek, kMac) {
  const sessionId = crypto.randomBytes(32).toString("hex");
  sessions.set(sessionId, {
    userId,
    dek,
    kMac,
    expiresAt: Date.now() + TIMEOUT_MS,
  });
  return sessionId;
}

function getSession(sessionId) {
  if (!sessionId || !sessions.has(sessionId)) return null;

  const session = sessions.get(sessionId);
  if (Date.now() > session.expiresAt) {
    sessions.delete(sessionId);
    return null;
  }

  session.expiresAt = Date.now() + TIMEOUT_MS; // Sliding window reset
  return session;
}

function destroySession(sessionId) {
  if (sessionId) sessions.delete(sessionId);
}

module.exports = { createSession, getSession, destroySession };