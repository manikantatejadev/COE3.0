import { Router } from 'express';
import {
  expenseClaims, expenseCategories, expenseStats, advances, expensePolicies,
  findEmployee, directReports, employees,
} from '../data/index.js';
import { uid, iso } from '../data/utils.js';

const router = Router();

const decorate = (claim) => ({
  ...claim,
  employee: findEmployee(claim.employeeId)?.name || 'Unknown',
  employeeCode: findEmployee(claim.employeeId)?.code,
  department: findEmployee(claim.employeeId)?.department,
});

router.get('/', (req, res) => {
  const emp = findEmployee(req.user.employeeId);
  const isFinance = ['finance', 'admin', 'payroll'].includes(req.user.roleKey);
  const reports = directReports(emp.id);
  const reportIds = new Set(reports.map((r) => r.id));
  const mine = expenseClaims.filter((c) => c.employeeId === emp.id);
  const team = expenseClaims.filter((c) => reportIds.has(c.employeeId));
  const all = isFinance ? expenseClaims : [...mine, ...team.filter((c) => !mine.find((m) => m.id === c.id))];
  const pending = all.filter((c) => c.status === 'Pending');
  res.json({
    claims: all.map(decorate).sort((a, b) => (a.submittedOn < b.submittedOn ? 1 : -1)),
    myClaims: mine.map(decorate),
    approvals: pending.filter((c) => c.approverId === emp.id || isFinance).map(decorate),
    categories: expenseCategories,
    policies: expensePolicies,
    advances: advances.filter((a) => a.employeeId === emp.id || isFinance),
    stats: {
      ...expenseStats(emp.id),
      pendingAmount: pending.reduce((s, c) => s + c.amount, 0),
      teamPending: pending.length,
      reimbursedThisMonth: expenseClaims.filter((c) => c.paidOn).reduce((s, c) => s + c.amount, 0),
      avgApprovalDays: 2.4,
    },
    admin: isFinance,
  });
});

router.get('/approvals', (req, res) => {
  const emp = findEmployee(req.user.employeeId);
  const reports = directReports(emp.id);
  const reportIds = new Set(reports.map((r) => r.id));
  const pending = expenseClaims.filter((c) => c.status === 'Pending' && (c.approverId === emp.id || ['finance', 'admin'].includes(req.user.roleKey)));
  res.json({ approvals: pending.map(decorate), total: pending.length });
});

router.post('/claims', (req, res) => {
  const emp = findEmployee(req.user.employeeId);
  const { title, categoryId, lines, projectId } = req.body || {};
  if (!title || !categoryId || !Array.isArray(lines) || !lines.length) {
    return res.status(400).json({ error: 'Validation', message: 'Title, category and at least one line item are required.' });
  }
  const category = expenseCategories.find((c) => c.id === categoryId);
  const amount = lines.reduce((s, l) => s + Number(l.amount || 0), 0);
  if (amount <= 0) return res.status(400).json({ error: 'Validation', message: 'Claim amount must be greater than zero.' });
  const claim = {
    id: uid('exp'),
    employeeId: emp.id,
    title,
    categoryId,
    category: category?.name || 'Other',
    amount,
    currency: 'INR',
    status: 'Pending',
    submittedOn: iso(new Date()),
    approverId: emp.managerId,
    approver: findEmployee(emp.managerId)?.name || 'Finance',
    projectId: projectId || null,
    project: null,
    paidOn: null,
    paymentRef: null,
    lines: lines.map((l, i) => ({ id: `el-${Date.now()}-${i}`, ...l, amount: Number(l.amount || 0) })),
    timeline: [{ at: new Date().toISOString(), action: 'Submitted', by: emp.name }],
  };
  expenseClaims.unshift(claim);
  res.status(201).json({ claim: decorate(claim), message: 'Expense claim submitted.' });
});

router.post('/claims/:id/decision', (req, res) => {
  const claim = expenseClaims.find((c) => c.id === req.params.id);
  if (!claim) return res.status(404).json({ error: 'Not found' });
  const actor = findEmployee(req.user.employeeId);
  const { decision, note } = req.body || {};
  claim.status = decision === 'approve' ? 'Approved' : decision === 'reject' ? 'Rejected' : 'Returned';
  claim.timeline = claim.timeline || [];
  claim.timeline.push({ at: new Date().toISOString(), action: claim.status, by: actor?.name || 'Approver', note: note || '' });
  res.json({ claim: decorate(claim), message: `Claim ${claim.status.toLowerCase()}.` });
});

router.post('/advances', (req, res) => {
  const emp = findEmployee(req.user.employeeId);
  const { amount, purpose } = req.body || {};
  if (!amount || Number(amount) <= 0) return res.status(400).json({ error: 'Validation', message: 'A valid amount is required.' });
  const advance = {
    id: uid('adv'),
    employeeId: emp.id,
    amount: Number(amount),
    outstanding: Number(amount),
    purpose: purpose || 'Advance request',
    status: 'Open',
    issuedOn: iso(new Date()),
  };
  advances.unshift(advance);
  res.status(201).json({ advance, message: 'Advance request submitted.' });
});

router.get('/policies', (req, res) => {
  res.json({ policies: expensePolicies, categories: expenseCategories });
});

export default router;
