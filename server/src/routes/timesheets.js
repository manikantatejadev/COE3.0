import { Router } from 'express';
import {
  projects, projectTasks, timesheetEntries, timesheetWeeks, timesheetPolicies,
  projectStats, findEmployee, directReports, employees, projects as allProjects,
} from '../data/index.js';
import { iso, startOfWeek, addDays, round, uid } from '../data/utils.js';

const router = Router();

const mondayOf = (value) => (value ? startOfWeek(new Date(value)) : startOfWeek(new Date()));

const weekMeta = (employeeId, weekStart) => {
  const existing = timesheetWeeks.find((w) => w.weekStart === weekStart);
  const entries = timesheetEntries.filter(
    (t) => t.employeeId === employeeId && t.date >= weekStart && t.date <= iso(addDays(new Date(weekStart), 6))
  );
  return {
    weekStart,
    weekEnd: iso(addDays(new Date(weekStart), 6)),
    status: existing?.status || 'Draft',
    submittedAt: existing?.submittedAt || null,
    entries,
  };
};

const decorate = (entry) => {
  const project = projects.find((p) => p.id === entry.projectId);
  const task = projectTasks.find((t) => t.id === entry.taskId);
  return {
    ...entry,
    projectName: project?.name || 'Unassigned',
    projectColor: project?.color || '#64748b',
    taskName: task?.name || 'General',
    client: project?.client || '—',
  };
};

router.get('/', (req, res) => {
  const employeeId = req.query.employeeId || req.user.employeeId;
  const emp = findEmployee(employeeId);
  if (!emp) return res.status(404).json({ error: 'Not found' });
  const monday = mondayOf(req.query.weekStart);
  const weekStart = iso(monday);
  const week = weekMeta(employeeId, weekStart);
  const entries = week.entries.map(decorate);
  const projectIds = new Set(entries.map((e) => e.projectId));
  const byDay = {};
  for (let i = 0; i < 7; i += 1) {
    const date = iso(addDays(monday, i));
    byDay[date] = entries.filter((e) => e.date === date);
  }
  const totalHours = round(entries.reduce((s, e) => s + e.hours, 0), 1);
  const billableHours = round(entries.filter((e) => e.billable).reduce((s, e) => s + e.hours, 0), 1);
  const byProject = projects
    .filter((p) => projectIds.has(p.id))
    .map((p) => ({
      projectId: p.id,
      name: p.name,
      color: p.color,
      hours: round(entries.filter((e) => e.projectId === p.id).reduce((s, e) => s + e.hours, 0), 1),
    }));
  const reports = directReports(emp.id);
  const reportIds = new Set(reports.map((r) => r.id));
  const teamPending = timesheetEntries
    .filter((t) => reportIds.has(t.employeeId) && t.status === 'Submitted')
    .map(decorate);

  res.json({
    employee: { id: emp.id, name: emp.name, designation: emp.designation, department: emp.department },
    weekStart,
    weekEnd: week.weekEnd,
    status: week.status,
    submittedAt: week.submittedAt,
    entries,
    byDay,
    projects: allProjects.filter((p) => p.members.includes(employeeId)).map((p) => ({
      ...p,
      tasks: projectTasks.filter((t) => t.projectId === p.id),
      memberDetails: p.members.map((id) => employees.find((e) => e.id === id)).filter(Boolean).map((e) => ({ id: e.id, name: e.name, designation: e.designation })),
    })),
    policies: timesheetPolicies,
    weeks: timesheetWeeks,
    summary: {
      totalHours,
      billableHours,
      nonBillableHours: round(totalHours - billableHours, 1),
      billablePercent: totalHours ? Math.round((billableHours / totalHours) * 100) : 0,
      targetHours: 40,
      remaining: round(40 - totalHours, 1),
      daysLogged: Object.values(byDay).filter((list) => list.length > 0).length,
      byProject,
      approvalStatus: week.status,
    },
    teamPending: req.query.scope === 'team' || ['manager', 'projectManager', 'hr', 'admin'].includes(req.user.roleKey) ? teamPending : [],
  });
});

router.post('/entries', (req, res) => {
  const { id, date, projectId, taskId, hours, description } = req.body || {};
  if (!date || !projectId || !hours) {
    return res.status(400).json({ error: 'Validation', message: 'Date, project and hours are required.' });
  }
  const numericHours = Number(hours);
  if (numericHours <= 0 || numericHours > 12) {
    return res.status(400).json({ error: 'Validation', message: 'Hours must be between 0 and 12 per entry.' });
  }
  const project = projects.find((p) => p.id === projectId);
  if (!project) return res.status(400).json({ error: 'Validation', message: 'Unknown project.' });
  const task = projectTasks.find((t) => t.id === taskId && t.projectId === projectId);
  const dayTotal = timesheetEntries
    .filter((t) => t.employeeId === req.user.employeeId && t.date === date && t.id !== id)
    .reduce((s, t) => s + t.hours, 0);
  if (dayTotal + numericHours > 12) {
    return res.status(400).json({ error: 'Validation', message: 'A single day cannot exceed 12 logged hours.' });
  }
  if (id) {
    const existing = timesheetEntries.find((t) => t.id === id && t.employeeId === req.user.employeeId);
    if (!existing) return res.status(404).json({ error: 'Not found' });
    Object.assign(existing, { date, projectId, taskId: task?.id || null, hours: numericHours, description: description || '', billable: Boolean(task?.billable ?? project.billable) });
    return res.json({ entry: decorate(existing), message: 'Timesheet entry updated.' });
  }
  const entry = {
    id: uid('tse'),
    employeeId: req.user.employeeId,
    projectId,
    taskId: task?.id || null,
    date,
    hours: numericHours,
    description: description || '',
    status: 'Draft',
    billable: Boolean(task?.billable ?? project.billable),
    submittedAt: null,
  };
  timesheetEntries.push(entry);
  res.status(201).json({ entry: decorate(entry), message: 'Timesheet entry added.' });
});

