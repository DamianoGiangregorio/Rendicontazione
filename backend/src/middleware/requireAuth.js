// backend/src/middleware/requireAuth.js

function requireAuth(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.status(401).json({ error: 'Non autenticato. Accedi con Google.' });
}

module.exports = requireAuth;
