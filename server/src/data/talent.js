import { addDays, iso } from './utils.js';
import { employees } from './employees.js';

const d = (offset) => addDays(new Date(), offset).toISOString().slice(0, 10);

// ---------------------------------------------------------------------------
// Recruitment
// ---------------------------------------------------------------------------
export const requisitions = [
  { id: 'req-101', title: 'Senior Frontend Engineer', department: 'Engineering', location: 'Bengaluru', type: 'Full-time', headcount: 2, filled: 0, status: 'Open', priority: 'High', hiringManagerId: 'emp-002', hiringManager: 'Priya Menon', recruiterId: 'emp-007', recruiter: 'Sneha Iyer', budget: '₹28–34 LPA', targetDate: d(35), createdOn: d(-24), openings: 2, applicants: 34, description: 'Own the design-system driven frontend for our banking platform.' },
  { id: 'req-102', title: 'Product Designer', department: 'Design', location: 'Mumbai', type: 'Full-time', headcount: 1, filled: 0, status: 'Open', priority: 'Medium', hiringManagerId: 'emp-014', hiringManager: 'Ishaan Gupta', recruiterId: 'emp-027', recruiter: 'Sara Ali', budget: '₹18–24 LPA', targetDate: d(28), createdOn: d(-18), openings: 1, applicants: 21, description: 'Craft end-to-end product experiences for enterprise workflows.' },
  { id: 'req-103', title: 'Data Engineer', department: 'Data', location: 'Bengaluru', type: 'Full-time', headcount: 2, filled: 1, status: 'Open', priority: 'High', hiringManagerId: 'emp-020', hiringManager: 'Manish Tiwari', recruiterId: 'emp-007', recruiter: 'Sneha Iyer', budget: '₹22–30 LPA', targetDate: d(20), createdOn: d(-40), openings: 1, applicants: 42, description: 'Build streaming pipelines and a governed lakehouse.' },
  { id: 'req-104', title: 'Account Executive — Enterprise', department: 'Sales', location: 'Gurugram', type: 'Full-time', headcount: 3, filled: 1, status: 'Open', priority: 'Medium', hiringManagerId: 'emp-022', hiringManager: 'Sameer Khan', recruiterId: 'emp-027', recruiter: 'Sara Ali', budget: '₹16–22 LPA + variable', targetDate: d(45), createdOn: d(-12), openings: 2, applicants: 18, description: 'Close enterprise logos across North India.' },
  { id: 'req-105', title: 'QA Automation Engineer', department: 'Engineering', location: 'Bengaluru', type: 'Full-time', headcount: 1, filled: 0, status: 'Interviewing', priority: 'High', hiringManagerId: 'emp-002', hiringManager: 'Priya Menon', recruiterId: 'emp-007', recruiter: 'Sneha Iyer', budget: '₹14–18 LPA', targetDate: d(14), createdOn: d(-32), openings: 1, applicants: 27, description: 'Own end-to-end test automation for payments.' },
  { id: 'req-106', title: 'HR Business Partner', department: 'People', location: 'Mumbai', type: 'Full-time', headcount: 1, filled: 0, status: 'Open', priority: 'Medium', hiringManagerId: 'emp-006', hiringManager: 'Rahul Verma', recruiterId: 'emp-027', recruiter: 'Sara Ali', budget: '₹18–24 LPA', targetDate: d(50), createdOn: d(-8), openings: 1, applicants: 12, description: 'Partner with engineering and product leaders on people strategy.' },
  { id: 'req-107', title: 'DevOps Engineer', department: 'Engineering', location: 'Hyderabad', type: 'Full-time', headcount: 1, filled: 0, status: 'On hold', priority: 'Low', hiringManagerId: 'emp-004', hiringManager: 'Rohan Malhotra', recruiterId: 'emp-007', recruiter: 'Sneha Iyer', budget: '₹20–26 LPA', targetDate: d(60), createdOn: d(-55), openings: 1, applicants: 9, description: 'Platform reliability and developer experience.' },
  { id: 'req-108', title: 'Marketing Intern', department: 'Marketing', location: 'Remote', type: 'Internship', headcount: 2, filled: 1, status: 'Closed', priority: 'Low', hiringManagerId: 'emp-026', hiringManager: 'Nikhil Jain', recruiterId: 'emp-027', recruiter: 'Sara Ali', budget: '₹25k / month', targetDate: d(-5), createdOn: d(-70), openings: 1, applicants: 64, description: 'Content and campaign support for growth.' },
];

