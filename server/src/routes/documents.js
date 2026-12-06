import { Router } from 'express';
import { policies, myDocuments, letters, documentStats } from '../data/index.js';

const router = Router();

router.get('/', (req, res) => {
  res.json({
    policies,
    myDocuments,
    letters,
    stats: documentStats,
    categories: [...new Set(policies.map((p) => p.category))],
    documentCategories: [...new Set(myDocuments.map((d) => d.category))],
  });
});

router.get('/policies/:id', (req, res) => {
  const policy = policies.find((p) => p.id === req.params.id);
  if (!policy) return res.status(404).json({ error: 'Not found' });
  res.json({ policy });
});

router.post('/policies/:id/acknowledge', (req, res) => {
  const policy = policies.find((p) => p.id === req.params.id);
  if (!policy) return res.status(404).json({ error: 'Not found' });
  policy.acknowledged = Math.min(policy.total, policy.acknowledged + 1);
  policy.acknowledgedBy = [...(policy.acknowledgedBy || []), req.user.employeeId];
  res.json({ policy, message: `You acknowledged ${policy.name}.` });
});

router.post('/upload', (req, res) => {
  const { name, category } = req.body || {};
  if (!name) return res.status(400).json({ error: 'Validation', message: 'Document name is required.' });
  const doc = {
    id: `doc-${Date.now()}`,
    name,
    category: category || 'Other',
    uploadedOn: new Date().toISOString().slice(0, 10),
    expiry: null,
    verified: false,
    size: '128 KB',
    type: 'PDF',
  };
  myDocuments.unshift(doc);
  res.status(201).json({ document: doc, message: 'Document uploaded for verification.' });
});

router.get('/letters', (req, res) => {
  res.json({ letters });
});

export default router;
