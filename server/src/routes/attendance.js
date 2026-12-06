import { Router } from 'express';
import {
  attendanceLogs, attendancePolicy, shifts, holidays, attendanceRequests,
  presence, findEmployee, directReports, getAttendanceFor, clockState,
  getClockState, monthlyAttendance, employees, leaveSummary,
} from '../data/index.js';
import { iso, today, addDays, round, uid } from '../data/utils.js';

const router = Router();

const buildSummary = (logs) => {
  const counts = logs.reduce((acc, l) => {
    acc[l.status] = (acc[l.status] || 0) + 1;
    return acc;
  }, {});
  const totalHours = round(logs.reduce((s, l) => s + (l.hours || 0), 0), 1);
  const worked = logs.filter((l) => ['Present', 'Late', 'WFH', 'Half Day'].includes(l.status));
  return {
    present: counts.Present || 0,
    late: counts.Late || 0,
    wfh: counts.WFH || 0,
    absent: counts.Absent || 0,
    onLeave: counts['On Leave'] || 0,
    halfDay: counts['Half Day'] || 0,
    totalDays: logs.length,
    workedDays: worked.length,
    totalHours,
    avgHours: worked.length ? round(totalHours / worked.length, 1) : 0,
    attendanceRate: logs.length ? Math.round((worked.length / logs.length) * 100) : 0,
  };
};

router.get('/', (req, res) => {
  const employeeId = req.query.employeeId || req.user.employeeId;
  const from = req.query.from || iso(addDays(new Date(), -30));
  const to = req.query.to || today();
  const emp = findEmployee(employeeId);
  if (!emp) return res.status(404).json({ error: 'Not found' });

  const logs = attendanceLogs
    .filter((l) => l.employeeId === employeeId && l.date >= from && l.date <= to)
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  res.json({
    employee: { id: emp.id, name: emp.name, designation: emp.designation, department: emp.department, shift: emp.shift, workMode: emp.workMode },
    today: getAttendanceFor(employeeId) || null,
    clock: getClockState(employeeId),
    logs,
    summary: buildSummary(logs),
    monthly: {
      current: monthlyAttendance(employeeId, 0).sort((a, b) => (a.date < b.date ? -1 : 1)),
      previous: monthlyAttendance(employeeId, -1).sort((a, b) => (a.date < b.date ? -1 : 1)),
    },
    requests: attendanceRequests.filter((r) => r.employeeId === employeeId),
    policy: attendancePolicy,
    shifts,
    holidays,
    leaveBalances: leaveSummary(employeeId),
  });
});

router.get('/team', (req, res) => {
  const emp = findEmployee(req.user.employeeId);
  const reports = directReports(emp.id);
  const ids = new Set([emp.id, ...reports.map((r) => r.id)]);
  const date = req.query.date || today();
  const logs = attendanceLogs.filter((l) => ids.has(l.employeeId) && l.date === date);
  const exceptions = attendanceLogs
    .filter((l) => ids.has(l.employeeId) && ['Late', 'Absent', 'Half Day'].includes(l.status))
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 20);
  res.json({
    date,
    team: employees
      .filter((e) => ids.has(e.id))
      .map((e) => ({
        ...e,
        today: logs.find((l) => l.employeeId === e.id) || null,
        presence: presence.find((p) => p.employeeId === e.id),
        leave: leaveSummary(e.id),
      })),
    logs,
    exceptions,
    pendingRequests: attendanceRequests.filter((r) => ids.has(r.employeeId) && r.status === 'Pending'),
    summary: {
      present: logs.filter((l) => ['Present', 'Late', 'WFH', 'Half Day'].includes(l.status)).length,
      onLeave: logs.filter((l) => l.status === 'On Leave').length,
      absent: logs.filter((l) => l.status === 'Absent').length,
      total: logs.length,
    },
  });
});

router.get('/exceptions', (req, res) => {
  const emp = findEmployee(req.user.employeeId);
  const reports = directReports(emp.id);
  const ids = new Set([emp.id, ...reports.map((r) => r.id)]);
  const exceptions = attendanceLogs
    .filter((l) => ids.has(l.employeeId) && ['Late', 'Absent', 'Half Day'].includes(l.status))
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 50)
    .map((l) => ({ ...l, employeeName: findEmployee(l.employeeId)?.name }));
  res.json({ exceptions, requests: attendanceRequests });
});

router.post('/clock-in', (req, res) => {
  const employeeId = req.user.employeeId;
  const state = getClockState(employeeId);
  if (state.clockIn && !state.clockOut) {
    return res.status(400).json({ error: 'Already clocked in', message: 'You are already clocked in.' });
  }
  const now = new Date();
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  clockState[employeeId] = { clockIn: time, clockOut: null, status: 'Working', since: time };
  const log = getAttendanceFor(employeeId);
  if (log) {
    log.firstIn = time;
    log.lastOut = null;
    log.status = 'Present';
    log.hours = 0;
  }
  res.json({ clock: clockState[employeeId], message: 'Clocked in successfully.' });
});

router.post('/clock-out', (req, res) => {
  const employeeId = req.user.employeeId;
  const state = getClockState(employeeId);
  if (!state.clockIn) {
    return res.status(400).json({ error: 'Not clocked in', message: 'Clock in before clocking out.' });
  }
  const now = new Date();
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const [ih, im] = state.clockIn.split(':').map(Number);
  const hours = round((now.getHours() * 60 + now.getMinutes() - (ih * 60 + im)) / 60, 1);
  clockState[employeeId] = { clockIn: state.clockIn, clockOut: time, status: 'Clocked out', since: state.clockIn };
  const log = getAttendanceFor(employeeId);
  if (log) {
    log.lastOut = time;
    log.hours = Math.max(0, hours);
  }
  res.json({ clock: clockState[employeeId], message: 'Clocked out successfully.' });
});

router.post('/requests', (req, res) => {
  const { date, type, reason, requestedIn, requestedOut } = req.body || {};
  if (!date || !type) return res.status(400).json({ error: 'Validation', message: 'Date and type are required.' });
  const emp = findEmployee(req.user.employeeId);
  const request = {
    id: uid('ar'),
    employeeId: emp.id,
    date,
    type,
    reason: reason || '',
    requestedIn: requestedIn || '09:00',
    requestedOut: requestedOut || '18:00',
    status: 'Pending',
    approverId: emp.managerId,
    createdAt: new Date().toISOString(),
  };
  attendanceRequests.unshift(request);
  res.status(201).json({ request, message: 'Regularization request submitted.' });
});

router.post('/requests/:id/decision', (req, res) => {
  const request = attendanceRequests.find((r) => r.id === req.params.id);
  if (!request) return res.status(404).json({ error: 'Not found' });
  const { decision, note } = req.body || {};
  request.status = decision === 'approve' ? 'Approved' : decision === 'reject' ? 'Rejected' : 'Returned';
  request.note = note || '';
  request.decidedAt = new Date().toISOString();
  res.json({ request, message: `Request ${request.status.toLowerCase()}.` });
});

export default router;