export const candidates = [
  { id: 'cand-1', name: 'Naina Bhat', email: 'naina.bhat@gmail.com', phone: '+91 99000 11001', requisitionId: 'req-101', role: 'Senior Frontend Engineer', department: 'Engineering', stage: 'Interview', source: 'LinkedIn', experience: 6, currentCompany: 'Zeta', location: 'Bengaluru', rating: 4.5, appliedOn: d(-12), interviewDate: d(2), recruiter: 'Sneha Iyer', expectedCtc: '₹32 LPA', skills: ['React', 'TypeScript', 'Design Systems'], notes: 'Strong system design, good culture fit.' },
  { id: 'cand-2', name: 'Rohit Sinha', email: 'rohit.sinha@gmail.com', phone: '+91 99000 11002', requisitionId: 'req-101', role: 'Senior Frontend Engineer', department: 'Engineering', stage: 'Screening', source: 'Referral', experience: 5, currentCompany: 'Freshworks', location: 'Chennai', rating: 4.0, appliedOn: d(-8), interviewDate: null, recruiter: 'Sneha Iyer', expectedCtc: '₹28 LPA', skills: ['React', 'GraphQL', 'Node.js'], notes: 'Referred by Karan Mehta.' },
  { id: 'cand-3', name: 'Zoya Khan', email: 'zoya.khan@gmail.com', phone: '+91 99000 11003', requisitionId: 'req-102', role: 'Product Designer', department: 'Design', stage: 'Offer', source: 'Dribbble', experience: 5, currentCompany: 'Swiggy', location: 'Mumbai', rating: 4.8, appliedOn: d(-20), interviewDate: d(-2), recruiter: 'Sara Ali', expectedCtc: '₹22 LPA', skills: ['Figma', 'Design Systems', 'Prototyping'], notes: 'Offer released, awaiting acceptance.' },
  { id: 'cand-4', name: 'Manav Patel', email: 'manav.patel@gmail.com', phone: '+91 99000 11004', requisitionId: 'req-103', role: 'Data Engineer', department: 'Data', stage: 'Hired', source: 'Naukri', experience: 4, currentCompany: 'Infosys', location: 'Pune', rating: 4.2, appliedOn: d(-38), interviewDate: d(-12), recruiter: 'Sneha Iyer', expectedCtc: '₹24 LPA', skills: ['Spark', 'Airflow', 'AWS'], notes: 'Offer accepted. Joining in 3 weeks.' },
  { id: 'cand-5', name: 'Sneha Kulkarni', email: 'sneha.kulkarni@gmail.com', phone: '+91 99000 11005', requisitionId: 'req-103', role: 'Data Engineer', department: 'Data', stage: 'Interview', source: 'LinkedIn', experience: 3, currentCompany: 'Persistent', location: 'Bengaluru', rating: 4.0, appliedOn: d(-10), interviewDate: d(1), recruiter: 'Sneha Iyer', expectedCtc: '₹21 LPA', skills: ['Python', 'dbt', 'Snowflake'], notes: 'Second round scheduled.' },
  { id: 'cand-6', name: 'Aryan Kapoor', email: 'aryan.kapoor@gmail.com', phone: '+91 99000 11006', requisitionId: 'req-104', role: 'Account Executive', department: 'Sales', stage: 'Interview', source: 'Referral', experience: 4, currentCompany: 'Chargebee', location: 'Gurugram', rating: 4.3, appliedOn: d(-9), interviewDate: d(3), recruiter: 'Sara Ali', expectedCtc: '₹20 LPA', skills: ['Enterprise Sales', 'SaaS', 'CRM'], notes: 'Strong quota attainment history.' },
  { id: 'cand-7', name: 'Priyanka Nair', email: 'priyanka.nair@gmail.com', phone: '+91 99000 11007', requisitionId: 'req-105', role: 'QA Automation Engineer', department: 'Engineering', stage: 'Offer', source: 'LinkedIn', experience: 5, currentCompany: 'TCS', location: 'Bengaluru', rating: 4.6, appliedOn: d(-25), interviewDate: d(-5), recruiter: 'Sneha Iyer', expectedCtc: '₹17 LPA', skills: ['Playwright', 'Cypress', 'CI/CD'], notes: 'Verbal offer accepted; paperwork in progress.' },
  { id: 'cand-8', name: 'Vivek Menon', email: 'vivek.menon@gmail.com', phone: '+91 99000 11008', requisitionId: 'req-105', role: 'QA Automation Engineer', department: 'Engineering', stage: 'Rejected', source: 'Naukri', experience: 2, currentCompany: 'Wipro', location: 'Kochi', rating: 2.8, appliedOn: d(-22), interviewDate: d(-10), recruiter: 'Sneha Iyer', expectedCtc: '₹12 LPA', skills: ['Selenium', 'Java'], notes: 'Did not meet automation depth bar.' },
  { id: 'cand-9', name: 'Fatima Sheikh', email: 'fatima.sheikh@gmail.com', phone: '+91 99000 11009', requisitionId: 'req-106', role: 'HR Business Partner', department: 'People', stage: 'Screening', source: 'Referral', experience: 7, currentCompany: 'Razorpay', location: 'Mumbai', rating: 4.4, appliedOn: d(-4), interviewDate: null, recruiter: 'Sara Ali', expectedCtc: '₹24 LPA', skills: ['HRBP', 'Org Design', 'Coaching'], notes: 'Referred by Ananya Das.' },
  { id: 'cand-10', name: 'Kunal Joshi', email: 'kunal.joshi@gmail.com', phone: '+91 99000 11010', requisitionId: 'req-101', role: 'Senior Frontend Engineer', department: 'Engineering', stage: 'Applied', source: 'Careers page', experience: 4, currentCompany: 'Mindtree', location: 'Pune', rating: 3.6, appliedOn: d(-1), interviewDate: null, recruiter: 'Sneha Iyer', expectedCtc: '₹26 LPA', skills: ['Angular', 'React'], notes: 'Awaiting resume review.' },
  { id: 'cand-11', name: 'Megha Desai', email: 'megha.desai@gmail.com', phone: '+91 99000 11011', requisitionId: 'req-102', role: 'Product Designer', department: 'Design', stage: 'Interview', source: 'Dribbble', experience: 3, currentCompany: 'Paytm', location: 'Bengaluru', rating: 4.1, appliedOn: d(-6), interviewDate: d(4), recruiter: 'Sara Ali', expectedCtc: '₹19 LPA', skills: ['Figma', 'Motion', 'UX'], notes: 'Portfolio strong on mobile flows.' },
  { id: 'cand-12', name: 'Sahil Bansal', email: 'sahil.bansal@gmail.com', phone: '+91 99000 11012', requisitionId: 'req-104', role: 'Account Executive', department: 'Sales', stage: 'Screening', source: 'LinkedIn', experience: 3, currentCompany: 'Zoho', location: 'Noida', rating: 3.9, appliedOn: d(-5), interviewDate: null, recruiter: 'Sara Ali', expectedCtc: '₹17 LPA', skills: ['SMB Sales', 'Outbound'], notes: 'Good energy, needs enterprise exposure.' },
  { id: 'cand-13', name: 'Ananya Krishnan', email: 'ananya.k@gmail.com', phone: '+91 99000 11013', requisitionId: 'req-103', role: 'Data Engineer', department: 'Data', stage: 'Applied', source: 'Naukri', experience: 6, currentCompany: 'Cognizant', location: 'Chennai', rating: 3.8, appliedOn: d(-2), interviewDate: null, recruiter: 'Sneha Iyer', expectedCtc: '₹27 LPA', skills: ['Azure', 'Databricks', 'SQL'], notes: 'Screening call to be scheduled.' },
  { id: 'cand-14', name: 'Rahul Pillai', email: 'rahul.pillai@gmail.com', phone: '+91 99000 11014', requisitionId: 'req-105', role: 'QA Automation Engineer', department: 'Engineering', stage: 'Interview', source: 'Referral', experience: 4, currentCompany: 'HCL', location: 'Bengaluru', rating: 4.0, appliedOn: d(-14), interviewDate: d(5), recruiter: 'Sneha Iyer', expectedCtc: '₹15 LPA', skills: ['Playwright', 'API Testing'], notes: 'Referred by Riya Bose.' },
  { id: 'cand-15', name: 'Ira Sharma', email: 'ira.sharma@gmail.com', phone: '+91 99000 11015', requisitionId: 'req-106', role: 'HR Business Partner', department: 'People', stage: 'Interview', source: 'LinkedIn', experience: 8, currentCompany: 'PhonePe', location: 'Bengaluru', rating: 4.7, appliedOn: d(-7), interviewDate: d(6), recruiter: 'Sara Ali', expectedCtc: '₹26 LPA', skills: ['HRBP', 'Talent Strategy', 'Analytics'], notes: 'Very strong stakeholder experience.' },
  { id: 'cand-16', name: 'Nikhil Sethi', email: 'nikhil.sethi@gmail.com', phone: '+91 99000 11016', requisitionId: 'req-104', role: 'Account Executive', department: 'Sales', stage: 'Offer', source: 'Referral', experience: 5, currentCompany: 'Freshworks', location: 'Gurugram', rating: 4.5, appliedOn: d(-30), interviewDate: d(-7), recruiter: 'Sara Ali', expectedCtc: '₹21 LPA', skills: ['Enterprise Sales', 'MEDDIC'], notes: 'Offer under approval.' },
  { id: 'cand-17', name: 'Tara Iyer', email: 'tara.iyer@gmail.com', phone: '+91 99000 11017', requisitionId: 'req-102', role: 'Product Designer', department: 'Design', stage: 'Rejected', source: 'Careers page', experience: 1, currentCompany: 'Startup', location: 'Remote', rating: 2.5, appliedOn: d(-16), interviewDate: d(-8), recruiter: 'Sara Ali', expectedCtc: '₹12 LPA', skills: ['Figma', 'Illustration'], notes: 'Not enough product design experience.' },
  { id: 'cand-18', name: 'Aditya Ghosh', email: 'aditya.ghosh@gmail.com', phone: '+91 99000 11018', requisitionId: 'req-101', role: 'Senior Frontend Engineer', department: 'Engineering', stage: 'Interview', source: 'LinkedIn', experience: 7, currentCompany: 'Atlassian', location: 'Remote', rating: 4.6, appliedOn: d(-15), interviewDate: d(7), recruiter: 'Sneha Iyer', expectedCtc: '₹36 LPA', skills: ['React', 'Design Systems', 'Performance'], notes: 'Strong open-source contributions.' },
];

