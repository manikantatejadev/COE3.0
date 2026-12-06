import {
  employees, directReports, findEmployee, employeeName,
  leaveRequests, attendanceRequests, expenseClaims, assetRequests,
  timesheetEntries, reviews, offers, tickets, policies, onboardingCases,
  announcements,
} from '../data/index.js';

const now = () => new Date().toISOString();

/**
 * Builds the unified inbox for a user: approvals they own plus their own tasks.
 * This is the single place that aggregates cross-module work items.
 */
export function buildInbox(user) {
  const emp = findEmployee(user.employeeId);
  if (!emp) return [];
  const items = [];
  const myName = emp.name;
  const reports = new Set(directReports(emp.id).map((e) => e.id));

  // --- Approvals owned by the user -----------------------------------------
  leaveRequests
    .filter((r) => r.approverId === emp.id && r.status === 'Pending')
    .forEach((r) => {
      const requester = findEmployee(r.employeeId);
      items.push({
        id: r.id, kind: 'approval', module: 'Leave', type: 'leave',
        title: `${requester?.name || 'Employee'} requested ${r.days} day${r.days > 1 ? 's' : ''} of ${r.type}`,
        subtitle: `${r.fromDate} → ${r.toDate} · ${r.reason}`,
        requester: requester?.name, requesterId: r.employeeId,
        meta: `${r.days} day${r.days > 1 ? 's' : ''}`, amount: null,
        createdAt: r.appliedOn, priority: r.days > 3 ? 'high' : 'normal',
        href: '/leave', status: r.status, attachment: r.attachment,
      });
    });

  attendanceRequests
    .filter((r) => r.approverId === emp.id && r.status === 'Pending')
    .forEach((r) => {
      const requester = findEmployee(r.employeeId);
      items.push({
        id: r.id, kind: 'approval', module: 'Attendance', type: 'attendance',
        title: `${requester?.name || 'Employee'} requested ${r.type.toLowerCase()}`,
        subtitle: `${r.date} · ${r.reason}`,
        requester: requester?.name, requesterId: r.employeeId,
        meta: r.type, createdAt: r.createdAt, priority: 'normal',
        href: '/attendance', status: r.status,
      });
    });

  expenseClaims
    .filter((c) => c.approverId === emp.id && c.status === 'Pending')
    .forEach((c) => {
      items.push({
        id: c.id, kind: 'approval', module: 'Expenses', type: 'expense',
        title: `${c.employeeId === emp.id ? 'Your' : employeeName(c.employeeId) + "'s"} expense claim: ${c.title}`,
        subtitle: `${c.category} · ${c.lines.length} line item${c.lines.length > 1 ? 's' : ''}`,
        requester: employeeName(c.employeeId), requesterId: c.employeeId,
        meta: `₹${c.amount.toLocaleString('en-IN')}`, amount: c.amount,
        createdAt: c.submittedOn, priority: c.amount > 10000 ? 'high' : 'normal',
        href: '/expenses', status: c.status,
      });
    });

  if (reports.size > 0) {
    const byEmployee = {};
    timesheetEntries
      .filter((t) => reports.has(t.employeeId) && t.status === 'Submitted')
      .forEach((t) => {
        byEmployee[t.employeeId] = byEmployee[t.employeeId] || { hours: 0, ids: [], dates: new Set() };
        byEmployee[t.employeeId].hours += t.hours;
        byEmployee[t.employeeId].ids.push(t.id);
        byEmployee[t.employeeId].dates.add(t.date);
      });
    Object.entries(byEmployee).forEach(([employeeId, data]) => {
      items.push({
        id: `ts-${employeeId}`, kind: 'approval', module: 'Timesheets', type: 'timesheet',
        title: `${employeeName(employeeId)} submitted a timesheet`,
        subtitle: `${data.hours} hours across ${data.dates.size} day${data.dates.size > 1 ? 's' : ''}`,
        requester: employeeName(employeeId), requesterId: employeeId,
        meta: `${data.hours}h`, createdAt: now(), priority: 'normal',
        href: '/timesheets', status: 'Submitted', entryIds: data.ids,
      });
    });
  }

  offers
    .filter((o) => o.status === 'Pending approval' && (o.approvedBy === myName || ['hr', 'admin', 'recruiter'].includes(emp.role)))
    .forEach((o) => {
      items.push({
        id: o.id, kind: 'approval', module: 'Hiring', type: 'offer',
        title: `Offer approval: ${o.candidate}`,
        subtitle: `${o.role} · ${o.department}`,
        requester: o.approvedBy, meta: `₹${(o.ctc / 100000).toFixed(1)} LPA`,
        createdAt: now(), priority: 'high', href: '/hiring', status: o.status,
      });
    });

  if (reports.size > 0) {
    reviews
      .filter((r) => reports.has(r.employeeId) && r.managerStatus !== 'Completed')
      .forEach((r) => {
        items.push({
          id: r.id, kind: 'review', module: 'Performance', type: 'review',
          title: `Manager review: ${r.employee}`,
          subtitle: `Q4 2026 · Self review ${r.selfStatus.toLowerCase()}`,
          requester: r.employee, meta: 'Due 12 Dec', createdAt: now(),
          priority: 'normal', href: '/performance', status: r.managerStatus,
        });
      });
  }

  assetRequests
    .filter((r) => r.status === 'Pending' && r.approver === myName)
    .forEach((r) => {
      items.push({
        id: r.id, kind: 'approval', module: 'Assets', type: 'asset',
        title: `Asset request: ${r.item}`,
        subtitle: `${r.employee} · ${r.reason}`,
        requester: r.employee, meta: r.item, createdAt: r.requestedOn,
        priority: 'normal', href: '/assets', status: r.status,
      });
    });

  // --- My own tasks --------------------------------------------------------
  leaveRequests
    .filter((r) => r.employeeId === emp.id && r.status === 'Pending')
    .forEach((r) => {
      items.push({
        id: `my-${r.id}`, kind: 'task', module: 'Leave', type: 'leave-status',
        title: `Your ${r.type} request is awaiting approval`,
        subtitle: `${r.fromDate} → ${r.toDate} · Approver: ${r.approverName}`,
        requester: myName, meta: `${r.days} day${r.days > 1 ? 's' : ''}`,
        createdAt: r.appliedOn, priority: 'normal', href: '/leave', status: r.status,
      });
    });

  timesheetEntries
    .filter((t) => t.employeeId === emp.id && t.status === 'Draft')
    .slice(0, 1)
    .forEach(() => {
      items.push({
        id: `my-timesheet`, kind: 'task', module: 'Timesheets', type: 'timesheet-draft',
        title: 'Your timesheet is in draft', subtitle: 'Complete and submit this week’s hours before Monday 12 PM',
        requester: myName, meta: 'This week', createdAt: now(), priority: 'normal',
        href: '/timesheets', status: 'Draft',
      });
    });

  tickets
    .filter((t) => t.assigneeId === emp.id && !['Resolved', 'Closed'].includes(t.status))
    .forEach((t) => {
      items.push({
        id: t.id, kind: 'task', module: 'Helpdesk', type: 'ticket',
        title: `Assigned ticket: ${t.subject}`,
        subtitle: `${t.requester} · ${t.categoryName}`,
        requester: t.requester, meta: t.priority, createdAt: t.createdAt,
        priority: t.priority === 'Urgent' || t.priority === 'High' ? 'high' : 'normal',
        href: '/helpdesk', status: t.status,
      });
    });

  policies
    .filter((p) => p.required && p.status === 'Published' && p.acknowledged < p.total)
    .slice(0, 1)
    .forEach((p) => {
      items.push({
        id: `ack-${p.id}`, kind: 'task', module: 'Documents', type: 'policy',
        title: `Acknowledge ${p.name}`,
        subtitle: `${p.category} · ${p.version} · Effective ${p.effectiveDate}`,
        requester: p.owner, meta: 'Policy', createdAt: now(), priority: 'normal',
        href: '/documents', status: 'Pending',
      });
    });

  onboardingCases
    .filter((c) => c.status !== 'Completed' && c.tasks.some((t) => t.owner.includes(myName.split(' ')[0]) && t.status !== 'Completed'))
    .forEach((c) => {
      items.push({
        id: `onb-${c.id}`, kind: 'task', module: 'Onboarding', type: 'onboarding',
        title: `Onboarding tasks for ${c.name}`,
        subtitle: `${c.role} · Joins ${c.startDate}`,
        requester: c.name, meta: `${c.progress}% complete`, createdAt: now(),
        priority: 'normal', href: '/onboarding', status: c.status,
      });
    });

  const priorityRank = { high: 0, normal: 1, low: 2 };
  return items.sort((a, b) => {
    if (priorityRank[a.priority] !== priorityRank[b.priority]) return priorityRank[a.priority] - priorityRank[b.priority];
    return String(b.createdAt).localeCompare(String(a.createdAt));
  });
}

