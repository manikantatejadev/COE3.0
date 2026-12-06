import { addDays } from './utils.js';

const d = (offset) => addDays(new Date(), offset).toISOString().slice(0, 10);
const t = (hoursAgo) => new Date(Date.now() - hoursAgo * 3600 * 1000).toISOString();

// ---------------------------------------------------------------------------
// Helpdesk
// ---------------------------------------------------------------------------
export const ticketCategories = [
  { id: 'hr', name: 'HR & Policies', color: '#7c5cfc', slaHours: 24, group: 'People Ops' },
  { id: 'payroll', name: 'Payroll & Benefits', color: '#10b981', slaHours: 24, group: 'Payroll' },
  { id: 'it', name: 'IT & Access', color: '#0ea5e9', slaHours: 8, group: 'IT Support' },
  { id: 'facilities', name: 'Facilities', color: '#f59e0b', slaHours: 12, group: 'Admin' },
  { id: 'benefits', name: 'Benefits & Insurance', color: '#ec4899', slaHours: 48, group: 'People Ops' },
  { id: 'policy', name: 'Policy Question', color: '#64748b', slaHours: 24, group: 'People Ops' },
];

export const tickets = [
  {
    id: 'tkt-2041', subject: 'Laptop battery draining very fast', description: 'My ThinkPad battery drops from 100% to 20% in under two hours. It is affecting client calls.',
    category: 'it', categoryName: 'IT & Access', priority: 'High', status: 'In progress',
    requesterId: 'emp-001', requester: 'Aarav Sharma', assigneeId: 'emp-011', assignee: 'Kabir Singh', group: 'IT Support',
    createdAt: t(6), updatedAt: t(1), slaDue: t(-2), slaStatus: 'At risk', tags: ['hardware', 'laptop'],
    comments: [
      { id: 'tc-1', author: 'Aarav Sharma', authorId: 'emp-001', message: 'Battery health shows 61% design capacity. Attaching the report.', at: t(6), internal: false },
      { id: 'tc-2', author: 'Kabir Singh', authorId: 'emp-011', message: 'Thanks! We have a replacement battery in stock. Can you drop by the IT desk after 3 PM?', at: t(4), internal: false },
      { id: 'tc-3', author: 'Kabir Singh', authorId: 'emp-011', message: 'Reserved battery #BAT-8821. Replacement scheduled today.', at: t(1), internal: true },
    ],
    satisfaction: null,
  },
  {
    id: 'tkt-2042', subject: 'Payslip for November not visible', description: 'I can see October’s payslip but November is still showing as processing.',
    category: 'payroll', categoryName: 'Payroll & Benefits', priority: 'Medium', status: 'Resolved',
    requesterId: 'emp-001', requester: 'Aarav Sharma', assigneeId: 'emp-008', assignee: 'Vikram Rao', group: 'Payroll',
    createdAt: t(72), updatedAt: t(40), slaDue: t(48), slaStatus: 'Met', tags: ['payslip'],
    comments: [
      { id: 'tc-4', author: 'Vikram Rao', authorId: 'emp-008', message: 'November payroll was published on the 30th. Please refresh the payroll page — it should be visible now.', at: t(45), internal: false },
      { id: 'tc-5', author: 'Aarav Sharma', authorId: 'emp-001', message: 'I can see it now. Thank you!', at: t(40), internal: false },
    ],
    satisfaction: 5,
  },
  {
    id: 'tkt-2043', subject: 'Access to production analytics dashboard', description: 'Need read-only access to the retention dashboard for the Q4 review.',
    category: 'it', categoryName: 'IT & Access', priority: 'Medium', status: 'Waiting',
    requesterId: 'emp-019', requester: 'Nisha Rao', assigneeId: 'emp-011', assignee: 'Kabir Singh', group: 'IT Support',
    createdAt: t(30), updatedAt: t(10), slaDue: t(4), slaStatus: 'On track', tags: ['access', 'analytics'],
    comments: [
      { id: 'tc-6', author: 'Kabir Singh', authorId: 'emp-011', message: 'Requested manager approval from Manish Tiwari. Will grant access once approved.', at: t(10), internal: false },
    ],
    satisfaction: null,
  },
  {
    id: 'tkt-2044', subject: 'Meeting room AC not working — Ganga', description: 'The AC in the Ganga meeting room is not cooling. We have a client visit tomorrow.',
    category: 'facilities', categoryName: 'Facilities', priority: 'High', status: 'Assigned',
    requesterId: 'emp-022', requester: 'Sameer Khan', assigneeId: 'emp-011', assignee: 'Kabir Singh', group: 'Admin',
    createdAt: t(3), updatedAt: t(2), slaDue: t(9), slaStatus: 'On track', tags: ['facilities', 'hvac'],
    comments: [{ id: 'tc-7', author: 'Kabir Singh', authorId: 'emp-011', message: 'Facilities vendor has been contacted. ETA 2 hours.', at: t(2), internal: false }],
    satisfaction: null,
  },
  {
    id: 'tkt-2045', subject: 'Health insurance dependent addition', description: 'I would like to add my spouse to the group health insurance plan.',
    category: 'benefits', categoryName: 'Benefits & Insurance', priority: 'Low', status: 'In progress',
    requesterId: 'emp-016', requester: 'Karan Mehta', assigneeId: 'emp-021', assignee: 'Pooja Reddy', group: 'People Ops',
    createdAt: t(50), updatedAt: t(20), slaDue: t(-2), slaStatus: 'At risk', tags: ['insurance', 'benefits'],
    comments: [{ id: 'tc-8', author: 'Pooja Reddy', authorId: 'emp-021', message: 'Please share the marriage certificate and spouse Aadhaar. We will process with the insurer.', at: t(20), internal: false }],
    satisfaction: null,
  },
  {
    id: 'tkt-2046', subject: 'Expense claim stuck in pending', description: 'My November travel claim has been pending for over a week.',
    category: 'payroll', categoryName: 'Payroll & Benefits', priority: 'Medium', status: 'Resolved',
    requesterId: 'emp-023', requester: 'Aisha Sheikh', assigneeId: 'emp-008', assignee: 'Vikram Rao', group: 'Payroll',
    createdAt: t(120), updatedAt: t(90), slaDue: t(96), slaStatus: 'Met', tags: ['expense'],
    comments: [{ id: 'tc-9', author: 'Vikram Rao', authorId: 'emp-008', message: 'The claim was missing a receipt. It has been returned to you for correction.', at: t(95), internal: false }],
    satisfaction: 4,
  },
  {
    id: 'tkt-2047', subject: 'Request for ergonomic chair', description: 'I have been advised by my doctor to use an ergonomic chair due to lower back pain.',
    category: 'facilities', categoryName: 'Facilities', priority: 'Medium', status: 'New',
    requesterId: 'emp-013', requester: 'Diya Patel', assigneeId: null, assignee: 'Unassigned', group: 'Admin',
    createdAt: t(2), updatedAt: t(2), slaDue: t(10), slaStatus: 'On track', tags: ['wellness', 'furniture'],
    comments: [],
    satisfaction: null,
  },
  {
    id: 'tkt-2048', subject: 'VPN disconnecting repeatedly', description: 'VPN drops every 10–15 minutes when working from home.',
    category: 'it', categoryName: 'IT & Access', priority: 'Urgent', status: 'Assigned',
    requesterId: 'emp-017', requester: 'Tanvi Shah', assigneeId: 'emp-011', assignee: 'Kabir Singh', group: 'IT Support',
    createdAt: t(1), updatedAt: t(1), slaDue: t(7), slaStatus: 'On track', tags: ['vpn', 'remote'],
    comments: [],
    satisfaction: null,
  },
  {
    id: 'tkt-2049', subject: 'Clarification on leave carry-forward', description: 'How many earned leave days can I carry forward to next year?',
    category: 'policy', categoryName: 'Policy Question', priority: 'Low', status: 'Closed',
    requesterId: 'emp-029', requester: 'Rishabh Shah', assigneeId: 'emp-006', assignee: 'Rahul Verma', group: 'People Ops',
    createdAt: t(150), updatedAt: t(130), slaDue: t(126), slaStatus: 'Met', tags: ['leave', 'policy'],
    comments: [{ id: 'tc-10', author: 'Rahul Verma', authorId: 'emp-006', message: 'Up to 10 earned leave days can be carried forward. Anything above lapses on 31 March.', at: t(132), internal: false }],
    satisfaction: 5,
  },
  {
    id: 'tkt-2050', subject: 'New joiner laptop not ready', description: 'Manav Patel joins in three weeks and his laptop has not been procured yet.',
    category: 'it', categoryName: 'IT & Access', priority: 'High', status: 'In progress',
    requesterId: 'emp-021', requester: 'Pooja Reddy', assigneeId: 'emp-011', assignee: 'Kabir Singh', group: 'IT Support',
    createdAt: t(28), updatedAt: t(6), slaDue: t(6), slaStatus: 'On track', tags: ['onboarding', 'hardware'],
    comments: [{ id: 'tc-11', author: 'Kabir Singh', authorId: 'emp-011', message: 'PO raised with Dell. Expected delivery in 5 working days.', at: t(6), internal: false }],
    satisfaction: null,
  },
  {
    id: 'tkt-2051', subject: 'Salary revision letter request', description: 'Requesting a salary revision letter for a home loan application.',
    category: 'hr', categoryName: 'HR & Policies', priority: 'Medium', status: 'Resolved',
    requesterId: 'emp-018', requester: 'Dev Sharma', assigneeId: 'emp-006', assignee: 'Rahul Verma', group: 'People Ops',
    createdAt: t(96), updatedAt: t(70), slaDue: t(72), slaStatus: 'Met', tags: ['letter', 'loan'],
    comments: [{ id: 'tc-12', author: 'Rahul Verma', authorId: 'emp-006', message: 'Letter issued and available in your Documents tab.', at: t(72), internal: false }],
    satisfaction: 5,
  },
  {
    id: 'tkt-2052', subject: 'Team lunch reimbursement query', description: 'Can I claim team lunch under meals & entertainment without a client present?',
    category: 'policy', categoryName: 'Policy Question', priority: 'Low', status: 'New',
    requesterId: 'emp-026', requester: 'Nikhil Jain', assigneeId: null, assignee: 'Unassigned', group: 'People Ops',
    createdAt: t(5), updatedAt: t(5), slaDue: t(19), slaStatus: 'On track', tags: ['expense', 'policy'],
    comments: [],
    satisfaction: null,
  },
  {
    id: 'tkt-2053', subject: 'Office access card not working', description: 'My access card stopped working at the Bengaluru HQ main door.',
    category: 'facilities', categoryName: 'Facilities', priority: 'Urgent', status: 'Resolved',
    requesterId: 'emp-030', requester: 'Ishita Roy', assigneeId: 'emp-011', assignee: 'Kabir Singh', group: 'Admin',
    createdAt: t(26), updatedAt: t(24), slaDue: t(18), slaStatus: 'Met', tags: ['access-card'],
    comments: [{ id: 'tc-13', author: 'Kabir Singh', authorId: 'emp-011', message: 'Card reprogrammed. Please try again and confirm.', at: t(24), internal: false }],
    satisfaction: 5,
  },
  {
    id: 'tkt-2054', subject: 'Maternity leave policy details', description: 'Requesting details on maternity leave eligibility and documentation.',
    category: 'hr', categoryName: 'HR & Policies', priority: 'Medium', status: 'Waiting',
    requesterId: 'emp-027', requester: 'Sara Ali', assigneeId: 'emp-006', assignee: 'Rahul Verma', group: 'People Ops',
    createdAt: t(40), updatedAt: t(18), slaDue: t(8), slaStatus: 'On track', tags: ['leave', 'policy'],
    comments: [{ id: 'tc-14', author: 'Rahul Verma', authorId: 'emp-006', message: 'Shared the policy document. Let me know a good time to walk through it confidentially.', at: t(18), internal: false }],
    satisfaction: null,
  },
];

