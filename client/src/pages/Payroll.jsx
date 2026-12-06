import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApi } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { downloadCSV, formatDate, inr } from '../lib/format.js';
import { chartColors } from '../lib/constants.js';
import { Icon } from '../lib/icons.jsx';
import { cn } from '../lib/utils.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Modal from '../components/ui/Modal.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { SectionCard } from '../components/ui/Card.jsx';
import ChartCard, { ChartTooltip } from '../components/charts/ChartCard.jsx';
import { Table, Th, Td, Tr } from '../components/ui/Table.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { DataState, StatGrid, StatusBadge, InfoRow } from '../components/common.jsx';

function PayslipModal({ slip, employee, open, onClose }) {
  if (!slip) return null;
  const download = () => {
    const rows = [
      ['Payslip', slip.period],
      ['Employee', employee?.name || ''],
      ['Employee code', employee?.code || ''],
      ['Bank', slip.bank?.name || ''],
      [],
      ['Earnings', 'Amount'],
      ...slip.earnings.map((item) => [item.name, item.amount]),
      ['Gross', slip.gross],
      [],
      ['Deductions', 'Amount'],
      ...slip.deductions.map((item) => [item.name, item.amount]),
      ['Total deductions', slip.totalDeductions],
      [],
      ['Net pay', slip.net],
    ];
    downloadCSV(rows, `payslip-${slip.month}.csv`);
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Payslip · ${slip.period}`}
      subtitle={`${employee?.name || ''} · ${employee?.designation || ''}`}
      size="lg"
      footer={<><Button variant="outline" onClick={onClose}>Close</Button><Button onClick={download}><Icon name="Download" size={15} /> Download CSV</Button></>}
    >
      <div className="rounded-2xl bg-gradient-to-br from-brand-600 to-accent-500 p-5 text-white">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/60">Net pay</p>
            <p className="mt-1 font-display text-3xl font-bold">{inr(slip.net)}</p>
            <p className="mt-1 text-xs text-white/70">{slip.period} · {slip.payGroup}</p>
          </div>
          <div className="text-right text-xs text-white/75">
            <p>Gross <span className="ml-2 font-semibold text-white">{inr(slip.gross)}</span></p>
            <p className="mt-1">Deductions <span className="ml-2 font-semibold text-white">{inr(slip.totalDeductions)}</span></p>
            <p className="mt-1">YTD tax <span className="ml-2 font-semibold text-white">{inr(slip.ytdTax)}</span></p>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-ink-100 p-4 dark:border-white/[0.07]">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-emerald-600 dark:text-emerald-300">Earnings</p>
          <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
            {slip.earnings.map((item) => <InfoRow key={item.name} label={item.name} value={inr(item.amount)} />)}
            <InfoRow label="Gross pay" value={inr(slip.gross)} className="font-bold" />
          </div>
        </div>
        <div className="rounded-xl border border-ink-100 p-4 dark:border-white/[0.07]">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-rose-600 dark:text-rose-300">Deductions</p>
          <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
            {slip.deductions.map((item) => <InfoRow key={item.name} label={item.name} value={inr(item.amount)} />)}
            <InfoRow label="Total deductions" value={inr(slip.totalDeductions)} className="font-bold" />
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-ink-100 p-4 dark:border-white/[0.07]">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-ink-400">Payment details</p>
          <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
            <InfoRow label="Bank" value={slip.bank?.name} />
            <InfoRow label="Account" value={slip.bank?.account} mono />
            <InfoRow label="Status" value={<StatusBadge status={slip.status} />} />
            <InfoRow label="Paid on" value={slip.paidOn ? formatDate(slip.paidOn) : '—'} />
          </div>
        </div>
        <div className="rounded-xl border border-ink-100 p-4 dark:border-white/[0.07]">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-ink-400">Year to date</p>
          <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
            <InfoRow label="YTD gross" value={inr(slip.ytdGross)} />
            <InfoRow label="YTD tax" value={inr(slip.ytdTax)} />
            <InfoRow label="Variable pay" value={inr(slip.variablePay)} />
            <InfoRow label="Currency" value={slip.currency} />
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function Payroll() {
  const { data, loading, error, refresh } = useApi('/payroll');
  const toast = useToast();
  const [tab, setTab] = useState('overview');
  const [slip, setSlip] = useState(null);
  const [busy, setBusy] = useState(null);

  const advance = async (run) => {
    setBusy(run.id);
    try {
      const result = await api.post(`/payroll/runs/${run.id}/advance`);
      toast.success(result.message || 'Payroll advanced.');
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not advance payroll.');
    } finally {
      setBusy(null);
    }
  };

  if (loading || error) {
    return (
      <div>
        <PageHeader eyebrow="Money" title="Payroll" />
        <DataState loading={loading} error={error} retry={refresh} />
      </div>
    );
  }

  const structure = data.structure;
  const isAdmin = data.admin;
  const activeRun = data.runs?.[0];

  const tabs = [
    { id: 'overview', label: 'Overview', icon: 'LayoutGrid' },
    { id: 'payslips', label: 'Payslips', icon: 'Receipt', count: data.payslips.length },
    ...(isAdmin ? [
      { id: 'runs', label: 'Payroll runs', icon: 'PlayCircle', count: data.runs.length },
      { id: 'team', label: 'Team payroll', icon: 'UsersRound', count: data.teamPayroll.length },
      { id: 'exceptions', label: 'Exceptions', icon: 'TriangleAlert', count: data.exceptions.length },
    ] : []),
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Money"
        title="Payroll"
        subtitle={isAdmin ? 'Run payroll, review exceptions and keep compensation accurate.' : 'Your salary, payslips and payment details — all in one place.'}
        actions={isAdmin && activeRun ? <Button size="sm" loading={busy === activeRun.id} onClick={() => advance(activeRun)}><Icon name="PlayCircle" size={15} /> Advance payroll</Button> : null}
      />

      <DataState loading={loading} error={error} retry={refresh}>
        <StatGrid
          stats={
            isAdmin
              ? [
                { label: 'Monthly payroll cost', value: inr(data.stats.monthlyCost, true), hint: `${data.stats.headcount} employees`, icon: 'Wallet', tone: 'brand' },
                { label: 'Average CTC', value: inr(data.stats.avgCtc, true), hint: 'Annual', icon: 'TrendingUp', tone: 'emerald' },
                { label: 'Pending inputs', value: data.stats.pendingInputs, hint: 'Before cutoff', icon: 'ClipboardList', tone: 'amber' },
                { label: 'Exceptions', value: data.stats.exceptions, hint: 'Needs review', icon: 'TriangleAlert', tone: 'rose' },
              ]
              : [
                { label: 'Monthly gross', value: inr(structure.gross), hint: 'Current structure', icon: 'Wallet', tone: 'brand' },
                { label: 'Monthly net', value: inr(structure.net), hint: 'After deductions', icon: 'Banknote', tone: 'emerald' },
                { label: 'Annual CTC', value: inr(structure.annual, true), hint: 'Fixed pay', icon: 'TrendingUp', tone: 'sky' },
                { label: 'Next pay date', value: data.stats.nextPayDate ? formatDate(data.stats.nextPayDate) : '31 Dec', hint: 'December cycle', icon: 'CalendarCheck', tone: 'amber' },
              ]
          }
        />

        <Tabs value={tab} onChange={setTab} tabs={tabs} variant="underline" />

        {tab === 'overview' && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <SectionCard title="Your salary structure" subtitle={`Effective ${formatDate(structure.effectiveFrom)} · ${structure.payFrequency}`} icon="Wallet">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-brand-50/80 p-4 dark:bg-brand-500/10">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-brand-500 dark:text-brand-300">Gross / month</p>
                    <p className="mt-1 font-display text-2xl font-bold text-ink-900 dark:text-white">{inr(structure.gross)}</p>
                  </div>
                  <div className="rounded-xl bg-rose-50/80 p-4 dark:bg-rose-500/10">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-rose-500 dark:text-rose-300">Deductions</p>
                    <p className="mt-1 font-display text-2xl font-bold text-ink-900 dark:text-white">{inr(structure.totalDeductions)}</p>
                  </div>
                  <div className="rounded-xl bg-emerald-50/80 p-4 dark:bg-emerald-500/10">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-500 dark:text-emerald-300">Net / month</p>
                    <p className="mt-1 font-display text-2xl font-bold text-ink-900 dark:text-white">{inr(structure.net)}</p>
                  </div>
                </div>
                <div className="mt-5 grid gap-6 sm:grid-cols-2">
                  <div>
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-emerald-600 dark:text-emerald-300">Earnings</p>
                    <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
                      {structure.earnings.map((item) => <InfoRow key={item.name} label={item.name} value={inr(item.amount)} />)}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-rose-600 dark:text-rose-300">Deductions</p>
                    <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
                      {structure.deductions.map((item) => <InfoRow key={item.name} label={item.name} value={inr(item.amount)} />)}
                    </div>
                  </div>
                </div>
              </SectionCard>

              {isAdmin && (
                <ChartCard title="Payroll cost trend" subtitle="Last 6 months (₹ millions)" icon="TrendingUp" height={240}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.stats.costTrend} margin={{ top: 8, right: 16, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" vertical={false} />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#909bb5' }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#909bb5' }} />
                      <Tooltip content={<ChartTooltip formatter={(value) => `₹${value}M`} />} />
                      <Bar dataKey="cost" name="Payroll cost" fill={chartColors.brand} radius={[6, 6, 0, 0]} maxBarSize={38} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>
              )}

              {isAdmin && activeRun && (
                <SectionCard title="Current payroll run" subtitle={`${activeRun.period} · Cutoff ${formatDate(activeRun.cutoff)}`} icon="PlayCircle" action={<Badge tone="warning">{activeRun.status}</Badge>}>
                  <div className="grid gap-3 sm:grid-cols-4">
                    <div className="surface p-3"><p className="text-[10px] font-semibold uppercase text-ink-400">Employees</p><p className="mt-1 text-sm font-bold text-ink-900 dark:text-white">{activeRun.employees}</p></div>
                    <div className="surface p-3"><p className="text-[10px] font-semibold uppercase text-ink-400">Gross</p><p className="mt-1 text-sm font-bold text-ink-900 dark:text-white">{inr(activeRun.gross, true)}</p></div>
                    <div className="surface p-3"><p className="text-[10px] font-semibold uppercase text-ink-400">Net</p><p className="mt-1 text-sm font-bold text-ink-900 dark:text-white">{inr(activeRun.net, true)}</p></div>
                    <div className="surface p-3"><p className="text-[10px] font-semibold uppercase text-ink-400">Employer cost</p><p className="mt-1 text-sm font-bold text-ink-900 dark:text-white">{inr(activeRun.employerCost, true)}</p></div>
                  </div>
                  <div className="mt-5 space-y-3">
                    {activeRun.stages.map((stage, index) => (
                      <div key={stage.name} className="flex items-center gap-3">
                        <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold',
                          stage.status === 'done' ? 'bg-emerald-500 text-white' : stage.status === 'active' ? 'bg-brand-500 text-white' : 'bg-ink-100 text-ink-400 dark:bg-white/10')}>
                          {stage.status === 'done' ? <Icon name="Check" size={13} /> : index + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <p className={cn('text-xs font-semibold', stage.status === 'pending' ? 'text-ink-400' : 'text-ink-900 dark:text-white')}>{stage.name}</p>
                            <span className="text-[10px] text-ink-400">{formatDate(stage.date)}</span>
                          </div>
                          <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-ink-100 dark:bg-white/10">
                            <div className={cn('h-full rounded-full', stage.status === 'done' ? 'bg-emerald-500' : stage.status === 'active' ? 'bg-brand-500' : 'bg-transparent')} style={{ width: stage.status === 'pending' ? '0%' : '100%' }} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 flex justify-end">
                    <Button size="sm" loading={busy === activeRun.id} onClick={() => advance(activeRun)}>Advance to next stage <Icon name="ArrowRight" size={14} /></Button>
                  </div>
                </SectionCard>
              )}
            </div>

            <div className="space-y-6">
              <SectionCard title="Payment details" icon="Landmark">
                <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
                  <InfoRow label="Bank" value={data.employee.bank?.name} />
                  <InfoRow label="Account" value={data.employee.bank?.account} mono />
                  <InfoRow label="IFSC" value={data.employee.bank?.ifsc} mono />
                  <InfoRow label="PAN" value={data.employee.pan} mono />
                  <InfoRow label="UAN" value={data.employee.uan} mono />
                  <InfoRow label="Pay group" value={structure.payGroup} />
                </div>
              </SectionCard>
              <SectionCard title="Recent payslips" icon="Receipt" action={<button onClick={() => setTab('payslips')} className="text-xs font-semibold text-brand-600 dark:text-brand-300">All</button>}>
                <div className="space-y-2">
                  {data.payslips.slice(0, 4).map((item) => (
                    <button key={item.id} onClick={() => setSlip(item)} className="flex w-full items-center justify-between rounded-xl border border-ink-100 px-3 py-2.5 text-left transition hover:border-brand-200 dark:border-white/[0.07] dark:hover:border-brand-500/30">
                      <div><p className="text-xs font-semibold text-ink-900 dark:text-white">{item.period}</p><p className="text-[10px] text-ink-400">{item.status}</p></div>
                      <div className="text-right"><p className="text-sm font-bold text-ink-900 dark:text-white">{inr(item.net)}</p><p className="text-[10px] text-ink-400">Net</p></div>
                    </button>
                  ))}
                </div>
              </SectionCard>
              {isAdmin && (
                <SectionCard title="Exceptions" icon="TriangleAlert" action={<button onClick={() => setTab('exceptions')} className="text-xs font-semibold text-brand-600 dark:text-brand-300">All</button>}>
                  <div className="space-y-2">
                    {data.exceptions.slice(0, 3).map((exception) => (
                      <div key={exception.id} className="rounded-xl border border-ink-100 p-3 dark:border-white/[0.07]">
                        <div className="flex items-center justify-between"><p className="text-xs font-semibold text-ink-900 dark:text-white">{exception.type}</p><Badge tone={exception.severity === 'high' ? 'danger' : 'warning'}>{exception.severity}</Badge></div>
                        <p className="mt-1 text-[10px] text-ink-400">{exception.employee} · {exception.detail}</p>
                      </div>
                    ))}
                  </div>
                </SectionCard>
              )}
            </div>
          </div>
        )}

        {tab === 'payslips' && (
          <SectionCard title="Payslip history" subtitle="Every pay cycle, ready to download" icon="Receipt" bodyClassName="p-0 sm:p-0">
            <Table minWidth="min-w-[780px]">
              <thead><tr><Th>Period</Th><Th>Gross</Th><Th>Deductions</Th><Th>Net pay</Th><Th>Status</Th><Th>Paid on</Th><Th /></tr></thead>
              <tbody>
                {data.payslips.map((item) => (
                  <Tr key={item.id}>
                    <Td><span className="font-semibold text-ink-900 dark:text-white">{item.period}</span></Td>
                    <Td className="font-mono text-xs">{inr(item.gross)}</Td>
                    <Td className="font-mono text-xs">{inr(item.totalDeductions)}</Td>
                    <Td className="font-mono text-xs font-bold text-ink-900 dark:text-white">{inr(item.net)}</Td>
                    <Td><StatusBadge status={item.status} /></Td>
                    <Td>{item.paidOn ? formatDate(item.paidOn) : '—'}</Td>
                    <Td><Button size="xs" variant="outline" onClick={() => setSlip(item)}>View</Button></Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </SectionCard>
        )}

        {tab === 'runs' && (
          <div className="space-y-4">
            {data.runs.map((run) => (
              <div key={run.id} className="card p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-base font-bold text-ink-900 dark:text-white">{run.period}</p>
                    <p className="text-[11px] text-ink-400">Cutoff {formatDate(run.cutoff)} · Pay date {formatDate(run.payDate)} · Run by {run.runBy}</p>
                  </div>
                  <div className="flex items-center gap-2"><Badge tone={run.status === 'Closed' ? 'success' : 'warning'}>{run.status}</Badge>{run.status !== 'Closed' && <Button size="xs" variant="outline" loading={busy === run.id} onClick={() => advance(run)}>Advance</Button>}</div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="surface p-3"><p className="text-[10px] font-semibold uppercase text-ink-400">Employees</p><p className="mt-1 text-sm font-bold text-ink-900 dark:text-white">{run.employees}</p></div>
                  <div className="surface p-3"><p className="text-[10px] font-semibold uppercase text-ink-400">Gross</p><p className="mt-1 text-sm font-bold text-ink-900 dark:text-white">{inr(run.gross, true)}</p></div>
                  <div className="surface p-3"><p className="text-[10px] font-semibold uppercase text-ink-400">Net</p><p className="mt-1 text-sm font-bold text-ink-900 dark:text-white">{inr(run.net, true)}</p></div>
                  <div className="surface p-3"><p className="text-[10px] font-semibold uppercase text-ink-400">Variance</p><p className="mt-1 text-sm font-bold text-ink-900 dark:text-white">{run.variance}%</p></div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {run.stages.map((stage) => (
                    <span key={stage.name} className={cn('rounded-lg px-2.5 py-1 text-[10px] font-semibold',
                      stage.status === 'done' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200' : stage.status === 'active' ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200' : 'bg-ink-100 text-ink-400 dark:bg-white/[0.06]')}>
                      {stage.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'team' && (
          <SectionCard title="Team payroll" subtitle="Monthly compensation for all employees" icon="UsersRound" bodyClassName="p-0 sm:p-0">
            <Table minWidth="min-w-[900px]">
              <thead><tr><Th>Employee</Th><Th>Department</Th><Th>Gross</Th><Th>Deductions</Th><Th>Net</Th><Th>Bank</Th><Th>Status</Th></tr></thead>
              <tbody>
                {data.teamPayroll.map((row) => (
                  <Tr key={row.employeeId}>
                    <Td><p className="font-semibold text-ink-900 dark:text-white">{row.name}</p><p className="text-[10px] text-ink-400">{row.designation}</p></Td>
                    <Td>{row.department}</Td>
                    <Td className="font-mono text-xs">{inr(row.gross)}</Td>
                    <Td className="font-mono text-xs">{inr(row.deductions)}</Td>
                    <Td className="font-mono text-xs font-bold text-ink-900 dark:text-white">{inr(row.net)}</Td>
                    <Td className="text-xs">{row.bank?.name || '—'}</Td>
                    <Td><Badge tone="success">{row.status}</Badge></Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </SectionCard>
        )}

        {tab === 'exceptions' && (
          <SectionCard title="Payroll exceptions" subtitle="Resolve before the payroll cutoff" icon="TriangleAlert" bodyClassName="p-0 sm:p-0">
            {data.exceptions.length === 0 ? <EmptyState icon="ShieldCheck" title="No exceptions" description="This payroll cycle is clean." /> : (
              <Table>
                <thead><tr><Th>Employee</Th><Th>Type</Th><Th>Detail</Th><Th>Severity</Th><Th>Status</Th></tr></thead>
                <tbody>
                  {data.exceptions.map((exception) => (
                    <Tr key={exception.id}>
                      <Td className="font-semibold text-ink-900 dark:text-white">{exception.employee}</Td>
                      <Td>{exception.type}</Td>
                      <Td className="text-xs">{exception.detail}</Td>
                      <Td><Badge tone={exception.severity === 'high' ? 'danger' : 'warning'}>{exception.severity}</Badge></Td>
                      <Td><StatusBadge status={exception.status} /></Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            )}
          </SectionCard>
        )}
      </DataState>

      <PayslipModal slip={slip} employee={data.employee} open={Boolean(slip)} onClose={() => setSlip(null)} />
    </div>
  );
}
