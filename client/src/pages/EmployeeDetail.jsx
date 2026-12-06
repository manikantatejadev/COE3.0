import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApi } from '../lib/hooks.js';
import { formatDate, inr } from '../lib/format.js';
import { Icon } from '../lib/icons.jsx';
import { roleLabels } from '../lib/constants.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { SectionCard } from '../components/ui/Card.jsx';
import Progress, { CircularProgress } from '../components/ui/Progress.jsx';
import { Table, Th, Td, Tr } from '../components/ui/Table.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { DataState, InfoRow, PersonLine, StatusBadge, Timeline } from '../components/common.jsx';

export default function EmployeeDetail() {
  const { id } = useParams();
  const { data, loading, error, refresh } = useApi(`/employees/${id}`);
  const [tab, setTab] = useState('overview');

  if (loading || error) {
    return (
      <div>
        <PageHeader eyebrow="People" title="Employee profile" />
        <DataState loading={loading} error={error} retry={refresh} />
      </div>
    );
  }

  const emp = data.employee;
  const leaveTotal = data.leaveBalances.reduce((sum, balance) => sum + balance.available, 0);
  const tabs = [
    { id: 'overview', label: 'Overview', icon: 'LayoutGrid' },
    { id: 'attendance', label: 'Attendance', icon: 'CalendarCheck2' },
    { id: 'leave', label: 'Leave', icon: 'Palmtree' },
    { id: 'goals', label: 'Goals', icon: 'Target', count: data.goals.length },
    { id: 'projects', label: 'Projects', icon: 'FolderKanban', count: data.projects.length },
    { id: 'assets', label: 'Assets', icon: 'Laptop', count: data.assets.length },
    { id: 'documents', label: 'Documents', icon: 'FileText', count: data.documents.length },
    ...(data.payslips.length ? [{ id: 'payslips', label: 'Payslips', icon: 'Receipt', count: data.payslips.length }] : []),
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="People directory"
        title={emp.name}
        subtitle={`${emp.designation} · ${emp.department} · ${emp.location}`}
        breadcrumb={<><Link to="/people" className="hover:text-brand-600">Directory</Link> <Icon name="ChevronRight" size={12} /> <span>{emp.name}</span></>}
        actions={
          <>
            <a href={`mailto:${emp.email}`}><Button variant="outline" size="sm"><Icon name="Mail" size={15} /> Email</Button></a>
            <Link to="/org"><Button size="sm" variant="secondary"><Icon name="Network" size={15} /> Org chart</Button></Link>
          </>
        }
      />

      <div className="card overflow-hidden">
        <div className="relative h-32 bg-gradient-to-br from-ink-900 via-brand-800 to-brand-600">
          <div className="mesh-panel absolute inset-0 opacity-30" />
          <div className="grid-lines absolute inset-0 opacity-20" />
          <div className="absolute right-4 top-4 flex gap-2">
            <Badge tone="neutral" className="!bg-white/15 !text-white !ring-white/20">{roleLabels[emp.role] || 'Employee'}</Badge>
            <StatusBadge status={emp.status} />
          </div>
        </div>
        <div className="px-5 pb-5 sm:px-8">
          <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <Avatar name={emp.name} size="2xl" ring className="shadow-lift" />
              <div className="pb-1">
                <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink-900 dark:text-white">{emp.name}</h2>
                <p className="text-sm font-medium text-ink-500 dark:text-ink-400">{emp.designation} · {emp.department}</p>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-ink-500 dark:text-ink-400">
                  <span className="flex items-center gap-1"><Icon name="BadgeCheck" size={13} /> {emp.code}</span>
                  <span className="flex items-center gap-1"><Icon name="MapPin" size={13} /> {emp.location}</span>
                  <span className="flex items-center gap-1"><Icon name="CalendarDays" size={13} /> Joined {formatDate(emp.joinDate)}</span>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 pb-1">
              {(emp.tags || []).map((tag) => <Badge key={tag} tone="violet">{tag}</Badge>)}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="card p-4"><p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Tenure</p><p className="mt-1 text-lg font-bold text-ink-900 dark:text-white">{emp.tenureYears} yrs</p></div>
        <div className="card p-4"><p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Attendance</p><p className="mt-1 text-lg font-bold text-ink-900 dark:text-white">{data.attendance.rate}%</p></div>
        <div className="card p-4"><p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Leave left</p><p className="mt-1 text-lg font-bold text-ink-900 dark:text-white">{leaveTotal} days</p></div>
        <div className="card p-4"><p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Direct reports</p><p className="mt-1 text-lg font-bold text-ink-900 dark:text-white">{data.reports.length}</p></div>
      </div>

      <Tabs value={tab} onChange={setTab} tabs={tabs} variant="underline" />

      {tab === 'overview' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <SectionCard title="About" icon="UserRound">
              <p className="text-sm leading-relaxed text-ink-600 dark:text-ink-300">{emp.about || 'No bio added.'}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {(emp.skills || []).map((skill) => <span key={skill} className="rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">{skill}</span>)}
              </div>
            </SectionCard>
            <SectionCard title="Job information" icon="Briefcase">
              <div className="grid gap-x-8 sm:grid-cols-2">
                <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
                  <InfoRow label="Designation" value={emp.designation} />
                  <InfoRow label="Department" value={emp.department} />
                  <InfoRow label="Manager" value={emp.managerName} />
                  <InfoRow label="Location" value={emp.location} />
                </div>
                <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
                  <InfoRow label="Grade" value={emp.grade} />
                  <InfoRow label="Employment" value={emp.employmentType} />
                  <InfoRow label="Work mode" value={emp.workMode} />
                  <InfoRow label="Shift" value={emp.shift} />
                </div>
              </div>
            </SectionCard>
            <SectionCard title="Reporting line" icon="Network">
              {data.manager && (
                <div className="mb-4">
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-ink-400">Manager</p>
                  <PersonLine name={data.manager.name} subtitle={data.manager.designation} right={<Badge tone="brand">Manager</Badge>} />
                </div>
              )}
              <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-ink-400">Direct reports</p>
              {data.reports.length === 0 ? <p className="text-xs text-ink-400">No direct reports.</p> : (
                <div className="space-y-1">{data.reports.map((report) => <PersonLine key={report.id} name={report.name} subtitle={report.designation} size="sm" />)}</div>
              )}
            </SectionCard>
          </div>
          <div className="space-y-6">
            <SectionCard title="Contact" icon="Contact">
              <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
                <InfoRow label="Email" value={emp.email} icon="Mail" />
                <InfoRow label="Phone" value={emp.phone} icon="Phone" />
                <InfoRow label="Address" value={emp.address} icon="Home" />
                <InfoRow label="Emergency" value={emp.emergency?.name} icon="HeartPulse" />
              </div>
            </SectionCard>
            <SectionCard title="Leave balances" icon="Palmtree">
              <div className="space-y-4">
                {data.leaveBalances.map((balance) => (
                  <div key={balance.typeId}>
                    <div className="mb-1.5 flex items-center justify-between text-xs"><span className="font-semibold text-ink-700 dark:text-ink-200">{balance.type}</span><span className="font-mono text-[11px] text-ink-500 dark:text-ink-400">{balance.available}/{balance.total}</span></div>
                    <Progress value={(balance.available / balance.total) * 100} size="sm" />
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        </div>
      )}

      {tab === 'attendance' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <SectionCard title="Recent attendance" icon="CalendarCheck2" bodyClassName="p-0 sm:p-0">
              <Table>
                <thead><tr><Th>Date</Th><Th>Status</Th><Th>First in</Th><Th>Last out</Th><Th>Hours</Th></tr></thead>
                <tbody>
                  {data.attendance.logs.map((log) => (
                    <Tr key={log.id}><Td className="font-semibold text-ink-900 dark:text-white">{formatDate(log.date)}</Td><Td><StatusBadge status={log.status} /></Td><Td className="font-mono text-xs">{log.firstIn || '—'}</Td><Td className="font-mono text-xs">{log.lastOut || '—'}</Td><Td className="font-mono text-xs">{log.hours || 0}h</Td></Tr>
                  ))}
                </tbody>
              </Table>
            </SectionCard>
          </div>
          <SectionCard title="Attendance summary" icon="Gauge">
            <div className="flex justify-center"><CircularProgress value={data.attendance.rate} size={120} stroke={10} sublabel="attendance" /></div>
            <div className="mt-4 divide-y divide-ink-100 dark:divide-white/[0.06]">
              <InfoRow label="Present" value={`${data.attendance.presentDays} days`} />
              <InfoRow label="Tracked" value={`${data.attendance.totalDays} days`} />
              <InfoRow label="Shift" value={emp.shift} />
            </div>
          </SectionCard>
        </div>
      )}

      {tab === 'leave' && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.leaveBalances.map((balance) => (
            <div key={balance.typeId} className="card p-5">
              <p className="text-sm font-bold text-ink-900 dark:text-white">{balance.type}</p>
              <p className="text-[11px] text-ink-400">{balance.code} · {balance.total} days / year</p>
              <p className="mt-4 font-display text-3xl font-bold text-ink-900 dark:text-white">{balance.available}<span className="ml-1 text-sm font-medium text-ink-400">available</span></p>
              <div className="mt-3"><Progress value={(balance.available / balance.total) * 100} size="sm" /></div>
            </div>
          ))}
          {data.requests.length > 0 && (
            <div className="card p-5 sm:col-span-2 xl:col-span-3">
              <p className="mb-3 text-sm font-bold text-ink-900 dark:text-white">Recent requests</p>
              <div className="space-y-2">
                {data.requests.map((request) => (
                  <div key={request.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-ink-100 px-3 py-2.5 dark:border-white/[0.07]">
                    <div className="min-w-0 flex-1"><p className="text-xs font-semibold text-ink-900 dark:text-white">{request.type} · {request.days} day(s)</p><p className="text-[10px] text-ink-400">{formatDate(request.fromDate)} → {formatDate(request.toDate)}</p></div>
                    <StatusBadge status={request.status} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'goals' && (
        <div className="grid gap-4 lg:grid-cols-2">
          {data.goals.length === 0 ? <div className="card lg:col-span-2"><EmptyState icon="Target" title="No goals yet" description="Goals will appear here when a cycle is active." /></div> : data.goals.map((goal) => (
            <div key={goal.id} className="card p-5">
              <div className="flex items-start justify-between gap-2"><p className="text-sm font-bold text-ink-900 dark:text-white">{goal.title}</p><StatusBadge status={goal.status} /></div>
              <p className="mt-1 text-[11px] text-ink-400">{goal.category} · {goal.weight}% weight · Due {formatDate(goal.due)}</p>
              <div className="mt-3"><Progress value={goal.progress} showLabel label="Progress" /></div>
              <div className="mt-4 space-y-2">
                {goal.keyResults.map((kr) => (
                  <div key={kr.id} className="rounded-lg bg-ink-50 px-3 py-2 dark:bg-white/[0.04]">
                    <div className="flex justify-between text-[11px]"><span className="font-medium text-ink-600 dark:text-ink-300">{kr.title}</span><span className="font-mono text-ink-500">{kr.current} / {kr.target}</span></div>
                    <Progress value={kr.progress} size="sm" className="mt-1.5" tone="teal" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'projects' && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.projects.length === 0 ? <div className="card sm:col-span-2 xl:col-span-3"><EmptyState icon="FolderKanban" title="No projects" description="This person is not currently staffed on a project." /></div> : data.projects.map((project) => (
            <div key={project.id} className="card p-5">
              <div className="flex items-start justify-between"><span className="h-9 w-9 rounded-xl" style={{ backgroundColor: `${project.color}1f`, color: project.color }}><span className="flex h-full w-full items-center justify-center"><Icon name="FolderKanban" size={17} /></span></span><StatusBadge status={project.status} /></div>
              <p className="mt-3 text-sm font-bold text-ink-900 dark:text-white">{project.name}</p>
              <p className="text-[11px] text-ink-400">{project.client} · {project.code}</p>
              <div className="mt-3"><Progress value={Math.round((project.spent / project.budget) * 100)} size="sm" tone="brand" showLabel label="Budget used" /></div>
            </div>
          ))}
        </div>
      )}

      {tab === 'assets' && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.assets.length === 0 ? <div className="card sm:col-span-2 xl:col-span-3"><EmptyState icon="Laptop" title="No assets" description="No company assets are assigned." /></div> : data.assets.map((asset) => (
            <div key={asset.id} className="card p-5">
              <div className="flex items-start justify-between"><span className="icon-tile bg-brand-50 text-brand-600 dark:bg-brand-500/15"><Icon name="Laptop" size={18} /></span><StatusBadge status={asset.status} /></div>
              <p className="mt-3 text-sm font-bold text-ink-900 dark:text-white">{asset.name}</p>
              <p className="text-[11px] text-ink-400">{asset.model}</p>
              <div className="mt-2 divide-y divide-ink-100 dark:divide-white/[0.06]"><InfoRow label="Tag" value={asset.tag} mono /><InfoRow label="Condition" value={asset.condition} /></div>
            </div>
          ))}
        </div>
      )}

      {tab === 'documents' && (
        <SectionCard title="Documents" icon="FileText" bodyClassName="p-0 sm:p-0">
          <Table><thead><tr><Th>Document</Th><Th>Category</Th><Th>Uploaded</Th><Th>Status</Th></tr></thead><tbody>
            {data.documents.map((doc) => <Tr key={doc.id}><Td className="font-semibold text-ink-900 dark:text-white">{doc.name}</Td><Td>{doc.category}</Td><Td>{formatDate(doc.uploadedOn)}</Td><Td><Badge tone={doc.verified ? 'success' : 'warning'}>{doc.verified ? 'Verified' : 'Pending'}</Badge></Td></Tr>)}
          </tbody></Table>
        </SectionCard>
      )}

      {tab === 'payslips' && (
        <SectionCard title="Payslips" icon="Receipt" bodyClassName="p-0 sm:p-0">
          <Table><thead><tr><Th>Period</Th><Th>Gross</Th><Th>Deductions</Th><Th>Net</Th><Th>Status</Th></tr></thead><tbody>
            {data.payslips.map((slip) => <Tr key={slip.id}><Td className="font-semibold text-ink-900 dark:text-white">{slip.period}</Td><Td className="font-mono text-xs">{inr(slip.gross)}</Td><Td className="font-mono text-xs">{inr(slip.totalDeductions)}</Td><Td className="font-mono text-xs font-bold">{inr(slip.net)}</Td><Td><StatusBadge status={slip.status} /></Td></Tr>)}
          </tbody></Table>
        </SectionCard>
      )}
    </div>
  );
}