export const knowledgeArticles = [
  { id: 'kb-1', title: 'How to apply for leave', category: 'Leave', views: 1240, helpful: 96, updatedOn: d(-12), excerpt: 'Step-by-step guide to applying for casual, sick and earned leave.' },
  { id: 'kb-2', title: 'Understanding your payslip', category: 'Payroll', views: 980, helpful: 91, updatedOn: d(-20), excerpt: 'Breakdown of earnings, deductions, PF and TDS on your monthly payslip.' },
  { id: 'kb-3', title: 'Setting up VPN on your laptop', category: 'IT', views: 760, helpful: 88, updatedOn: d(-6), excerpt: 'Install and connect to the COE3.0 VPN from Windows, macOS or Linux.' },
  { id: 'kb-4', title: 'Submitting expense claims', category: 'Expenses', views: 640, helpful: 94, updatedOn: d(-15), excerpt: 'Receipt requirements, category limits and approval timelines.' },
  { id: 'kb-5', title: 'Timesheet submission checklist', category: 'Timesheets', views: 530, helpful: 90, updatedOn: d(-9), excerpt: 'What to check before submitting your weekly timesheet.' },
  { id: 'kb-6', title: 'Health insurance — dependents', category: 'Benefits', views: 420, helpful: 87, updatedOn: d(-30), excerpt: 'Add or remove dependents from the group health insurance plan.' },
];

