// backend/src/routes/fatture.js
const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const requireAuth = require('../middleware/requireAuth');

const prisma = new PrismaClient();

// Helper: ricalcola fatturato del corso sommando fatture pagate
async function aggiorniFatturatoCOrso(corsoId) {
  const pagate = await prisma.fattura.aggregate({
    where: { corsoId, stato: 'pagata' },
    _sum: { importo: true },
  });
  await prisma.corso.update({
    where: { id: corsoId },
    data: { fatturato: pagate._sum.importo ?? 0 },
  });
}

// Lista fatture dell'utente (con info corso)
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const fatture = await prisma.fattura.findMany({
      where: { userId: req.user.id },
      orderBy: { data: 'desc' },
      include: { corso: { select: { commessa: true, nome: true, cliente: true } } },
    });
    res.json(fatture);
  } catch (err) { next(err); }
});

// Crea fattura
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { corsoId, numero, data, importo, stato, note } = req.body;
    if (!corsoId || !numero || !importo) {
      return res.status(400).json({ error: 'Campi obbligatori mancanti' });
    }
    // Verifica che il corso appartenga all'utente
    const corso = await prisma.corso.findFirst({ where: { id: parseInt(corsoId), userId: req.user.id } });
    if (!corso) return res.status(404).json({ error: 'Corso non trovato' });

    const fattura = await prisma.fattura.create({
      data: {
        userId:  req.user.id,
        corsoId: parseInt(corsoId),
        numero,
        data:    data || new Date().toISOString().slice(0, 10),
        importo: parseFloat(importo),
        stato:   stato || 'in_attesa',
        note,
      },
      include: { corso: { select: { commessa: true, nome: true, cliente: true } } },
    });

    // Aggiorna fatturato del corso
    await aggiorniFatturatoCOrso(parseInt(corsoId));

    res.status(201).json(fattura);
  } catch (err) { next(err); }
});

// Aggiorna fattura (es. cambio stato in "pagata")
router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const existing = await prisma.fattura.findFirst({ where: { id, userId: req.user.id } });
    if (!existing) return res.status(404).json({ error: 'Fattura non trovata' });

    const { numero, data, importo, stato, note } = req.body;
    const fattura = await prisma.fattura.update({
      where: { id },
      data: {
        numero:  numero  ?? existing.numero,
        data:    data    ?? existing.data,
        importo: importo != null ? parseFloat(importo) : existing.importo,
        stato:   stato   ?? existing.stato,
        note:    note    ?? existing.note,
      },
      include: { corso: { select: { commessa: true, nome: true, cliente: true } } },
    });

    await aggiorniFatturatoCOrso(existing.corsoId);
    res.json(fattura);
  } catch (err) { next(err); }
});

// Elimina fattura
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const existing = await prisma.fattura.findFirst({ where: { id, userId: req.user.id } });
    if (!existing) return res.status(404).json({ error: 'Fattura non trovata' });

    await prisma.fattura.delete({ where: { id } });
    await aggiorniFatturatoCOrso(existing.corsoId);
    res.json({ ok: true });
  } catch (err) { next(err); }
});

module.exports = router;
