import {
  iso, today, addDays, addMonths, startOfWeek, isWeekend, seeded, round,
  hoursBetween, monthLabel, longDate,
} from './utils.js';
import { employees } from './employees.js';

// ---------------------------------------------------------------------------
// Shifts, holidays, policies
// ---------------------------------------------------------------------------
export const shifts = [
  { id: 'shift-gen', name: 'General', start: '09:00', end: '18:00', breakMinutes: 60, graceMinutes: 15, color: '#7c5cfc' },
  { id: 'shift-early', name: 'Early', start: '07:00', end: '16:00', breakMinutes: 60, graceMinutes: 10, color: '#f59e0b' },
  { id: 'shift-late', name: 'Late', start: '11:00', end: '20:00', breakMinutes: 60, graceMinutes: 15, color: '#0ea5e9' },
  { id: 'shift-flex', name: 'Flexible', start: '10:00', end: '19:00', breakMinutes: 60, graceMinutes: 30, color: '#14b8a6' },
];

export const attendancePolicy = {
  workweek: 'Monday – Friday',
  weeklyHours: 40,
  dailyHours: 8,
  graceMinutes: 15,
  rounding: 'Nearest 5 minutes',
  breakRule: '60 min unpaid break',
  overtime: 'Approval required above 9h/day',
  remoteClockIn: 'Allowed for Remote & Hybrid employees',
  geofence: 'Bengaluru HQ · 250 m radius',
  weeklyOffs: ['Saturday', 'Sunday'],
  halfDayThreshold: '4h 00m',
};

export const holidays = [
  { date: `${new Date().getFullYear()}-12-25`, name: 'Christmas Day', type: 'Public holiday' },
  { date: `${new Date().getFullYear() + 1}-01-01`, name: 'New Year’s Day', type: 'Public holiday' },
  { date: `${new Date().getFullYear() + 1}-01-26`, name: 'Republic Day', type: 'National holiday' },
  { date: `${new Date().getFullYear() + 1}-03-04`, name: 'Holi', type: 'Festival holiday' },
  { date: `${new Date().getFullYear() + 1}-08-15`, name: 'Independence Day', type: 'National holiday' },
  { date: `${new Date().getFullYear() + 1}-10-02`, name: 'Gandhi Jayanti', type: 'National holiday' },
];

// ---------------------------------------------------------------------------
// Attendance logs (deterministic, generated at boot)
// ---------------------------------------------------------------------------
const statusPool = [
  { value: 'Present', weight: 0.68 },
  { value: 'WFH', weight: 0.15 },
  { value: 'Late', weight: 0.07 },
  { value: 'On Leave', weight: 0.05 },
  { value: 'Absent', weight: 0.03 },
  { value: 'Half Day', weight: 0.02 },
];

const pickStatus = (r) => {
  let acc = 0;
  for (const s of statusPool) {
    acc += s.weight;
    if (r <= acc) return s.value;
  }
  return 'Present';
};