export const helpdeskStats = {
  open: tickets.filter((t) => !['Resolved', 'Closed'].includes(t.status)).length,
  unassigned: tickets.filter((t) => !t.assigneeId).length,
  atRisk: tickets.filter((t) => t.slaStatus === 'At risk').length,
  resolvedThisWeek: tickets.filter((t) => ['Resolved', 'Closed'].includes(t.status)).length,
  avgResolutionHours: 6.4,
  csat: 4.6,
  slaCompliance: 92,
  byCategory: ticketCategories.map((c) => ({
    category: c.name,
    color: c.color,
    count: tickets.filter((t) => t.category === c.id).length,
  })),
  volumeTrend: [
    { day: 'Mon', created: 8, resolved: 6 }, { day: 'Tue', created: 11, resolved: 9 },
    { day: 'Wed', created: 7, resolved: 8 }, { day: 'Thu', created: 9, resolved: 7 },
    { day: 'Fri', created: 12, resolved: 10 }, { day: 'Sat', created: 3, resolved: 4 },
    { day: 'Sun', created: 1, resolved: 2 },
  ],
};

// ---------------------------------------------------------------------------
// Assets
// ---------------------------------------------------------------------------
export const assetCatalog = [
  { id: 'ac-1', type: 'Laptop', icon: 'laptop', color: '#7c5cfc', count: 34 },
  { id: 'ac-2', type: 'Monitor', icon: 'monitor', color: '#0ea5e9', count: 28 },
  { id: 'ac-3', type: 'Phone', icon: 'smartphone', color: '#14b8a6', count: 16 },
  { id: 'ac-4', type: 'Accessory', icon: 'headphones', color: '#f59e0b', count: 41 },
  { id: 'ac-5', type: 'Furniture', icon: 'armchair', color: '#ec4899', count: 22 },
];

