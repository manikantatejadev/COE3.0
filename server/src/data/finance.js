import { addMonths, iso, round, seeded } from './utils.js';
import { employees } from './employees.js';

// ---------------------------------------------------------------------------
// Compensation
// ---------------------------------------------------------------------------
export const salaryComponents = [
  { id: 'basic', name: 'Basic Salary', type: 'Earning', taxable: true, percent: 40 },
  { id: 'hra', name: 'House Rent Allowance', type: 'Earning', taxable: true, percent: 20 },
  { id: 'special', name: 'Special Allowance', type: 'Earning', taxable: true, percent: 25 },
  { id: 'transport', name: 'Transport Allowance', type: 'Earning', taxable: true, percent: 4 },
  { id: 'internet', name: 'Internet Allowance', type: 'Earning', taxable: true, percent: 2 },
  { id: 'lta', name: 'Leave Travel Allowance', type: 'Earning', taxable: false, percent: 9 },
  { id: 'pf', name: 'Provident Fund', type: 'Deduction', taxable: false, percent: 0 },
  { id: 'pt', name: 'Professional Tax', type: 'Deduction', taxable: false, percent: 0 },
  { id: 'tax', name: 'Income Tax (TDS)', type: 'Deduction', taxable: false, percent: 0 },
  { id: 'insurance', name: 'Group Health Insurance', type: 'Deduction', taxable: false, percent: 0 },
];

export const getSalaryStructure = (employee) => {
  const annual = employee?.salary || 0;
  const monthly = round(annual / 12);
  const earnings = [
    { name: 'Basic Salary', amount: round(monthly * 0.4) },
    { name: 'House Rent Allowance', amount: round(monthly * 0.2) },
    { name: 'Special Allowance', amount: round(monthly * 0.25) },
    { name: 'Transport Allowance', amount: round(monthly * 0.04) },
    { name: 'Internet Allowance', amount: round(monthly * 0.02) },
    { name: 'Leave Travel Allowance', amount: round(monthly * 0.09) },
  ];
  const gross = earnings.reduce((s, e) => s + e.amount, 0);
  const deductions = [
    { name: 'Provident Fund', amount: 1800 },
    { name: 'Professional Tax', amount: 200 },
    { name: 'Income Tax (TDS)', amount: round(gross * 0.081) },
    { name: 'Group Health Insurance', amount: 1200 },
  ];
  const totalDeductions = deductions.reduce((s, d) => s + d.amount, 0);
  return {
    annual,
    monthly,
    gross,
    earnings,
    deductions,
    totalDeductions,
    net: gross - totalDeductions,
    currency: 'INR',
    payGroup: 'India Monthly',
    payFrequency: 'Monthly',
    effectiveFrom: employee?.joinDate || '2023-01-01',
  };
};

const monthName = (date) => date.toLocaleString('en-IN', { month: 'long', year: 'numeric' });

const buildPayslips = () => {
  const list = [];
  employees.forEach((emp) => {
    const structure = getSalaryStructure(emp);
    for (let offset = 0; offset <= 5; offset += 1) {
      const date = addMonths(new Date(), -offset);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const isCurrent = offset === 0;
      const rand = seeded(3000 + Number(emp.id.slice(-3)) + offset);
      const variable = offset === 3 ? 15000 : 0;
      const leaveDeduction = emp.id === 'emp-001' && offset === 1 ? 0 : 0;
      const gross = structure.gross + variable - leaveDeduction;
      const deductions = structure.deductions.map((d) => ({ ...d }));
      const totalDeductions = deductions.reduce((s, d) => s + d.amount, 0);
      list.push({
        id: `pay-${emp.id}-${monthKey}`,
        employeeId: emp.id,
        month: monthKey,
        period: monthName(date),
        status: isCurrent ? 'Processing' : 'Paid',
        paidOn: isCurrent ? null : iso(new Date(date.getFullYear(), date.getMonth() + 1, 0)),
        gross,
        totalDeductions,
        net: gross - totalDeductions,
        variablePay: variable,
        earnings: structure.earnings,
        deductions,
        ytdGross: round((structure.gross * (offset + 1)) / 100000) * 100000,
        ytdTax: round(structure.deductions[2].amount * (offset + 1)),
        currency: 'INR',
        payGroup: 'India Monthly',
        bank: emp.bank,
        generatedAt: new Date(date.getFullYear(), date.getMonth(), 24).toISOString(),
        seededValue: round(rand() * 100),
      });
    }
  });
  return list;
};

