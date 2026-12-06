import {
  employees, findEmployee, enrichEmployee, directReports, presence,
  attendanceLogs, leaveSummary, announcements, celebrations, goals,
  hiringFunnel, payrollStats, payrollRuns, expenseClaims, expenseStats,
  tickets, helpdeskStats, projects, projectStats, onboardingStats,
  performanceStats, engagementStats, quickActions, leaveTypes,
  payslipsFor, timesheetEntries, interviews, offers, candidates, requisitions,
  reviews, policies, getClockState, attendanceTrend, documentStats,
} from '../data/index.js';
import { buildInbox } from './inbox.js';
import { iso, addDays, round, today } from '../data/utils.js';

const roleStats = (emp) => {
  const reports = directReports(emp.id);
  const reportIds = new Set(reports.map((r) => r.id));
  const teamPresence = presence.filter((p) => reportIds.has(p.employeeId));
  const presentNow = teamPresence.filter((p) => ['Working', 'Remote', 'In a meeting'].includes(p.state)).length;
  const myLeave = leaveSummary(emp.id);
  const leaveAvailable = myLeave.reduce((s, b) => s + b.available, 0);
  const myLogs = attendanceLogs.filter((l) => l.employeeId === emp.id);
  const workingDays = myLogs.filter((l) => !['On Leave', 'Absent'].includes(l.status)).length;
  const attendanceRate = myLogs.length ? Math.round((workingDays / myLogs.length) * 100) : 0;
  const weekEntries = timesheetEntries.filter((t) => t.employeeId === emp.id && t.status !== 'Approved');
  const weekHours = round(weekEntries.reduce((s, t) => s + t.hours, 0), 1);
  const myExpense = expenseStats(emp.id);
  const myTickets = tickets.filter((t) => t.requesterId === emp.id && !['Resolved', 'Closed'].includes(t.status));
  const inbox = buildInbox({ employeeId: emp.id });
  const approvals = inbox.filter((i) => i.kind === 'approval').length;

  switch (emp.role) {
    case 'manager':
      return {
        focus: 'Your team and approvals',
        stats: [
          { label: 'Team present now', value: `${presentNow}/${teamPresence.length}`, hint: 'Live presence', icon: 'users', tone: 'brand', href: '/team' },
          { label: 'Pending approvals', value: approvals, hint: 'Across all modules', icon: 'inbox', tone: 'amber', href: '/inbox' },
          { label: 'Timesheets to review', value: inbox.filter((i) => i.module === 'Timesheets').length, hint: 'This week', icon: 'timer', tone: 'sky', href: '/timesheets' },
          { label: 'Reviews due', value: reviews.filter((r) => reportIds.has(r.employeeId) && r.managerStatus !== 'Completed').length, hint: 'Q4 cycle', icon: 'target', tone: 'rose', href: '/performance' },
        ],
      };
    case 'hr':
    case 'admin':
    case 'exec':
      return {
        focus: emp.role === 'exec' ? 'Organization health' : 'People operations',
        stats: [
          { label: 'Total headcount', value: employees.length, hint: '+1 this month', icon: 'users', tone: 'brand', href: '/people' },
          { label: 'New joiners', value: onboardingStats.newJoiners, hint: 'In onboarding', icon: 'user-plus', tone: 'teal', href: '/onboarding' },
          { label: 'Attrition rate', value: '3.1%', hint: '↓ 0.4% vs last quarter', icon: 'trending-down', tone: 'emerald', href: '/reports' },
          { label: 'Policy acknowledgement', value: `${documentStats.acknowledgementRate}%`, hint: 'Across all policies', icon: 'shield-check', tone: 'sky', href: '/documents' },
        ],
      };
    case 'recruiter':
      return {
        focus: 'Hiring pipeline',
        stats: [
          { label: 'Open requisitions', value: requisitions.filter((r) => r.status === 'Open' || r.status === 'Interviewing').length, hint: `${requisitions.reduce((s, r) => s + r.openings, 0)} open roles`, icon: 'briefcase', tone: 'brand', href: '/hiring' },
          { label: 'Active candidates', value: candidates.filter((c) => !['Hired', 'Rejected'].includes(c.stage)).length, hint: 'Across all stages', icon: 'user-search', tone: 'sky', href: '/hiring' },
          { label: 'Interviews this week', value: interviews.length, hint: 'Next 7 days', icon: 'calendar-clock', tone: 'amber', href: '/hiring' },
          { label: 'Offers pending', value: offers.filter((o) => o.status !== 'Accepted').length, hint: 'Awaiting action', icon: 'file-signature', tone: 'rose', href: '/hiring' },
        ],
      };
    case 'payroll':
      return {
        focus: 'December payroll cycle',
        stats: [
          { label: 'Monthly payroll cost', value: `₹${(payrollStats.monthlyCost / 10000000).toFixed(2)} Cr`, hint: 'December run', icon: 'wallet', tone: 'emerald', href: '/payroll' },
          { label: 'Pending inputs', value: payrollStats.pendingInputs, hint: 'Before 24 Dec cutoff', icon: 'clipboard-list', tone: 'amber', href: '/payroll' },
          { label: 'Exceptions', value: payrollStats.exceptions, hint: 'Needs review', icon: 'alert-triangle', tone: 'rose', href: '/payroll' },
          { label: 'Next pay date', value: '31 Dec', hint: 'December 2026', icon: 'calendar-check', tone: 'sky', href: '/payroll' },
        ],
      };
    case 'finance':
      return {
        focus: 'Finance and reimbursements',
        stats: [
          { label: 'Claims pending', value: expenseClaims.filter((c) => c.status === 'Pending').length, hint: `₹${expenseClaims.filter((c) => c.status === 'Pending').reduce((s, c) => s + c.amount, 0).toLocaleString('en-IN')}`, icon: 'receipt', tone: 'brand', href: '/expenses' },
          { label: 'Reimbursed this month', value: `₹${(expenseClaims.filter((c) => c.paidOn).reduce((s, c) => s + c.amount, 0) / 1000).toFixed(0)}k`, hint: 'Across 3 claims', icon: 'banknote', tone: 'emerald', href: '/expenses' },
          { label: 'Advances outstanding', value: '₹19k', hint: '2 employees', icon: 'hand-coins', tone: 'amber', href: '/expenses' },
          { label: 'Payroll cost', value: `₹${(payrollStats.monthlyCost / 10000000).toFixed(2)} Cr`, hint: 'December run', icon: 'wallet', tone: 'sky', href: '/payroll' },
        ],
      };
    case 'projectManager':
      return {
        focus: 'Projects and utilization',
        stats: [
          { label: 'Active projects', value: projects.filter((p) => p.status === 'Active').length, hint: '2 in planning', icon: 'folder-kanban', tone: 'brand', href: '/projects' },
          { label: 'Billable utilization', value: `${projectStats.billableUtilization}%`, hint: '+3% vs last month', icon: 'gauge', tone: 'emerald', href: '/timesheets' },
          { label: 'Timesheets pending', value: inbox.filter((i) => i.module === 'Timesheets').length, hint: 'Team submissions', icon: 'timer', tone: 'amber', href: '/timesheets' },
          { label: 'Team members', value: projectStats.teamMembers, hint: 'Across projects', icon: 'users', tone: 'sky', href: '/projects' },
        ],
      };
    case 'helpdesk':
      return {
        focus: 'Service desk queue',
        stats: [
          { label: 'Open tickets', value: helpdeskStats.open, hint: `${helpdeskStats.unassigned} unassigned`, icon: 'life-buoy', tone: 'brand', href: '/helpdesk' },
          { label: 'SLA at risk', value: helpdeskStats.atRisk, hint: 'Action needed', icon: 'alert-triangle', tone: 'rose', href: '/helpdesk' },
          { label: 'Resolved this week', value: helpdeskStats.resolvedThisWeek, hint: 'Avg 6.4h', icon: 'check-circle', tone: 'emerald', href: '/helpdesk' },
          { label: 'CSAT score', value: helpdeskStats.csat, hint: 'Out of 5', icon: 'star', tone: 'amber', href: '/helpdesk' },
        ],
      };
    default:
      return {
        focus: 'Your day at a glance',
        stats: [
          { label: 'Leave available', value: `${leaveAvailable} days`, hint: 'Across 4 leave types', icon: 'palmtree', tone: 'brand', href: '/leave' },
          { label: 'Attendance', value: `${attendanceRate}%`, hint: 'Last 30 working days', icon: 'calendar-check', tone: 'teal', href: '/attendance' },
          { label: 'Timesheet hours', value: `${weekHours}h`, hint: 'This week', icon: 'timer', tone: 'sky', href: '/timesheets' },
          { label: 'Open tickets', value: myTickets.length, hint: myExpense.pending ? `${myExpense.pending} expense pending` : 'All clear', icon: 'life-buoy', tone: 'amber', href: '/helpdesk' },
        ],
      };
  }
};