export const interviews = [
  { id: 'int-1', candidateId: 'cand-1', candidate: 'Naina Bhat', role: 'Senior Frontend Engineer', round: 'System Design', panel: ['Priya Menon', 'Karan Mehta'], date: d(2), time: '10:30 AM', duration: 60, mode: 'Google Meet', status: 'Scheduled', feedbackDue: d(2) },
  { id: 'int-2', candidateId: 'cand-5', candidate: 'Sneha Kulkarni', role: 'Data Engineer', round: 'Technical Round 2', panel: ['Manish Tiwari', 'Nisha Rao'], date: d(1), time: '2:00 PM', duration: 45, mode: 'Google Meet', status: 'Scheduled', feedbackDue: d(1) },
  { id: 'int-3', candidateId: 'cand-6', candidate: 'Aryan Kapoor', role: 'Account Executive', round: 'Hiring Manager', panel: ['Sameer Khan'], date: d(3), time: '11:00 AM', duration: 45, mode: 'In person · Gurugram', status: 'Scheduled', feedbackDue: d(3) },
  { id: 'int-4', candidateId: 'cand-11', candidate: 'Megha Desai', role: 'Product Designer', round: 'Portfolio Review', panel: ['Ishaan Gupta', 'Diya Patel'], date: d(4), time: '3:30 PM', duration: 60, mode: 'Zoom', status: 'Scheduled', feedbackDue: d(4) },
  { id: 'int-5', candidateId: 'cand-14', candidate: 'Rahul Pillai', role: 'QA Automation Engineer', round: 'Technical Round 1', panel: ['Riya Bose'], date: d(5), time: '4:00 PM', duration: 45, mode: 'Google Meet', status: 'Scheduled', feedbackDue: d(5) },
  { id: 'int-6', candidateId: 'cand-15', candidate: 'Ira Sharma', role: 'HR Business Partner', round: 'Culture & Values', panel: ['Ananya Das', 'Rahul Verma'], date: d(6), time: '12:00 PM', duration: 45, mode: 'Google Meet', status: 'Scheduled', feedbackDue: d(6) },
];

export const offers = [
  { id: 'off-1', candidateId: 'cand-3', candidate: 'Zoya Khan', role: 'Product Designer', department: 'Design', ctc: 2200000, joiningDate: d(32), status: 'Awaiting response', releasedOn: d(-2), approvedBy: 'Ishaan Gupta', expiresOn: d(5) },
  { id: 'off-2', candidateId: 'cand-7', candidate: 'Priyanka Nair', role: 'QA Automation Engineer', department: 'Engineering', ctc: 1700000, joiningDate: d(25), status: 'Accepted', releasedOn: d(-6), approvedBy: 'Priya Menon', expiresOn: d(1) },
  { id: 'off-3', candidateId: 'cand-16', candidate: 'Nikhil Sethi', role: 'Account Executive', department: 'Sales', ctc: 2100000, joiningDate: d(40), status: 'Pending approval', releasedOn: null, approvedBy: 'Sameer Khan', expiresOn: d(12) },
  { id: 'off-4', candidateId: 'cand-4', candidate: 'Manav Patel', role: 'Data Engineer', department: 'Data', ctc: 2400000, joiningDate: d(21), status: 'Accepted', releasedOn: d(-14), approvedBy: 'Manish Tiwari', expiresOn: d(-2) },
];

