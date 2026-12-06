import { Router } from 'express';
import { assets, assetCatalog, assetRequests, assetStats, findEmployee } from '../data/index.js';
import { uid, iso } from '../data/utils.js';

const router = Router();

router.get('/', (req, res) => {
  const emp = findEmployee(req.user.employeeId);
  res.json({
    assets,
    myAssets: assets.filter((a) => a.assignedToId === emp.id),
    catalog: assetCatalog,
    requests: assetRequests,
    myRequests: assetRequests.filter((r) => r.employeeId === emp.id),
    stats: assetStats,
    canManage: ['hr', 'admin', 'helpdesk'].includes(req.user.roleKey),
  });
});

router.get('/:id', (req, res) => {
  const asset = assets.find((a) => a.id === req.params.id);
  if (!asset) return res.status(404).json({ error: 'Not found' });
  res.json({ asset });
});

router.post('/requests', (req, res) => {
  const emp = findEmployee(req.user.employeeId);
  const { item, reason } = req.body || {};
  if (!item) return res.status(400).json({ error: 'Validation', message: 'Requested item is required.' });
  const request = {
    id: uid('areq'),
    employeeId: emp.id,
    employee: emp.name,
    item,
    reason: reason || '',
    status: 'Pending',
    requestedOn: iso(new Date()),
    approver: findEmployee(emp.managerId)?.name || 'IT Admin',
  };
  assetRequests.unshift(request);
  res.status(201).json({ request, message: 'Asset request submitted.' });
});

router.post('/requests/:id/decision', (req, res) => {
  const request = assetRequests.find((r) => r.id === req.params.id);
  if (!request) return res.status(404).json({ error: 'Not found' });
  const { decision } = req.body || {};
  request.status = decision === 'approve' ? 'Approved' : 'Rejected';
  res.json({ request, message: `Asset request ${request.status.toLowerCase()}.` });
});

router.post('/:id/assign', (req, res) => {
  const asset = assets.find((a) => a.id === req.params.id);
  if (!asset) return res.status(404).json({ error: 'Not found' });
  const { employeeId } = req.body || {};
  const emp = findEmployee(employeeId);
  if (!emp) return res.status(400).json({ error: 'Validation', message: 'Valid employee required.' });
  asset.assignedToId = emp.id;
  asset.assignedTo = emp.name;
  asset.status = 'Assigned';
  res.json({ asset, message: `Asset assigned to ${emp.name}.` });
});

router.post('/:id/return', (req, res) => {
  const asset = assets.find((a) => a.id === req.params.id);
  if (!asset) return res.status(404).json({ error: 'Not found' });
  asset.assignedToId = null;
  asset.assignedTo = null;
  asset.status = 'In stock';
  res.json({ asset, message: 'Asset returned to inventory.' });
});

export default router;