export const payslips = buildPayslips();

export const payslipsFor = (employeeId) =>
  payslips.filter((p) => p.employeeId === employeeId).sort((a, b) => (a.month < b.month ? 1 : -1));

export const payrollRuns = [
  {
    id: 'run-2026-12', period: 'December 2026', month: '2026-12', status: 'Under review',
    employees: employees.length, gross: 61850000, deductions: 7420000, net: 54430000,
    employerCost: 66120000, cutoff: '2026-12-24', payDate: '2026-12-31',
    inputsPending: 4, exceptions: 3, variance: 1.8, runBy: 'Vikram Rao',
    stages: [
      { name: 'Open period', status: 'done', date: '2026-12-01' },
      { name: 'Collect inputs', status: 'done', date: '2026-12-20' },
      { name: 'Validate', status: 'active', date: '2026-12-23' },
      { name: 'Calculate', status: 'pending', date: '2026-12-24' },
      { name: 'Review & approve', status: 'pending', date: '2026-12-26' },
      { name: 'Pay & publish', status: 'pending', date: '2026-12-31' },
    ],
  },
  {
    id: 'run-2026-11', period: 'November 2026', month: '2026-11', status: 'Closed',
    employees: employees.length, gross: 60750000, deductions: 7300000, net: 53450000,
    employerCost: 64960000, cutoff: '2026-11-24', payDate: '2026-11-30',
    inputsPending: 0, exceptions: 0, variance: 2.1, runBy: 'Vikram Rao',
    stages: [
      { name: 'Open period', status: 'done', date: '2026-11-01' },
      { name: 'Collect inputs', status: 'done', date: '2026-11-20' },
      { name: 'Validate', status: 'done', date: '2026-11-22' },
      { name: 'Calculate', status: 'done', date: '2026-11-24' },
      { name: 'Review & approve', status: 'done', date: '2026-11-26' },
      { name: 'Pay & publish', status: 'done', date: '2026-11-30' },
    ],
  },
  {
    id: 'run-2026-10', period: 'October 2026', month: '2026-10', status: 'Closed',
    employees: 30, gross: 59200000, deductions: 7150000, net: 52050000,
    employerCost: 63340000, cutoff: '2026-10-24', payDate: '2026-10-31',
    inputsPending: 0, exceptions: 0, variance: -0.4, runBy: 'Vikram Rao',
    stages: [
      { name: 'Open period', status: 'done', date: '2026-10-01' },
      { name: 'Collect inputs', status: 'done', date: '2026-10-20' },
      { name: 'Validate', status: 'done', date: '2026-10-22' },
      { name: 'Calculate', status: 'done', date: '2026-10-24' },
      { name: 'Review & approve', status: 'done', date: '2026-10-26' },
      { name: 'Pay & publish', status: 'done', date: '2026-10-31' },
    ],
  },
  {
    id: 'run-2027-01', period: 'January 2027', month: '2027-01', status: 'Draft',
    employees: employees.length, gross: 0, deductions: 0, net: 0, employerCost: 0,
    cutoff: '2027-01-24', payDate: '2027-01-31', inputsPending: 31, exceptions: 0, variance: 0, runBy: 'Vikram Rao',
    stages: [
      { name: 'Open period', status: 'active', date: '2027-01-01' },
      { name: 'Collect inputs', status: 'pending', date: '2027-01-20' },
      { name: 'Validate', status: 'pending', date: '2027-01-22' },
      { name: 'Calculate', status: 'pending', date: '2027-01-24' },
      { name: 'Review & approve', status: 'pending', date: '2027-01-26' },
      { name: 'Pay & publish', status: 'pending', date: '2027-01-31' },
    ],
  },
];

