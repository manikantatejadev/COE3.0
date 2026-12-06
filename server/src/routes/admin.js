import { Router } from 'express';
import {
  companySettings, roleCatalog, permissionModules, permissionMatrix, workflowDefinitions,
  integrations, auditLogs, jobQueue, employees, demoAccounts,
} from '../data/index.js';
import { findEmployee } from '../data/index.js';
import { requirePermission } from '../middleware/auth.js';

const router = Router();

router.get('/', (req, res) => {
  const isAdmin = ['admin', 'hr', 'exec'].includes(req.user.roleKey);
  if (!isAdmin) {
    return res.status(403).json({ error: 'Forbidden', message: 'Settings are restricted to administrators.' });
  }
  res.json({
    company: companySettings,
    roles: roleCatalog.map((r) => ({
      ...r,
      members: employees.filter((e) => e.role === r.id).length,
      permissions: permissionMatrix[r.id],
    })),
    permissionModules,
    permissionMatrix,
    workflows: workflowDefinitions,
    integrations,
    auditLogs,
    jobQueue,
    stats: {
      users: employees.length,
      roles: roleCatalog.length,
      integrationsConnected: integrations.filter((i) => i.status === 'Connected').length,
      integrationsAvailable: integrations.filter((i) => i.status === 'Available').length,
      auditEvents: auditLogs.length,
      failedJobs: jobQueue.filter((j) => j.status === 'Failed').length,
      storageUsed: '2.4 GB',
      storageLimit: '10 GB',
      uptime: '99.98%',
    },
    admins: demoAccounts.filter((a) => ['Super Admin', 'HR Admin'].includes(a.role)),
  });
});

router.patch('/', requirePermission('Settings', 'administer'), (req, res) => {
  Object.assign(companySettings, req.body || {});
  res.json({ company: companySettings, message: 'Company settings saved.' });
});

router.post('/integrations/:id/toggle', requirePermission('Settings', 'administer'), (req, res) => {
  const integration = integrations.find((i) => i.id === req.params.id);
  if (!integration) return res.status(404).json({ error: 'Not found' });
  integration.status = integration.status === 'Connected' ? 'Available' : 'Connected';
  integration.lastSync = integration.status === 'Connected' ? 'just now' : null;
  res.json({ integration, message: `${integration.name} ${integration.status === 'Connected' ? 'connected' : 'disconnected'}.` });
});

router.get('/audit', (req, res) => {
  const { module: mod, severity, search = '' } = req.query;
  const q = String(search).toLowerCase();
  const logs = auditLogs.filter((l) =>
    (!mod || l.module === mod) &&
    (!severity || l.severity === severity) &&
    (!q || [l.actor, l.action, l.entity, l.module].join(' ').toLowerCase().includes(q))
  );
  res.json({
    logs,
    modules: [...new Set(auditLogs.map((l) => l.module))],
    stats: {
      total: auditLogs.length,
      warnings: auditLogs.filter((l) => l.severity === 'warning').length,
      errors: auditLogs.filter((l) => l.severity === 'error').length,
    },
  });
});

router.get('/roles', (req, res) => {
  res.json({
    roles: roleCatalog.map((r) => ({
      ...r,
      members: employees.filter((e) => e.role === r.id).map((e) => ({ id: e.id, name: e.name, designation: e.designation })),
      permissions: permissionMatrix[r.id],
    })),
    modules: permissionModules,
  });
});

router.get('/workflows', (req, res) => {
  res.json({ workflows: workflowDefinitions });
});

router.get('/jobs', (req, res) => {
  res.json({ jobs: jobQueue });
});

router.get('/integrations', (req, res) => {
  res.json({ integrations });
});

export default router;
