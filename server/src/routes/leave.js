import { Router } from 'express';
import {
  leaveTypes, leaveBalances, leaveRequests, leaveSummary, holidays, findEmployee,
  directReports, teamLeaveCalendar, employees,
} from '../data/index.js';
import { parseISO, iso, uid, round } from '../data/utils.js';

const router = Router();

const daysBetween = (from, to) => {
  const start = parseISO(from);
  const end = parseISO(to);
  let count = 0;
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    if (![0, 6].includes(d.getDay())) count += 1;
  }
  return Math.max(1, count);
};

router.get('/', (req, res) => {
  const emp = findEmployee(req.user.employeeId);
  const reports = directReports(emp.id);
  const reportIds = new Set(reports.map((r) => r.id));
  const mine = leaveRequests.filter((r) => r.employeeId === emp.id);
  const team = leaveRequests.filter((r) => reportIds.has(r.employeeId));
  res.json({
    balances: leaveSummary(emp.id),
    types: leaveTypes,
    requests: mine.sort((a, b) => (a.appliedOn < b.appliedOn ? 1 : -1)),
    approvals: team.filter((r) => r.status === 'Pending'),
    teamRequests: team,
    calendar: teamLeaveCalendar,
    holidays,
    policy: {
      year: new Date().getFullYear(),
      accrual: 'Monthly accrual on the 1st',
      carryForward: 'Up to 10 earned leave days',
      noticePeriod: 'Casual leave: 1 day · Earned leave: 3 days',
      documentRequired: 'Sick leave above 2 days',
      blackoutDates: ['Quarter-end close (last 2 working days)'],
      probation: 'Casual & sick leave available during probation',
    },
    stats: {
      available: leaveSummary(emp.id).reduce((s, b) => s + b.available, 0),
      used: leaveSummary(emp.id).reduce((s, b) => s + b.used, 0),
      pending: leaveSummary(emp.id).reduce((s, b) => s + b.pending, 0),
      requestsThisYear: mine.length,
      teamOnLeave: teamLeaveCalendar.filter((r) => r.status === 'Approved').length,
    },
  });
});

router.get('/calendar', (req, res) => {
  const emp = findEmployee(req.user.employeeId);
  const reports = directReports(emp.id);
  const ids = new Set([emp.id, ...reports.map((r) => r.id)]);
  const events = leaveRequests
    .filter((r) => ids.has(r.employeeId) && r.status !== 'Rejected')
    .map((r) => ({
      ...r,
      employeeName: findEmployee(r.employeeId)?.name,
      color: leaveTypes.find((t) => t.id === r.typeId)?.color || '#7c5cfc',
    }));
  res.json({ events, holidays, balances: leaveSummary(emp.id) });
});

router.post('/requests', (req, res) => {
  const emp = findEmployee(req.user.employeeId);
  const { typeId, fromDate, toDate, reason, attachment, halfDay } = req.body || {};
  if (!typeId || !fromDate || !toDate) {
    return res.status(400).json({ error: 'Validation', message: 'Leave type and dates are required.' });
  }
  const type = leaveTypes.find((t) => t.id === typeId);
  if (!type) return res.status(400).json({ error: 'Validation', message: 'Unknown leave type.' });
  if (parseISO(toDate) < parseISO(fromDate)) {
    return res.status(400).json({ error: 'Validation', message: 'End date cannot be before start date.' });
  }
  const days = halfDay ? 0.5 : daysBetween(fromDate, toDate);
  const balance = leaveBalances.find((b) => b.employeeId === emp.id && b.typeId === typeId);
  if (balance && balance.available < days) {
    return res.status(400).json({ error: 'Insufficient balance', message: `You only have ${balance.available} day(s) of ${type.name} available.` });
  }
  const request = {
    id: uid('lv'),
    employeeId: emp.id,
    typeId,
    type: type.name,
    fromDate,
    toDate,
    days,
    reason: reason || '',
    status: 'Pending',
    appliedOn: iso(new Date()),
    approverId: emp.managerId,
    approverName: findEmployee(emp.managerId)?.name || 'People Ops',
    attachment: attachment || null,
    halfDay: Boolean(halfDay),
    timeline: [{ at: new Date().toISOString(), action: 'Submitted', by: emp.name }],
  };
  leaveRequests.unshift(request);
  if (balance) balance.pending += days;
  res.status(201).json({ request, message: 'Leave request submitted.' });
});

router.post('/requests/:id/decision', (req, res) => {
  const request = leaveRequests.find((r) => r.id === req.params.id);
  if (!request) return res.status(404).json({ error: 'Not found' });
  const actor = findEmployee(req.user.employeeId);
  const { decision, note } = req.body || {};
  const status = decision === 'approve' ? 'Approved' : decision === 'reject' ? 'Rejected' : 'Returned';
  request.status = status;
  request.timeline = request.timeline || [];
  request.timeline.push({ at: new Date().toISOString(), action: status, by: actor?.name || 'Approver', note: note || '' });
  const balance = leaveBalances.find((b) => b.employeeId === request.employeeId && b.typeId === request.typeId);
  if (balance) {
    if (status === 'Approved') {
      balance.pending = Math.max(0, balance.pending - request.days);
      balance.used += request.days;
      balance.available = Math.max(0, balance.total - balance.used - balance.pending);
    } else if (status === 'Rejected') {
      balance.pending = Math.max(0, balance.pending - request.days);
      balance.available = Math.max(0, balance.total - balance.used - balance.pending);
    }
  }
  res.json({ request, message: `Leave request ${status.toLowerCase()}.` });
});

router.post('/requests/:id/cancel', (req, res) => {
  const request = leaveRequests.find((r) => r.id === req.params.id);
  if (!request) return res.status(404).json({ error: 'Not found' });
  if (request.employeeId !== req.user.employeeId && !['hr', 'admin'].includes(req.user.roleKey)) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  request.status = 'Cancelled';
  request.timeline = request.timeline || [];
  request.timeline.push({ at: new Date().toISOString(), action: 'Cancelled', by: findEmployee(req.user.employeeId)?.name });
  res.json({ request, message: 'Leave request cancelled.' });
});

router.get('/balances/:employeeId', (req, res) => {
  const balances = leaveSummary(req.params.employeeId);
  res.json({ balances, employee: findEmployee(req.params.employeeId) });
});

router.get('/team', (req, res) => {
  const emp = findEmployee(req.user.employeeId);
  const reports = directReports(emp.id);
  const ids = new Set(reports.map((r) => r.id));
  res.json({
    requests: leaveRequests.filter((r) => ids.has(r.employeeId)),
    calendar: teamLeaveCalendar.filter((r) => ids.has(r.employeeId)),
    balances: leaveBalances.filter((b) => ids.has(b.employeeId)),
  });
});

export default router;