export const hiringFunnel = [
  { stage: 'Applied', count: 239, color: '#c4b5fd' },
  { stage: 'Screening', count: 112, color: '#a78bfa' },
  { stage: 'Interview', count: 58, color: '#8b5cf6' },
  { stage: 'Offer', count: 18, color: '#7c3aed' },
  { stage: 'Hired', count: 11, color: '#6d28d9' },
];

export const hiringSources = [
  { source: 'LinkedIn', candidates: 92, hires: 5, color: '#0a66c2' },
  { source: 'Referral', candidates: 48, hires: 4, color: '#14b8a6' },
  { source: 'Naukri', candidates: 54, hires: 1, color: '#f59e0b' },
  { source: 'Careers page', candidates: 31, hires: 1, color: '#7c5cfc' },
  { source: 'Dribbble', candidates: 14, hires: 0, color: '#ec4899' },
];

export const hiringStats = {
  openRequisitions: requisitions.filter((r) => r.status === 'Open' || r.status === 'Interviewing').length,
  openPositions: requisitions.reduce((s, r) => s + r.openings, 0),
  activeCandidates: candidates.filter((c) => !['Hired', 'Rejected'].includes(c.stage)).length,
  interviewsThisWeek: interviews.length,
  offersPending: offers.filter((o) => o.status !== 'Accepted').length,
  timeToFill: 32,
  offerAcceptance: 84,
  avgDaysToOffer: 24,
  pipeline: ['Applied', 'Screening', 'Interview', 'Offer', 'Hired'].map((stage) => ({
    stage,
    count: candidates.filter((c) => c.stage === stage).length,
  })),
};

// ---------------------------------------------------------------------------
// Onboarding
// ---------------------------------------------------------------------------
const checklist = (items) =>
  items.map(([name, owner, status, dueOffset], i) => ({
    id: `task-${i + 1}`,
    name,
    owner,
    status,
    due: d(dueOffset),
  }));

export const onboardingCases = [
  {
    id: 'onb-1', name: 'Manav Patel', role: 'Data Engineer', department: 'Data', location: 'Pune',
    startDate: d(21), buddy: 'Nisha Rao', manager: 'Manish Tiwari', status: 'In progress', progress: 45,
    email: 'manav.patel@coe3.com', template: 'Engineering', offerStatus: 'Accepted',
    tasks: checklist([
      ['Sign offer & background check', 'Manav Patel', 'Completed', -10],
      ['Upload identity documents', 'Manav Patel', 'Completed', -6],
      ['Create work email & SSO', 'IT · Kabir Singh', 'In progress', 3],
      ['Procure laptop', 'IT · Kabir Singh', 'In progress', 5],
      ['Assign buddy & manager intro', 'HR · Pooja Reddy', 'Completed', -4],
      ['Payroll & bank setup', 'Payroll · Vikram Rao', 'Not started', 8],
      ['Policy acknowledgements', 'Manav Patel', 'Not started', 10],
      ['Day-1 orientation', 'HR · Pooja Reddy', 'Not started', 21],
    ]),
  },
  {
    id: 'onb-2', name: 'Priyanka Nair', role: 'QA Automation Engineer', department: 'Engineering', location: 'Bengaluru',
    startDate: d(25), buddy: 'Riya Bose', manager: 'Priya Menon', status: 'In progress', progress: 62,
    email: 'priyanka.nair@coe3.com', template: 'Engineering', offerStatus: 'Accepted',
    tasks: checklist([
      ['Sign offer & background check', 'Priyanka Nair', 'Completed', -5],
      ['Upload identity documents', 'Priyanka Nair', 'Completed', -3],
      ['Create work email & SSO', 'IT · Kabir Singh', 'Completed', -1],
      ['Procure laptop', 'IT · Kabir Singh', 'In progress', 4],
      ['Assign buddy & manager intro', 'HR · Pooja Reddy', 'Completed', -2],
      ['Payroll & bank setup', 'Payroll · Vikram Rao', 'In progress', 6],
      ['Policy acknowledgements', 'Priyanka Nair', 'Not started', 12],
      ['Day-1 orientation', 'HR · Pooja Reddy', 'Not started', 25],
    ]),
  },
  {
    id: 'onb-3', name: 'Zoya Khan', role: 'Product Designer', department: 'Design', location: 'Mumbai',
    startDate: d(32), buddy: 'Diya Patel', manager: 'Ishaan Gupta', status: 'Pending offer', progress: 20,
    email: 'zoya.khan@coe3.com', template: 'Design', offerStatus: 'Awaiting response',
    tasks: checklist([
      ['Offer acceptance', 'Zoya Khan', 'In progress', 5],
      ['Upload identity documents', 'Zoya Khan', 'Not started', 12],
      ['Create work email & SSO', 'IT · Kabir Singh', 'Not started', 20],
      ['Procure laptop & design kit', 'IT · Kabir Singh', 'Not started', 22],
      ['Assign buddy & manager intro', 'HR · Pooja Reddy', 'Not started', 25],
      ['Payroll & bank setup', 'Payroll · Vikram Rao', 'Not started', 26],
      ['Policy acknowledgements', 'Zoya Khan', 'Not started', 28],
      ['Day-1 orientation', 'HR · Pooja Reddy', 'Not started', 32],
    ]),
  },
  {
    id: 'onb-4', name: 'Nikhil Sethi', role: 'Account Executive', department: 'Sales', location: 'Gurugram',
    startDate: d(40), buddy: 'Aisha Sheikh', manager: 'Sameer Khan', status: 'Pending offer', progress: 10,
    email: 'nikhil.sethi@coe3.com', template: 'Sales', offerStatus: 'Pending approval',
    tasks: checklist([
      ['Offer approval & release', 'Sameer Khan', 'In progress', 2],
      ['Offer acceptance', 'Nikhil Sethi', 'Not started', 12],
      ['Upload identity documents', 'Nikhil Sethi', 'Not started', 18],
      ['Create work email & SSO', 'IT · Kabir Singh', 'Not started', 30],
      ['Procure laptop & phone', 'IT · Kabir Singh', 'Not started', 32],
      ['Assign buddy & manager intro', 'HR · Pooja Reddy', 'Not started', 35],
      ['Payroll & bank setup', 'Payroll · Vikram Rao', 'Not started', 36],
      ['Day-1 orientation', 'HR · Pooja Reddy', 'Not started', 40],
    ]),
  },
  {
    id: 'onb-5', name: 'Riya Bose', role: 'QA Engineer', department: 'Engineering', location: 'Bengaluru',
    startDate: d(-82), buddy: 'Karan Mehta', manager: 'Priya Menon', status: 'Completed', progress: 100,
    email: 'riya.bose@coe3.com', template: 'Engineering', offerStatus: 'Joined',
    tasks: checklist([
      ['Sign offer & background check', 'Riya Bose', 'Completed', -100],
      ['Upload identity documents', 'Riya Bose', 'Completed', -96],
      ['Create work email & SSO', 'IT · Kabir Singh', 'Completed', -88],
      ['Procure laptop', 'IT · Kabir Singh', 'Completed', -86],
      ['Assign buddy & manager intro', 'HR · Pooja Reddy', 'Completed', -84],
      ['Payroll & bank setup', 'Payroll · Vikram Rao', 'Completed', -82],
      ['Policy acknowledgements', 'Riya Bose', 'Completed', -80],
      ['Day-1 orientation', 'HR · Pooja Reddy', 'Completed', -82],
    ]),
  },
  {
    id: 'onb-6', name: 'Ira Sharma', role: 'HR Business Partner', department: 'People', location: 'Bengaluru',
    startDate: d(48), buddy: 'Pooja Reddy', manager: 'Rahul Verma', status: 'In progress', progress: 35,
    email: 'ira.sharma@coe3.com', template: 'People', offerStatus: 'Interviewing',
    tasks: checklist([
      ['Complete interview loop', 'Sneha Iyer', 'In progress', 6],
      ['Offer approval & release', 'Rahul Verma', 'Not started', 14],
      ['Offer acceptance', 'Ira Sharma', 'Not started', 20],
      ['Upload identity documents', 'Ira Sharma', 'Not started', 28],
      ['Create work email & SSO', 'IT · Kabir Singh', 'Not started', 40],
      ['Payroll & bank setup', 'Payroll · Vikram Rao', 'Not started', 44],
      ['Day-1 orientation', 'HR · Pooja Reddy', 'Not started', 48],
    ]),
  },
];

