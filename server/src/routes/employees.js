import { Router } from 'express';
import {
  employees, departments, locations, jobTitles, findEmployee, enrichEmployee,
  directReports, attendanceLogs, leaveSummary, assets, myDocuments, goals,
  projects, payslipsFor, attendanceRequests, leaveRequests, reviews,
} from '../data/index.js';
import { buildInbox } from '../services/inbox.js';
import { today, round } from '../data/utils.js';

const router = Router();

const enrichList = (list) => list.map((e) => enrichEmployee(e));

router.get('/', (req, res) => {
  const { search = '', department = '', location = '', status = '', role = '', managerId = '' } = req.query;
  const q = String(search).toLowerCase();
  let list = employees.filter((e) => {
    const matches =
      !q ||
      [e.name, e.email, e.code, e.designation, e.department, e.location].join(' ').toLowerCase().includes(q);
    return (
      matches &&
      (!department || e.department === department) &&
      (!location || e.location === location) &&
      (!status || e.status === status) &&
      (!role || e.role === role) &&
      (!managerId || e.managerId === managerId)
    );
  });
  list = enrichList(list);
  res.json({
    employees: list,
    total: list.length,
    meta: {
      departments: departments.map((d) => ({
        ...d,
        headcount: employees.filter((e) => e.departmentId === d.id).length,
        headName: findEmployee(d.head)?.name,
      })),
      locations: locations.map((l) => ({
        ...l,
        headcount: employees.filter((e) => e.location === l.name).length,
      })),
      statuses: ['Active', 'Probation', 'Notice', 'On Leave'],
    },
  });
});

router.get('/meta', (req, res) => {
  res.json({
    departments: departments.map((d) => ({
      ...d,
      headcount: employees.filter((e) => e.departmentId === d.id).length,
      headName: findEmployee(d.head)?.name,
    })),
    locations,
    jobTitles,
  });
});

router.get('/org/chart', (req, res) => {
  const build = (employee) => ({
    id: employee.id,
    name: employee.name,
    designation: employee.designation,
    department: employee.department,
    location: employee.location,
    role: employee.role,
    children: directReports(employee.id)
      .filter((r) => r.id !== employee.id)
      .map(build),
  });
  const ceo = findEmployee('emp-005');
  res.json({
    tree: build(ceo),
    departments: departments.map((d) => ({
      ...d,
      headName: findEmployee(d.head)?.name,
      headcount: employees.filter((e) => e.departmentId === d.id).length,
    })),
  });
});

router.get('/me', (req, res) => {
  const emp = findEmployee(req.user.employeeId);
  const manager = emp.managerId ? enrichEmployee(findEmployee(emp.managerId)) : null;
  const reports = directReports(emp.id).map((r) => enrichEmployee(r));
  const logs = attendanceLogs.filter((l) => l.employeeId === emp.id).slice(-30);
  const present = logs.filter((l) => ['Present', 'Late', 'WFH', 'Half Day'].includes(l.status)).length;
  res.json({
    employee: enrichEmployee(emp),
    manager,
    reports,
    leaveBalances: leaveSummary(emp.id),
    attendance: {
      logs: logs.slice(-10).reverse(),
      presentDays: present,
      totalDays: logs.length,
      rate: logs.length ? Math.round((present / logs.length) * 100) : 0,
    },
    assets: assets.filter((a) => a.assignedToId === emp.id),
    documents: myDocuments,
    goals: goals.filter((g) => g.employeeId === emp.id),
    projects: projects.filter((p) => p.members.includes(emp.id)),
    payslips: payslipsFor(emp.id).slice(0, 3),
    pendingRequests: leaveRequests.filter((r) => r.employeeId === emp.id && r.status === 'Pending'),
    inbox: buildInbox(req.user).slice(0, 5),
  });
});

router.get('/team', (req, res) => {
  const emp = findEmployee(req.user.employeeId);
  const manager = emp.managerId ? enrichEmployee(findEmployee(emp.managerId)) : null;
  const reports = directReports(emp.id).map((r) => enrichEmployee(r));
  res.json({
    manager,
    reports,
    peers: employees.filter((e) => e.managerId === emp.managerId && e.id !== emp.id).map((e) => enrichEmployee(e)),
    teamSize: reports.length,
  });
});

