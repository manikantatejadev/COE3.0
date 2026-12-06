// Core organization + employee master data.
// This file is the single source of truth for the demo dataset and mirrors the
// Employee / Organization domain in prisma/schema.prisma.

export const departments = [
  { id: 'dep-lead', name: 'Leadership', head: 'emp-005', color: '#7c5cfc', budget: 12000000 },
  { id: 'dep-eng', name: 'Engineering', head: 'emp-004', color: '#6d3ef5', budget: 84000000 },
  { id: 'dep-ppl', name: 'People', head: 'emp-003', color: '#14b8a6', budget: 18000000 },
  { id: 'dep-des', name: 'Design', head: 'emp-014', color: '#f59e0b', budget: 12000000 },
  { id: 'dep-data', name: 'Data', head: 'emp-020', color: '#0ea5e9', budget: 15000000 },
  { id: 'dep-fin', name: 'Finance', head: 'emp-009', color: '#10b981', budget: 14000000 },
  { id: 'dep-it', name: 'IT', head: 'emp-012', color: '#64748b', budget: 9000000 },
  { id: 'dep-sales', name: 'Sales', head: 'emp-022', color: '#ef4444', budget: 22000000 },
  { id: 'dep-mkt', name: 'Marketing', head: 'emp-026', color: '#ec4899', budget: 11000000 },
  { id: 'dep-prod', name: 'Product', head: 'emp-031', color: '#8b5cf6', budget: 13000000 },
];

export const locations = [
  { id: 'loc-blr', name: 'Bengaluru', type: 'Headquarters', country: 'India', timezone: 'Asia/Kolkata', headcount: 19 },
  { id: 'loc-mum', name: 'Mumbai', type: 'Office', country: 'India', timezone: 'Asia/Kolkata', headcount: 5 },
  { id: 'loc-pun', name: 'Pune', type: 'Office', country: 'India', timezone: 'Asia/Kolkata', headcount: 3 },
  { id: 'loc-hyd', name: 'Hyderabad', type: 'Office', country: 'India', timezone: 'Asia/Kolkata', headcount: 2 },
  { id: 'loc-ggn', name: 'Gurugram', type: 'Office', country: 'India', timezone: 'Asia/Kolkata', headcount: 2 },
  { id: 'loc-rem', name: 'Remote', type: 'Remote', country: 'India', timezone: 'Asia/Kolkata', headcount: 2 },
];

export const jobTitles = [
  'Software Engineer', 'Senior Software Engineer', 'Engineering Manager', 'VP Engineering',
  'Product Designer', 'Design Lead', 'Data Analyst', 'Data Lead', 'HR Manager', 'HR Executive',
  'Talent Acquisition Lead', 'Recruiter', 'Payroll Manager', 'Finance Controller', 'Finance Analyst',
  'IT Director', 'IT Helpdesk Lead', 'Sales Manager', 'Account Executive', 'Customer Success Manager',
  'Content Strategist', 'Marketing Lead', 'Product Manager', 'Business Analyst', 'Delivery Manager',
  'Chief People Officer', 'Chief Executive Officer',
];

const base = {
  employmentType: 'Full-time',
  status: 'Active',
  workMode: 'Hybrid',
  shift: 'General (9:00 – 18:00)',
  leavePlan: 'India Standard',
  tags: [],
  bank: { name: 'HDFC Bank', account: '•••• 4821', ifsc: 'HDFC0001234' },
};