const timeFromMinutes = (mins) => {
  const h = Math.floor(mins / 60);
  const m = Math.round(mins % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

const buildAttendance = () => {
  const logs = [];
  const now = new Date();
  employees.forEach((emp, index) => {
    const rand = seeded(7919 + index * 131);
    for (let offset = 45; offset >= 0; offset -= 1) {
      const date = addDays(now, -offset);
      if (isWeekend(date)) continue;
      const dateStr = iso(date);
      let status = pickStatus(rand());
      if (emp.id === 'emp-001' && offset === 0) status = 'Present';
      if (emp.status === 'Probation' && offset < 6 && index % 2 === 0) status = 'Present';
      const leaveDays = ['emp-001', 'emp-016', 'emp-017', 'emp-029'];
      if (offset === 3 && leaveDays.includes(emp.id)) status = 'On Leave';

      let firstIn = null;
      let lastOut = null;
      let hours = 0;
      if (!['On Leave', 'Absent'].includes(status)) {
        const baseIn = status === 'Late' ? 9 * 60 + 42 + Math.round(rand() * 15) : 8 * 60 + 48 + Math.round(rand() * 20);
        const workMinutes = status === 'Half Day' ? 240 : 510 + Math.round(rand() * 60);
        firstIn = timeFromMinutes(baseIn);
        if (offset === 0) {
          lastOut = null;
          hours = round(((9 * 60 + 12 - baseIn) / 60), 1);
        } else {
          lastOut = timeFromMinutes(baseIn + workMinutes + 60);
          hours = round(workMinutes / 60, 1);
        }
      }
      logs.push({
        id: `att-${emp.id}-${dateStr}`,
        employeeId: emp.id,
        date: dateStr,
        day: date.toLocaleString('en-IN', { weekday: 'long' }),
        status,
        shift: emp.shift,
        firstIn,
        lastOut,
        hours,
        breakMinutes: status === 'Half Day' ? 30 : 60,
        source: ['Web', 'Mobile', 'Biometric', 'Web'][Math.floor(rand() * 4)],
        note:
          status === 'Late' ? 'Late arrival — grace period exceeded'
            : status === 'Absent' ? 'No punches recorded'
              : status === 'On Leave' ? 'Approved leave'
                : status === 'WFH' ? 'Work from home approved'
                  : '',
        isToday: offset === 0,
      });
    }
  });
  return logs;
};

export const attendanceLogs = buildAttendance();

export const getAttendanceFor = (employeeId, date = today()) =>
  attendanceLogs.find((l) => l.employeeId === employeeId && l.date === date) || null;

export const clockState = {
  'emp-001': { clockIn: '09:12', clockOut: null, status: 'Working', since: '09:12' },
};

export const getClockState = (employeeId) => {
  if (!clockState[employeeId]) {
    const log = getAttendanceFor(employeeId);
    clockState[employeeId] = {
      clockIn: log?.firstIn || null,
      clockOut: log?.lastOut || null,
      status: log?.status === 'On Leave' ? 'On leave' : log?.firstIn ? (log.lastOut ? 'Clocked out' : 'Working') : 'Not clocked in',
      since: log?.firstIn || null,
    };
  }
  return clockState[employeeId];
};

export const attendanceRequests = [
  { id: 'ar-1001', employeeId: 'emp-001', date: addDays(new Date(), -2).toISOString().slice(0, 10), type: 'Missing punch', reason: 'Forgot to clock out after late deployment', requestedIn: '09:05', requestedOut: '19:40', status: 'Pending', approverId: 'emp-002', createdAt: new Date(Date.now() - 86400000).toISOString() },
  { id: 'ar-1002', employeeId: 'emp-016', date: addDays(new Date(), -1).toISOString().slice(0, 10), type: 'Work from home', reason: 'Home internet installation', requestedIn: '09:00', requestedOut: '18:00', status: 'Pending', approverId: 'emp-002', createdAt: new Date(Date.now() - 43200000).toISOString() },
  { id: 'ar-1003', employeeId: 'emp-015', date: addDays(new Date(), -4).toISOString().slice(0, 10), type: 'Regularization', reason: 'Biometric device was offline', requestedIn: '09:10', requestedOut: '18:20', status: 'Approved', approverId: 'emp-002', createdAt: new Date(Date.now() - 4 * 86400000).toISOString() },
  { id: 'ar-1004', employeeId: 'emp-029', date: addDays(new Date(), -6).toISOString().slice(0, 10), type: 'On duty', reason: 'Client workshop in Mumbai', requestedIn: '08:30', requestedOut: '20:00', status: 'Approved', approverId: 'emp-002', createdAt: new Date(Date.now() - 6 * 86400000).toISOString() },
];

export const presence = employees.map((emp, index) => {
  const log = getAttendanceFor(emp.id);
  let state = 'Offline';
  if (log?.status === 'On Leave') state = 'On leave';
  else if (log?.status === 'WFH') state = 'Remote';
  else if (log?.firstIn && !log?.lastOut) state = index % 4 === 0 ? 'In a meeting' : 'Working';
  else if (log?.firstIn) state = 'Clocked out';
  return {
    employeeId: emp.id,
    name: emp.name,
    designation: emp.designation,
    department: emp.department,
    state,
    since: log?.firstIn || null,
    workMode: emp.workMode,
    location: emp.location,
    avatarSeed: emp.id,
  };
});

// ---------------------------------------------------------------------------
// Leave
// ---------------------------------------------------------------------------
export const leaveTypes = [
  { id: 'casual', name: 'Casual Leave', code: 'CL', annual: 12, color: '#7c5cfc', icon: 'sun', carryForward: false, requiresDocument: false, noticeDays: 1 },
  { id: 'sick', name: 'Sick Leave', code: 'SL', annual: 10, color: '#f59e0b', icon: 'heart-pulse', carryForward: false, requiresDocument: true, noticeDays: 0 },
  { id: 'earned', name: 'Earned Leave', code: 'EL', annual: 18, color: '#14b8a6', icon: 'palmtree', carryForward: true, requiresDocument: false, noticeDays: 3 },
  { id: 'comp', name: 'Comp-off', code: 'CO', annual: 4, color: '#0ea5e9', icon: 'clock', carryForward: false, requiresDocument: false, noticeDays: 0 },
  { id: 'lop', name: 'Loss of Pay', code: 'LOP', annual: 0, color: '#ef4444', icon: 'minus-circle', carryForward: false, requiresDocument: false, noticeDays: 0 },
];

const usedByType = {
  casual: { total: 12, used: 5, pending: 2 },
  sick: { total: 10, used: 2, pending: 0 },
  earned: { total: 18, used: 6, pending: 0 },
  comp: { total: 4, used: 1, pending: 0 },
  lop: { total: 0, used: 0, pending: 0 },
};

export const leaveBalances = employees.flatMap((emp) => {
  const rand = seeded(500 + Number(emp.id.slice(-3)));
  return leaveTypes.map((type) => {
    const base = usedByType[type.id] || { total: 0, used: 0, pending: 0 };
    const used = Math.min(base.total, base.used + (type.id === 'casual' ? Math.floor(rand() * 3) : 0));
    return {
      employeeId: emp.id,
      typeId: type.id,
      type: type.name,
      code: type.code,
      color: type.color,
      total: base.total,
      used,
      pending: base.pending,
      available: Math.max(0, base.total - used - base.pending),
    };
  });
});

const d = (offset) => addDays(new Date(), offset).toISOString().slice(0, 10);

export const leaveRequests = [
  { id: 'lv-1001', employeeId: 'emp-001', typeId: 'casual', type: 'Casual Leave', fromDate: d(13), toDate: d(14), days: 2, reason: 'Family function in Jaipur', status: 'Pending', appliedOn: d(-1), approverId: 'emp-002', approverName: 'Priya Menon', attachment: null, timeline: [{ at: d(-1), action: 'Submitted', by: 'Aarav Sharma' }, { at: d(-1), action: 'Awaiting approval', by: 'Priya Menon' }] },
  { id: 'lv-1002', employeeId: 'emp-001', typeId: 'sick', type: 'Sick Leave', fromDate: d(-11), toDate: d(-11), days: 1, reason: 'Fever and rest advised', status: 'Approved', appliedOn: d(-12), approverId: 'emp-002', approverName: 'Priya Menon', attachment: 'medical-certificate.pdf', timeline: [{ at: d(-12), action: 'Submitted', by: 'Aarav Sharma' }, { at: d(-12), action: 'Approved', by: 'Priya Menon' }] },
  { id: 'lv-1003', employeeId: 'emp-001', typeId: 'earned', type: 'Earned Leave', fromDate: d(-40), toDate: d(-38), days: 3, reason: 'Short vacation', status: 'Approved', appliedOn: d(-44), approverId: 'emp-002', approverName: 'Priya Menon', attachment: null, timeline: [{ at: d(-44), action: 'Submitted', by: 'Aarav Sharma' }, { at: d(-43), action: 'Approved', by: 'Priya Menon' }] },
  { id: 'lv-1004', employeeId: 'emp-016', typeId: 'casual', type: 'Casual Leave', fromDate: d(7), toDate: d(8), days: 2, reason: 'Cousin’s wedding', status: 'Pending', appliedOn: d(-2), approverId: 'emp-002', approverName: 'Priya Menon', attachment: null, timeline: [{ at: d(-2), action: 'Submitted', by: 'Karan Mehta' }] },
  { id: 'lv-1005', employeeId: 'emp-015', typeId: 'sick', type: 'Sick Leave', fromDate: d(2), toDate: d(2), days: 1, reason: 'Doctor appointment', status: 'Pending', appliedOn: d(-1), approverId: 'emp-002', approverName: 'Priya Menon', attachment: 'appointment-slip.pdf', timeline: [{ at: d(-1), action: 'Submitted', by: 'Riya Bose' }] },
  { id: 'lv-1006', employeeId: 'emp-029', typeId: 'earned', type: 'Earned Leave', fromDate: d(20), toDate: d(24), days: 5, reason: 'Annual family holiday', status: 'Approved', appliedOn: d(-9), approverId: 'emp-002', approverName: 'Priya Menon', attachment: null, timeline: [{ at: d(-9), action: 'Submitted', by: 'Rishabh Shah' }, { at: d(-8), action: 'Approved', by: 'Priya Menon' }] },
  { id: 'lv-1007', employeeId: 'emp-013', typeId: 'casual', type: 'Casual Leave', fromDate: d(4), toDate: d(5), days: 2, reason: 'Personal work', status: 'Rejected', appliedOn: d(-5), approverId: 'emp-014', approverName: 'Ishaan Gupta', attachment: null, timeline: [{ at: d(-5), action: 'Submitted', by: 'Diya Patel' }, { at: d(-4), action: 'Rejected', by: 'Ishaan Gupta', note: 'Clashes with design sprint review' }] },
  { id: 'lv-1008', employeeId: 'emp-017', typeId: 'comp', type: 'Comp-off', fromDate: d(10), toDate: d(10), days: 1, reason: 'Comp-off for weekend release', status: 'Pending', appliedOn: d(-3), approverId: 'emp-002', approverName: 'Priya Menon', attachment: null, timeline: [{ at: d(-3), action: 'Submitted', by: 'Tanvi Shah' }] },
  { id: 'lv-1009', employeeId: 'emp-021', typeId: 'earned', type: 'Earned Leave', fromDate: d(-6), toDate: d(-4), days: 3, reason: 'Family visit', status: 'Approved', appliedOn: d(-14), approverId: 'emp-006', approverName: 'Rahul Verma', attachment: null, timeline: [{ at: d(-14), action: 'Submitted', by: 'Pooja Reddy' }, { at: d(-13), action: 'Approved', by: 'Rahul Verma' }] },
  { id: 'lv-1010', employeeId: 'emp-023', typeId: 'casual', type: 'Casual Leave', fromDate: d(3), toDate: d(3), days: 1, reason: 'Apartment paperwork', status: 'Approved', appliedOn: d(-6), approverId: 'emp-022', approverName: 'Sameer Khan', attachment: null, timeline: [{ at: d(-6), action: 'Submitted', by: 'Aisha Sheikh' }, { at: d(-5), action: 'Approved', by: 'Sameer Khan' }] },
];

export const leaveSummary = (employeeId) => leaveBalances.filter((b) => b.employeeId === employeeId);

export const teamLeaveCalendar = leaveRequests
  .filter((r) => ['Pending', 'Approved'].includes(r.status))
  .map((r) => ({ ...r, employeeName: employees.find((e) => e.id === r.employeeId)?.name || '' }));

// ---------------------------------------------------------------------------
// Projects & timesheets
// ---------------------------------------------------------------------------
export const projects = [
  { id: 'prj-1', code: 'ATL', name: 'Atlas Banking Platform', client: 'NorthStar Bank', managerId: 'emp-010', manager: 'Arjun Nair', status: 'Active', billable: true, rate: 3200, budget: 4800000, spent: 3120000, startDate: d(-210), endDate: d(120), color: '#7c5cfc', members: ['emp-001', 'emp-016', 'emp-017', 'emp-029', 'emp-015'], description: 'Core banking modernization covering payments, onboarding and fraud checks.' },
  { id: 'prj-2', code: 'HEL', name: 'Helios Commerce Revamp', client: 'Helios Retail', managerId: 'emp-010', manager: 'Arjun Nair', status: 'Active', billable: true, rate: 2800, budget: 3600000, spent: 1980000, startDate: d(-120), endDate: d(80), color: '#14b8a6', members: ['emp-016', 'emp-013', 'emp-030'], description: 'Headless commerce rebuild with a new design system and checkout flow.' },
  { id: 'prj-3', code: 'DS3', name: 'Design System 3.0', client: 'Internal', managerId: 'emp-014', manager: 'Ishaan Gupta', status: 'Active', billable: false, rate: 0, budget: 900000, spent: 420000, startDate: d(-90), endDate: d(150), color: '#f59e0b', members: ['emp-013', 'emp-001', 'emp-016'], description: 'Unified component library, tokens and accessibility guidelines.' },
  { id: 'prj-4', code: 'NOV', name: 'Nova Health Mobile App', client: 'Nova Health', managerId: 'emp-010', manager: 'Arjun Nair', status: 'Active', billable: true, rate: 3400, budget: 5200000, spent: 2650000, startDate: d(-75), endDate: d(180), color: '#0ea5e9', members: ['emp-029', 'emp-017', 'emp-015'], description: 'Patient-facing mobile app for appointments, records and teleconsults.' },
  { id: 'prj-5', code: 'ORI', name: 'Data Lake Modernization', client: 'Orion Analytics', managerId: 'emp-020', manager: 'Manish Tiwari', status: 'Active', billable: true, rate: 3000, budget: 4100000, spent: 1450000, startDate: d(-60), endDate: d(210), color: '#10b981', members: ['emp-019', 'emp-018', 'emp-017'], description: 'Streaming ingestion, governed lakehouse and self-serve analytics.' },
  { id: 'prj-6', code: 'COE', name: 'COE3.0 Platform', client: 'Internal', managerId: 'emp-004', manager: 'Rohan Malhotra', status: 'Planning', billable: false, rate: 0, budget: 2500000, spent: 180000, startDate: d(15), endDate: d(300), color: '#ec4899', members: ['emp-001', 'emp-002', 'emp-004', 'emp-031'], description: 'Next-generation people operations platform — this product.' },
];

export const projectTasks = [
  { id: 'tsk-1', projectId: 'prj-1', name: 'Payments API integration', billable: true, estimate: 80 },
  { id: 'tsk-2', projectId: 'prj-1', name: 'KYC document workflow', billable: true, estimate: 60 },
  { id: 'tsk-3', projectId: 'prj-1', name: 'Fraud rules dashboard', billable: true, estimate: 40 },
  { id: 'tsk-4', projectId: 'prj-2', name: 'Checkout redesign', billable: true, estimate: 55 },
  { id: 'tsk-5', projectId: 'prj-2', name: 'Product listing revamp', billable: true, estimate: 45 },
  { id: 'tsk-6', projectId: 'prj-3', name: 'Component tokens', billable: false, estimate: 30 },
  { id: 'tsk-7', projectId: 'prj-3', name: 'Accessibility audit', billable: false, estimate: 25 },
  { id: 'tsk-8', projectId: 'prj-4', name: 'Appointment scheduling', billable: true, estimate: 70 },
  { id: 'tsk-9', projectId: 'prj-4', name: 'Teleconsult video', billable: true, estimate: 50 },
  { id: 'tsk-10', projectId: 'prj-5', name: 'Streaming ingestion', billable: true, estimate: 60 },
  { id: 'tsk-11', projectId: 'prj-6', name: 'Discovery workshops', billable: false, estimate: 20 },
];

const currentMonday = startOfWeek(new Date());

const entry = (id, employeeId, projectId, taskId, date, hours, description, status = 'Draft', billable = true) => ({
  id, employeeId, projectId, taskId, date, hours, description, status, billable,
  submittedAt: status === 'Draft' ? null : addDays(date, 1).toISOString(),
});

export const timesheetEntries = [
  // Current week — current user (draft)
  entry('tse-1001', 'emp-001', 'prj-1', 'tsk-1', iso(currentMonday), 6, 'Built payment intent API and wrote integration tests'),
  entry('tse-1002', 'emp-001', 'prj-3', 'tsk-6', iso(currentMonday), 2, 'Token naming conventions review', 'Draft', false),
  entry('tse-1003', 'emp-001', 'prj-1', 'tsk-2', iso(addDays(currentMonday, 1)), 5.5, 'KYC upload flow and validation states'),
  entry('tse-1004', 'emp-001', 'prj-3', 'tsk-7', iso(addDays(currentMonday, 1)), 2.5, 'Accessibility audit for form components', 'Draft', false),
  entry('tse-1005', 'emp-001', 'prj-1', 'tsk-1', iso(addDays(currentMonday, 2)), 7, 'Idempotency keys and retry handling'),
  entry('tse-1006', 'emp-001', 'prj-3', 'tsk-6', iso(addDays(currentMonday, 2)), 1, 'Token documentation', 'Draft', false),
  entry('tse-1007', 'emp-001', 'prj-1', 'tsk-3', iso(addDays(currentMonday, 3)), 4, 'Fraud rules table and filters'),
  entry('tse-1008', 'emp-001', 'prj-2', 'tsk-4', iso(addDays(currentMonday, 3)), 4, 'Checkout wireframe review with design'),
  entry('tse-1009', 'emp-001', 'prj-1', 'tsk-1', iso(addDays(currentMonday, 4)), 6, 'Payment reconciliation job'),
  entry('tse-1010', 'emp-001', 'prj-3', 'tsk-7', iso(addDays(currentMonday, 4)), 2, 'Fix focus trap in modal', 'Draft', false),

  // Previous week — submitted / approved
  entry('tse-1011', 'emp-001', 'prj-1', 'tsk-2', iso(addDays(currentMonday, -7)), 6, 'KYC workflow states', 'Approved'),
  entry('tse-1012', 'emp-001', 'prj-1', 'tsk-3', iso(addDays(currentMonday, -6)), 7, 'Fraud dashboard scaffolding', 'Approved'),
  entry('tse-1013', 'emp-001', 'prj-3', 'tsk-6', iso(addDays(currentMonday, -5)), 4, 'Design token migration', 'Approved', false),
  entry('tse-1014', 'emp-001', 'prj-2', 'tsk-4', iso(addDays(currentMonday, -4)), 8, 'Checkout A/B experiment', 'Approved'),
  entry('tse-1015', 'emp-001', 'prj-1', 'tsk-1', iso(addDays(currentMonday, -3)), 8, 'Payment webhook hardening', 'Approved'),

  // Team members — pending review
  entry('tse-1021', 'emp-016', 'prj-2', 'tsk-4', iso(addDays(currentMonday, -1)), 8, 'Checkout responsive layout', 'Submitted'),
  entry('tse-1022', 'emp-016', 'prj-3', 'tsk-6', iso(addDays(currentMonday, -2)), 8, 'Component API cleanup', 'Submitted', false),
  entry('tse-1023', 'emp-016', 'prj-2', 'tsk-5', iso(addDays(currentMonday, -3)), 8, 'Product tile interactions', 'Submitted'),
  entry('tse-1024', 'emp-015', 'prj-1', 'tsk-1', iso(addDays(currentMonday, -1)), 7, 'Payment regression suite', 'Submitted'),
  entry('tse-1025', 'emp-015', 'prj-4', 'tsk-8', iso(addDays(currentMonday, -2)), 8, 'Scheduling test scenarios', 'Submitted'),
  entry('tse-1026', 'emp-029', 'prj-4', 'tsk-9', iso(addDays(currentMonday, -1)), 8, 'Video consult prototype', 'Submitted'),
];

export const timesheetWeeks = [
  { weekStart: iso(currentMonday), status: 'Draft', totalHours: 40, submittedAt: null, approverId: 'emp-002' },
  { weekStart: iso(addDays(currentMonday, -7)), status: 'Approved', totalHours: 40, submittedAt: addDays(currentMonday, -3).toISOString(), approverId: 'emp-002' },
  { weekStart: iso(addDays(currentMonday, -14)), status: 'Approved', totalHours: 40, submittedAt: addDays(currentMonday, -10).toISOString(), approverId: 'emp-002' },
  { weekStart: iso(addDays(currentMonday, -21)), status: 'Approved', totalHours: 38.5, submittedAt: addDays(currentMonday, -17).toISOString(), approverId: 'emp-002' },
];

export const timesheetPolicies = {
  cadence: 'Weekly',
  submissionDeadline: 'Monday 12:00 PM for the previous week',
  minimumHours: 8,
  maximumHours: 12,
  lockPeriodDays: 14,
  reminders: ['Friday 5:00 PM', 'Monday 10:00 AM'],
  approval: 'Reporting manager',
};

export const projectStats = {
  active: projects.filter((p) => p.status === 'Active').length,
  totalBudget: projects.reduce((s, p) => s + p.budget, 0),
  totalSpent: projects.reduce((s, p) => s + p.spent, 0),
  billableUtilization: 78,
  teamMembers: new Set(projects.flatMap((p) => p.members)).size,
};

export const attendanceTrend = Array.from({ length: 14 }, (_, i) => {
  const date = addDays(new Date(), -13 + i);
  const logs = attendanceLogs.filter((l) => l.date === iso(date));
  const present = logs.filter((l) => ['Present', 'Late', 'WFH', 'Half Day'].includes(l.status)).length;
  const onLeave = logs.filter((l) => l.status === 'On Leave').length;
  return {
    date: iso(date),
    label: date.toLocaleString('en-IN', { day: '2-digit', month: 'short' }),
    present,
    onLeave,
    absent: Math.max(0, logs.length - present - onLeave),
    rate: logs.length ? Math.round((present / logs.length) * 100) : 0,
  };
});

export const monthlyAttendance = (employeeId, monthOffset = 0) => {
  const base = addMonths(new Date(), monthOffset);
  const prefix = `${base.getFullYear()}-${String(base.getMonth() + 1).padStart(2, '0')}`;
  return attendanceLogs.filter((l) => l.employeeId === employeeId && l.date.startsWith(prefix));
};

export { monthLabel, longDate };
