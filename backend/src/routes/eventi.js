// backend/src/routes/eventi.js
const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const requireAuth = require('../middleware/requireAuth');

const prisma = new PrismaClient();

// Helper: ricalcola ore svolte sommando durate eventi
async function aggiornaOreSvolte(corsoId) {
  const somma = await prisma.evento.aggregate({
    where: { corsoId },
    _sum: { durata: true },
  });
  const oreSv = somma._sum.durata ?? 0;
  const corso = await prisma.corso.findUnique({ where: { id: corsoId } });
  await prisma.corso.update({
    where: { id: corsoId },
    data: { oreSv: Math.min(oreSv, corso.oreTot) },
  });
}

// Lista eventi dell'utente
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const eventi = await prisma.evento.findMany({
      where: { userId: req.user.id },
      orderBy: { data: 'asc' },
      include: { corso: { select: { commessa: true, nome: true, cliente: true } } },
    });
    res.json(eventi);
  } catch (err) { next(err); }
});

// Crea evento
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { corsoId, titolo, data, durata, note } = req.body;
    if (!corsoId || !titolo || !data) {
      return res.status(400).json({ error: 'Campi obbligatori mancanti' });
    }
    const corso = await prisma.corso.findFirst({ where: { id: parseInt(corsoId), userId: req.user.id } });
    if (!corso) return res.status(404).json({ error: 'Corso non trovato' });

    const evento = await prisma.evento.create({
      data: {
        userId:  req.user.id,
        corsoId: parseInt(corsoId),
        titolo,
        data,
        durata: parseFloat(durata ?? 2),
        note,
      },
      include: { corso: { select: { commessa: true, nome: true, cliente: true } } },
    });

    await aggiornaOreSvolte(parseInt(corsoId));
    res.status(201).json(evento);
  } catch (err) { next(err); }
});

// Aggiorna evento
router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const existing = await prisma.evento.findFirst({ where: { id, userId: req.user.id } });
    if (!existing) return res.status(404).json({ error: 'Evento non trovato' });

    const { titolo, data, durata, note } = req.body;
    const evento = await prisma.evento.update({
      where: { id },
      data: {
        titolo:  titolo  ?? existing.titolo,
        data:    data    ?? existing.data,
        durata:  durata  != null ? parseFloat(durata) : existing.durata,
        note:    note    ?? existing.note,
      },
      include: { corso: { select: { commessa: true, nome: true, cliente: true } } },
    });

    await aggiornaOreSvolte(existing.corsoId);
    res.json(evento);
  } catch (err) { next(err); }
});

// Elimina evento
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const existing = await prisma.evento.findFirst({ where: { id, userId: req.user.id } });
    if (!existing) return res.status(404).json({ error: 'Evento non trovato' });

    await prisma.evento.delete({ where: { id } });
    await aggiornaOreSvolte(existing.corsoId);
    res.json({ ok: true });
  } catch (err) { next(err); }
});

module.exports = router;