const rows = [
  ['emp-001', 'Aarav Sharma', 'Software Engineer', 'Engineering', 'dep-eng', 'Bengaluru', 'emp-002', '2023-06-12', 'M2', 1850000, 'Male', '1996-03-14', 'employee', ['React', 'Node.js', 'TypeScript', 'AWS']],
  ['emp-002', 'Priya Menon', 'Engineering Manager', 'Engineering', 'dep-eng', 'Bengaluru', 'emp-004', '2020-02-03', 'M4', 3200000, 'Female', '1990-07-22', 'manager', ['Leadership', 'System Design', 'Mentoring']],
  ['emp-003', 'Ananya Das', 'Chief People Officer', 'People', 'dep-ppl', 'Bengaluru', 'emp-005', '2019-01-15', 'E2', 4800000, 'Female', '1985-11-09', 'admin', ['People Strategy', 'Culture', 'Org Design']],
  ['emp-004', 'Rohan Malhotra', 'VP Engineering', 'Engineering', 'dep-eng', 'Bengaluru', 'emp-005', '2018-08-20', 'E1', 5600000, 'Male', '1984-02-17', 'manager', ['Architecture', 'Engineering Leadership']],
  ['emp-005', 'Aditya Kulkarni', 'Chief Executive Officer', 'Leadership', 'dep-lead', 'Bengaluru', null, '2017-04-01', 'E3', 9000000, 'Male', '1979-05-30', 'exec', ['Strategy', 'Growth']],
  ['emp-006', 'Rahul Verma', 'HR Manager', 'People', 'dep-ppl', 'Mumbai', 'emp-003', '2021-03-08', 'M3', 2400000, 'Male', '1989-09-12', 'hr', ['Employee Relations', 'Compliance', 'HRIS']],
  ['emp-007', 'Sneha Iyer', 'Talent Acquisition Lead', 'People', 'dep-ppl', 'Bengaluru', 'emp-003', '2021-07-19', 'M3', 2300000, 'Female', '1991-01-25', 'recruiter', ['Hiring', 'Employer Brand', 'Interviewing']],
  ['emp-008', 'Vikram Rao', 'Payroll Manager', 'Finance', 'dep-fin', 'Pune', 'emp-009', '2020-11-02', 'M3', 2200000, 'Male', '1988-12-03', 'payroll', ['Payroll', 'Statutory Compliance', 'Excel']],
  ['emp-009', 'Neha Kapoor', 'Finance Controller', 'Finance', 'dep-fin', 'Mumbai', 'emp-005', '2019-05-13', 'M4', 3400000, 'Female', '1986-04-28', 'finance', ['FP&A', 'Accounting', 'Audit']],
  ['emp-010', 'Arjun Nair', 'Delivery Manager', 'Engineering', 'dep-eng', 'Bengaluru', 'emp-004', '2020-06-01', 'M4', 3000000, 'Male', '1987-10-16', 'projectManager', ['Delivery', 'Agile', 'Client Management']],
  ['emp-011', 'Kabir Singh', 'IT Helpdesk Lead', 'IT', 'dep-it', 'Bengaluru', 'emp-012', '2021-09-06', 'M2', 1500000, 'Male', '1992-06-08', 'helpdesk', ['IT Support', 'SLA', 'Asset Management']],
  ['emp-012', 'Meera Joshi', 'IT Director', 'IT', 'dep-it', 'Bengaluru', 'emp-005', '2018-12-10', 'E1', 4200000, 'Female', '1983-08-19', 'manager', ['IT Strategy', 'Security', 'Cloud']],
  ['emp-013', 'Diya Patel', 'Product Designer', 'Design', 'dep-des', 'Mumbai', 'emp-014', '2022-01-17', 'M2', 1600000, 'Female', '1994-03-02', 'employee', ['Figma', 'UX Research', 'Design Systems']],
  ['emp-014', 'Ishaan Gupta', 'Design Lead', 'Design', 'dep-des', 'Mumbai', 'emp-004', '2020-04-06', 'M3', 2600000, 'Male', '1989-07-11', 'manager', ['Design Leadership', 'Brand', 'Prototyping']],
  ['emp-015', 'Riya Bose', 'QA Engineer', 'Engineering', 'dep-eng', 'Bengaluru', 'emp-002', '2026-09-14', 'M1', 1100000, 'Female', '1998-12-21', 'employee', ['Playwright', 'Manual QA', 'API Testing']],
  ['emp-016', 'Karan Mehta', 'Frontend Engineer', 'Engineering', 'dep-eng', 'Pune', 'emp-002', '2022-08-22', 'M2', 1750000, 'Male', '1995-05-09', 'employee', ['React', 'Tailwind', 'Accessibility']],
  ['emp-017', 'Tanvi Shah', 'Backend Engineer', 'Engineering', 'dep-eng', 'Bengaluru', 'emp-002', '2021-11-15', 'M2', 1900000, 'Female', '1993-10-27', 'employee', ['Node.js', 'PostgreSQL', 'Kafka']],
  ['emp-018', 'Dev Sharma', 'DevOps Engineer', 'Engineering', 'dep-eng', 'Hyderabad', 'emp-004', '2022-03-28', 'M2', 2000000, 'Male', '1992-02-14', 'employee', ['Kubernetes', 'Terraform', 'AWS']],
  ['emp-019', 'Nisha Rao', 'Data Analyst', 'Data', 'dep-data', 'Bengaluru', 'emp-020', '2023-02-06', 'M1', 1400000, 'Female', '1997-08-31', 'employee', ['SQL', 'Python', 'Power BI']],
  ['emp-020', 'Manish Tiwari', 'Data Lead', 'Data', 'dep-data', 'Bengaluru', 'emp-004', '2021-05-24', 'M3', 2700000, 'Male', '1988-03-07', 'manager', ['Analytics', 'Data Engineering', 'ML']],
  ['emp-021', 'Pooja Reddy', 'HR Executive', 'People', 'dep-ppl', 'Hyderabad', 'emp-006', '2023-10-09', 'M1', 950000, 'Female', '1996-09-18', 'employee', ['Onboarding', 'HR Ops', 'Engagement']],
  ['emp-022', 'Sameer Khan', 'Sales Manager', 'Sales', 'dep-sales', 'Gurugram', 'emp-005', '2020-09-14', 'M3', 2800000, 'Male', '1987-11-23', 'manager', ['Enterprise Sales', 'Negotiation']],
  ['emp-023', 'Aisha Sheikh', 'Account Executive', 'Sales', 'dep-sales', 'Gurugram', 'emp-022', '2023-04-11', 'M1', 1200000, 'Female', '1995-01-06', 'employee', ['SaaS Sales', 'CRM']],
  ['emp-024', 'Yash Thakur', 'Customer Success Manager', 'Sales', 'dep-sales', 'Mumbai', 'emp-022', '2022-07-04', 'M2', 1600000, 'Male', '1993-06-15', 'employee', ['Customer Success', 'Retention']],
  ['emp-025', 'Lakshmi Menon', 'Content Strategist', 'Marketing', 'dep-mkt', 'Remote', 'emp-026', '2023-08-16', 'M1', 1100000, 'Female', '1996-11-11', 'employee', ['Content', 'SEO', 'Copywriting']],
  ['emp-026', 'Nikhil Jain', 'Marketing Lead', 'Marketing', 'dep-mkt', 'Bengaluru', 'emp-005', '2021-02-22', 'M3', 2500000, 'Male', '1989-04-04', 'manager', ['Growth', 'Brand', 'Demand Gen']],
  ['emp-027', 'Sara Ali', 'Recruiter', 'People', 'dep-ppl', 'Bengaluru', 'emp-007', '2024-01-08', 'M1', 1050000, 'Female', '1997-02-19', 'employee', ['Sourcing', 'Screening', 'ATS']],
  ['emp-028', 'Aditi Verma', 'Finance Analyst', 'Finance', 'dep-fin', 'Pune', 'emp-009', '2023-06-19', 'M1', 1250000, 'Female', '1997-07-30', 'employee', ['Financial Analysis', 'Excel', 'Reporting']],
  ['emp-029', 'Rishabh Shah', 'Mobile Engineer', 'Engineering', 'dep-eng', 'Bengaluru', 'emp-002', '2022-12-05', 'M2', 1800000, 'Male', '1994-09-08', 'employee', ['React Native', 'Swift', 'Kotlin']],
  ['emp-030', 'Ishita Roy', 'Business Analyst', 'Product', 'dep-prod', 'Bengaluru', 'emp-031', '2024-03-18', 'M1', 1300000, 'Female', '1998-05-05', 'employee', ['Requirements', 'SQL', 'Jira']],
  ['emp-031', 'Varun Desai', 'Product Manager', 'Product', 'dep-prod', 'Bengaluru', 'emp-004', '2021-10-11', 'M3', 2600000, 'Male', '1990-12-12', 'manager', ['Product Strategy', 'Roadmapping', 'Analytics']],
];

