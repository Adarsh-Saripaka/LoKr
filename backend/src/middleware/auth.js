const { getSession } = require("../session");

function requireAuth(req, res, next) {
  const sessionId = req.cookies.lokr_session;
  const session = getSession(sessionId);

  if (!session) {
    return res.status(401).json({ error: "Vault locked or session expired" });
  }

  req.user = { id: session.userId };
  req.derivedKey = session.derivedKey;
  next();
}

module.exports = { requireAuth };