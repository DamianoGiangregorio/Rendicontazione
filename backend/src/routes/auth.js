// backend/src/routes/auth.js
const router = require('express').Router();
const passport = require('passport');

// Avvia il flusso OAuth Google
// Richiede scope calendar per sincronizzare gli eventi
router.get('/google', passport.authenticate('google', {
  scope: [
    'profile',
    'email',
    'https://www.googleapis.com/auth/calendar',
  ],
  accessType: 'offline',   // ottiene il refresh token
  prompt: 'consent',       // forza il consenso per avere sempre il refresh token
}));

// Callback dopo il login Google
router.get('/google/callback',
  passport.authenticate('google', {
    failureRedirect: `${process.env.FRONTEND_URL}/?error=auth_failed`,
  }),
  (_req, res) => {
    res.redirect(`${process.env.FRONTEND_URL}/dashboard`);
  }
);

// Dati utente corrente
router.get('/me', (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ user: null });
  }
  const { id, email, name, picture } = req.user;
  res.json({ user: { id, email, name, picture } });
});

// Logout
router.post('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.session.destroy(() => {
      res.clearCookie('connect.sid');
      res.json({ ok: true });
    });
  });
});

module.exports = router;
