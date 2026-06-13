// backend/src/routes/corsi.js
const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const requireAuth = require('../middleware/requireAuth');

const prisma = new PrismaClient();

// Tutti i corsi dell'utente
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const corsi = await prisma.corso.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { fatture: true, eventi: true } },
      },
    });
    // Aggiungi campo calcolato "totale"
    const result = corsi.map(c => ({
      ...c,
      totale: c.oreTot * c.tariffa,
      daFatturare: c.oreTot * c.tariffa - c.fatturato,
    }));
    res.json(result);
  } catch (err) { next(err); }
});

// Crea corso
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { commessa, cliente, nome, oreTot, oreSv, tariffa, fatturato, stato, note } = req.body;
    if (!commessa || !nome || !oreTot || !tariffa) {
      return res.status(400).json({ error: 'Campi obbligatori mancanti' });
    }
    const corso = await prisma.corso.create({
      data: {
        userId: req.user.id,
        commessa,
        cliente: cliente || '',
        nome,
        oreTot: parseFloat(oreTot),
        oreSv: parseFloat(oreSv ?? 0),
        tariffa: parseFloat(tariffa),
        fatturato: parseFloat(fatturato ?? 0),
        stato: stato || 'aperto',
        note,
      },
    });
    res.status(201).json({ ...corso, totale: corso.oreTot * corso.tariffa, daFatturare: corso.oreTot * corso.tariffa - corso.fatturato });
  } catch (err) { next(err); }
});

// Aggiorna corso
router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const existing = await prisma.corso.findFirst({ where: { id, userId: req.user.id } });
    if (!existing) return res.status(404).json({ error: 'Corso non trovato' });

    const { commessa, cliente, nome, oreTot, oreSv, tariffa, fatturato, stato, note } = req.body;
    const corso = await prisma.corso.update({
      where: { id },
      data: {
        commessa:  commessa  ?? existing.commessa,
        cliente:   cliente   ?? existing.cliente,
        nome:      nome      ?? existing.nome,
        oreTot:    oreTot    != null ? parseFloat(oreTot)    : existing.oreTot,
        oreSv:     oreSv     != null ? parseFloat(oreSv)     : existing.oreSv,
        tariffa:   tariffa   != null ? parseFloat(tariffa)   : existing.tariffa,
        fatturato: fatturato != null ? parseFloat(fatturato) : existing.fatturato,
        stato:     stato     ?? existing.stato,
        note:      note      ?? existing.note,
      },
    });
    res.json({ ...corso, totale: corso.oreTot * corso.tariffa, daFatturare: corso.oreTot * corso.tariffa - corso.fatturato });
  } catch (err) { next(err); }
});

// Elimina corso
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const existing = await prisma.corso.findFirst({ where: { id, userId: req.user.id } });
    if (!existing) return res.status(404).json({ error: 'Corso non trovato' });
    await prisma.corso.delete({ where: { id } });
    res.json({ ok: true });
  } catch (err) { next(err); }
});

module.exports = router;
