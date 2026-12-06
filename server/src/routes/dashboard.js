import { Router } from 'express';
import { buildDashboard } from '../services/dashboard.js';

const router = Router();

router.get('/', (req, res) => {
  const dashboard = buildDashboard(req.user);
  if (!dashboard) return res.status(404).json({ error: 'Not found', message: 'Employee not found.' });
  res.json(dashboard);
});

export default router;
