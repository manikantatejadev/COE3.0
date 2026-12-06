import { Router } from 'express';
import { onboardingCases, onboardingTemplates, probation, onboardingStats } from '../data/index.js';
import { uid, iso } from '../data/utils.js';

const router = Router();

router.get('/', (req, res) => {
  res.json({
    cases: onboardingCases,
    templates: onboardingTemplates,
    probation,
    stats: onboardingStats,
  });
});

router.get('/:id', (req, res) => {
  const item = onboardingCases.find((c) => c.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json({ case: item });
});

router.patch('/:id/tasks/:taskId', (req, res) => {
  const item = onboardingCases.find((c) => c.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  const task = item.tasks.find((t) => t.id === req.params.taskId);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  task.status = req.body?.status || (task.status === 'Completed' ? 'Not started' : 'Completed');
  const done = item.tasks.filter((t) => t.status === 'Completed').length;
  item.progress = Math.round((done / item.tasks.length) * 100);
  if (done === item.tasks.length) item.status = 'Completed';
  res.json({ case: item, message: `Task marked ${task.status.toLowerCase()}.` });
});

router.post('/cases', (req, res) => {
  const { name, role, department, location, startDate, manager, buddy } = req.body || {};
  if (!name || !role || !startDate) return res.status(400).json({ error: 'Validation', message: 'Name, role and start date are required.' });
  const item = {
    id: uid('onb'),
    name, role, department: department || 'Engineering', location: location || 'Bengaluru',
    startDate, buddy: buddy || 'Pooja Reddy', manager: manager || 'Priya Menon',
    status: 'In progress', progress: 0, email: `${name.toLowerCase().replace(/\s+/g, '.')}@coe3.com`,
    template: 'Engineering', offerStatus: 'Accepted',
    tasks: [
      { id: uid('task'), name: 'Sign offer & background check', owner: name, status: 'In progress', due: startDate },
      { id: uid('task'), name: 'Upload identity documents', owner: name, status: 'Not started', due: startDate },
      { id: uid('task'), name: 'Create work email & SSO', owner: 'IT · Kabir Singh', status: 'Not started', due: startDate },
      { id: uid('task'), name: 'Payroll & bank setup', owner: 'Payroll · Vikram Rao', status: 'Not started', due: startDate },
      { id: uid('task'), name: 'Day-1 orientation', owner: 'HR · Pooja Reddy', status: 'Not started', due: startDate },
    ],
  };
  onboardingCases.unshift(item);
  res.status(201).json({ case: item, message: 'Onboarding case created.' });
});

router.post('/:id/convert', (req, res) => {
  const item = onboardingCases.find((c) => c.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  item.status = 'Completed';
  item.progress = 100;
  item.tasks.forEach((t) => { t.status = 'Completed'; });
  item.convertedOn = iso(new Date());
  res.json({ case: item, message: 'Employee record created from onboarding case.' });
});

export default router;