export function buildDashboard(user) {
  const emp = findEmployee(user.employeeId);
  if (!emp) return null;
  const enriched = enrichEmployee(emp);
  const reports = directReports(emp.id);
  const reportIds = new Set(reports.map((r) => r.id));
  const inbox = buildInbox(user);
  const roleData = roleStats(emp);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const todayLog = attendanceLogs.find((l) => l.employeeId === emp.id && l.date === today());

  const teamPresence =
    ['employee'].includes(emp.role)
      ? presence.filter((p) => p.employeeId === emp.id)
      : emp.role === 'manager'
        ? presence.filter((p) => reportIds.has(p.employeeId) || p.employeeId === emp.id)
        : presence.slice(0, 8);

  const departmentSplit = Object.entries(
    employees.reduce((acc, e) => {
      acc[e.department] = (acc[e.department] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value], i) => ({
    name, value,
    color: ['#7c5cfc', '#14b8a6', '#10b981', '#ef4444', '#f59e0b', '#0ea5e9', '#64748b', '#ec4899', '#8b5cf6', '#22c55e'][i % 10],
  }));

  const headcountTrend = [
    { month: 'Jul', headcount: 26, joiners: 2, exits: 1 },
    { month: 'Aug', headcount: 27, joiners: 2, exits: 1 },
    { month: 'Sep', headcount: 29, joiners: 3, exits: 1 },
    { month: 'Oct', headcount: 30, joiners: 2, exits: 1 },
    { month: 'Nov', headcount: 30, joiners: 1, exits: 1 },
    { month: 'Dec', headcount: 31, joiners: 1, exits: 0 },
  ];

  const leaveUsage = leaveTypes.map((t) => ({
    name: t.name, type: t.name, used: 84, available: 120, color: t.color,
  }));

  return {
    user: {
      ...enriched,
      roleLabel: user.roleLabel || emp.role,
    },
    greeting,
    dateLabel: new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    focus: roleData.focus,
    stats: roleData.stats,
    clock: getClockState(emp.id),
    todayLog,
    inboxCount: inbox.length,
    approvalsCount: inbox.filter((i) => i.kind === 'approval').length,
    pendingApprovals: inbox.slice(0, 5),
    tasks: inbox.filter((i) => i.kind !== 'approval').slice(0, 4),
    attendanceTrend: attendanceTrend.slice(-7),
    leaveBalances: leaveSummary(emp.id),
    leaveUsage,
    teamPresence,
    teamSize: reports.length,
    announcements: announcements.slice(0, 3),
    celebrations: celebrations.slice(0, 3),
    hiringFunnel,
    hiringStats: {
      openRequisitions: requisitions.filter((r) => r.status === 'Open' || r.status === 'Interviewing').length,
      activeCandidates: candidates.filter((c) => !['Hired', 'Rejected'].includes(c.stage)).length,
      interviews: interviews.length,
      offersPending: offers.filter((o) => o.status !== 'Accepted').length,
    },
    goals: goals.filter((g) => g.employeeId === emp.id),
    payroll: {
      ...payrollStats,
      nextRun: payrollRuns.find((r) => r.status === 'Under review'),
    },
    tickets: tickets.filter((t) => t.requesterId === emp.id).slice(0, 3),
    ticketStats: helpdeskStats,
    onboarding: onboardingStats,
    performance: performanceStats,
    engagement: engagementStats,
    projectStats,
    documentStats,
    departmentSplit,
    headcountTrend,
    quickActions,
    payslips: payslipsFor(emp.id).slice(0, 3),
    currentWeekHours: round(
      timesheetEntries.filter((t) => t.employeeId === emp.id && t.date >= iso(addDays(new Date(), -7))).reduce((s, t) => s + t.hours, 0),
      1
    ),
  };
}