export const assets = [
  { id: 'ast-1', tag: 'COE-LAP-001', name: 'MacBook Pro 14"', type: 'Laptop', model: 'M3 Pro · 18GB / 512GB', serial: 'C02X9K1J2G5H', assignedToId: 'emp-001', assignedTo: 'Aarav Sharma', status: 'Assigned', condition: 'Good', purchasedOn: '2024-06-12', warrantyUntil: '2027-06-11', value: 210000, location: 'Bengaluru' },
  { id: 'ast-2', tag: 'COE-MON-001', name: 'Dell UltraSharp 27"', type: 'Monitor', model: 'U2723QE', serial: 'CN0H8Y2P', assignedToId: 'emp-001', assignedTo: 'Aarav Sharma', status: 'Assigned', condition: 'Good', purchasedOn: '2024-06-12', warrantyUntil: '2027-06-11', value: 48000, location: 'Bengaluru' },
  { id: 'ast-3', tag: 'COE-LAP-002', name: 'ThinkPad X1 Carbon', type: 'Laptop', model: 'Gen 12 · 32GB / 1TB', serial: 'PF3XK2M9', assignedToId: 'emp-016', assignedTo: 'Karan Mehta', status: 'Assigned', condition: 'Fair', purchasedOn: '2023-08-20', warrantyUntil: '2026-08-19', value: 165000, location: 'Pune' },
  { id: 'ast-4', tag: 'COE-PHN-001', name: 'iPhone 15', type: 'Phone', model: '128GB · Blue', serial: 'F2LX9K3P', assignedToId: 'emp-022', assignedTo: 'Sameer Khan', status: 'Assigned', condition: 'Good', purchasedOn: '2024-02-10', warrantyUntil: '2026-02-09', value: 79000, location: 'Gurugram' },
  { id: 'ast-5', tag: 'COE-LAP-003', name: 'MacBook Air 13"', type: 'Laptop', model: 'M2 · 16GB / 512GB', serial: 'C02Y1L8K', assignedToId: 'emp-013', assignedTo: 'Diya Patel', status: 'Assigned', condition: 'Excellent', purchasedOn: '2025-01-15', warrantyUntil: '2028-01-14', value: 135000, location: 'Mumbai' },
  { id: 'ast-6', tag: 'COE-MON-002', name: 'LG 34" UltraWide', type: 'Monitor', model: '34WP65C', serial: 'LG34WP7781', assignedToId: 'emp-013', assignedTo: 'Diya Patel', status: 'Assigned', condition: 'Good', purchasedOn: '2025-01-15', warrantyUntil: '2028-01-14', value: 42000, location: 'Mumbai' },
  { id: 'ast-7', tag: 'COE-LAP-004', name: 'Dell Latitude 5440', type: 'Laptop', model: 'i7 · 16GB / 512GB', serial: 'DL5440X23', assignedToId: 'emp-015', assignedTo: 'Riya Bose', status: 'Assigned', condition: 'Excellent', purchasedOn: '2026-09-10', warrantyUntil: '2029-09-09', value: 98000, location: 'Bengaluru' },
  { id: 'ast-8', tag: 'COE-ACC-001', name: 'Sony WH-1000XM5', type: 'Accessory', model: 'Noise cancelling headphones', serial: 'SNY1000XM5', assignedToId: 'emp-001', assignedTo: 'Aarav Sharma', status: 'Assigned', condition: 'Good', purchasedOn: '2024-06-12', warrantyUntil: '2026-06-11', value: 29990, location: 'Bengaluru' },
  { id: 'ast-9', tag: 'COE-LAP-005', name: 'MacBook Pro 16"', type: 'Laptop', model: 'M3 Max · 36GB / 1TB', serial: 'C02Z8M4K', assignedToId: 'emp-014', assignedTo: 'Ishaan Gupta', status: 'Assigned', condition: 'Good', purchasedOn: '2024-04-02', warrantyUntil: '2027-04-01', value: 289000, location: 'Mumbai' },
  { id: 'ast-10', tag: 'COE-LAP-006', name: 'ThinkPad T14', type: 'Laptop', model: 'Gen 5 · 16GB / 512GB', serial: 'PF9XK4L2', assignedToId: null, assignedTo: null, status: 'In stock', condition: 'New', purchasedOn: '2026-11-20', warrantyUntil: '2029-11-19', value: 112000, location: 'Bengaluru' },
  { id: 'ast-11', tag: 'COE-LAP-007', name: 'ThinkPad T14', type: 'Laptop', model: 'Gen 5 · 16GB / 512GB', serial: 'PF9XK4L3', assignedToId: null, assignedTo: null, status: 'Reserved', condition: 'New', purchasedOn: '2026-11-20', warrantyUntil: '2029-11-19', value: 112000, location: 'Bengaluru' },
  { id: 'ast-12', tag: 'COE-MON-003', name: 'Dell UltraSharp 24"', type: 'Monitor', model: 'U2422H', serial: 'CN0K2P8Y', assignedToId: 'emp-016', assignedTo: 'Karan Mehta', status: 'Assigned', condition: 'Good', purchasedOn: '2023-08-20', warrantyUntil: '2026-08-19', value: 32000, location: 'Pune' },
  { id: 'ast-13', tag: 'COE-ACC-002', name: 'Logitech MX Master 3S', type: 'Accessory', model: 'Wireless mouse', serial: 'LGMX3S8821', assignedToId: 'emp-001', assignedTo: 'Aarav Sharma', status: 'Assigned', condition: 'Good', purchasedOn: '2024-06-12', warrantyUntil: '2026-06-11', value: 9995, location: 'Bengaluru' },
  { id: 'ast-14', tag: 'COE-PHN-002', name: 'Samsung Galaxy S24', type: 'Phone', model: '256GB', serial: 'SMSG24X771', assignedToId: 'emp-023', assignedTo: 'Aisha Sheikh', status: 'Assigned', condition: 'Excellent', purchasedOn: '2025-03-08', warrantyUntil: '2027-03-07', value: 74999, location: 'Gurugram' },
  { id: 'ast-15', tag: 'COE-LAP-008', name: 'Dell Latitude 5440', type: 'Laptop', model: 'i5 · 16GB / 512GB', serial: 'DL5440X77', assignedToId: 'emp-021', assignedTo: 'Pooja Reddy', status: 'Assigned', condition: 'Good', purchasedOn: '2024-10-02', warrantyUntil: '2027-10-01', value: 92000, location: 'Hyderabad' },
  { id: 'ast-16', tag: 'COE-LAP-009', name: 'MacBook Pro 14"', type: 'Laptop', model: 'M2 Pro · 16GB / 512GB', serial: 'C02W7N3J', assignedToId: null, assignedTo: null, status: 'In repair', condition: 'Fair', purchasedOn: '2022-05-18', warrantyUntil: '2025-05-17', value: 195000, location: 'Bengaluru' },
  { id: 'ast-17', tag: 'COE-ACC-003', name: 'Herman Miller Chair', type: 'Furniture', model: 'Aeron Size B', serial: 'HM-AER-2291', assignedToId: 'emp-002', assignedTo: 'Priya Menon', status: 'Assigned', condition: 'Good', purchasedOn: '2023-01-10', warrantyUntil: '2035-01-09', value: 89000, location: 'Bengaluru' },
  { id: 'ast-18', tag: 'COE-ACC-004', name: 'Dell Dock WD19S', type: 'Accessory', model: 'USB-C dock', serial: 'DLWD19S442', assignedToId: 'emp-001', assignedTo: 'Aarav Sharma', status: 'Assigned', condition: 'Good', purchasedOn: '2024-06-12', warrantyUntil: '2027-06-11', value: 18500, location: 'Bengaluru' },
];

export const assetRequests = [
  { id: 'areq-1', employeeId: 'emp-013', employee: 'Diya Patel', item: 'Ergonomic chair', reason: 'Doctor advised for lower back pain', status: 'Pending', requestedOn: d(-2), approver: 'Ishaan Gupta' },
  { id: 'areq-2', employeeId: 'emp-018', employee: 'Dev Sharma', item: 'Additional 27" monitor', reason: 'Multi-window infrastructure monitoring', status: 'Approved', requestedOn: d(-8), approver: 'Rohan Malhotra' },
  { id: 'areq-3', employeeId: 'emp-023', employee: 'Aisha Sheikh', item: 'Noise cancelling headphones', reason: 'Frequent client calls from co-working space', status: 'Pending', requestedOn: d(-1), approver: 'Sameer Khan' },
  { id: 'areq-4', employeeId: 'emp-019', employee: 'Nisha Rao', item: 'Laptop upgrade (32GB RAM)', reason: 'Large dataset processing', status: 'Rejected', requestedOn: d(-14), approver: 'Manish Tiwari' },
];

export const assetStats = {
  total: assets.length,
  assigned: assets.filter((a) => a.status === 'Assigned').length,
  inStock: assets.filter((a) => a.status === 'In stock').length,
  inRepair: assets.filter((a) => a.status === 'In repair').length,
  totalValue: assets.reduce((s, a) => s + a.value, 0),
  expiringWarranty: assets.filter((a) => new Date(a.warrantyUntil) < addDays(new Date(), 120)).length,
  pendingRequests: assetRequests.filter((r) => r.status === 'Pending').length,
};