export const payrollExceptions = [
  { id: 'pex-1', employeeId: 'emp-015', employee: 'Riya Bose', type: 'Missing bank details', detail: 'Bank account not verified for first payroll', severity: 'high', status: 'Open' },
  { id: 'pex-2', employeeId: 'emp-024', employee: 'Yash Thakur', type: 'Exit settlement pending', detail: 'Full & final settlement requires approval', severity: 'medium', status: 'In review' },
  { id: 'pex-3', employeeId: 'emp-016', employee: 'Karan Mehta', type: 'Unapproved timesheet', detail: '8 hours pending approval before cutoff', severity: 'medium', status: 'Open' },
  { id: 'pex-4', employeeId: 'emp-029', employee: 'Rishabh Shah', type: 'Reimbursement included', detail: 'Approved expense claim of ₹4,200 added', severity: 'low', status: 'Resolved' },
];

export const payrollStats = {
  monthlyCost: 66120000,
  avgCtc: 2645000,
  headcount: employees.length,
  pendingInputs: 4,
  exceptions: 3,
  nextPayDate: '2026-12-31',
  costTrend: [
    { month: 'Jul', cost: 58.2 }, { month: 'Aug', cost: 59.1 }, { month: 'Sep', cost: 60.4 },
    { month: 'Oct', cost: 59.2 }, { month: 'Nov', cost: 60.8 }, { month: 'Dec', cost: 66.1 },
  ],
};

// ---------------------------------------------------------------------------
// Expenses & travel
// ---------------------------------------------------------------------------
export const expenseCategories = [
  { id: 'travel', name: 'Travel', icon: 'plane', limit: 50000, receiptRequired: true, color: '#7c5cfc' },
  { id: 'meals', name: 'Meals & Entertainment', icon: 'utensils', limit: 5000, receiptRequired: true, color: '#f59e0b' },
  { id: 'lodging', name: 'Lodging', icon: 'hotel', limit: 12000, receiptRequired: true, color: '#0ea5e9' },
  { id: 'software', name: 'Software & Tools', icon: 'laptop', limit: 15000, receiptRequired: true, color: '#14b8a6' },
  { id: 'learning', name: 'Learning', icon: 'graduation-cap', limit: 25000, receiptRequired: true, color: '#ec4899' },
  { id: 'internet', name: 'Internet & Phone', icon: 'wifi', limit: 3000, receiptRequired: false, color: '#10b981' },
  { id: 'wellness', name: 'Wellness', icon: 'heart-pulse', limit: 5000, receiptRequired: true, color: '#ef4444' },
  { id: 'other', name: 'Other', icon: 'receipt', limit: 5000, receiptRequired: true, color: '#64748b' },
];

const d = (offset) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
};