const extra = {
  'emp-001': { about: 'Full-stack engineer building the Atlas banking platform. Coffee-powered, design-system enthusiast and weekend trail runner.', address: 'Indiranagar, Bengaluru, Karnataka', emergency: { name: 'Rohit Sharma', relation: 'Father', phone: '+91 98450 99001' }, tags: ['High potential', 'Remote-ready'] },
  'emp-002': { about: 'Engineering leader focused on platform reliability and growing empathetic, high-performing teams.', address: 'Koramangala, Bengaluru, Karnataka', emergency: { name: 'Arun Menon', relation: 'Spouse', phone: '+91 98450 99002' }, tags: ['People leader'] },
  'emp-003': { about: 'Building a people-first culture at COE3.0. Passionate about equitable growth and great employee experience.', address: 'Whitefield, Bengaluru, Karnataka', emergency: { name: 'Suresh Das', relation: 'Father', phone: '+91 98450 99003' }, tags: ['Leadership'] },
  'emp-004': { about: 'VP Engineering. Scaling distributed systems and the humans behind them.', address: 'Jayanagar, Bengaluru, Karnataka', emergency: { name: 'Kavita Malhotra', relation: 'Spouse', phone: '+91 98450 99004' }, tags: ['Leadership'] },
  'emp-005': { about: 'CEO and co-founder of COE3.0. On a mission to make people operations delightfully simple.', address: 'Sadashivanagar, Bengaluru, Karnataka', emergency: { name: 'Shalini Kulkarni', relation: 'Spouse', phone: '+91 98450 99005' }, tags: ['Founder'] },
  'emp-006': { about: 'HR generalist turned systems thinker. I make compliance feel less scary.', address: 'Andheri West, Mumbai, Maharashtra', emergency: { name: 'Ritu Verma', relation: 'Spouse', phone: '+91 98450 99006' }, tags: ['HR Ops'] },
  'emp-007': { about: 'Talent leader. I believe hiring is a product, not a process.', address: 'HSR Layout, Bengaluru, Karnataka', emergency: { name: 'Karthik Iyer', relation: 'Father', phone: '+91 98450 99007' }, tags: ['Hiring'] },
  'emp-008': { about: 'Payroll nerd. Accuracy is a feature, not an afterthought.', address: 'Baner, Pune, Maharashtra', emergency: { name: 'Lata Rao', relation: 'Mother', phone: '+91 98450 99008' }, tags: ['Payroll'] },
  'emp-009': { about: 'Finance controller. I turn messy inputs into clean, auditable numbers.', address: 'Bandra, Mumbai, Maharashtra', emergency: { name: 'Raj Kapoor', relation: 'Spouse', phone: '+91 98450 99009' }, tags: ['Finance'] },
  'emp-010': { about: 'Delivery manager keeping complex programs on track and clients smiling.', address: 'Hebbal, Bengaluru, Karnataka', emergency: { name: 'Deepa Nair', relation: 'Spouse', phone: '+91 98450 99010' }, tags: ['Delivery'] },
  'emp-011': { about: 'IT helpdesk lead. If it has a power button, I have probably fixed it.', address: 'BTM Layout, Bengaluru, Karnataka', emergency: { name: 'Gurpreet Singh', relation: 'Father', phone: '+91 98450 99011' }, tags: ['IT Support'] },
  'emp-012': { about: 'IT Director. Security, cloud and keeping the lights on.', address: 'Indiranagar, Bengaluru, Karnataka', emergency: { name: 'Vivek Joshi', relation: 'Spouse', phone: '+91 98450 99012' }, tags: ['IT'] },
  'emp-013': { about: 'Product designer who loves systems, stories and shipping polish.', address: 'Powai, Mumbai, Maharashtra', emergency: { name: 'Nirav Patel', relation: 'Father', phone: '+91 98450 99013' }, tags: ['Design'] },
  'emp-014': { about: 'Design lead. Craft, clarity and a little bit of chaos.', address: 'Lower Parel, Mumbai, Maharashtra', emergency: { name: 'Ritu Gupta', relation: 'Spouse', phone: '+91 98450 99014' }, tags: ['Design'] },
  'emp-015': { about: 'QA engineer on probation and learning fast. Ask me about test pyramids.', address: 'Jayanagar, Bengaluru, Karnataka', emergency: { name: 'Amit Bose', relation: 'Father', phone: '+91 98450 99015' }, tags: ['New joiner'] },
  'emp-016': { about: 'Frontend engineer. Accessibility advocate and Tailwind fan.', address: 'Kothrud, Pune, Maharashtra', emergency: { name: 'Meena Mehta', relation: 'Mother', phone: '+91 98450 99016' }, tags: ['Remote-ready'] },
  'emp-017': { about: 'Backend engineer. I like clean APIs and boring databases.', address: 'Rajajinagar, Bengaluru, Karnataka', emergency: { name: 'Hitesh Shah', relation: 'Father', phone: '+91 98450 99017' }, tags: ['Backend'] },
  'emp-018': { about: 'DevOps engineer. Automating all the things so nobody has to SSH at 2am.', address: 'Gachibowli, Hyderabad, Telangana', emergency: { name: 'Sunita Sharma', relation: 'Mother', phone: '+91 98450 99018' }, tags: ['DevOps'] },
  'emp-019': { about: 'Data analyst turning questions into dashboards.', address: 'Malleshwaram, Bengaluru, Karnataka', emergency: { name: 'Ramesh Rao', relation: 'Father', phone: '+91 98450 99019' }, tags: ['Data'] },
  'emp-020': { about: 'Data lead. Pipelines, models and making data trustworthy.', address: 'HSR Layout, Bengaluru, Karnataka', emergency: { name: 'Anita Tiwari', relation: 'Spouse', phone: '+91 98450 99020' }, tags: ['Data'] },
  'emp-021': { about: 'HR executive making onboarding feel like a warm welcome.', address: 'Kondapur, Hyderabad, Telangana', emergency: { name: 'Srinivas Reddy', relation: 'Father', phone: '+91 98450 99021' }, tags: ['HR Ops'] },
  'emp-022': { about: 'Sales leader. Building a team that sells outcomes, not features.', address: 'DLF Phase 3, Gurugram, Haryana', emergency: { name: 'Farah Khan', relation: 'Spouse', phone: '+91 98450 99022' }, tags: ['Sales'] },
  'emp-023': { about: 'Account executive covering enterprise logos in the west.', address: 'Sector 54, Gurugram, Haryana', emergency: { name: 'Imran Sheikh', relation: 'Father', phone: '+91 98450 99023' }, tags: ['Sales'] },
  'emp-024': { about: 'Customer success manager. On notice period, handing over my book of business.', address: 'Powai, Mumbai, Maharashtra', emergency: { name: 'Nisha Thakur', relation: 'Spouse', phone: '+91 98450 99024' }, tags: ['Notice'] },
  'emp-025': { about: 'Content strategist writing words that make people click.', address: 'Remote · Kochi, Kerala', emergency: { name: 'Mohan Menon', relation: 'Father', phone: '+91 98450 99025' }, tags: ['Remote'] },
  'emp-026': { about: 'Marketing lead. Brand, growth and the occasional terrible pun.', address: 'Indiranagar, Bengaluru, Karnataka', emergency: { name: 'Rekha Jain', relation: 'Mother', phone: '+91 98450 99026' }, tags: ['Marketing'] },
  'emp-027': { about: 'Recruiter sourcing the next generation of COE3.0 builders.', address: 'Bellandur, Bengaluru, Karnataka', emergency: { name: 'Asif Ali', relation: 'Father', phone: '+91 98450 99027' }, tags: ['Hiring'] },
  'emp-028': { about: 'Finance analyst focused on payroll cost and vendor spend.', address: 'Kharadi, Pune, Maharashtra', emergency: { name: 'Sanjay Verma', relation: 'Father', phone: '+91 98450 99028' }, tags: ['Finance'] },
  'emp-029': { about: 'Mobile engineer shipping iOS and Android with one codebase.', address: 'Whitefield, Bengaluru, Karnataka', emergency: { name: 'Bhavna Shah', relation: 'Mother', phone: '+91 98450 99029' }, tags: ['Mobile'] },
  'emp-030': { about: 'Business analyst translating customer pain into crisp requirements.', address: 'Basavanagudi, Bengaluru, Karnataka', emergency: { name: 'Subir Roy', relation: 'Father', phone: '+91 98450 99030' }, tags: ['Product'] },
  'emp-031': { about: 'Product manager. Roadmaps, discovery and saying no with grace.', address: 'Indiranagar, Bengaluru, Karnataka', emergency: { name: 'Pallavi Desai', relation: 'Spouse', phone: '+91 98450 99031' }, tags: ['Product'] },
};

