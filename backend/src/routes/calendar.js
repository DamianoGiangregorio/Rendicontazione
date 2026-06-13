// backend/src/routes/calendar.js
const router = require('express').Router();
const { google } = require('googleapis');
const { PrismaClient } = require('@prisma/client');
const requireAuth = require('../middleware/requireAuth');

const prisma = new PrismaClient();

// Crea un client OAuth2 con i token dell'utente corrente
function getOAuth2Client(user) {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
  oauth2Client.setCredentials({
    access_token:  user.accessToken,
    refresh_token: user.refreshToken,
  });
  return oauth2Client;
}

// POST /api/calendar/sync
// Sincronizza tutti gli eventi non ancora sincronizzati su Google Calendar
router.post('/sync', requireAuth, async (req, res, next) => {
  try {
    const user = req.user;
    if (!user.refreshToken) {
      return res.status(400).json({
        error: 'Token Google Calendar non disponibile. Esegui nuovamente il login.'
      });
    }

    const auth = getOAuth2Client(user);
    const calendar = google.calendar({ version: 'v3', auth });

    // Prendi gli eventi non sincronizzati
    const eventi = await prisma.evento.findMany({
      where: { userId: user.id, googleEventId: null },
      include: { corso: true },
    });

    const risultati = [];
    for (const evento of eventi) {
      try {
        // Costruisce la data/ora (assume giornata intera se non c'è ora)
        const startDate = evento.data; // formato "YYYY-MM-DD"
        const startDateTime = new Date(`${startDate}T09:00:00`);
        const endDateTime   = new Date(startDateTime.getTime() + evento.durata * 3600 * 1000);

        const gcalEvent = {
          summary:     `${evento.titolo}`,
          description: [
            `Corso: ${evento.corso.nome}`,
            `Cliente: ${evento.corso.cliente}`,
            `Commessa: ${evento.corso.commessa}`,
            evento.note ? `Note: ${evento.note}` : '',
          ].filter(Boolean).join('\n'),
          start: { dateTime: startDateTime.toISOString(), timeZone: 'Europe/Rome' },
          end:   { dateTime: endDateTime.toISOString(),   timeZone: 'Europe/Rome' },
          colorId: '1', // blu
        };

        const response = await calendar.events.insert({
          calendarId: 'primary',
          resource:   gcalEvent,
        });

        // Salva l'ID evento Google nel DB
        await prisma.evento.update({
          where: { id: evento.id },
          data:  { googleEventId: response.data.id, syncedAt: new Date() },
        });

        risultati.push({ id: evento.id, titolo: evento.titolo, gcalId: response.data.id, ok: true });
      } catch (evErr) {
        risultati.push({ id: evento.id, titolo: evento.titolo, ok: false, error: evErr.message });
      }
    }

    res.json({
      sincronizzati: risultati.filter(r => r.ok).length,
      errori:        risultati.filter(r => !r.ok).length,
      dettaglio:     risultati,
    });
  } catch (err) { next(err); }
});

// DELETE /api/calendar/event/:id
// Rimuove un evento da Google Calendar e resetta googleEventId
router.delete('/event/:id', requireAuth, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const evento = await prisma.evento.findFirst({ where: { id, userId: req.user.id } });
    if (!evento) return res.status(404).json({ error: 'Evento non trovato' });
    if (!evento.googleEventId) return res.status(400).json({ error: 'Evento non sincronizzato' });

    const auth = getOAuth2Client(req.user);
    const calendar = google.calendar({ version: 'v3', auth });

    await calendar.events.delete({ calendarId: 'primary', eventId: evento.googleEventId });
    await prisma.evento.update({ where: { id }, data: { googleEventId: null, syncedAt: null } });

    res.json({ ok: true });
  } catch (err) { next(err); }
});

module.exports = router;