export const expenseClaims = [
  {
    id: 'exp-1001', employeeId: 'emp-001', title: 'Client visit — Mumbai', categoryId: 'travel', category: 'Travel',
    amount: 8450, currency: 'INR', status: 'Approved', submittedOn: d(-18), approverId: 'emp-002', approver: 'Priya Menon',
    projectId: 'prj-1', project: 'Atlas Banking Platform', paidOn: d(-9), paymentRef: 'NEFT-889102',
    lines: [
      { id: 'el-1', date: d(-20), category: 'Travel', description: 'Flight BLR → BOM', amount: 5200, receipt: 'flight-ticket.pdf' },
      { id: 'el-2', date: d(-20), category: 'Travel', description: 'Airport cab', amount: 950, receipt: 'cab-receipt.jpg' },
      { id: 'el-3', date: d(-19), category: 'Lodging', description: 'Hotel stay — 1 night', amount: 2300, receipt: 'hotel-invoice.pdf' },
    ],
    timeline: [
      { at: d(-18), action: 'Submitted', by: 'Aarav Sharma' },
      { at: d(-17), action: 'Manager approved', by: 'Priya Menon' },
      { at: d(-9), action: 'Reimbursed', by: 'Finance' },
    ],
  },
  {
    id: 'exp-1002', employeeId: 'emp-001', title: 'Team offsite dinner', categoryId: 'meals', category: 'Meals & Entertainment',
    amount: 3200, currency: 'INR', status: 'Pending', submittedOn: d(-2), approverId: 'emp-002', approver: 'Priya Menon',
    projectId: null, project: null, paidOn: null, paymentRef: null,
    lines: [{ id: 'el-4', date: d(-3), category: 'Meals', description: 'Team dinner — 6 people', amount: 3200, receipt: 'restaurant-bill.jpg' }],
    timeline: [{ at: d(-2), action: 'Submitted', by: 'Aarav Sharma' }, { at: d(-2), action: 'Awaiting approval', by: 'Priya Menon' }],
  },
  {
    id: 'exp-1003', employeeId: 'emp-016', title: 'Home internet reimbursement', categoryId: 'internet', category: 'Internet & Phone',
    amount: 1500, currency: 'INR', status: 'Pending', submittedOn: d(-1), approverId: 'emp-002', approver: 'Priya Menon',
    projectId: null, project: null, paidOn: null, paymentRef: null,
    lines: [{ id: 'el-5', date: d(-5), category: 'Internet', description: 'Monthly broadband — November', amount: 1500, receipt: 'broadband-bill.pdf' }],
    timeline: [{ at: d(-1), action: 'Submitted', by: 'Karan Mehta' }],
  },
  {
    id: 'exp-1004', employeeId: 'emp-015', title: 'Testing conference ticket', categoryId: 'learning', category: 'Learning',
    amount: 12000, currency: 'INR', status: 'Approved', submittedOn: d(-12), approverId: 'emp-002', approver: 'Priya Menon',
    projectId: null, project: null, paidOn: d(-5), paymentRef: 'NEFT-889240',
    lines: [{ id: 'el-6', date: d(-14), category: 'Learning', description: 'TestCon 2026 — delegate pass', amount: 12000, receipt: 'testcon-invoice.pdf' }],
    timeline: [{ at: d(-12), action: 'Submitted', by: 'Riya Bose' }, { at: d(-11), action: 'Approved', by: 'Priya Menon' }, { at: d(-5), action: 'Reimbursed', by: 'Finance' }],
  },
  {
    id: 'exp-1005', employeeId: 'emp-013', title: 'Design tool subscription', categoryId: 'software', category: 'Software & Tools',
    amount: 4500, currency: 'INR', status: 'Returned', submittedOn: d(-7), approverId: 'emp-014', approver: 'Ishaan Gupta',
    projectId: null, project: null, paidOn: null, paymentRef: null,
    lines: [{ id: 'el-7', date: d(-9), category: 'Software', description: 'Figma annual plan', amount: 4500, receipt: 'figma-receipt.pdf' }],
    timeline: [{ at: d(-7), action: 'Submitted', by: 'Diya Patel' }, { at: d(-6), action: 'Returned', by: 'Ishaan Gupta', note: 'Please attach the GST invoice' }],
  },
  {
    id: 'exp-1006', employeeId: 'emp-029', title: 'Client workshop travel', categoryId: 'travel', category: 'Travel',
    amount: 6800, currency: 'INR', status: 'Approved', submittedOn: d(-15), approverId: 'emp-002', approver: 'Priya Menon',
    projectId: 'prj-4', project: 'Nova Health Mobile App', paidOn: d(-6), paymentRef: 'NEFT-889301',
    lines: [
      { id: 'el-8', date: d(-17), category: 'Travel', description: 'Train BLR → BOM', amount: 2800, receipt: 'train-ticket.pdf' },
      { id: 'el-9', date: d(-17), category: 'Lodging', description: 'Hotel — 1 night', amount: 4000, receipt: 'hotel-invoice.pdf' },
    ],
    timeline: [{ at: d(-15), action: 'Submitted', by: 'Rishabh Shah' }, { at: d(-14), action: 'Approved', by: 'Priya Menon' }, { at: d(-6), action: 'Reimbursed', by: 'Finance' }],
  },
  {
    id: 'exp-1007', employeeId: 'emp-023', title: 'Customer dinner', categoryId: 'meals', category: 'Meals & Entertainment',
    amount: 5400, currency: 'INR', status: 'Pending', submittedOn: d(-1), approverId: 'emp-022', approver: 'Sameer Khan',
    projectId: null, project: null, paidOn: null, paymentRef: null,
    lines: [{ id: 'el-10', date: d(-2), category: 'Meals', description: 'Client dinner — 4 people', amount: 5400, receipt: 'dinner-bill.jpg' }],
    timeline: [{ at: d(-1), action: 'Submitted', by: 'Aisha Sheikh' }],
  },
  {
    id: 'exp-1008', employeeId: 'emp-018', title: 'Cloud certification exam', categoryId: 'learning', category: 'Learning',
    amount: 15000, currency: 'INR', status: 'Pending', submittedOn: d(-3), approverId: 'emp-004', approver: 'Rohan Malhotra',
    projectId: null, project: null, paidOn: null, paymentRef: null,
    lines: [{ id: 'el-11', date: d(-4), category: 'Learning', description: 'AWS Solutions Architect exam', amount: 15000, receipt: 'aws-exam.pdf' }],
    timeline: [{ at: d(-3), action: 'Submitted', by: 'Dev Sharma' }],
  },
];