// ---------------------------------------------------------------------------
// Documents & policies
// ---------------------------------------------------------------------------
export const policies = [
  { id: 'pol-1', name: 'Code of Conduct', category: 'Culture', version: 'v3.2', owner: 'Ananya Das', effectiveDate: d(-180), reviewDate: d(180), audience: 'All employees', required: true, acknowledged: 31, total: 31, status: 'Published', description: 'Expected behaviour, ethics and conflict-of-interest guidelines.', color: '#7c5cfc' },
  { id: 'pol-2', name: 'Prevention of Sexual Harassment (POSH)', category: 'Compliance', version: 'v2.1', owner: 'Rahul Verma', effectiveDate: d(-365), reviewDate: d(0), audience: 'All employees', required: true, acknowledged: 29, total: 31, status: 'Published', description: 'POSH policy, reporting channels and ICC composition.', color: '#ef4444' },
  { id: 'pol-3', name: 'Leave & Attendance Policy', category: 'Time off', version: 'v4.0', owner: 'Rahul Verma', effectiveDate: d(-90), reviewDate: d(275), audience: 'All employees', required: true, acknowledged: 30, total: 31, status: 'Published', description: 'Leave types, accrual, carry-forward and attendance rules.', color: '#14b8a6' },
  { id: 'pol-4', name: 'Remote Work Policy', category: 'Workplace', version: 'v1.6', owner: 'Rahul Verma', effectiveDate: d(-120), reviewDate: d(245), audience: 'All employees', required: true, acknowledged: 28, total: 31, status: 'Published', description: 'Eligibility, home-office setup and working-hours expectations.', color: '#0ea5e9' },
  { id: 'pol-5', name: 'Expense & Travel Policy', category: 'Finance', version: 'v2.3', owner: 'Neha Kapoor', effectiveDate: d(-75), reviewDate: d(290), audience: 'All employees', required: true, acknowledged: 26, total: 31, status: 'Published', description: 'Category limits, receipts and approval workflow.', color: '#10b981' },
  { id: 'pol-6', name: 'Information Security Policy', category: 'Compliance', version: 'v5.1', owner: 'Meera Joshi', effectiveDate: d(-60), reviewDate: d(305), audience: 'All employees', required: true, acknowledged: 24, total: 31, status: 'Published', description: 'Device, data handling and incident-reporting rules.', color: '#64748b' },
  { id: 'pol-7', name: 'Parental Leave Policy', category: 'Benefits', version: 'v1.2', owner: 'Rahul Verma', effectiveDate: d(-45), reviewDate: d(320), audience: 'All employees', required: false, acknowledged: 18, total: 31, status: 'Published', description: 'Maternity, paternity and adoption leave entitlements.', color: '#ec4899' },
  { id: 'pol-8', name: 'Learning & Development Policy', category: 'Growth', version: 'v1.0', owner: 'Pooja Reddy', effectiveDate: d(-20), reviewDate: d(345), audience: 'All employees', required: false, acknowledged: 12, total: 31, status: 'Draft', description: 'Learning budget, certifications and study leave.', color: '#f59e0b' },
];

export const myDocuments = [
  { id: 'doc-1', name: 'Offer Letter — Software Engineer', category: 'Offer & contract', uploadedOn: '2023-06-05', expiry: null, verified: true, size: '184 KB', type: 'PDF' },
  { id: 'doc-2', name: 'Employment Contract', category: 'Offer & contract', uploadedOn: '2023-06-12', expiry: null, verified: true, size: '322 KB', type: 'PDF' },
  { id: 'doc-3', name: 'PAN Card', category: 'Identity', uploadedOn: '2023-06-05', expiry: null, verified: true, size: '96 KB', type: 'JPG' },
  { id: 'doc-4', name: 'Aadhaar Card', category: 'Identity', uploadedOn: '2023-06-05', expiry: null, verified: true, size: '142 KB', type: 'PDF' },
  { id: 'doc-5', name: 'Passport', category: 'Identity', uploadedOn: '2023-06-05', expiry: d(420), verified: true, size: '210 KB', type: 'PDF' },
  { id: 'doc-6', name: 'Medical Insurance Card', category: 'Benefits', uploadedOn: '2026-01-10', expiry: d(180), verified: true, size: '88 KB', type: 'PDF' },
  { id: 'doc-7', name: 'Form 16 — FY 2025-26', category: 'Tax', uploadedOn: '2026-06-15', expiry: null, verified: true, size: '256 KB', type: 'PDF' },
  { id: 'doc-8', name: 'Vaccination Certificate', category: 'Medical', uploadedOn: '2023-06-05', expiry: null, verified: false, size: '76 KB', type: 'PDF' },
];

export const letters = [
  { id: 'let-1', name: 'Salary Revision Letter — FY 2026-27', issuedOn: d(-180), type: 'Compensation', status: 'Issued' },
  { id: 'let-2', name: 'Experience Letter', issuedOn: d(-30), type: 'Experience', status: 'Issued' },
  { id: 'let-3', name: 'Visa Support Letter', issuedOn: d(-90), type: 'Travel', status: 'Issued' },
];

export const documentStats = {
  policiesPublished: policies.filter((p) => p.status === 'Published').length,
  acknowledgementRate: Math.round((policies.reduce((s, p) => s + p.acknowledged, 0) / policies.reduce((s, p) => s + p.total, 0)) * 100),
  myDocuments: myDocuments.length,
  expiringSoon: myDocuments.filter((d) => d.expiry && new Date(d.expiry) < addDays(new Date(), 180)).length,
  pendingVerification: myDocuments.filter((d) => !d.verified).length,
};

