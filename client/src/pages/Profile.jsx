import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate, inr } from '../lib/format.js';
import { Icon } from '../lib/icons.jsx';
import { roleLabels } from '../lib/constants.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import Modal from '../components/ui/Modal.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { SectionCard } from '../components/ui/Card.jsx';
import Progress, { CircularProgress } from '../components/ui/Progress.jsx';
import { Table, Th, Td, Tr } from '../components/ui/Table.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { Field, Input, Select, Textarea } from '../components/ui/Input.jsx';
import { DataState, InfoRow, PersonLine, StatusBadge, Timeline } from '../components/common.jsx';

export default function Profile() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const { data, loading, error, refresh } = useApi('/employees/me');
  const [tab, setTab] = useState('overview');
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    phone: '', address: '', about: '', workMode: 'Hybrid', skills: '', emergencyName: '', emergencyRelation: '', emergencyPhone: '',
  });

  useEffect(() => {
    if (!data?.employee) return;
    const emp = data.employee;
    setForm({
      phone: emp.phone || '',
      address: emp.address || '',
      about: emp.about || '',
      workMode: emp.workMode || 'Hybrid',
      skills: (emp.skills || []).join(', '),
      emergencyName: emp.emergency?.name || '',
      emergencyRelation: emp.emergency?.relation || '',
      emergencyPhone: emp.emergency?.phone || '',
    });
  }, [data]);

  const save = async () => {
    setSaving(true);
    try {
      const result = await api.patch(`/employees/${data.employee.id}`, {
        phone: form.phone,
        address: form.address,
        about: form.about,
        workMode: form.workMode,
        skills: form.skills.split(',').map((skill) => skill.trim()).filter(Boolean),
        emergency: { name: form.emergencyName, relation: form.emergencyRelation, phone: form.emergencyPhone },
      });
      toast.success(result.message || 'Profile updated.');
      setUser({ ...user, ...result.employee });
      setEditOpen(false);
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not update your profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || error) {
    return (
      <div>
        <PageHeader eyebrow="People" title="My profile" />
        <DataState loading={loading} error={error} retry={refresh} />
      </div>
    );
  }

  const emp = data.employee;
  const leaveTotal = data.leaveBalances.reduce((sum, balance) => sum + balance.available, 0);
  const tabs = [
    { id: 'overview', label: 'Overview', icon: 'LayoutGrid' },
    { id: 'job', label: 'Job', icon: 'Briefcase' },
    { id: 'attendance', label: 'Attendance', icon: 'CalendarCheck2' },
    { id: 'leave', label: 'Time off', icon: 'Palmtree' },
    { id: 'documents', label: 'Documents', icon: 'FileText', count: data.documents.length },
    { id: 'assets', label: 'Assets', icon: 'Laptop', count: data.assets.length },
    { id: 'payslips', label: 'Payslips', icon: 'Receipt', count: data.payslips.length },
  ];

  const renderOverview = () => (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <SectionCard title="About" icon="UserRound">
          <p className="text-sm leading-relaxed text-ink-600 dark:text-ink-300">{emp.about || 'No bio added yet.'}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {(emp.skills || []).map((skill) => {
              return (
                <span key={skill} className="rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">{skill}</span>
              );
            })}
          </div>
        </SectionCard>
        <SectionCard title="Contact & emergency" icon="Contact">
          <div className="grid gap-x-8 sm:grid-cols-2">
            <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
              <InfoRow label="Work email" value={emp.email} icon="Mail" />
              <InfoRow label="Phone" value={emp.phone} icon="Phone" />
              <InfoRow label="Location" value={emp.location} icon="MapPin" />
              <InfoRow label="Address" value={emp.address} icon="Home" />
            </div>
            <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
              <InfoRow label="Emergency contact" value={emp.emergency?.name} icon="HeartPulse" />
              <InfoRow label="Relation" value={emp.emergency?.relation} />
              <InfoRow label="Emergency phone" value={emp.emergency?.phone} icon="PhoneCall" />
              <InfoRow label="Work mode" value={emp.workMode} icon="Laptop" />
            </div>
          </div>
        </SectionCard>
        <SectionCard title="Reporting line" icon="Network">
          <div className="space-y-4">
            {data.manager && (
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-ink-400">Reports to</p>
                <PersonLine name={data.manager.name} subtitle={`${data.manager.designation} · ${data.manager.department}`} onClick={undefined} right={<Badge tone="brand">Manager</Badge>} />
              </div>
            )}
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-ink-400">Direct reports</p>
              {data.reports.length === 0 ? (
                <p className="text-xs text-ink-400">No direct reports.</p>
              ) : (
                <div className="space-y-1">
                  {data.reports.map((report) => {
                    return (
                      <PersonLine key={report.id} name={report.name} subtitle={report.designation} size="sm" />
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </SectionCard>
      </div>
      <div className="space-y-6">
        <SectionCard title="Attendance snapshot" icon="CalendarCheck2">
          <div className="flex items-center gap-5">
            <CircularProgress value={data.attendance.rate} size={86} stroke={8} sublabel="present" />
            <div className="flex-1 space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-ink-500 dark:text-ink-400">Present days</span><span className="font-bold text-ink-900 dark:text-white">{data.attendance.presentDays}</span></div>
              <div className="flex justify-between"><span className="text-ink-500 dark:text-ink-400">Tracked days</span><span className="font-bold text-ink-900 dark:text-white">{data.attendance.totalDays}</span></div>
              <div className="flex justify-between"><span className="text-ink-500 dark:text-ink-400">Shift</span><span className="font-semibold text-ink-900 dark:text-white">{emp.shift?.split('(')[0]}</span></div>
            </div>
          </div>
        </SectionCard>
        <SectionCard title="Leave balances" icon="Palmtree">
          <div className="space-y-4">
            {data.leaveBalances.map((balance) => {
              return (
                <div key={balance.typeId}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink-700 dark:text-ink-200">{balance.type}</span>
                    <span className="font-mono text-[11px] text-ink-500 dark:text-ink-400">{balance.available}/{balance.total}</span>
                  </div>
                  <Progress value={(balance.available / balance.total) * 100} size="sm" tone="brand" />
                </div>
              );
            })}
          </div>
        </SectionCard>
        <SectionCard title="Quick facts" icon="Sparkles">
          <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
            <InfoRow label="Employee code" value={emp.code} mono />
            <InfoRow label="Grade" value={emp.grade} />
            <InfoRow label="Joined" value={formatDate(emp.joinDate)} />
            <InfoRow label="Employment" value={emp.employmentType} />
            <InfoRow label="Leave plan" value={emp.leavePlan} />
          </div>
        </SectionCard>
      </div>
    </div>
  );

  const renderJob = () => (
    <div className="grid gap-6 lg:grid-cols-2">
      <SectionCard title="Position" icon="Briefcase">
        <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
          <InfoRow label="Designation" value={emp.designation} />
          <InfoRow label="Department" value={emp.department} />
          <InfoRow label="Manager" value={emp.managerName} />
          <InfoRow label="Location" value={emp.location} />
          <InfoRow label="Work mode" value={emp.workMode} />
          <InfoRow label="Shift" value={emp.shift} />
          <InfoRow label="Employment type" value={emp.employmentType} />
          <InfoRow label="Status" value={<StatusBadge status={emp.status} />} />
        </div>
      </SectionCard>
      <SectionCard title="Compensation & compliance" icon="ShieldCheck">
        <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
          <InfoRow label="Annual CTC" value={inr(emp.salary)} />
          <InfoRow label="Pay group" value="India Monthly" />
          <InfoRow label="PAN" value={emp.taxId} mono />
          <InfoRow label="UAN" value={emp.uan} mono />
          <InfoRow label="Bank" value={emp.bank?.name} />
          <InfoRow label="Account" value={emp.bank?.account} mono />
          <InfoRow label="IFSC" value={emp.bank?.ifsc} mono />
        </div>
      </SectionCard>
    </div>
  );

  const renderAttendance = () => (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <SectionCard title="Recent attendance" subtitle="Last 10 recorded days" icon="CalendarCheck2" bodyClassName="p-0 sm:p-0">
          <Table>
            <thead><tr><Th>Date</Th><Th>Status</Th><Th>First in</Th><Th>Last out</Th><Th>Hours</Th><Th>Source</Th></tr></thead>
            <tbody>
              {data.attendance.logs.map((log) => {
                return (
                  <Tr key={log.id}>
                    <Td><span className="font-semibold text-ink-900 dark:text-white">{formatDate(log.date, { year: undefined })}</span><span className="ml-2 text-[11px] text-ink-400">{log.day}</span></Td>
                    <Td><StatusBadge status={log.status} /></Td>
                    <Td className="font-mono text-xs">{log.firstIn || '—'}</Td>
                    <Td className="font-mono text-xs">{log.lastOut || '—'}</Td>
                    <Td className="font-mono text-xs">{log.hours || 0}h</Td>
                    <Td className="text-xs">{log.source}</Td>
                  </Tr>
                );
              })}
            </tbody>
          </Table>
        </SectionCard>
      </div>
      <SectionCard title="Summary" icon="Gauge">
        <div className="flex flex-col items-center">
          <CircularProgress value={data.attendance.rate} size={120} stroke={10} sublabel="attendance" />
        </div>
        <div className="mt-5 divide-y divide-ink-100 dark:divide-white/[0.06]">
          <InfoRow label="Present" value={`${data.attendance.presentDays} days`} />
          <InfoRow label="Tracked" value={`${data.attendance.totalDays} days`} />
          <InfoRow label="Shift" value={emp.shift} />
          <InfoRow label="Weekly hours" value="40h" />
        </div>
      </SectionCard>
    </div>
  );

  const renderLeave = () => (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {data.leaveBalances.map((balance) => {
        return (
          <div key={balance.typeId} className="card p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-bold text-ink-900 dark:text-white">{balance.type}</p>
                <p className="text-[11px] text-ink-400">{balance.code} · {balance.total} days / year</p>
              </div>
              <span className="h-9 w-9 rounded-xl" style={{ backgroundColor: `${balance.color}1f`, color: balance.color }}>
                <span className="flex h-full w-full items-center justify-center"><Icon name="Palmtree" size={17} /></span>
              </span>
            </div>
            <p className="mt-4 font-display text-3xl font-bold text-ink-900 dark:text-white">{balance.available}<span className="ml-1 text-sm font-medium text-ink-400">available</span></p>
            <div className="mt-3"><Progress value={(balance.available / balance.total) * 100} tone="brand" size="sm" /></div>
            <div className="mt-3 flex justify-between text-[11px] font-medium text-ink-500 dark:text-ink-400">
              <span>Used {balance.used}</span><span>Pending {balance.pending}</span><span>Total {balance.total}</span>
            </div>
          </div>
          );
        })}
      </div>
    );

  const renderDocuments = () => (
    <SectionCard title="My documents" subtitle={`${data.documents.length} documents on file`} icon="FileText" bodyClassName="p-0 sm:p-0">
      <Table>
        <thead><tr><Th>Document</Th><Th>Category</Th><Th>Uploaded</Th><Th>Expiry</Th><Th>Status</Th><Th>Size</Th></tr></thead>
        <tbody>
          {data.documents.map((doc) => {
            return (
              <Tr key={doc.id}>
                <Td><span className="flex items-center gap-2 font-semibold text-ink-900 dark:text-white"><Icon name="FileText" size={15} className="text-brand-500" /> {doc.name}</span></Td>
                <Td>{doc.category}</Td>
                <Td>{formatDate(doc.uploadedOn)}</Td>
                <Td>{doc.expiry ? formatDate(doc.expiry) : '—'}</Td>
                <Td><Badge tone={doc.verified ? 'success' : 'warning'}>{doc.verified ? 'Verified' : 'Pending'}</Badge></Td>
                <Td className="font-mono text-xs">{doc.size}</Td>
              </Tr>
            );
          })}
        </tbody>
      </Table>
    </SectionCard>
  );

  const renderAssets = () => (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {data.assets.length === 0 ? (
        <div className="card sm:col-span-2 xl:col-span-3"><EmptyState icon="Laptop" title="No assets assigned" description="Assets issued to you will appear here." /></div>
        ) : data.assets.map((asset) => (
          <div key={asset.id} className="card p-5">
            <div className="flex items-start justify-between">
              <span className="icon-tile bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300"><Icon name="Laptop" size={18} /></span>
              <StatusBadge status={asset.status} />
            </div>
            <p className="mt-3 text-sm font-bold text-ink-900 dark:text-white">{asset.name}</p>
            <p className="text-[11px] text-ink-400">{asset.model}</p>
            <div className="mt-3 divide-y divide-ink-100 dark:divide-white/[0.06]">
              <InfoRow label="Asset tag" value={asset.tag} mono />
              <InfoRow label="Condition" value={asset.condition} />
              <InfoRow label="Warranty" value={formatDate(asset.warrantyUntil)} />
            </div>
          </div>
        ))}
      </div>
    );

  const renderPayslips = () => (
    <SectionCard title="Payslip history" subtitle="Your last three pay cycles" icon="Receipt" bodyClassName="p-0 sm:p-0">
      <Table>
        <thead><tr><Th>Period</Th><Th>Gross</Th><Th>Deductions</Th><Th>Net pay</Th><Th>Status</Th><Th>Paid on</Th></tr></thead>
        <tbody>
          {data.payslips.map((slip) => {
            return (
              <Tr key={slip.id}>
                <Td><span className="font-semibold text-ink-900 dark:text-white">{slip.period}</span></Td>
                <Td className="font-mono text-xs">{inr(slip.gross)}</Td>
                <Td className="font-mono text-xs">{inr(slip.totalDeductions)}</Td>
                <Td className="font-mono text-xs font-bold text-ink-900 dark:text-white">{inr(slip.net)}</Td>
                <Td><StatusBadge status={slip.status} /></Td>
                <Td>{slip.paidOn ? formatDate(slip.paidOn) : '—'}</Td>
              </Tr>
            );
          })}
        </tbody>
      </Table>
    </SectionCard>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="People"
        title="My profile"
        subtitle="Your personal details, job information and everything COE3.0 knows about you."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              <Icon name="Pencil" size={15} /> Edit profile
            </Button>
            <Link to={`/people/${emp.id}`}>
              <Button size="sm" variant="secondary"><Icon name="Eye" size={15} /> Public view</Button>
            </Link>
          </>
        }
      />

      <div className="card overflow-hidden">
        <div className="relative h-36 bg-gradient-to-br from-brand-600 via-brand-500 to-accent-500 sm:h-44">
          <div className="mesh-panel absolute inset-0 opacity-40" />
          <div className="grid-lines absolute inset-0 opacity-30" />
          <div className="absolute right-4 top-4 flex gap-2">
            <Badge tone="neutral" className="!bg-white/15 !text-white !ring-white/20">{roleLabels[emp.role] || 'Employee'}</Badge>
            <StatusBadge status={emp.status} />
          </div>
        </div>
        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <Avatar name={emp.name} size="2xl" ring className="shadow-lift" />
              <div className="pb-1">
                <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink-900 dark:text-white">{emp.name}</h2>
                <p className="text-sm font-medium text-ink-500 dark:text-ink-400">{emp.designation} · {emp.department}</p>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] font-medium text-ink-500 dark:text-ink-400">
                  <span className="flex items-center gap-1"><Icon name="BadgeCheck" size={13} /> {emp.code}</span>
                  <span className="flex items-center gap-1"><Icon name="MapPin" size={13} /> {emp.location}</span>
                  <span className="flex items-center gap-1"><Icon name="Mail" size={13} /> {emp.email}</span>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pb-1">
              {(emp.tags || []).map((tag) => {
                return (
                  <Badge key={tag} tone="violet">{tag}</Badge>
                );
              })}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="surface p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Tenure</p>
              <p className="mt-1 text-lg font-bold text-ink-900 dark:text-white">{emp.tenureYears} yrs</p>
            </div>
            <div className="surface p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Attendance</p>
              <p className="mt-1 text-lg font-bold text-ink-900 dark:text-white">{data.attendance.rate}%</p>
            </div>
            <div className="surface p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Leave left</p>
              <p className="mt-1 text-lg font-bold text-ink-900 dark:text-white">{leaveTotal} days</p>
            </div>
            <div className="surface p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Direct reports</p>
              <p className="mt-1 text-lg font-bold text-ink-900 dark:text-white">{data.reports.length}</p>
            </div>
          </div>
        </div>
      </div>

      <Tabs value={tab} onChange={setTab} tabs={tabs} variant="underline" />

      {tab === 'overview' && renderOverview()}
      {tab === 'job' && renderJob()}
      {tab === 'attendance' && renderAttendance()}
      {tab === 'leave' && renderLeave()}
      {tab === 'documents' && renderDocuments()}
      {tab === 'payslips' && renderPayslips()}
    </div>
  );
}