export const onboardingTemplates = [
  { id: 'tpl-1', name: 'Engineering', tasks: 12, duration: '2 weeks', appliesTo: 'Engineering · All levels', owner: 'People Ops' },
  { id: 'tpl-2', name: 'Design', tasks: 10, duration: '2 weeks', appliesTo: 'Design · All levels', owner: 'Design Ops' },
  { id: 'tpl-3', name: 'Sales', tasks: 14, duration: '4 weeks', appliesTo: 'Sales · All levels', owner: 'Sales Enablement' },
  { id: 'tpl-4', name: 'People', tasks: 11, duration: '2 weeks', appliesTo: 'People team', owner: 'People Ops' },
];

export const probation = [
  { employeeId: 'emp-015', employee: 'Riya Bose', role: 'QA Engineer', manager: 'Priya Menon', startDate: '2026-09-14', endDate: d(14), status: 'Review due', progress: 82 },
  { employeeId: 'emp-024', employee: 'Yash Thakur', role: 'Customer Success Manager', manager: 'Sameer Khan', startDate: '2022-07-04', endDate: d(-2), status: 'Confirmed', progress: 100 },
  { employeeId: 'emp-025', employee: 'Lakshmi Menon', role: 'Content Strategist', manager: 'Nikhil Jain', startDate: '2023-08-16', endDate: d(-30), status: 'Confirmed', progress: 100 },
];

export const onboardingStats = {
  newJoiners: onboardingCases.filter((c) => c.status !== 'Completed').length,
  inProgress: onboardingCases.filter((c) => c.status === 'In progress').length,
  completedThisMonth: 3,
  overdueTasks: 4,
  pendingDocuments: 7,
  avgCompletionDays: 12,
};