export const employees = rows.map((r, index) => {
  const [id, name, designation, department, departmentId, location, managerId, joinDate, grade, salary, gender, dob, role, skills] = r;
  const [firstName, ...rest] = name.split(' ');
  const lastName = rest.join(' ');
  const e = extra[id] || {};
  return {
    ...base,
    id,
    code: `COE-${String(index + 1).padStart(4, '0')}`,
    name,
    firstName,
    lastName,
    email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@coe3.com`,
    phone: `+91 98450 ${String(12001 + index)}`,
    department,
    departmentId,
    designation,
    location,
    managerId,
    joinDate,
    grade,
    salary,
    gender,
    dob,
    role,
    skills,
    status: id === 'emp-015' ? 'Probation' : id === 'emp-024' ? 'Notice' : 'Active',
    workMode: id === 'emp-013' || id === 'emp-016' || id === 'emp-025' ? 'Remote' : base.workMode,
    about: e.about || '',
    address: e.address || '',
    emergency: e.emergency || { name: '—', relation: '—', phone: '—' },
    tags: e.tags || [],
    taxId: `ABCDE${String(1000 + index)}F`,
    uan: `1002345678${String(index).padStart(2, '0')}`,
    bank: { ...base.bank, account: `•••• ${String(4000 + index)}` },
    leavePlan: id === 'emp-024' ? 'India Notice' : base.leavePlan,
  };
});

export const demoAccounts = [
  { employeeId: 'emp-001', role: 'Employee', label: 'Aarav Sharma', title: 'Software Engineer', email: 'aarav.sharma@coe3.com', blurb: 'Self-service: attendance, leave, timesheets, payslips', color: '#7c5cfc' },
  { employeeId: 'emp-002', role: 'Manager', label: 'Priya Menon', title: 'Engineering Manager', email: 'priya.menon@coe3.com', blurb: 'Team presence, approvals, reviews and goals', color: '#6d3ef5' },
  { employeeId: 'emp-006', role: 'HR Admin', label: 'Rahul Verma', title: 'HR Manager', email: 'rahul.verma@coe3.com', blurb: 'People operations, policies, onboarding and exits', color: '#14b8a6' },
  { employeeId: 'emp-007', role: 'Recruiter', label: 'Sneha Iyer', title: 'Talent Acquisition Lead', email: 'sneha.iyer@coe3.com', blurb: 'Requisitions, candidate pipeline and offers', color: '#ec4899' },
  { employeeId: 'emp-008', role: 'Payroll Admin', label: 'Vikram Rao', title: 'Payroll Manager', email: 'vikram.rao@coe3.com', blurb: 'Payroll runs, inputs, payslips and reconciliation', color: '#10b981' },
  { employeeId: 'emp-009', role: 'Finance Admin', label: 'Neha Kapoor', title: 'Finance Controller', email: 'neha.kapoor@coe3.com', blurb: 'Expense approvals, reimbursement batches and reports', color: '#0ea5e9' },
  { employeeId: 'emp-010', role: 'Project Manager', label: 'Arjun Nair', title: 'Delivery Manager', email: 'arjun.nair@coe3.com', blurb: 'Projects, timesheet review and utilization', color: '#f59e0b' },
  { employeeId: 'emp-011', role: 'Helpdesk Agent', label: 'Kabir Singh', title: 'IT Helpdesk Lead', email: 'kabir.singh@coe3.com', blurb: 'Ticket queue, SLA tracking and knowledge base', color: '#64748b' },
  { employeeId: 'emp-003', role: 'Super Admin', label: 'Ananya Das', title: 'Chief People Officer', email: 'ananya.das@coe3.com', blurb: 'Tenant settings, roles, integrations and audit', color: '#ef4444' },
];

export const roleCatalog = [
  { id: 'employee', name: 'Employee', description: 'Own profile, self-service requests and assigned tasks.', scope: 'Self' },
  { id: 'manager', name: 'Reporting Manager', description: 'Team view, approvals and reviews for direct reports.', scope: 'Direct reports' },
  { id: 'hr', name: 'HR Admin', description: 'Employee lifecycle, org structure, policies and HR reports.', scope: 'Organization' },
  { id: 'recruiter', name: 'Recruiter', description: 'Requisitions, pipeline, interviews and offers.', scope: 'Hiring' },
  { id: 'payroll', name: 'Payroll Admin', description: 'Salary structures, payroll runs and payslips.', scope: 'Finance (restricted)' },
  { id: 'finance', name: 'Finance / Expense Admin', description: 'Claims, reimbursement batches and accounting export.', scope: 'Finance' },
  { id: 'projectManager', name: 'Project Manager', description: 'Projects, resource allocation and timesheet review.', scope: 'Projects' },
  { id: 'helpdesk', name: 'Helpdesk Agent', description: 'Assigned tickets, SLA tracking and resolution.', scope: 'Service desk' },
  { id: 'admin', name: 'Super Admin', description: 'Tenant configuration, roles, integrations and audit.', scope: 'Tenant' },
  { id: 'exec', name: 'Executive', description: 'Read-only organization health and leadership dashboards.', scope: 'Organization' },
];

export const permissionModules = [
  'Dashboard', 'People', 'Documents', 'Attendance', 'Leave', 'Timesheets', 'Payroll',
  'Expenses', 'Hiring', 'Onboarding', 'Performance', 'Learning', 'Engagement',
  'Helpdesk', 'Assets', 'Reports', 'Settings',
];

// Modules every person needs for self-service, regardless of their functional role.
// (Everyone is also an employee: their own leave, time, expenses, payslips, profile…)
const selfService = [
  'Dashboard', 'People', 'Documents', 'Attendance', 'Leave', 'Timesheets', 'Payroll',
  'Expenses', 'Performance', 'Learning', 'Engagement', 'Helpdesk', 'Assets', 'Reports',
];

const merge = (...lists) => [...new Set(lists.flat())];

// view / create / approve / administer matrix per role.
// Corrected model: baseline self-service for everyone + role-specific modules on top.
export const permissionMatrix = {
  employee: {
    view: selfService,
    create: ['Leave', 'Timesheets', 'Expenses', 'Helpdesk', 'Assets', 'Performance'],
    approve: [],
    administer: [],
  },
  manager: {
    view: merge(selfService, ['Hiring', 'Onboarding']),
    create: ['Leave', 'Timesheets', 'Expenses', 'Helpdesk', 'Assets', 'Performance'],
    approve: ['Leave', 'Attendance', 'Timesheets', 'Expenses', 'Assets', 'Performance'],
    administer: [],
  },
  hr: {
    view: permissionModules,
    create: ['People', 'Onboarding', 'Hiring', 'Engagement', 'Helpdesk', 'Assets', 'Leave', 'Performance'],
    approve: ['Leave', 'Attendance', 'Timesheets', 'Expenses', 'Onboarding', 'Hiring', 'People', 'Assets', 'Performance'],
    administer: ['People', 'Onboarding', 'Hiring', 'Engagement', 'Documents', 'Assets', 'Settings'],
  },
  recruiter: {
    view: merge(selfService, ['Hiring', 'Onboarding']),
    create: ['Leave', 'Timesheets', 'Expenses', 'Helpdesk', 'Assets', 'Performance', 'Hiring', 'Onboarding'],
    approve: ['Hiring'],
    administer: ['Hiring'],
  },
  payroll: {
    view: merge(selfService, ['Payroll']),
    create: ['Leave', 'Timesheets', 'Expenses', 'Helpdesk', 'Assets', 'Performance', 'Payroll'],
    approve: ['Payroll', 'Expenses'],
    administer: ['Payroll'],
  },
  finance: {
    view: merge(selfService, ['Payroll']),
    create: ['Leave', 'Timesheets', 'Expenses', 'Helpdesk', 'Assets', 'Performance'],
    approve: ['Expenses', 'Payroll'],
    administer: ['Expenses'],
  },
  projectManager: {
    view: selfService,
    create: ['Leave', 'Timesheets', 'Expenses', 'Helpdesk', 'Assets', 'Performance'],
    approve: ['Timesheets', 'Expenses', 'Assets'],
    administer: [],
  },
  helpdesk: {
    view: merge(selfService, ['Helpdesk', 'Assets']),
    create: ['Leave', 'Timesheets', 'Expenses', 'Helpdesk', 'Assets', 'Performance'],
    approve: ['Helpdesk', 'Assets'],
    administer: ['Helpdesk', 'Assets'],
  },
  admin: {
    view: permissionModules,
    create: permissionModules,
    approve: permissionModules,
    administer: permissionModules,
  },
  exec: {
    view: permissionModules,
    create: [],
    approve: [],
    administer: ['Reports'],
  },
};

export const findEmployee = (id) => employees.find((e) => e.id === id);

export const employeeName = (id) => findEmployee(id)?.name || 'Unassigned';

export const directReports = (id) => employees.filter((e) => e.managerId === id);

export const enrichEmployee = (employee) => {
  if (!employee) return null;
  const manager = employee.managerId ? findEmployee(employee.managerId) : null;
  const reports = directReports(employee.id);
  return {
    ...employee,
    managerName: manager?.name || null,
    managerTitle: manager?.designation || null,
    directReports: reports.length,
    teamSize: reports.length + (reports.length ? 1 : 0),
    tenureYears: Math.max(0, Math.round(((Date.now() - new Date(employee.joinDate).getTime()) / (365.25 * 24 * 3600 * 1000)) * 10) / 10),
  };
};
