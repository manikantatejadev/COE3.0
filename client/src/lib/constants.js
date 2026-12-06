export const chartColors = {
  brand: '#7c5cfc',
  violet: '#8b5cf6',
  teal: '#14b8a6',
  sky: '#0ea5e9',
  emerald: '#10b981',
  amber: '#f59e0b',
  rose: '#ef4444',
  pink: '#ec4899',
  slate: '#64748b',
  indigo: '#6366f1',
};

export const palette = ['#7c5cfc', '#14b8a6', '#10b981', '#f59e0b', '#0ea5e9', '#ec4899', '#ef4444', '#8b5cf6', '#64748b', '#22c55e'];

export const statusTone = (status) => {
  const value = String(status || '').toLowerCase();
  if (['approved', 'paid', 'completed', 'active', 'hired', 'accepted', 'resolved', 'closed', 'confirmed', 'issued', 'published', 'connected', 'met', 'on track', 'present', 'available', 'done', 'settled'].includes(value)) return 'success';
  if (['pending', 'in progress', 'under review', 'processing', 'screening', 'interview', 'submitted', 'waiting', 'on hold', 'probation', 'at risk', 'interviewing', 'returned', 'notice', 'assigned', 'reserved', 'new', 'draft'].includes(value)) return 'warning';
  if (['rejected', 'failed', 'absent', 'overdue', 'urgent', 'high', 'error', 'breached', 'expired', 'in repair', 'loss of pay'].includes(value)) return 'danger';
  if (['wfh', 'remote', 'on leave', 'information', 'in review', 'low', 'planning'].includes(value)) return 'info';
  return 'neutral';
};

export const roleLabels = {
  employee: 'Employee',
  manager: 'Manager',
  hr: 'HR Admin',
  recruiter: 'Recruiter',
  payroll: 'Payroll Admin',
  finance: 'Finance Admin',
  projectManager: 'Project Manager',
  helpdesk: 'Helpdesk Agent',
  admin: 'Super Admin',
  exec: 'Executive',
};

export const toneClasses = {
  brand: { bg: 'bg-brand-50 dark:bg-brand-500/15', text: 'text-brand-600 dark:text-brand-300', solid: 'bg-brand-500', soft: 'bg-brand-500/10', border: 'border-brand-200 dark:border-brand-500/30' },
  teal: { bg: 'bg-accent-50 dark:bg-accent-500/15', text: 'text-accent-600 dark:text-accent-300', solid: 'bg-accent-500', soft: 'bg-accent-500/10', border: 'border-accent-200 dark:border-accent-500/30' },
  emerald: { bg: 'bg-emerald-50 dark:bg-emerald-500/15', text: 'text-emerald-600 dark:text-emerald-300', solid: 'bg-emerald-500', soft: 'bg-emerald-500/10', border: 'border-emerald-200 dark:border-emerald-500/30' },
  amber: { bg: 'bg-amber-50 dark:bg-amber-500/15', text: 'text-amber-600 dark:text-amber-300', solid: 'bg-amber-500', soft: 'bg-amber-500/10', border: 'border-amber-200 dark:border-amber-500/30' },
  sky: { bg: 'bg-sky-50 dark:bg-sky-500/15', text: 'text-sky-600 dark:text-sky-300', solid: 'bg-sky-500', soft: 'bg-sky-500/10', border: 'border-sky-200 dark:border-sky-500/30' },
  rose: { bg: 'bg-rose-50 dark:bg-rose-500/15', text: 'text-rose-600 dark:text-rose-300', solid: 'bg-rose-500', soft: 'bg-rose-500/10', border: 'border-rose-200 dark:border-rose-500/30' },
  pink: { bg: 'bg-pink-50 dark:bg-pink-500/15', text: 'text-pink-600 dark:text-pink-300', solid: 'bg-pink-500', soft: 'bg-pink-500/10', border: 'border-pink-200 dark:border-pink-500/30' },
  violet: { bg: 'bg-violet-50 dark:bg-violet-500/15', text: 'text-violet-600 dark:text-violet-300', solid: 'bg-violet-500', soft: 'bg-violet-500/10', border: 'border-violet-200 dark:border-violet-500/30' },
  slate: { bg: 'bg-slate-100 dark:bg-slate-500/15', text: 'text-slate-600 dark:text-slate-300', solid: 'bg-slate-500', soft: 'bg-slate-500/10', border: 'border-slate-200 dark:border-slate-500/30' },
};

export const navGroups = [
  {
    label: 'Workspace',
    items: [
      { label: 'Dashboard', href: '/', icon: 'LayoutDashboard', module: 'Dashboard' },
      { label: 'My Inbox', href: '/inbox', icon: 'Inbox', badgeKey: 'inbox', module: 'Inbox' },
      { label: 'My Team', href: '/team', icon: 'UsersRound', module: 'Team' },
    ],
  },
  {
    label: 'People',
    items: [
      { label: 'Directory', href: '/people', icon: 'Contact', module: 'People' },
      { label: 'Org Chart', href: '/org', icon: 'Network', module: 'People' },
      { label: 'Onboarding', href: '/onboarding', icon: 'UserPlus', module: 'Onboarding' },
      { label: 'Documents & Policies', href: '/documents', icon: 'FileText', module: 'Documents' },
    ],
  },
  {
    label: 'Time & Work',
    items: [
      { label: 'Attendance', href: '/attendance', icon: 'CalendarCheck2', module: 'Attendance' },
      { label: 'Leave', href: '/leave', icon: 'Palmtree', module: 'Leave' },
      { label: 'Timesheets', href: '/timesheets', icon: 'Timer', module: 'Timesheets' },
      { label: 'Projects', href: '/projects', icon: 'FolderKanban', module: 'Timesheets' },
    ],
  },
  {
    label: 'Money',
    items: [
      { label: 'Payroll', href: '/payroll', icon: 'Wallet', module: 'Payroll' },
      { label: 'Expenses', href: '/expenses', icon: 'ReceiptText', module: 'Expenses' },
    ],
  },
  {
    label: 'Talent',
    items: [
      { label: 'Hiring', href: '/hiring', icon: 'Briefcase', module: 'Hiring' },
      { label: 'Performance', href: '/performance', icon: 'Target', module: 'Performance' },
      { label: 'Learning', href: '/learning', icon: 'GraduationCap', module: 'Learning' },
      { label: 'Engagement', href: '/engagement', icon: 'PartyPopper', module: 'Engagement' },
    ],
  },
  {
    label: 'Operations',
    items: [
      { label: 'Helpdesk', href: '/helpdesk', icon: 'LifeBuoy', module: 'Helpdesk' },
      { label: 'Assets', href: '/assets', icon: 'Laptop', module: 'Assets' },
      { label: 'Reports', href: '/reports', icon: 'BarChart3', module: 'Reports' },
    ],
  },
];

export const quickCreate = [
  { label: 'Apply for leave', href: '/leave?action=apply', icon: 'Palmtree', color: 'text-brand-500', module: 'Leave', action: 'create' },
  { label: 'Submit timesheet', href: '/timesheets', icon: 'Timer', color: 'text-sky-500', module: 'Timesheets', action: 'create' },
  { label: 'Raise a ticket', href: '/helpdesk?action=new', icon: 'LifeBuoy', color: 'text-amber-500', module: 'Helpdesk', action: 'create' },
  { label: 'File an expense', href: '/expenses?action=new', icon: 'ReceiptText', color: 'text-pink-500', module: 'Expenses', action: 'create' },
  { label: 'Request an asset', href: '/assets?action=request', icon: 'Laptop', color: 'text-slate-500', module: 'Assets', action: 'create' },
];
