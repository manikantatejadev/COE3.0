import { useEffect, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { useApi } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { chartColors, palette, statusTone } from '../lib/constants.js';
import { formatDate, formatTime, inr, number, percent } from '../lib/format.js';
import { Icon } from '../lib/icons.jsx';
import { cn } from '../lib/utils.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import { SectionCard } from '../components/ui/Card.jsx';
import Progress, { CircularProgress } from '../components/ui/Progress.jsx';
import ChartCard, { ChartTooltip } from '../components/charts/ChartCard.jsx';
import { DataState, StatGrid, StatusBadge, PersonLine, Notice } from '../components/common.jsx';
import Can from '../components/Can.jsx';

const moduleIcon = {
  Leave: 'Palmtree',
  Attendance: 'CalendarCheck2',
  Expenses: 'ReceiptText',
  Timesheets: 'Timer',
  Hiring: 'Briefcase',
  Performance: 'Target',
  Assets: 'Laptop',
  Helpdesk: 'LifeBuoy',
  Documents: 'FileText',
  Onboarding: 'UserPlus',
};

export default function Dashboard() {
  const { data, loading, error, refresh } = useApi('/dashboard');
  const { user, can } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { refreshCounts } = useOutletContext() || {};
  const [now, setNow] = useState(new Date());
  const [clockBusy, setClockBusy] = useState(false);
  const [busyItem, setBusyItem] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const decide = async (item, decision) => {
    setBusyItem(`${item.id}-${decision}`);
    try {
      await api.post(`/inbox/${item.id}/decision`, { decision });
      toast.success(`${item.module} item ${decision === 'approve' ? 'approved' : decision === 'reject' ? 'rejected' : 'returned'}.`, 'Inbox updated');
      await refresh();
      refreshCounts?.();
    } catch (err) {
      toast.error(err.message || 'Could not update this item.');
    } finally {
      setBusyItem(null);
    }
  };

  const toggleClock = async () => {
    setClockBusy(true);
    const action = data?.clock?.clockIn && !data?.clock?.clockOut ? 'clock-out' : 'clock-in';
    try {
      const result = await api.post(`/attendance/${action}`);
      toast.success(result.message, action === 'clock-in' ? 'Clocked in' : 'Clocked out');
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not update your clock.');
    } finally {
      setClockBusy(false);
    }
  };

  if (loading || error) {
    return (
      <div>
        <PageHeader eyebrow="Workspace" title="Dashboard" subtitle="Loading your day…" />
        <DataState loading={loading} error={error} retry={refresh} />
      </div>
    );
  }

  const clock = data.clock || {};
  const isClockedIn = Boolean(clock.clockIn && !clock.clockOut);
  const leaveTotal = data.leaveBalances.reduce((sum, balance) => sum + balance.available, 0);
  const weekHours = data.currentWeekHours || 0;
  const roleKey = user?.roleKey;
  const showHiring = ['recruiter', 'hr', 'admin', 'exec'].includes(roleKey);
  const showPayroll = ['payroll', 'finance', 'admin', 'exec'].includes(roleKey);
  const showPeopleCharts = ['hr', 'admin', 'exec'].includes(roleKey);
  const showHelpdesk = ['helpdesk', 'admin', 'exec'].includes(roleKey);
  const showProjects = ['projectManager', 'admin', 'exec'].includes(roleKey);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={data.focus}
        title={`${data.greeting}, ${data.user.firstName}`}
        subtitle={data.dateLabel}
        actions={
          <>
            <Can module="Leave" action="create">
              <Button variant="outline" size="sm" onClick={() => navigate('/leave?action=apply')}>
                <Icon name="Palmtree" size={15} /> Apply for leave
              </Button>
            </Can>
            <Button size="sm" loading={clockBusy} onClick={toggleClock} variant={isClockedIn ? 'danger' : 'primary'}>
              <Icon name={isClockedIn ? 'LogOut' : 'LogIn'} size={15} />
              {isClockedIn ? 'Clock out' : 'Clock in'}
            </Button>
          </>
        }
      />

      <StatGrid stats={data.stats} onSelect={navigate} />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Live clock */}
            <div className="card relative overflow-hidden p-6">
              <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-500/10 blur-3xl" />
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-400">Today</p>
                  <p className="mt-1 font-mono text-4xl font-semibold tracking-tight text-ink-900 dark:text-white">
                    {now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
                  </p>
                  <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">{formatDate(now, { weekday: 'long', day: '2-digit', month: 'long' })}</p>
                </div>
                <Badge tone={isClockedIn ? 'success' : 'neutral'} dot pulse={isClockedIn}>
                  {isClockedIn ? 'Working' : clock.clockOut ? 'Clocked out' : 'Not clocked in'}
                </Badge>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="surface px-3.5 py-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">First in</p>
                  <p className="mt-1 font-mono text-sm font-bold text-ink-900 dark:text-white">{clock.clockIn ? formatTime(clock.clockIn) : '—'}</p>
                </div>
                <div className="surface px-3.5 py-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Last out</p>
                  <p className="mt-1 font-mono text-sm font-bold text-ink-900 dark:text-white">{clock.clockOut ? formatTime(clock.clockOut) : '—'}</p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between text-xs">
                <span className="font-medium text-ink-500 dark:text-ink-400">Shift · {data.user.shift}</span>
                <span className="font-semibold text-ink-700 dark:text-ink-200">{data.todayLog?.hours || 0}h logged</span>
              </div>
              <div className="mt-2">
                <Progress value={Math.min(100, ((data.todayLog?.hours || 0) / 8) * 100)} tone="teal" size="sm" />
              </div>
            </div>

            {/* Week + leave */}
            <div className="card p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-400">This week</p>
                  <p className="mt-1 font-display text-3xl font-bold tracking-tight text-ink-900 dark:text-white">
                    {weekHours}<span className="ml-1 text-sm font-semibold text-ink-400">/ 40h</span>
                  </p>
                  <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">Hours logged so far</p>
                </div>
                <CircularProgress value={(weekHours / 40) * 100} size={68} stroke={7} tone={chartColors.teal} sublabel="week" />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <button onClick={() => navigate('/leave')} className="surface px-3.5 py-3 text-left transition hover:border-brand-300 dark:hover:border-brand-500/30">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Leave left</p>
                  <p className="mt-1 text-lg font-bold text-ink-900 dark:text-white">{leaveTotal} <span className="text-xs font-medium text-ink-400">days</span></p>
                </button>
                <button onClick={() => navigate('/timesheets')} className="surface px-3.5 py-3 text-left transition hover:border-brand-300 dark:hover:border-brand-500/30">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Timesheet</p>
                  <p className="mt-1 text-lg font-bold text-ink-900 dark:text-white">Draft</p>
                </button>
              </div>
              <div className="mt-4 flex items-center gap-2 text-[11px] text-ink-500 dark:text-ink-400">
                <Icon name="MapPin" size={13} className="text-ink-400" /> {data.user.location} · {data.user.workMode}
              </div>
            </div>
          </div>

          <ChartCard
            title="Attendance trend"
            subtitle="Last 7 working days"
            icon="CalendarCheck2"
            action={
              <button onClick={() => navigate('/attendance')} className="text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-300">
                View attendance
              </button>
            }
            height={260}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.attendanceTrend} margin={{ top: 8, right: 16, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="dashPresent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={chartColors.brand} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={chartColors.brand} stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="dashLeave" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={chartColors.teal} stopOpacity={0.3} />
                    <stop offset="100%" stopColor={chartColors.teal} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" vertical={false} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#909bb5' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#909bb5' }} allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="present" name="Present" stroke={chartColors.brand} strokeWidth={2.5} fill="url(#dashPresent)" />
                <Area type="monotone" dataKey="onLeave" name="On leave" stroke={chartColors.teal} strokeWidth={2} fill="url(#dashLeave)" />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <div className="grid gap-6 md:grid-cols-2">
            <SectionCard
              title="Announcements"
              icon="Megaphone"
              action={<button onClick={() => navigate('/engagement')} className="text-xs font-semibold text-brand-600 dark:text-brand-300">View all</button>}
            >
              <div className="space-y-3">
                {data.announcements.map((item) => (
                  <div key={item.id} className="rounded-xl border border-ink-100 p-3.5 dark:border-white/[0.07]">
                    <div className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: item.color }} />
                      <p className="truncate text-sm font-semibold text-ink-900 dark:text-white">{item.title}</p>
                      {item.pinned && <Badge tone="brand">Pinned</Badge>}
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-500 dark:text-ink-400">{item.body}</p>
                    <p className="mt-2 text-[10px] font-medium text-ink-400">{item.author} · {formatDate(item.date)}</p>
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard
              title="Celebrations"
              icon="PartyPopper"
              action={<button onClick={() => navigate('/engagement')} className="text-xs font-semibold text-brand-600 dark:text-brand-300">Celebrate</button>}
            >
              <div className="space-y-2.5">
                {data.celebrations.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 rounded-xl border border-ink-100 p-3 dark:border-white/[0.07]">
                    <Avatar name={item.name} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink-900 dark:text-white">{item.name}</p>
                      <p className="truncate text-[11px] text-ink-500 dark:text-ink-400">{item.message}</p>
                    </div>
                    <Badge tone={item.type === 'Birthday' ? 'pink' : 'violet'}>{item.type}</Badge>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        </div>

        {/* Right rail */}
        <div className="space-y-6">
          <SectionCard
            title="Pending approvals"
            subtitle={`${data.approvalsCount} item${data.approvalsCount === 1 ? '' : 's'} need your attention`}
            icon="CheckSquare"
            action={<button onClick={() => navigate('/inbox')} className="text-xs font-semibold text-brand-600 dark:text-brand-300">Inbox</button>}
            bodyClassName="p-3 sm:p-3"
          >
            {data.pendingApprovals.length === 0 ? (
              <div className="px-3 py-8 text-center">
                <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <Icon name="CheckCheck" size={20} />
                </span>
                <p className="mt-3 text-sm font-semibold text-ink-900 dark:text-white">Inbox zero</p>
                <p className="mt-1 text-xs text-ink-400">Nothing waiting on you right now.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {data.pendingApprovals.map((item) => (
                  <div key={item.id} className="rounded-xl border border-ink-100 p-3 dark:border-white/[0.07]">
                    <div className="flex items-start gap-2.5">
                      <span className="icon-tile h-8 w-8 bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                        <Icon name={moduleIcon[item.module] || 'Inbox'} size={15} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold leading-snug text-ink-900 dark:text-white">{item.title}</p>
                        <p className="mt-0.5 line-clamp-1 text-[10px] text-ink-500 dark:text-ink-400">{item.subtitle}</p>
                        <div className="mt-1.5 flex items-center gap-1.5">
                          <Badge tone={statusTone(item.priority === 'high' ? 'urgent' : 'pending')} className="!px-1.5 !py-0.5 !text-[9px]">{item.module}</Badge>
                          {item.meta && <span className="text-[10px] font-medium text-ink-400">{item.meta}</span>}
                        </div>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center gap-1.5">
                      <Can module={item.module} action="approve">
                        <>
                          <Button size="xs" variant="success" loading={busyItem === `${item.id}-approve`} onClick={() => decide(item, 'approve')}>Approve</Button>
                          <Button size="xs" variant="outline" loading={busyItem === `${item.id}-reject`} onClick={() => decide(item, 'reject')}>Reject</Button>
                        </>
                      </Can>
                      <Button size="xs" variant="ghost" onClick={() => navigate(item.href || '/inbox')}>Open</Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard
            title="Leave balances"
            icon="Palmtree"
            action={<button onClick={() => navigate('/leave')} className="text-xs font-semibold text-brand-600 dark:text-brand-300">Manage</button>}
          >
            <div className="space-y-4">
              {data.leaveBalances.map((balance) => (
                <div key={balance.typeId}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-semibold text-ink-700 dark:text-ink-200">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: balance.color }} />
                      {balance.type}
                    </span>
                    <span className="font-mono text-[11px] text-ink-500 dark:text-ink-400">{balance.available} / {balance.total}</span>
                  </div>
                  <Progress value={(balance.available / balance.total) * 100} tone="brand" size="sm" />
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between rounded-xl bg-ink-50/80 px-3 py-2.5 text-xs dark:bg-white/[0.04]">
              <span className="font-medium text-ink-500 dark:text-ink-400">Total available</span>
              <span className="font-bold text-ink-900 dark:text-white">{leaveTotal} days</span>
            </div>
          </SectionCard>

          <SectionCard title="Team presence" icon="UsersRound" action={<button onClick={() => navigate('/team')} className="text-xs font-semibold text-brand-600 dark:text-brand-300">My team</button>}>
            <div className="space-y-1">
              {data.teamPresence.length === 0 ? (
                <p className="py-4 text-center text-xs text-ink-400">No team members to show.</p>
              ) : (
                data.teamPresence.map((person) => (
                  <PersonLine
                    key={person.employeeId}
                    name={person.name}
                    subtitle={`${person.designation} · ${person.state}`}
                    size="sm"
                    right={
                      <span className={cn('h-2 w-2 rounded-full', ['Working', 'Remote', 'In a meeting'].includes(person.state) ? 'bg-emerald-500' : person.state === 'On leave' ? 'bg-sky-500' : 'bg-ink-300')} />
                    }
                  />
                ))
              )}
            </div>
          </SectionCard>
        </div>
      </div>

      {/* Role-specific insights */}
      {(showHiring || showPayroll || showPeopleCharts || showHelpdesk || showProjects) && (
        <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
          {showPeopleCharts && (
            <ChartCard title="Headcount movement" subtitle="Last 6 months" icon="TrendingUp" height={250}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.headcountTrend} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#909bb5' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#909bb5' }} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="joiners" name="Joiners" fill={chartColors.emerald} radius={[5, 5, 0, 0]} maxBarSize={22} />
                  <Bar dataKey="exits" name="Exits" fill={chartColors.rose} radius={[5, 5, 0, 0]} maxBarSize={22} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          )}

          {showHiring && (
            <ChartCard title="Hiring pipeline" subtitle="Live candidate funnel" icon="Briefcase" height={250}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.hiringFunnel} layout="vertical" margin={{ top: 4, right: 18, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" horizontal={false} />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#909bb5' }} />
                  <YAxis type="category" dataKey="stage" axisLine={false} tickLine={false} tick={{ fill: '#909bb5' }} width={70} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="count" name="Candidates" radius={[0, 5, 5, 0]} maxBarSize={18}>
                    {data.hiringFunnel.map((entry, index) => (
                      <Cell key={entry.stage} fill={entry.color || palette[index % palette.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          )}

          {showPeopleCharts && (
            <SectionCard title="People snapshot" icon="Users" bodyClassName="p-4">
              <div className="flex items-center gap-4">
                <div className="h-32 w-32 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={data.departmentSplit} dataKey="value" nameKey="name" innerRadius={34} outerRadius={56} paddingAngle={2}>
                        {data.departmentSplit.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid flex-1 grid-cols-1 gap-1">
                  {data.departmentSplit.slice(0, 5).map((item) => (
                    <div key={item.name} className="flex items-center gap-2 text-[11px]">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="truncate text-ink-500 dark:text-ink-400">{item.name}</span>
                      <span className="ml-auto font-semibold text-ink-900 dark:text-white">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
              <button onClick={() => navigate('/people')} className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg bg-ink-50 py-2 text-xs font-semibold text-ink-600 transition hover:bg-ink-100 dark:bg-white/[0.05] dark:text-ink-300 dark:hover:bg-white/[0.08]">
                View directory <Icon name="ArrowRight" size={13} />
              </button>
            </SectionCard>
          )}

          {showPayroll && (
            <SectionCard title="Payroll snapshot" icon="Wallet" action={<button onClick={() => navigate('/payroll')} className="text-xs font-semibold text-brand-600 dark:text-brand-300">Open payroll</button>}>
              <div className="grid grid-cols-2 gap-3">
                <div className="surface p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Monthly cost</p>
                  <p className="mt-1 text-lg font-bold text-ink-900 dark:text-white">{inr(data.payroll.monthlyCost, true)}</p>
                </div>
                <div className="surface p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Headcount</p>
                  <p className="mt-1 text-lg font-bold text-ink-900 dark:text-white">{data.payroll.headcount}</p>
                </div>
                <div className="surface p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Pending inputs</p>
                  <p className="mt-1 text-lg font-bold text-amber-600 dark:text-amber-300">{data.payroll.pendingInputs}</p>
                </div>
                <div className="surface p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Next pay date</p>
                  <p className="mt-1 text-lg font-bold text-ink-900 dark:text-white">{data.payroll.nextPayDate}</p>
                </div>
              </div>
              {data.payroll.nextRun && (
                <div className="mt-3 flex items-center justify-between rounded-xl bg-brand-50/70 px-3 py-2.5 text-xs dark:bg-brand-500/10">
                  <span className="font-medium text-brand-700 dark:text-brand-200">{data.payroll.nextRun.period}</span>
                  <Badge tone="warning">{data.payroll.nextRun.status}</Badge>
                </div>
              )}
            </SectionCard>
          )}

          {showProjects && (
            <SectionCard title="Delivery & utilization" icon="FolderKanban" action={<button onClick={() => navigate('/projects')} className="text-xs font-semibold text-brand-600 dark:text-brand-300">Projects</button>}>
              <div className="flex items-center gap-5">
                <CircularProgress value={data.projectStats.billableUtilization} size={86} stroke={8} tone={chartColors.emerald} sublabel="billable" />
                <div className="flex-1 space-y-2.5">
                  <div className="flex justify-between text-xs"><span className="text-ink-500 dark:text-ink-400">Active projects</span><span className="font-bold text-ink-900 dark:text-white">{data.projectStats.active}</span></div>
                  <div className="flex justify-between text-xs"><span className="text-ink-500 dark:text-ink-400">Team members</span><span className="font-bold text-ink-900 dark:text-white">{data.projectStats.teamMembers}</span></div>
                  <div className="flex justify-between text-xs"><span className="text-ink-500 dark:text-ink-400">Budget</span><span className="font-bold text-ink-900 dark:text-white">{inr(data.projectStats.totalBudget, true)}</span></div>
                  <div className="flex justify-between text-xs"><span className="text-ink-500 dark:text-ink-400">Spent</span><span className="font-bold text-ink-900 dark:text-white">{inr(data.projectStats.totalSpent, true)}</span></div>
                </div>
              </div>
            </SectionCard>
          )}

          {showHelpdesk && (
            <SectionCard title="Service desk" icon="LifeBuoy" action={<button onClick={() => navigate('/helpdesk')} className="text-xs font-semibold text-brand-600 dark:text-brand-300">Open desk</button>}>
              <div className="grid grid-cols-2 gap-3">
                <div className="surface p-3"><p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Open</p><p className="mt-1 text-lg font-bold text-ink-900 dark:text-white">{data.ticketStats.open}</p></div>
                <div className="surface p-3"><p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">At risk</p><p className="mt-1 text-lg font-bold text-rose-600 dark:text-rose-300">{data.ticketStats.atRisk}</p></div>
                <div className="surface p-3"><p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">CSAT</p><p className="mt-1 text-lg font-bold text-ink-900 dark:text-white">{data.ticketStats.csat} / 5</p></div>
                <div className="surface p-3"><p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">SLA</p><p className="mt-1 text-lg font-bold text-emerald-600 dark:text-emerald-300">{percent(data.ticketStats.slaCompliance)}</p></div>
              </div>
            </SectionCard>
          )}

          {data.goals.length > 0 && (
            <SectionCard title="Your goals" icon="Target" action={<button onClick={() => navigate('/performance')} className="text-xs font-semibold text-brand-600 dark:text-brand-300">All goals</button>}>
              <div className="space-y-3">
                {data.goals.slice(0, 3).map((goal) => (
                  <div key={goal.id}>
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-semibold text-ink-800 dark:text-ink-100">{goal.title}</p>
                      <StatusBadge status={goal.status} dot={false} />
                    </div>
                    <Progress value={goal.progress} tone={goal.status === 'At risk' ? 'rose' : 'brand'} size="sm" />
                  </div>
                ))}
              </div>
            </SectionCard>
          )}

          {data.payslips.length > 0 && (
            <SectionCard title="Recent payslips" icon="Receipt" action={<button onClick={() => navigate('/payroll')} className="text-xs font-semibold text-brand-600 dark:text-brand-300">Payroll</button>}>
              <div className="space-y-2">
                {data.payslips.map((slip) => (
                  <div key={slip.id} className="flex items-center justify-between rounded-xl border border-ink-100 px-3 py-2.5 dark:border-white/[0.07]">
                    <div>
                      <p className="text-xs font-semibold text-ink-900 dark:text-white">{slip.period}</p>
                      <p className="text-[10px] text-ink-400">{slip.status}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-ink-900 dark:text-white">{inr(slip.net)}</p>
                      <p className="text-[10px] text-ink-400">Net pay</p>
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          )}
        </div>
      )}

      <div className="card flex flex-wrap items-center gap-2 p-4">
        <p className="mr-2 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-400">Quick actions</p>
        {data.quickActions
          .filter((action) => !action.module || can(action.module, action.action || 'create'))
          .map((action) => (
            <button
              key={action.href}
              onClick={() => navigate(action.href)}
              className="flex items-center gap-2 rounded-xl border border-ink-200/70 bg-white px-3 py-2 text-xs font-semibold text-ink-600 transition hover:border-brand-300 hover:text-brand-700 dark:border-white/10 dark:bg-white/[0.03] dark:text-ink-300 dark:hover:border-brand-500/30 dark:hover:text-white"
            >
              <Icon name={action.icon} size={14} style={{ color: action.color }} />
              {action.label}
            </button>
          ))}
      </div>

      <Notice icon="Database" tone="brand" title="Demo workspace">
        All data is generated in memory and resets when the API restarts. The Prisma schema is production-ready — connect
        PostgreSQL later without changing a single screen.
      </Notice>
    </div>
  );
}