router.get('/team/overview', (req, res) => {
  const emp = findEmployee(req.user.employeeId);
  const reports = directReports(emp.id).map((r) => enrichEmployee(r));
  const reportIds = new Set(reports.map((r) => r.id));
  const inbox = buildInbox(req.user).filter((i) => i.kind === 'approval');
  const teamLogs = attendanceLogs.filter((l) => reportIds.has(l.employeeId) && l.date === today());
  const upcomingLeave = leaveRequests
    .filter((r) => reportIds.has(r.employeeId) && ['Pending', 'Approved'].includes(r.status))
    .map((r) => ({ ...r, employeeName: findEmployee(r.employeeId)?.name }));
  res.json({
    manager: enrichEmployee(emp),
    team: reports.map((r) => ({
      ...r,
      today: teamLogs.find((l) => l.employeeId === r.id) || null,
      leave: leaveSummary(r.id),
    })),
    stats: {
      teamSize: reports.length,
      presentToday: teamLogs.filter((l) => ['Present', 'Late', 'WFH', 'Half Day'].includes(l.status)).length,
      onLeave: teamLogs.filter((l) => l.status === 'On Leave').length,
      pendingApprovals: inbox.length,
      openTickets: 0,
      avgAttendance: 94,
    },
    approvals: inbox,
    upcomingLeave,
    reviews: reviews.filter((r) => reportIds.has(r.employeeId)),
    goalsAtRisk: goals.filter((g) => reportIds.has(g.employeeId) && g.status === 'At risk'),
  });
});

router.get('/:id', (req, res) => {
  const emp = findEmployee(req.params.id);
  if (!emp) return res.status(404).json({ error: 'Not found', message: 'Employee not found.' });
  const manager = emp.managerId ? enrichEmployee(findEmployee(emp.managerId)) : null;
  const reports = directReports(emp.id).map((r) => enrichEmployee(r));
  const logs = attendanceLogs.filter((l) => l.employeeId === emp.id).slice(-30);
  const present = logs.filter((l) => ['Present', 'Late', 'WFH', 'Half Day'].includes(l.status)).length;
  res.json({
    employee: enrichEmployee(emp),
    manager,
    reports,
    leaveBalances: leaveSummary(emp.id),
    attendance: {
      logs: logs.slice(-10).reverse(),
      presentDays: present,
      totalDays: logs.length,
      rate: logs.length ? Math.round((present / logs.length) * 100) : 0,
    },
    assets: assets.filter((a) => a.assignedToId === emp.id),
    documents: emp.id === req.user.employeeId ? myDocuments : myDocuments.slice(0, 3),
    goals: goals.filter((g) => g.employeeId === emp.id),
    projects: projects.filter((p) => p.members.includes(emp.id)),
    payslips: emp.id === req.user.employeeId ? payslipsFor(emp.id).slice(0, 3) : [],
    requests: leaveRequests.filter((r) => r.employeeId === emp.id).slice(0, 5),
    attendanceRequests: attendanceRequests.filter((r) => r.employeeId === emp.id).slice(0, 5),
  });
});

router.patch('/:id', (req, res) => {
  const emp = findEmployee(req.params.id);
  if (!emp) return res.status(404).json({ error: 'Not found' });
  const isSelf = emp.id === req.user.employeeId;
  const isHr = ['hr', 'admin'].includes(req.user.roleKey);
  if (!isSelf && !isHr) return res.status(403).json({ error: 'Forbidden', message: 'You can only edit your own profile.' });

  const selfFields = ['phone', 'address', 'about', 'emergency', 'skills', 'workMode'];
  const hrFields = ['designation', 'department', 'departmentId', 'managerId', 'location', 'status', 'grade', 'employmentType', 'shift', 'leavePlan'];
  const allowed = isHr ? [...selfFields, ...hrFields] : selfFields;
  const updates = {};
  Object.entries(req.body || {}).forEach(([key, value]) => {
    if (allowed.includes(key)) updates[key] = value;
  });
  Object.assign(emp, updates);
  res.json({ employee: enrichEmployee(emp), message: 'Profile updated successfully.' });
});

export default router;