// ---------------------------------------------------------------------------
// Reports
// ---------------------------------------------------------------------------
export const reportCatalog = [
  { id: 'rep-1', name: 'Headcount & Attrition', category: 'People', description: 'Headcount movement, joiners, exits and attrition rate by department.', lastRun: d(-1), format: 'CSV · XLSX · PDF', owner: 'HR', schedule: 'Monthly', icon: 'users', color: '#7c5cfc' },
  { id: 'rep-2', name: 'Attendance Exceptions', category: 'Time', description: 'Late arrivals, missing punches, short hours and absences.', lastRun: d(0), format: 'CSV · XLSX', owner: 'Manager', schedule: 'Weekly', icon: 'calendar-clock', color: '#0ea5e9' },
  { id: 'rep-3', name: 'Leave Balance & Usage', category: 'Time', description: 'Leave balances, usage trends and encashment liability.', lastRun: d(-2), format: 'CSV · XLSX', owner: 'HR', schedule: 'Monthly', icon: 'palmtree', color: '#14b8a6' },
  { id: 'rep-4', name: 'Timesheet Compliance', category: 'Projects', description: 'Submission compliance, billable utilization and missing entries.', lastRun: d(-1), format: 'CSV · XLSX', owner: 'Project Manager', schedule: 'Weekly', icon: 'clock', color: '#f59e0b' },
  { id: 'rep-5', name: 'Payroll Variance', category: 'Finance', description: 'Period-over-period payroll variance by component and department.', lastRun: d(-5), format: 'XLSX · PDF', owner: 'Payroll', schedule: 'Monthly', icon: 'wallet', color: '#10b981' },
  { id: 'rep-6', name: 'Reimbursements & Advances', category: 'Finance', description: 'Claims by status, aging, advances outstanding and payment batches.', lastRun: d(-3), format: 'CSV · XLSX', owner: 'Finance', schedule: 'Weekly', icon: 'receipt', color: '#0ea5e9' },
  { id: 'rep-7', name: 'Recruitment Funnel', category: 'Hiring', description: 'Stage conversion, source effectiveness, time-to-fill and offer acceptance.', lastRun: d(-1), format: 'CSV · PDF', owner: 'Recruiter', schedule: 'Weekly', icon: 'briefcase', color: '#ec4899' },
  { id: 'rep-8', name: 'Onboarding Completion', category: 'People', description: 'Checklist completion, overdue tasks and document gaps.', lastRun: d(-2), format: 'CSV', owner: 'HR', schedule: 'Weekly', icon: 'clipboard-check', color: '#8b5cf6' },
  { id: 'rep-9', name: 'Performance & Goals', category: 'People', description: 'Goal progress, review completion and rating distribution.', lastRun: d(-7), format: 'XLSX · PDF', owner: 'HR', schedule: 'Quarterly', icon: 'target', color: '#7c5cfc' },
  { id: 'rep-10', name: 'Helpdesk SLA', category: 'Support', description: 'Ticket volume, resolution time, SLA breaches and CSAT.', lastRun: d(0), format: 'CSV · XLSX', owner: 'Helpdesk', schedule: 'Weekly', icon: 'headphones', color: '#64748b' },
  { id: 'rep-11', name: 'Asset Register', category: 'Operations', description: 'Asset inventory, assignments, warranty expiry and value.', lastRun: d(-4), format: 'CSV · XLSX', owner: 'IT', schedule: 'Monthly', icon: 'laptop', color: '#f59e0b' },
  { id: 'rep-12', name: 'Diversity & Inclusion', category: 'People', description: 'Gender distribution, leadership representation and pay equity signals.', lastRun: d(-10), format: 'PDF', owner: 'HR', schedule: 'Quarterly', icon: 'heart-handshake', color: '#ec4899' },
];

export const reportDatasets = {
  headcountTrend: [
    { month: 'Jul', headcount: 26, joiners: 2, exits: 1 },
    { month: 'Aug', headcount: 27, joiners: 2, exits: 1 },
    { month: 'Sep', headcount: 29, joiners: 3, exits: 1 },
    { month: 'Oct', headcount: 30, joiners: 2, exits: 1 },
    { month: 'Nov', headcount: 30, joiners: 1, exits: 1 },
    { month: 'Dec', headcount: 31, joiners: 1, exits: 0 },
  ],
  attritionTrend: [
    { month: 'Jul', rate: 3.8 }, { month: 'Aug', rate: 3.7 }, { month: 'Sep', rate: 3.4 },
    { month: 'Oct', rate: 3.3 }, { month: 'Nov', rate: 3.2 }, { month: 'Dec', rate: 3.1 },
  ],
  costByDept: [
    { department: 'Engineering', cost: 34.2, headcount: 12, color: '#7c5cfc' },
    { department: 'Sales', cost: 8.4, headcount: 3, color: '#ef4444' },
    { department: 'Finance', cost: 6.8, headcount: 3, color: '#10b981' },
    { department: 'People', cost: 10.6, headcount: 5, color: '#14b8a6' },
    { department: 'Design', cost: 4.2, headcount: 2, color: '#f59e0b' },
    { department: 'Data', cost: 4.1, headcount: 2, color: '#0ea5e9' },
    { department: 'Others', cost: 2.9, headcount: 4, color: '#64748b' },
  ],
  leaveUsage: [
    { type: 'Casual', used: 84, available: 148, color: '#7c5cfc' },
    { type: 'Sick', used: 41, available: 127, color: '#f59e0b' },
    { type: 'Earned', used: 126, available: 268, color: '#14b8a6' },
    { type: 'Comp-off', used: 18, available: 44, color: '#0ea5e9' },
  ],
  genderSplit: [
    { name: 'Women', value: 14, color: '#ec4899' },
    { name: 'Men', value: 17, color: '#7c5cfc' },
  ],
  departmentSplit: [
    { name: 'Engineering', value: 12, color: '#7c5cfc' },
    { name: 'People', value: 5, color: '#14b8a6' },
    { name: 'Finance', value: 3, color: '#10b981' },
    { name: 'Sales', value: 3, color: '#ef4444' },
    { name: 'Design', value: 2, color: '#f59e0b' },
    { name: 'Data', value: 2, color: '#0ea5e9' },
    { name: 'Others', value: 4, color: '#64748b' },
  ],
  timesheetCompliance: [
    { week: 'W1', compliance: 92 }, { week: 'W2', compliance: 88 }, { week: 'W3', compliance: 95 },
    { week: 'W4', compliance: 91 }, { week: 'W5', compliance: 97 },
  ],
  hiringFunnel: [
    { stage: 'Applied', count: 239 }, { stage: 'Screening', count: 112 },
    { stage: 'Interview', count: 58 }, { stage: 'Offer', count: 18 }, { stage: 'Hired', count: 11 },
  ],
  ticketSla: [
    { week: 'W1', within: 89, breached: 11 }, { week: 'W2', within: 93, breached: 7 },
    { week: 'W3', within: 91, breached: 9 }, { week: 'W4', within: 95, breached: 5 },
  ],
};