// ---------------------------------------------------------------------------
// Performance
// ---------------------------------------------------------------------------
export const goals = [
  {
    id: 'goal-1', employeeId: 'emp-001', title: 'Ship Atlas payments v2', category: 'Company OKR', weight: 35, progress: 72, status: 'On track',
    due: d(35), owner: 'Aarav Sharma', alignment: 'Grow platform revenue',
    keyResults: [
      { id: 'kr-1', title: 'Launch payment intents API', target: '100%', current: '90%', progress: 90 },
      { id: 'kr-2', title: 'Reduce payment failures to < 0.5%', target: '0.5%', current: '0.8%', progress: 62 },
      { id: 'kr-3', title: 'Reconciliation job in production', target: 'Done', current: 'In progress', progress: 65 },
    ],
  },
  {
    id: 'goal-2', employeeId: 'emp-001', title: 'Design system adoption', category: 'Team OKR', weight: 25, progress: 58, status: 'At risk',
    due: d(28), owner: 'Aarav Sharma', alignment: 'One consistent product experience',
    keyResults: [
      { id: 'kr-4', title: 'Migrate 60% of screens to DS3', target: '60%', current: '38%', progress: 63 },
      { id: 'kr-5', title: 'Zero critical a11y issues', target: '0', current: '3', progress: 40 },
      { id: 'kr-6', title: 'Publish token docs', target: 'Done', current: 'In progress', progress: 70 },
    ],
  },
  {
    id: 'goal-3', employeeId: 'emp-001', title: 'Grow as a technical leader', category: 'Personal', weight: 20, progress: 45, status: 'On track',
    due: d(80), owner: 'Aarav Sharma', alignment: 'Build strong engineers',
    keyResults: [
      { id: 'kr-7', title: 'Mentor 2 junior engineers', target: '2', current: '1', progress: 50 },
      { id: 'kr-8', title: 'Complete system design course', target: 'Done', current: '60%', progress: 60 },
      { id: 'kr-9', title: 'Lead 2 architecture reviews', target: '2', current: '0', progress: 25 },
    ],
  },
  {
    id: 'goal-4', employeeId: 'emp-001', title: 'Improve release quality', category: 'Team OKR', weight: 20, progress: 66, status: 'On track',
    due: d(45), owner: 'Aarav Sharma', alignment: 'Reliable platform',
    keyResults: [
      { id: 'kr-10', title: 'Automated regression coverage 80%', target: '80%', current: '64%', progress: 80 },
      { id: 'kr-11', title: 'Reduce hotfixes by 30%', target: '30%', current: '18%', progress: 60 },
      { id: 'kr-12', title: 'Zero Sev-1 incidents', target: '0', current: '1', progress: 50 },
    ],
  },
  {
    id: 'goal-5', employeeId: 'emp-016', title: 'Checkout conversion uplift', category: 'Company OKR', weight: 40, progress: 81, status: 'On track',
    due: d(30), owner: 'Karan Mehta', alignment: 'Grow platform revenue',
    keyResults: [
      { id: 'kr-13', title: 'Ship new checkout flow', target: 'Done', current: '90%', progress: 90 },
      { id: 'kr-14', title: 'Improve conversion by 12%', target: '12%', current: '9%', progress: 75 },
    ],
  },
];

export const reviewCycles = [
  {
    id: 'cycle-q4', name: 'Q4 2026 Performance Review', period: 'Oct – Dec 2026', status: 'Active',
    startDate: d(-14), endDate: d(21), participants: 31, completion: 64,
    phases: [
      { name: 'Goal setting', status: 'done', due: d(-90) },
      { name: 'Self review', status: 'done', due: d(-7) },
      { name: 'Manager review', status: 'active', due: d(7) },
      { name: 'Peer feedback', status: 'active', due: d(9) },
      { name: 'Calibration', status: 'pending', due: d(14) },
      { name: 'Publish & acknowledge', status: 'pending', due: d(21) },
    ],
    ratingScale: '1 – 5 (Meets expectations = 3)',
  },
  {
    id: 'cycle-h1', name: 'H1 2026 Performance Review', period: 'Jan – Jun 2026', status: 'Closed',
    startDate: '2026-06-01', endDate: '2026-07-15', participants: 29, completion: 100,
    phases: [
      { name: 'Goal setting', status: 'done', due: '2026-01-15' },
      { name: 'Self review', status: 'done', due: '2026-06-10' },
      { name: 'Manager review', status: 'done', due: '2026-06-20' },
      { name: 'Peer feedback', status: 'done', due: '2026-06-22' },
      { name: 'Calibration', status: 'done', due: '2026-07-01' },
      { name: 'Publish & acknowledge', status: 'done', due: '2026-07-15' },
    ],
    ratingScale: '1 – 5 (Meets expectations = 3)',
  },
];

export const reviews = [
  { id: 'rev-1', cycleId: 'cycle-q4', employeeId: 'emp-001', employee: 'Aarav Sharma', manager: 'Priya Menon', selfStatus: 'Submitted', managerStatus: 'In progress', peerStatus: '3 of 4', overall: null, due: d(7), type: 'Self + Manager + Peer' },
  { id: 'rev-2', cycleId: 'cycle-q4', employeeId: 'emp-016', employee: 'Karan Mehta', manager: 'Priya Menon', selfStatus: 'Submitted', managerStatus: 'Not started', peerStatus: '2 of 4', overall: null, due: d(7), type: 'Self + Manager + Peer' },
  { id: 'rev-3', cycleId: 'cycle-q4', employeeId: 'emp-015', employee: 'Riya Bose', manager: 'Priya Menon', selfStatus: 'Submitted', managerStatus: 'Not started', peerStatus: '1 of 4', overall: null, due: d(7), type: 'Self + Manager + Peer' },
  { id: 'rev-4', cycleId: 'cycle-q4', employeeId: 'emp-017', employee: 'Tanvi Shah', manager: 'Priya Menon', selfStatus: 'Submitted', managerStatus: 'Completed', peerStatus: '4 of 4', overall: 4.2, due: d(7), type: 'Self + Manager + Peer' },
  { id: 'rev-5', cycleId: 'cycle-q4', employeeId: 'emp-029', employee: 'Rishabh Shah', manager: 'Priya Menon', selfStatus: 'Submitted', managerStatus: 'In progress', peerStatus: '3 of 4', overall: null, due: d(7), type: 'Self + Manager + Peer' },
  { id: 'rev-6', cycleId: 'cycle-q4', employeeId: 'emp-013', employee: 'Diya Patel', manager: 'Ishaan Gupta', selfStatus: 'Submitted', managerStatus: 'Completed', peerStatus: '4 of 4', overall: 4.5, due: d(7), type: 'Self + Manager + Peer' },
];