router.delete('/entries/:id', (req, res) => {
  const index = timesheetEntries.findIndex((t) => t.id === req.params.id && t.employeeId === req.user.employeeId && t.status === 'Draft');
  if (index === -1) return res.status(404).json({ error: 'Not found', message: 'Draft entry not found.' });
  timesheetEntries.splice(index, 1);
  res.json({ message: 'Entry removed.' });
});

router.post('/submit', (req, res) => {
  const monday = mondayOf(req.body?.weekStart);
  const weekStart = iso(monday);
  const weekEnd = iso(addDays(monday, 6));
  const entries = timesheetEntries.filter(
    (t) => t.employeeId === req.user.employeeId && t.date >= weekStart && t.date <= weekEnd && t.status === 'Draft'
  );
  if (!entries.length) {
    return res.status(400).json({ error: 'Nothing to submit', message: 'There are no draft entries for this week.' });
  }
  const total = round(entries.reduce((s, e) => s + e.hours, 0), 1);
  entries.forEach((e) => {
    e.status = 'Submitted';
    e.submittedAt = new Date().toISOString();
  });
  let week = timesheetWeeks.find((w) => w.weekStart === weekStart);
  if (!week) {
    week = { weekStart, status: 'Submitted', totalHours: total, submittedAt: new Date().toISOString(), approverId: req.employee.managerId };
    timesheetWeeks.unshift(week);
  } else {
    week.status = 'Submitted';
    week.submittedAt = new Date().toISOString();
    week.totalHours = total;
  }
  res.json({ week, message: `Timesheet submitted for approval (${total}h).` });
});

router.post('/approvals/:employeeId/decision', (req, res) => {
  const { decision, entryIds } = req.body || {};
  const status = decision === 'approve' ? 'Approved' : 'Returned';
  const entries = timesheetEntries.filter(
    (t) => t.employeeId === req.params.employeeId && t.status === 'Submitted' && (!entryIds || entryIds.includes(t.id))
  );
  entries.forEach((e) => { e.status = status; });
  res.json({ updated: entries.length, status, message: `Timesheet ${status.toLowerCase()}.` });
});

router.get('/approvals', (req, res) => {
  const emp = findEmployee(req.user.employeeId);
  const reports = directReports(emp.id);
  const ids = new Set(reports.map((r) => r.id));
  const pending = timesheetEntries.filter((t) => ids.has(t.employeeId) && t.status === 'Submitted');
  const grouped = Object.values(
    pending.reduce((acc, t) => {
      acc[t.employeeId] = acc[t.employeeId] || { employeeId: t.employeeId, employee: findEmployee(t.employeeId)?.name, entries: [] };
      acc[t.employeeId].entries.push(decorate(t));
      return acc;
    }, {})
  ).map((g) => ({ ...g, totalHours: round(g.entries.reduce((s, e) => s + e.hours, 0), 1) }));
  res.json({ approvals: grouped, total: grouped.length });
});

router.get('/projects', (req, res) => {
  res.json({
    projects: projects.map((p) => ({
      ...p,
      utilization: Math.round((p.spent / p.budget) * 100),
      taskCount: projectTasks.filter((t) => t.projectId === p.id).length,
      memberDetails: p.members.map((id) => {
        const e = findEmployee(id);
        return e ? { id: e.id, name: e.name, designation: e.designation } : null;
      }).filter(Boolean),
    })),
    tasks: projectTasks,
    stats: projectStats,
  });
});

router.get('/projects/:id', (req, res) => {
  const project = projects.find((p) => p.id === req.params.id);
  if (!project) return res.status(404).json({ error: 'Not found' });
  const entries = timesheetEntries.filter((t) => t.projectId === project.id);
  res.json({
    project: {
      ...project,
      utilization: Math.round((project.spent / project.budget) * 100),
      memberDetails: project.members.map((id) => findEmployee(id)).filter(Boolean),
    },
    tasks: projectTasks.filter((t) => t.projectId === project.id),
    entries: entries.map(decorate),
    stats: {
      loggedHours: round(entries.reduce((s, e) => s + e.hours, 0), 1),
      billableHours: round(entries.filter((e) => e.billable).reduce((s, e) => s + e.hours, 0), 1),
      remainingBudget: project.budget - project.spent,
      utilization: Math.round((project.spent / project.budget) * 100),
    },
  });
});

export default router;
