import { useMemo, useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApi } from '../lib/hooks.js';
import { downloadFile } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate, inr } from '../lib/format.js';
import { chartColors } from '../lib/constants.js';
import { Icon } from '../lib/icons.jsx';
import { cn } from '../lib/utils.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { SectionCard } from '../components/ui/Card.jsx';
import ChartCard, { ChartTooltip } from '../components/charts/ChartCard.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { Input, Select } from '../components/ui/Input.jsx';
import { Table, Th, Td, Tr } from '../components/ui/Table.jsx';
import { DataState, StatGrid, StatusBadge } from '../components/common.jsx';

export default function Reports() {
  const { data, loading, error, refresh } = useApi('/reports');
  const toast = useToast();
  const [tab, setTab] = useState('catalog');
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(null);

  const categories = useMemo(() => [...new Set(data?.catalog?.map((r) => r.category) || [])], [data]);

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = search.toLowerCase();
    return data.catalog.filter((report) =>
      (!category || report.category === category) &&
      (!q || [report.name, report.description, report.category, report.owner].join(' ').toLowerCase().includes(q))
    );
  }, [data, category, search]);

  const exportReport = async (report) => {
    setBusy(report.id);
    try {
      await downloadFile(`/reports/export/${report.id}`, `${report.name.replace(/\s+/g, '-').toLowerCase()}.csv`);
      toast.success(`${report.name} exported.`);
    } catch (err) {
      toast.error(err.message || 'Could not export the report.');
    } finally {
      setBusy(null);
    }
  };

  if (loading || error) {
    return (
      <div>
        <PageHeader eyebrow="Operations" title="Reports" />
        <DataState loading={loading} error={error} retry={refresh} />
      </div>
    );
  }

  const ds = data.datasets;
  const tabs = [
    { id: 'catalog', label: 'Report catalog', icon: 'Library', count: data.catalog.length },
    { id: 'analytics', label: 'People analytics', icon: 'BarChart3' },
    { id: 'scheduled', label: 'Scheduled', icon: 'CalendarClock', count: data.catalog.filter((r) => r.schedule !== 'On demand').length },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operations"
        title="Reports"
        subtitle="Turn people data into decisions with ready-made reports and live analytics."
        actions={<Button size="sm" variant="outline" onClick={() => exportReport(data.catalog[0])}><Icon name="Download" size={15} /> Export headcount</Button>}
      />

      <DataState loading={loading} error={error} retry={refresh}>
        <StatGrid
          stats={[
            { label: 'Available reports', value: data.stats.available, hint: `${data.stats.scheduled} scheduled`, icon: 'Library', tone: 'brand' },
            { label: 'Headcount', value: data.stats.headcount, hint: 'Active employees', icon: 'UsersRound', tone: 'sky' },
            { label: 'Annual payroll', value: inr(data.stats.payrollCost, true), hint: 'Total cost to company', icon: 'Wallet', tone: 'emerald' },
            { label: 'Exports this month', value: data.stats.exportsThisMonth, hint: `Last run ${formatDate(data.stats.lastRun)}`, icon: 'Download', tone: 'violet' },
          ]}
        />

        <Tabs value={tab} onChange={setTab} tabs={tabs} variant="underline" />

        {tab === 'catalog' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[200px] flex-1 sm:max-w-sm">
                <Icon name="Search" size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search reports…" className="pl-9" />
              </div>
              <Select value={category} onChange={(e) => setCategory(e.target.value)} className="w-auto min-w-[160px]">
                <option value="">All categories</option>
                {categories.map((item) => <option key={item}>{item}</option>)}
              </Select>
              <span className="text-xs font-medium text-ink-400">{filtered.length} report(s)</span>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((report) => (
                <div key={report.id} className="card card-hover flex flex-col p-5">
                  <div className="flex items-start justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: `${report.color}1a`, color: report.color }}><Icon name={report.icon} size={20} /></span>
                    <Badge tone={report.schedule === 'On demand' ? 'neutral' : 'brand'}>{report.schedule}</Badge>
                  </div>
                  <p className="mt-3 font-display text-sm font-bold text-ink-900 dark:text-white">{report.name}</p>
                  <p className="mt-1 flex-1 text-[11px] leading-relaxed text-ink-500 dark:text-ink-400">{report.description}</p>
                  <div className="mt-3 flex items-center justify-between text-[10px] text-ink-400">
                    <span>{report.category} · {report.owner}</span>
                    <span>{report.format}</span>
                  </div>
                  <Button size="sm" variant="outline" className="mt-3 w-full" loading={busy === report.id} onClick={() => exportReport(report)}><Icon name="Download" size={13} /> Export CSV</Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'analytics' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard title="Headcount trend" subtitle="Last 6 months" icon="TrendingUp" height={250}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={ds.headcountTrend} margin={{ top: 8, right: 16, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="hcGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={chartColors.brand} stopOpacity={0.35} />
                      <stop offset="95%" stopColor={chartColors.brand} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#909bb5' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#909bb5' }} />
                  <Tooltip content={<ChartTooltip />} />
                  <Area type="monotone" dataKey="headcount" name="Headcount" stroke={chartColors.brand} strokeWidth={2.5} fill="url(#hcGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Attrition trend" subtitle="Monthly attrition %" icon="TrendingDown" height={250}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={ds.attritionTrend} margin={{ top: 8, right: 16, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#909bb5' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#909bb5' }} />
                  <Tooltip content={<ChartTooltip formatter={(v) => `${v}%`} />} />
                  <Line type="monotone" dataKey="rate" name="Attrition" stroke={chartColors.rose} strokeWidth={2.5} dot={{ r: 3, fill: chartColors.rose }} />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Payroll cost by department" subtitle="₹ millions per month" icon="Wallet" height={280}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ds.costByDept} margin={{ top: 8, right: 16, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" vertical={false} />
                  <XAxis dataKey="department" axisLine={false} tickLine={false} tick={{ fill: '#909bb5', fontSize: 10 }} interval={0} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#909bb5' }} />
                  <Tooltip content={<ChartTooltip formatter={(v) => `₹${v}M`} />} />
                  <Bar dataKey="cost" name="Cost" radius={[5, 5, 0, 0]} maxBarSize={30}>
                    {ds.costByDept.map((entry) => <Cell key={entry.department} fill={entry.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Leave usage" subtitle="Used vs available days" icon="Palmtree" height={280}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ds.leaveUsage} margin={{ top: 8, right: 16, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" vertical={false} />
                  <XAxis dataKey="type" axisLine={false} tickLine={false} tick={{ fill: '#909bb5' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#909bb5' }} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="used" name="Used" fill={chartColors.brand} radius={[5, 5, 0, 0]} maxBarSize={22} />
                  <Bar dataKey="available" name="Available" fill={chartColors.teal} radius={[5, 5, 0, 0]} maxBarSize={22} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Hiring funnel" subtitle="Candidates by stage" icon="Filter" height={260}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ds.hiringFunnel} layout="vertical" margin={{ top: 8, right: 20, left: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" horizontal={false} />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#909bb5' }} />
                  <YAxis type="category" dataKey="stage" axisLine={false} tickLine={false} tick={{ fill: '#909bb5' }} width={70} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="count" name="Candidates" fill={chartColors.violet} radius={[0, 5, 5, 0]} maxBarSize={22} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Gender split" subtitle="Across the company" icon="Users" height={260}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={ds.genderSplit} dataKey="value" nameKey="name" innerRadius={55} outerRadius={88} paddingAngle={3}>
                    {ds.genderSplit.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-2 flex justify-center gap-4">
                {ds.genderSplit.map((item) => (
                  <div key={item.name} className="flex items-center gap-1.5 text-[11px]">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-ink-500 dark:text-ink-400">{item.name}</span>
                    <span className="font-semibold text-ink-900 dark:text-white">{item.value}</span>
                  </div>
                ))}
              </div>
            </ChartCard>

            <SectionCard title="Timesheet compliance" subtitle="Weekly submission rate" icon="Timer" className="lg:col-span-2">
              <div className="grid gap-4 sm:grid-cols-5">
                {ds.timesheetCompliance.map((week) => (
                  <div key={week.week} className="surface p-3 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">{week.week}</p>
                    <p className="mt-1 font-display text-xl font-bold text-ink-900 dark:text-white">{week.compliance}%</p>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-100 dark:bg-white/10">
                      <div className={cn('h-full rounded-full', week.compliance >= 95 ? 'bg-emerald-500' : 'bg-brand-500')} style={{ width: `${week.compliance}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        )}

        {tab === 'scheduled' && (
          <SectionCard title="Scheduled reports" subtitle="Delivered automatically to owners" icon="CalendarClock" bodyClassName="p-0 sm:p-0">
            {data.catalog.filter((r) => r.schedule !== 'On demand').length === 0 ? <EmptyState icon="CalendarClock" title="No scheduled reports" /> : (
              <Table minWidth="min-w-[820px]">
                <thead><tr><Th>Report</Th><Th>Category</Th><Th>Owner</Th><Th>Schedule</Th><Th>Format</Th><Th>Last run</Th><Th /></tr></thead>
                <tbody>
                  {data.catalog.filter((r) => r.schedule !== 'On demand').map((report) => (
                    <Tr key={report.id}>
                      <Td><span className="font-semibold text-ink-900 dark:text-white">{report.name}</span></Td>
                      <Td>{report.category}</Td>
                      <Td>{report.owner}</Td>
                      <Td><Badge tone="brand">{report.schedule}</Badge></Td>
                      <Td className="text-xs">{report.format}</Td>
                      <Td>{formatDate(report.lastRun)}</Td>
                      <Td><Button size="xs" variant="outline" loading={busy === report.id} onClick={() => exportReport(report)}>Export</Button></Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            )}
          </SectionCard>
        )}
      </DataState>
    </div>
  );
}