// ---------------------------------------------------------------------------
// Settings, integrations, audit
// ---------------------------------------------------------------------------
export const companySettings = {
  name: 'COE3.0',
  legalName: 'Center of Excellence 3.0 Pvt. Ltd.',
  domain: 'coe3.com',
  industry: 'Information Technology',
  timezone: 'Asia/Kolkata (GMT +05:30)',
  currency: 'INR (₹)',
  fiscalYear: 'April – March',
  workweek: 'Monday – Friday',
  locale: 'English (India)',
  dateFormat: 'DD MMM YYYY',
  address: 'Prestige Tech Park, Outer Ring Road, Bengaluru 560103, India',
  gstin: '29ABCDE1234F1Z5',
  cin: 'U72900KA2017PTC103456',
  phone: '+91 80 4718 9000',
  supportEmail: 'people@coe3.com',
  brandColor: '#7c5cfc',
  logoText: 'COE3.0',
};

export const workflowDefinitions = [
  {
    id: 'wf-leave', name: 'Leave approval', module: 'Leave', status: 'Active', version: 'v3',
    description: 'Manager approval with HR escalation for leave longer than 5 days.',
    steps: [
      { order: 1, approver: 'Reporting manager', condition: 'Always', sla: '24h' },
      { order: 2, approver: 'HR Admin', condition: 'Days > 5', sla: '48h' },
      { order: 3, approver: 'Department head', condition: 'Days > 10', sla: '48h' },
    ],
  },
  {
    id: 'wf-timesheet', name: 'Timesheet review', module: 'Timesheets', status: 'Active', version: 'v2',
    description: 'Reporting manager reviews weekly timesheets; project manager for billable hours.',
    steps: [
      { order: 1, approver: 'Reporting manager', condition: 'Always', sla: '48h' },
      { order: 2, approver: 'Project manager', condition: 'Billable hours > 0', sla: '48h' },
    ],
  },
  {
    id: 'wf-expense', name: 'Expense reimbursement', module: 'Expenses', status: 'Active', version: 'v4',
    description: 'Manager approval, then finance review for amounts above ₹10,000.',
    steps: [
      { order: 1, approver: 'Reporting manager', condition: 'Always', sla: '48h' },
      { order: 2, approver: 'Finance admin', condition: 'Amount > ₹10,000', sla: '72h' },
      { order: 3, approver: 'Finance controller', condition: 'Amount > ₹50,000', sla: '72h' },
    ],
  },
  {
    id: 'wf-attendance', name: 'Attendance regularization', module: 'Attendance', status: 'Active', version: 'v2',
    description: 'Manager approval for missing punches and WFH requests.',
    steps: [{ order: 1, approver: 'Reporting manager', condition: 'Always', sla: '24h' }],
  },
  {
    id: 'wf-hiring', name: 'Offer approval', module: 'Hiring', status: 'Active', version: 'v2',
    description: 'Hiring manager, department head and finance approval before offer release.',
    steps: [
      { order: 1, approver: 'Hiring manager', condition: 'Always', sla: '24h' },
      { order: 2, approver: 'Department head', condition: 'Always', sla: '24h' },
      { order: 3, approver: 'Finance controller', condition: 'CTC > ₹25 LPA', sla: '48h' },
    ],
  },
];

export const integrations = [
  { id: 'int-1', name: 'Google Workspace', category: 'Identity & email', status: 'Connected', description: 'SSO, calendar and email sync', icon: 'mail', color: '#ea4335', lastSync: '5 min ago' },
  { id: 'int-2', name: 'Slack', category: 'Communication', status: 'Connected', description: 'Notifications, approvals and kudos', icon: 'message-circle', color: '#4a154b', lastSync: '2 min ago' },
  { id: 'int-3', name: 'Zoom', category: 'Meetings', status: 'Connected', description: 'Interview and review meetings', icon: 'video', color: '#2d8cff', lastSync: '18 min ago' },
  { id: 'int-4', name: 'HDFC Bank', category: 'Payments', status: 'Connected', description: 'Salary disbursement and reconciliation', icon: 'landmark', color: '#004c8f', lastSync: '1 hour ago' },
  { id: 'int-5', name: 'Zoho Books', category: 'Accounting', status: 'Connected', description: 'Journal export and expense sync', icon: 'book-open', color: '#e42527', lastSync: '3 hours ago' },
  { id: 'int-6', name: 'Biometric Devices', category: 'Attendance', status: 'Connected', description: 'Punch import from 4 devices', icon: 'fingerprint', color: '#0ea5e9', lastSync: '7 min ago' },
  { id: 'int-7', name: 'DocuSign', category: 'E-signature', status: 'Available', description: 'Offer letters and policy acknowledgements', icon: 'pen-tool', color: '#f59e0b', lastSync: null },
  { id: 'int-8', name: 'Microsoft Teams', category: 'Communication', status: 'Available', description: 'Notifications and meetings', icon: 'users', color: '#6264a7', lastSync: null },
];