export const feedbackItems = [
  { id: 'fb-1', from: 'Priya Menon', fromId: 'emp-002', to: 'Aarav Sharma', type: 'Praise', message: 'Great ownership on the payments API — the idempotency design saved us a production incident.', date: d(-3), visibility: 'Shared' },
  { id: 'fb-2', from: 'Karan Mehta', fromId: 'emp-016', to: 'Aarav Sharma', type: 'Peer feedback', message: 'Always available for design-system reviews. Would love more written context in PRs.', date: d(-6), visibility: 'Shared' },
  { id: 'fb-3', from: 'Aarav Sharma', fromId: 'emp-001', to: 'Riya Bose', type: 'Praise', message: 'The regression suite caught two edge cases before release. Fantastic attention to detail.', date: d(-4), visibility: 'Shared' },
  { id: 'fb-4', from: 'Ananya Das', fromId: 'emp-003', to: 'Priya Menon', type: 'Praise', message: 'The team engagement scores improved this quarter — your 1:1s are clearly working.', date: d(-9), visibility: 'Shared' },
  { id: 'fb-5', from: 'Ishaan Gupta', fromId: 'emp-014', to: 'Diya Patel', type: 'Constructive', message: 'Consider sharing early explorations more often — it helps the team align faster.', date: d(-11), visibility: 'Private' },
  { id: 'fb-6', from: 'Manish Tiwari', fromId: 'emp-020', to: 'Nisha Rao', type: 'Praise', message: 'The new retention dashboard is already being used by the leadership team. Great work.', date: d(-2), visibility: 'Shared' },
];

export const performanceStats = {
  goalsActive: goals.length,
  onTrack: goals.filter((g) => g.status === 'On track').length,
  atRisk: goals.filter((g) => g.status === 'At risk').length,
  reviewsPending: reviews.filter((r) => r.managerStatus !== 'Completed').length,
  cycleCompletion: 64,
  avgRating: 4.1,
  ratings: [
    { rating: '5 · Outstanding', count: 4, color: '#7c5cfc' },
    { rating: '4 · Exceeds', count: 11, color: '#14b8a6' },
    { rating: '3 · Meets', count: 13, color: '#0ea5e9' },
    { rating: '2 · Needs improvement', count: 3, color: '#f59e0b' },
    { rating: '1 · Unsatisfactory', count: 0, color: '#ef4444' },
  ],
};

// ---------------------------------------------------------------------------
// Learning
// ---------------------------------------------------------------------------
export const courses = [
  { id: 'crs-1', title: 'Advanced React Patterns', category: 'Engineering', level: 'Advanced', duration: '6h 20m', lessons: 18, instructor: 'Kent Beck Institute', rating: 4.8, enrolled: 124, progress: 65, status: 'In progress', color: '#7c5cfc', tags: ['React', 'Frontend'] },
  { id: 'crs-2', title: 'System Design for Scale', category: 'Engineering', level: 'Intermediate', duration: '8h 10m', lessons: 22, instructor: 'Gaurav Sen', rating: 4.7, enrolled: 312, progress: 40, status: 'In progress', color: '#0ea5e9', tags: ['Architecture', 'Backend'] },
  { id: 'crs-3', title: 'Leading High-Performing Teams', category: 'Leadership', level: 'Intermediate', duration: '4h 45m', lessons: 12, instructor: 'COE3.0 People Academy', rating: 4.6, enrolled: 86, progress: 0, status: 'Not started', color: '#14b8a6', tags: ['Leadership', 'Management'] },
  { id: 'crs-4', title: 'Design Systems in Figma', category: 'Design', level: 'Intermediate', duration: '5h 30m', lessons: 16, instructor: 'Molly Hellmuth', rating: 4.9, enrolled: 204, progress: 100, status: 'Completed', color: '#ec4899', tags: ['Figma', 'Design'] },
  { id: 'crs-5', title: 'POSH & Workplace Compliance', category: 'Compliance', level: 'Mandatory', duration: '1h 15m', lessons: 6, instructor: 'COE3.0 Compliance', rating: 4.4, enrolled: 31, progress: 100, status: 'Completed', color: '#f59e0b', tags: ['Mandatory', 'Compliance'] },
  { id: 'crs-6', title: 'Data Storytelling with BI', category: 'Data', level: 'Beginner', duration: '3h 40m', lessons: 10, instructor: 'Nisha Rao', rating: 4.5, enrolled: 67, progress: 20, status: 'In progress', color: '#10b981', tags: ['Data', 'Analytics'] },
  { id: 'crs-7', title: 'Cloud Security Fundamentals', category: 'Engineering', level: 'Intermediate', duration: '7h 05m', lessons: 20, instructor: 'AWS Training', rating: 4.6, enrolled: 98, progress: 0, status: 'Not started', color: '#64748b', tags: ['Security', 'Cloud'] },
  { id: 'crs-8', title: 'Effective Feedback & Coaching', category: 'Leadership', level: 'Beginner', duration: '2h 30m', lessons: 8, instructor: 'COE3.0 People Academy', rating: 4.7, enrolled: 142, progress: 100, status: 'Completed', color: '#8b5cf6', tags: ['Feedback', 'Coaching'] },
  { id: 'crs-9', title: 'Accessibility for Everyone', category: 'Design', level: 'Beginner', duration: '3h 15m', lessons: 9, instructor: 'Deque University', rating: 4.8, enrolled: 156, progress: 0, status: 'Not started', color: '#ef4444', tags: ['Accessibility', 'Design'] },
];

export const learningPaths = [
  { id: 'path-1', name: 'Senior Engineer Track', courses: 6, hours: 28, progress: 52, color: '#7c5cfc', description: 'System design, advanced frontend and technical leadership.' },
  { id: 'path-2', name: 'New Manager Foundations', courses: 5, hours: 18, progress: 20, color: '#14b8a6', description: 'Coaching, feedback and running effective 1:1s.' },
  { id: 'path-3', name: 'Compliance Essentials', courses: 3, hours: 4, progress: 100, color: '#f59e0b', description: 'Mandatory POSH, security and code-of-conduct training.' },
];

export const certificates = [
  { id: 'cert-1', title: 'Design Systems in Figma', issuedOn: d(-60), expiresOn: null, credential: 'COE3-DS-2026-0184' },
  { id: 'cert-2', title: 'POSH & Workplace Compliance', issuedOn: d(-120), expiresOn: d(245), credential: 'COE3-POSH-2026-0091' },
  { id: 'cert-3', title: 'Effective Feedback & Coaching', issuedOn: d(-30), expiresOn: null, credential: 'COE3-LDR-2026-0312' },
];

export const learningStats = {
  enrolled: 5,
  inProgress: 3,
  completed: 3,
  hoursThisMonth: 14.5,
  streakDays: 9,
  mandatoryPending: 0,
};