export function applyDecision(user, id, decision, note = '') {
  const statusMap = {
    approve: 'Approved',
    reject: 'Rejected',
    return: 'Returned',
  };
  const status = statusMap[decision] || 'Approved';
  const actedAt = now();
  const actor = findEmployee(user.employeeId)?.name || 'User';

  const leave = leaveRequests.find((r) => r.id === id);
  if (leave) {
    leave.status = status;
    leave.timeline = leave.timeline || [];
    leave.timeline.push({ at: actedAt, action: status, by: actor, note });
    return { module: 'Leave', id, status };
  }
  const att = attendanceRequests.find((r) => r.id === id);
  if (att) {
    att.status = status;
    return { module: 'Attendance', id, status };
  }
  const exp = expenseClaims.find((c) => c.id === id);
  if (exp) {
    exp.status = status;
    exp.timeline = exp.timeline || [];
    exp.timeline.push({ at: actedAt, action: status, by: actor, note });
    return { module: 'Expenses', id, status };
  }
  if (id.startsWith('ts-')) {
    const employeeId = id.slice(3);
    timesheetEntries
      .filter((t) => t.employeeId === employeeId && t.status === 'Submitted')
      .forEach((t) => { t.status = decision === 'approve' ? 'Approved' : 'Returned'; });
    return { module: 'Timesheets', id, status };
  }
  const offer = offers.find((o) => o.id === id);
  if (offer) {
    offer.status = decision === 'approve' ? 'Released' : 'Rejected';
    return { module: 'Hiring', id, status };
  }
  const review = reviews.find((r) => r.id === id);
  if (review) {
    review.managerStatus = decision === 'approve' ? 'Completed' : 'Returned';
    return { module: 'Performance', id, status };
  }
  const asset = assetRequests.find((r) => r.id === id);
  if (asset) {
    asset.status = status;
    return { module: 'Assets', id, status };
  }
  const ticket = tickets.find((t) => t.id === id);
  if (ticket) {
    ticket.status = decision === 'approve' ? 'Resolved' : 'In progress';
    ticket.updatedAt = actedAt;
    return { module: 'Helpdesk', id, status: ticket.status };
  }
  return null;
}

export function markNotificationRead(id) {
  // notifications are imported lazily to avoid a circular import in tests
  return id;
}

export { announcements };