export const auditLogs = [
  { id: 'aud-1', actor: 'Priya Menon', actorId: 'emp-002', action: 'Approved leave request', entity: 'LV-1002', module: 'Leave', at: t(2), ip: '10.12.4.18', severity: 'info' },
  { id: 'aud-2', actor: 'Vikram Rao', actorId: 'emp-008', action: 'Recalculated payroll run', entity: 'RUN-2026-12', module: 'Payroll', at: t(4), ip: '10.12.4.33', severity: 'warning' },
  { id: 'aud-3', actor: 'Rahul Verma', actorId: 'emp-006', action: 'Updated employee department', entity: 'COE-0015', module: 'People', at: t(6), ip: '10.12.4.21', severity: 'info' },
  { id: 'aud-4', actor: 'Ananya Das', actorId: 'emp-003', action: 'Published policy version', entity: 'POL-3 v4.0', module: 'Documents', at: t(9), ip: '10.12.4.11', severity: 'info' },
  { id: 'aud-5', actor: 'Kabir Singh', actorId: 'emp-011', action: 'Assigned asset', entity: 'AST-7', module: 'Assets', at: t(12), ip: '10.12.4.44', severity: 'info' },
  { id: 'aud-6', actor: 'Sneha Iyer', actorId: 'emp-007', action: 'Moved candidate to Offer', entity: 'CAND-3', module: 'Hiring', at: t(20), ip: '10.12.4.27', severity: 'info' },
  { id: 'aud-7', actor: 'Neha Kapoor', actorId: 'emp-009', action: 'Exported expense report', entity: 'REP-6', module: 'Reports', at: t(26), ip: '10.12.4.31', severity: 'info' },
  { id: 'aud-8', actor: 'System', actorId: null, action: 'Integration sync failed', entity: 'Biometric Devices', module: 'Integrations', at: t(30), ip: 'system', severity: 'error' },
  { id: 'aud-9', actor: 'Priya Menon', actorId: 'emp-002', action: 'Returned timesheet', entity: 'TS-EMP-016', module: 'Timesheets', at: t(36), ip: '10.12.4.18', severity: 'info' },
  { id: 'aud-10', actor: 'Rahul Verma', actorId: 'emp-006', action: 'Acknowledged policy', entity: 'POL-2', module: 'Documents', at: t(44), ip: '10.12.4.21', severity: 'info' },
  { id: 'aud-11', actor: 'Vikram Rao', actorId: 'emp-008', action: 'Published payslips', entity: 'RUN-2026-11', module: 'Payroll', at: t(48), ip: '10.12.4.33', severity: 'info' },
  { id: 'aud-12', actor: 'Ananya Das', actorId: 'emp-003', action: 'Changed role permissions', entity: 'Role: Recruiter', module: 'Settings', at: t(52), ip: '10.12.4.11', severity: 'warning' },
  { id: 'aud-13', actor: 'Arjun Nair', actorId: 'emp-010', action: 'Approved timesheet', entity: 'TS-EMP-029', module: 'Timesheets', at: t(60), ip: '10.12.4.29', severity: 'info' },
  { id: 'aud-14', actor: 'Rahul Verma', actorId: 'emp-006', action: 'Created onboarding case', entity: 'ONB-4', module: 'Onboarding', at: t(72), ip: '10.12.4.21', severity: 'info' },
  { id: 'aud-15', actor: 'System', actorId: null, action: 'Scheduled report generated', entity: 'REP-1', module: 'Reports', at: t(80), ip: 'system', severity: 'info' },
  { id: 'aud-16', actor: 'Neha Kapoor', actorId: 'emp-009', action: 'Approved expense claim', entity: 'EXP-1004', module: 'Expenses', at: t(90), ip: '10.12.4.31', severity: 'info' },
  { id: 'aud-17', actor: 'Sneha Iyer', actorId: 'emp-007', action: 'Released offer', entity: 'OFF-2', module: 'Hiring', at: t(100), ip: '10.12.4.27', severity: 'info' },
  { id: 'aud-18', actor: 'Kabir Singh', actorId: 'emp-011', action: 'Closed ticket', entity: 'TKT-2042', module: 'Helpdesk', at: t(110), ip: '10.12.4.44', severity: 'info' },
  { id: 'aud-19', actor: 'Ananya Das', actorId: 'emp-003', action: 'Enabled integration', entity: 'HDFC Bank', module: 'Settings', at: t(130), ip: '10.12.4.11', severity: 'warning' },
  { id: 'aud-20', actor: 'System', actorId: null, action: 'Nightly backup completed', entity: 'Tenant backup', module: 'System', at: t(150), ip: 'system', severity: 'info' },
];

export const jobQueue = [
  { id: 'job-1', name: 'Biometric punch import', status: 'Completed', lastRun: '7 min ago', duration: '4.2s', items: 1240 },
  { id: 'job-2', name: 'Payroll input validation', status: 'Running', lastRun: 'Running now', duration: '—', items: 31 },
  { id: 'job-3', name: 'Onboarding reminder emails', status: 'Completed', lastRun: '1 hour ago', duration: '1.1s', items: 18 },
  { id: 'job-4', name: 'Expense accounting export', status: 'Failed', lastRun: '3 hours ago', duration: '0.8s', items: 42 },
  { id: 'job-5', name: 'Attendance recalculation', status: 'Completed', lastRun: '5 hours ago', duration: '12.4s', items: 31 },
];

export const notifications = [
  { id: 'notif-1', type: 'approval', title: 'Leave request pending', message: 'Karan Mehta requested 2 days of casual leave.', at: t(1), read: false, href: '/inbox', actor: 'Karan Mehta' },
  { id: 'notif-2', type: 'attendance', title: 'Missing punch detected', message: 'You did not clock out on 3 Dec. Regularize to avoid a payroll exception.', at: t(3), read: false, href: '/attendance', actor: 'System' },
  { id: 'notif-3', type: 'payroll', title: 'Payslip available', message: 'Your November payslip is ready to download.', at: t(20), read: false, href: '/payroll', actor: 'Payroll' },
  { id: 'notif-4', type: 'kudos', title: 'You received kudos', message: 'Priya Menon recognised you for Ownership.', at: t(26), read: true, href: '/engagement', actor: 'Priya Menon' },
  { id: 'notif-5', type: 'review', title: 'Performance review due', message: 'Complete your manager review for Karan Mehta by 12 Dec.', at: t(30), read: true, href: '/performance', actor: 'People Ops' },
  { id: 'notif-6', type: 'policy', title: 'Policy acknowledgement', message: 'Please acknowledge the Information Security Policy v5.1.', at: t(48), read: true, href: '/documents', actor: 'People Ops' },
  { id: 'notif-7', type: 'ticket', title: 'Ticket updated', message: 'IT Support replied to your laptop battery ticket.', at: t(50), read: true, href: '/helpdesk', actor: 'Kabir Singh' },
  { id: 'notif-8', type: 'announcement', title: 'Annual offsite — save the date', message: 'Goa, 22–25 January. More details next week.', at: t(72), read: true, href: '/engagement', actor: 'Rahul Verma' },
];

export const quickActions = [
  { label: 'Apply for leave', icon: 'palmtree', href: '/leave?action=apply', color: '#7c5cfc', module: 'Leave', action: 'create' },
  { label: 'Clock in / out', icon: 'clock', href: '/attendance', color: '#14b8a6', module: 'Attendance', action: 'view' },
  { label: 'Submit timesheet', icon: 'timer', href: '/timesheets', color: '#0ea5e9', module: 'Timesheets', action: 'create' },
  { label: 'Raise a ticket', icon: 'life-buoy', href: '/helpdesk?action=new', color: '#f59e0b', module: 'Helpdesk', action: 'create' },
  { label: 'File an expense', icon: 'receipt', href: '/expenses?action=new', color: '#ec4899', module: 'Expenses', action: 'create' },
  { label: 'Request asset', icon: 'laptop', href: '/assets?action=request', color: '#64748b', module: 'Assets', action: 'create' },
];