export const advances = [
  { id: 'adv-1', employeeId: 'emp-001', amount: 10000, outstanding: 4000, purpose: 'Client visit advance', status: 'Partially settled', issuedOn: d(-30) },
  { id: 'adv-2', employeeId: 'emp-023', amount: 15000, outstanding: 15000, purpose: 'Sales travel advance', status: 'Open', issuedOn: d(-8) },
  { id: 'adv-3', employeeId: 'emp-016', amount: 5000, outstanding: 0, purpose: 'Team offsite advance', status: 'Settled', issuedOn: d(-45) },
];

export const expenseStats = (employeeId) => {
  const mine = expenseClaims.filter((c) => c.employeeId === employeeId);
  return {
    total: mine.reduce((s, c) => s + c.amount, 0),
    pending: mine.filter((c) => c.status === 'Pending').length,
    approved: mine.filter((c) => c.status === 'Approved').length,
    reimbursed: mine.filter((c) => c.paidOn).reduce((s, c) => s + c.amount, 0),
    claims: mine.length,
  };
};

export const expensePolicies = [
  { id: 'pol-exp-1', name: 'Travel & Lodging', category: 'Travel', limit: '₹50,000 / trip', receipt: 'Required above ₹500', approver: 'Reporting manager', notes: 'Economy class flights for trips under 4 hours.' },
  { id: 'pol-exp-2', name: 'Meals & Entertainment', category: 'Meals', limit: '₹5,000 / event', receipt: 'Required', approver: 'Reporting manager', notes: 'Business purpose and attendee list required.' },
  { id: 'pol-exp-3', name: 'Internet reimbursement', category: 'Internet', limit: '₹3,000 / month', receipt: 'Optional', approver: 'Reporting manager', notes: 'Applicable to remote and hybrid employees.' },
  { id: 'pol-exp-4', name: 'Learning & certifications', category: 'Learning', limit: '₹25,000 / year', receipt: 'Required', approver: 'Manager + HR', notes: 'Must be relevant to the role and approved before purchase.' },
];