// ---------------------------------------------------------------------------
// Engagement
// ---------------------------------------------------------------------------
export const announcements = [
  { id: 'ann-1', title: 'COE3.0 2.0 is live 🎉', body: 'The new people operations platform is now available to everyone. Explore attendance, leave, timesheets and payroll in one place.', author: 'Ananya Das', authorId: 'emp-003', date: d(-1), category: 'Product', pinned: true, likes: 48, comments: 12, color: '#7c5cfc' },
  { id: 'ann-2', title: 'Annual offsite — save the date', body: 'Our annual team offsite will be held in Goa from 22–25 January. Travel and stay details will follow next week.', author: 'Rahul Verma', authorId: 'emp-006', date: d(-3), category: 'Event', pinned: true, likes: 76, comments: 24, color: '#14b8a6' },
  { id: 'ann-3', title: 'December payroll cut-off', body: 'Please submit all expense claims and timesheets by 20 December to be included in the December payroll run.', author: 'Vikram Rao', authorId: 'emp-008', date: d(-4), category: 'Payroll', pinned: false, likes: 21, comments: 5, color: '#10b981' },
  { id: 'ann-4', title: 'New learning path: New Manager Foundations', body: 'A 5-course path designed for first-time managers. Enrol from the Learning module — seats are limited.', author: 'Pooja Reddy', authorId: 'emp-021', date: d(-7), category: 'Learning', pinned: false, likes: 34, comments: 8, color: '#ec4899' },
  { id: 'ann-5', title: 'Wellness Wednesday: meditation session', body: 'Join a guided 30-minute meditation session every Wednesday at 4 PM in the Bengaluru HQ wellness room.', author: 'Rahul Verma', authorId: 'emp-006', date: d(-10), category: 'Wellness', pinned: false, likes: 29, comments: 3, color: '#f59e0b' },
];

export const kudos = [
  { id: 'kud-1', from: 'Priya Menon', fromId: 'emp-002', to: 'Aarav Sharma', toId: 'emp-001', badge: 'Ownership', message: 'Shipped the payments API ahead of schedule and handled the edge cases beautifully. Huge win for the Atlas launch!', date: d(-1), likes: 14, claps: 32 },
  { id: 'kud-2', from: 'Karan Mehta', fromId: 'emp-016', to: 'Riya Bose', toId: 'emp-015', badge: 'Teamwork', message: 'Riya jumped in to cover the regression suite while I was out sick. Total lifesaver.', date: d(-2), likes: 9, claps: 21 },
  { id: 'kud-3', from: 'Ananya Das', fromId: 'emp-003', to: 'Pooja Reddy', toId: 'emp-021', badge: 'Customer First', message: 'The new onboarding experience has received glowing feedback from this month’s joiners. Thank you!', date: d(-3), likes: 18, claps: 40 },
  { id: 'kud-4', from: 'Manish Tiwari', fromId: 'emp-020', to: 'Nisha Rao', toId: 'emp-019', badge: 'Excellence', message: 'The retention dashboard is now a staple in leadership reviews. Incredible clarity and speed.', date: d(-4), likes: 12, claps: 27 },
  { id: 'kud-5', from: 'Sameer Khan', fromId: 'emp-022', to: 'Aisha Sheikh', toId: 'emp-023', badge: 'Ownership', message: 'Closed the biggest enterprise deal of the quarter. Congratulations, Aisha!', date: d(-6), likes: 25, claps: 58 },
  { id: 'kud-6', from: 'Ishaan Gupta', fromId: 'emp-014', to: 'Diya Patel', toId: 'emp-013', badge: 'Craft', message: 'The new checkout flows are gorgeous and tested well with users. Beautiful work.', date: d(-8), likes: 16, claps: 35 },
];

export const polls = [
  { id: 'poll-1', question: 'Where should we host the annual offsite?', options: [{ label: 'Goa', votes: 64 }, { label: 'Jaipur', votes: 38 }, { label: 'Kerala', votes: 52 }, { label: 'Coorg', votes: 21 }], totalVotes: 175, endsOn: d(4), voted: null, author: 'Rahul Verma' },
  { id: 'poll-2', question: 'Which perk should we add next?', options: [{ label: 'Home office stipend', votes: 82 }, { label: 'Gym membership', votes: 47 }, { label: 'Mental health app', votes: 61 }, { label: 'Learning budget', votes: 39 }], totalVotes: 229, endsOn: d(9), voted: null, author: 'Ananya Das' },
];

export const celebrations = [
  { id: 'cel-1', type: 'Birthday', name: 'Karan Mehta', employeeId: 'emp-016', date: d(0), message: 'Happy birthday, Karan! 🎂' },
  { id: 'cel-2', type: 'Birthday', name: 'Neha Kapoor', employeeId: 'emp-009', date: d(1), message: 'Happy birthday, Neha! 🎉' },
  { id: 'cel-3', type: 'Work anniversary', name: 'Tanvi Shah', employeeId: 'emp-017', date: d(2), message: '4 years at COE3.0 — thank you!' },
  { id: 'cel-4', type: 'Work anniversary', name: 'Arjun Nair', employeeId: 'emp-010', date: d(3), message: '6 years of delivery excellence.' },
  { id: 'cel-5', type: 'New joiner', name: 'Riya Bose', employeeId: 'emp-015', date: d(-5), message: 'Welcome to the team! 👋' },
];

export const surveys = [
  { id: 'survey-1', title: 'Pulse survey — December', questions: 8, responses: 23, total: 31, anonymous: true, endsOn: d(6), status: 'Open', avgScore: 4.2 },
  { id: 'survey-2', title: 'Onboarding experience — Q4', questions: 12, responses: 5, total: 6, anonymous: true, endsOn: d(12), status: 'Open', avgScore: 4.5 },
];

export const engagementStats = {
  kudosThisMonth: 42,
  participation: 78,
  enps: 46,
  announcements: announcements.length,
  pollsOpen: polls.length,
  surveyCompletion: 74,
};
