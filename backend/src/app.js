// backend/src/app.js
require('dotenv').config();
const express = require('express');
const session = require('express-session');
const SQLiteStore = require('connect-sqlite3')(session);
const passport = require('passport');
const cors = require('cors');

require('./passport'); // configura Google OAuth

const authRoutes    = require('./routes/auth');
const corsiRoutes   = require('./routes/corsi');
const fattureRoutes = require('./routes/fatture');
const eventiRoutes  = require('./routes/eventi');
const calendarRoutes = require('./routes/calendar');

const app = express();

// ── CORS ─────────────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

// ── Body parsing ──────────────────────────────────────────────────────────────
app.use(express.json());

// ── Session ───────────────────────────────────────────────────────────────────
app.use(session({
  store: new SQLiteStore({ db: 'sessions.db', dir: './prisma' }),
  secret: process.env.SESSION_SECRET || 'dev-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 giorni
  },
}));

// ── Passport ──────────────────────────────────────────────────────────────────
app.use(passport.initialize());
app.use(passport.session());

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/auth',     authRoutes);
app.use('/api/corsi',   corsiRoutes);
app.use('/api/fatture', fattureRoutes);
app.use('/api/eventi',  eventiRoutes);
app.use('/api/calendar', calendarRoutes);

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ ok: true }));

// ── Error handler ─────────────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Errore interno' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Backend in ascolto su http://localhost:${PORT}`));
