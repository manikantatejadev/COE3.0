import { Router } from 'express';
import { buildInbox, applyDecision } from '../services/inbox.js';

const router = Router();

router.get('/', (req, res) => {
  const items = buildInbox(req.user);
  const byModule = items.reduce((acc, i) => {
    acc[i.module] = (acc[i.module] || 0) + 1;
    return acc;
  }, {});
  res.json({
    items,
    counts: {
      total: items.length,
      approvals: items.filter((i) => i.kind === 'approval').length,
      tasks: items.filter((i) => i.kind === 'task').length,
      reviews: items.filter((i) => i.kind === 'review').length,
      byModule,
    },
  });
});

router.get('/count', (req, res) => {
  const items = buildInbox(req.user);
  res.json({ count: items.length, approvals: items.filter((i) => i.kind === 'approval').length });
});

router.post('/:id/decision', (req, res) => {
  const { decision, note } = req.body || {};
  if (!['approve', 'reject', 'return'].includes(decision)) {
    return res.status(400).json({ error: 'Validation', message: 'Decision must be approve, reject or return.' });
  }
  const result = applyDecision(req.user, req.params.id, decision, note);
  if (!result) return res.status(404).json({ error: 'Not found', message: 'This inbox item no longer exists.' });
  res.json({ ...result, message: `Item ${result.status.toLowerCase()}.` });
});

export default router;
