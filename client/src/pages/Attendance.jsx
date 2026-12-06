import { useEffect, useMemo, useState } from 'react';
import { useApi } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate, formatTime, percent } from '../lib/format.js';
import { Icon } from '../lib/icons.jsx';
import { cn } from '../lib/utils.js';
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
import { DataState, StatGrid, StatusBadge, InfoRow } from '../components/common.jsx';

const statusCell = {
  Present: 'bg-emerald-500/90 text-white',
  Late: 'bg-amber-500/90 text-white',
  WFH: 'bg-sky-500/90 text-white',
  'On Leave': 'bg-violet-500/90 text-white',
  Absent: 'bg-rose-500/90 text-white',
  'Half Day': 'bg-teal-500/90 text-white',
};

const pad = (n) => String(n).padStart(2, '0');

function TeamAttendance() {
  const { data, loading, error, refresh } = useApi('/attendance/team');
  if (loading || error) return <DataState loading={loading} error={error} retry={refresh} />;
  return (
    <div className="space-y-6">
      <StatGrid
        stats={[
          { label: 'Present today', value: data.summary.present, hint: `of ${data.summary.total}`, icon: 'UserCheck', tone: 'emerald' },
          { label: 'On leave', value: data.summary.onLeave, hint: 'Approved leave', icon: 'Palmtree', tone: 'violet' },
          { label: 'Absent', value: data.summary.absent, hint: 'No log today', icon: 'UserX', tone: 'rose' },
          { label: 'Exceptions', value: data.exceptions.length, hint: 'Last 20 records', icon: 'TriangleAlert', tone: 'amber' },
        ]}
      />
      <SectionCard title="Team attendance" subtitle={`Live status for ${data.date}`} icon="UsersRound" bodyClassName="p-0 sm:p-0">
        <Table minWidth="min-w-[820px]">
          <thead><tr><Th>Team member</Th><Th>Today</Th><Th>Presence</Th><Th>First in</Th><Th>Last out</Th><Th>Hours</Th><Th>Leave left</Th></tr></thead>
          <tbody>
            {data.team.map((person) => {
              const leave = (person.leave || []).reduce((sum, balance) => sum + balance.available, 0);
              return (
                <Tr key={person.id}>
                  <Td><div className="flex items-center gap-2.5"><Avatar name={person.name} size="sm" /><div><p className="font-semibold text-ink-900 dark:text-white">{person.name}</p><p className="text-[10px] text-ink-400">{person.designation}</p></div></div></Td>
                  <Td>{person.today ? <StatusBadge status={person.today.status} /> : <Badge tone="neutral">No log</Badge>}</Td>
                  <Td><span className="text-xs font-medium text-ink-600 dark:text-ink-300">{person.presence?.state || '—'}</span></Td>
                  <Td className="font-mono text-xs">{person.today?.firstIn || '—'}</Td>
                  <Td className="font-mono text-xs">{person.today?.lastOut || '—'}</Td>
                  <Td className="font-mono text-xs">{person.today?.hours || 0}h</Td>
                  <Td className="text-xs font-semibold">{leave} days</Td>
                </Tr>
              );
            })}
          </tbody>
        </Table>
      </SectionCard>
      <SectionCard title="Recent exceptions" subtitle="Late arrivals, absences and half days" icon="TriangleAlert" bodyClassName="p-0 sm:p-0">
        {data.exceptions.length === 0 ? <EmptyState icon="ShieldCheck" title="No exceptions" description="Everyone has been on time." /> : (
          <Table>
            <thead><tr><Th>Employee</Th><Th>Date</Th><Th>Status</Th><Th>Shift</Th><Th>Note</Th></tr></thead>
            <tbody>{data.exceptions.map((item) => (
              <Tr key={item.id}><Td className="font-semibold text-ink-900 dark:text-white">{data.team.find((person) => person.id === item.employeeId)?.name || item.employeeId}</Td><Td>{formatDate(item.date)}</Td><Td><StatusBadge status={item.status} /></Td><Td className="text-xs">{item.shift}</Td><Td className="text-xs text-ink-400">{item.note || '—'}</Td></Tr>
            ))}</tbody>
          </Table>
        )}
      </SectionCard>
    </div>
  );
}

export default function Attendance() {
  const { data, loading, error, refresh } = useApi('/attendance');
  const toast = useToast();
  const [tab, setTab] = useState('me');
  const [now, setNow] = useState(new Date());
  const [clockBusy, setClockBusy] = useState(false);
  const [requestOpen, setRequestOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ date: new Date().toISOString().slice(0, 10), type: 'Missed punch', reason: '', requestedIn: '09:00', requestedOut: '18:00' });

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const calendar = useMemo(() => {
    if (!data) return { cells: [], monthName: '' };
    const date = new Date();
    const year = date.getFullYear();
    const month = date.getMonth();
    const byDate = Object.fromEntries((data.monthly.current || []).map((log) => [log.date, log]));
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i += 1) cells.push(null);
    for (let day = 1; day <= daysInMonth; day += 1) {
      const key = `${year}-${pad(month + 1)}-${pad(day)}`;
      cells.push({ day, key, log: byDate[key] || null, weekend: [0, 6].includes(new Date(year, month, day).getDay()) });
    }
    return { cells, monthName: date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) };
  }, [data]);

  if (loading || error) {
    return (
      <div>
        <PageHeader eyebrow="Time & Work" title="Attendance" />
        <DataState loading={loading} error={error} retry={refresh} />
      </div>
    );
  }

  const clock = data.clock || {};
  const isClockedIn = Boolean(clock.clockIn && !clock.clockOut);
  const summary = data.summary;

  const toggleClock = async () => {
    setClockBusy(true);
    const action = isClockedIn ? 'clock-out' : 'clock-in';
    try {
      const result = await api.post(`/attendance/${action}`);
      toast.success(result.message);
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not update your clock.');
    } finally {
      setClockBusy(false);
    }
  };

  const submitRequest = async () => {
    setSaving(true);
    try {
      const result = await api.post('/attendance/requests', form);
      toast.success(result.message || 'Regularization request submitted.');
      setRequestOpen(false);
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not submit the request.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Time & Work"
        title="Attendance"
        subtitle="Clock in, track your month and keep your attendance records clean."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setRequestOpen(true)}><Icon name="FilePen" size={15} /> Regularize</Button>
            <Button size="sm" variant={isClockedIn ? 'danger' : 'primary'} loading={clockBusy} onClick={toggleClock}>
              <Icon name={isClockedIn ? 'LogOut' : 'LogIn'} size={15} /> {isClockedIn ? 'Clock out' : 'Clock in'}
            </Button>
          </>
        }
      />

      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'me', label: 'My attendance', icon: 'CalendarCheck2' }, { id: 'team', label: 'Team attendance', icon: 'UsersRound' }]} />

      {tab === 'team' ? (
        <TeamAttendance />
      ) : (
        <>
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="card relative overflow-hidden p-6 lg:col-span-1">
              <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-brand-500/10 blur-3xl" />
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-400">Live clock</p>
                <Badge tone={isClockedIn ? 'success' : 'neutral'} dot pulse={isClockedIn}>{isClockedIn ? 'Working' : clock.clockOut ? 'Clocked out' : 'Not clocked in'}</Badge>
              </div>
              <p className="mt-2 font-mono text-4xl font-semibold tracking-tight text-ink-900 dark:text-white">{now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}</p>
              <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">{formatDate(now, { weekday: 'long', day: '2-digit', month: 'long' })}</p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="surface p-3"><p className="text-[10px] font-semibold uppercase text-ink-400">First in</p><p className="mt-1 font-mono text-sm font-bold text-ink-900 dark:text-white">{clock.clockIn ? formatTime(clock.clockIn) : '—'}</p></div>
                <div className="surface p-3"><p className="text-[10px] font-semibold uppercase text-ink-400">Last out</p><p className="mt-1 font-mono text-sm font-bold text-ink-900 dark:text-white">{clock.clockOut ? formatTime(clock.clockOut) : '—'}</p></div>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs"><span className="text-ink-500 dark:text-ink-400">Shift</span><span className="font-semibold text-ink-800 dark:text-ink-100">{data.employee.shift}</span></div>
              <div className="mt-1 flex items-center justify-between text-xs"><span className="text-ink-500 dark:text-ink-400">Work mode</span><span className="font-semibold text-ink-800 dark:text-ink-100">{data.employee.workMode}</span></div>
            </div>

            <div className="card p-6 lg:col-span-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-400">Monthly overview</p>
                  <p className="mt-1 font-display text-lg font-bold text-ink-900 dark:text-white">{calendar.monthName}</p>
                </div>
                <div className="flex items-center gap-3">
                  <CircularProgress value={summary.attendanceRate} size={64} stroke={6} sublabel="rate" />
                  <div className="hidden text-right sm:block">
                    <p className="text-xs font-semibold text-ink-700 dark:text-ink-200">{summary.workedDays} worked</p>
                    <p className="text-[11px] text-ink-400">{summary.totalHours}h total</p>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-7 gap-1.5">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => <p key={day} className="pb-1 text-center text-[10px] font-bold uppercase tracking-wide text-ink-400">{day}</p>)}
                {calendar.cells.map((cell, index) => {
                  if (!cell) return <span key={`blank-${index}`} />;
                  const log = cell.log;
                  return (
                    <div
                      key={cell.key}
                      title={log ? `${cell.key} · ${log.status} · ${log.hours}h` : `${cell.key} · No record`}
                      className={cn(
                        'flex aspect-square flex-col items-center justify-center rounded-lg text-[10px] font-semibold transition',
                        log ? statusCell[log.status] || 'bg-ink-200 text-ink-600' : cell.weekend ? 'bg-ink-50 text-ink-300 dark:bg-white/[0.02]' : 'bg-ink-100/60 text-ink-400 dark:bg-white/[0.05]'
                      )}
                    >
                      <span>{cell.day}</span>
                      {log && <span className="mt-0.5 text-[8px] opacity-80">{log.hours}h</span>}
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3 text-[10px] font-medium text-ink-400">
                {['Present', 'Late', 'WFH', 'On Leave', 'Absent', 'Half Day'].map((status) => (
                  <span key={status} className="flex items-center gap-1.5"><span className={cn('h-2 w-2 rounded-full', statusCell[status])} /> {status}</span>
                ))}
              </div>
            </div>
          </div>

          <StatGrid
            stats={[
              { label: 'Present', value: summary.present, hint: `${summary.workedDays} worked days`, icon: 'UserCheck', tone: 'emerald' },
              { label: 'Late', value: summary.late, hint: 'This month', icon: 'Clock', tone: 'amber' },
              { label: 'WFH', value: summary.wfh, hint: 'Remote days', icon: 'Laptop', tone: 'sky' },
              { label: 'On leave', value: summary.onLeave, hint: `${summary.absent} absent`, icon: 'Palmtree', tone: 'violet' },
            ]}
          />

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <SectionCard title="Attendance log" subtitle="Most recent records" icon="List" bodyClassName="p-0 sm:p-0">
                <Table minWidth="min-w-[760px]">
                  <thead><tr><Th>Date</Th><Th>Status</Th><Th>First in</Th><Th>Last out</Th><Th>Hours</Th><Th>Break</Th><Th>Source</Th></tr></thead>
                  <tbody>
                    {data.logs.map((log) => (
                      <Tr key={log.id}>
                        <Td><span className="font-semibold text-ink-900 dark:text-white">{formatDate(log.date)}</span><span className="ml-2 text-[10px] text-ink-400">{log.day}</span></Td>
                        <Td><StatusBadge status={log.status} /></Td>
                        <Td className="font-mono text-xs">{log.firstIn || '—'}</Td>
                        <Td className="font-mono text-xs">{log.lastOut || '—'}</Td>
                        <Td className="font-mono text-xs font-semibold">{log.hours || 0}h</Td>
                        <Td className="text-xs">{log.breakMinutes}m</Td>
                        <Td className="text-xs">{log.source}</Td>
                      </Tr>
                    ))}
                  </tbody>
                </Table>
              </SectionCard>
            </div>
            <div className="space-y-6">
              <SectionCard title="Regularization" subtitle="Requests you have raised" icon="FilePen">
                {data.requests.length === 0 ? (
                  <div className="py-4 text-center">
                    <p className="text-xs text-ink-400">No requests this month.</p>
                    <Button size="xs" variant="outline" className="mt-3" onClick={() => setRequestOpen(true)}>Raise a request</Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {data.requests.map((request) => (
                      <div key={request.id} className="rounded-xl border border-ink-100 p-3 dark:border-white/[0.07]">
                        <div className="flex items-center justify-between"><p className="text-xs font-semibold text-ink-900 dark:text-white">{request.type}</p><StatusBadge status={request.status} /></div>
                        <p className="mt-1 text-[10px] text-ink-400">{formatDate(request.date)} · {request.requestedIn}–{request.requestedOut}</p>
                      </div>
                    ))}
                  </div>
                )}
              </SectionCard>
              <SectionCard title="Holidays" icon="CalendarDays">
                <div className="space-y-2.5">
                  {data.holidays.map((holiday) => (
                    <div key={holiday.date} className="flex items-center gap-3">
                      <span className="flex h-9 w-9 flex-col items-center justify-center rounded-lg bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
                        <span className="text-[9px] font-bold uppercase">{new Date(holiday.date).toLocaleDateString('en-IN', { month: 'short' })}</span>
                        <span className="text-xs font-bold leading-none">{new Date(holiday.date).getDate()}</span>
                      </span>
                      <div className="min-w-0"><p className="truncate text-xs font-semibold text-ink-900 dark:text-white">{holiday.name}</p><p className="text-[10px] text-ink-400">{holiday.type}</p></div>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <SectionCard title="Attendance policy" icon="ShieldCheck">
              <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
                <InfoRow label="Workweek" value={data.policy.workweek} />
                <InfoRow label="Weekly hours" value={`${data.policy.weeklyHours}h`} />
                <InfoRow label="Daily hours" value={`${data.policy.dailyHours}h`} />
                <InfoRow label="Grace period" value={`${data.policy.graceMinutes} min`} />
                <InfoRow label="Rounding" value={data.policy.rounding} />
                <InfoRow label="Break rule" value={data.policy.breakRule} />
                <InfoRow label="Overtime" value={data.policy.overtime} />
                <InfoRow label="Remote clock-in" value={data.policy.remoteClockIn} />
              </div>
            </SectionCard>
            <SectionCard title="Shift roster" icon="Clock">
              <Table>
                <thead><tr><Th>Shift</Th><Th>Timing</Th><Th>Break</Th><Th>Grace</Th></tr></thead>
                <tbody>
                  {data.shifts.map((shift) => (
                    <Tr key={shift.id}>
                      <Td><span className="flex items-center gap-2 font-semibold text-ink-900 dark:text-white"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: shift.color }} />{shift.name}</span></Td>
                      <Td className="font-mono text-xs">{shift.start}–{shift.end}</Td>
                      <Td className="text-xs">{shift.breakMinutes}m</Td>
                      <Td className="text-xs">{shift.graceMinutes}m</Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </SectionCard>
          </div>
        </>
      )}

      <Modal
        open={requestOpen}
        onClose={() => setRequestOpen(false)}
        title="Regularization request"
        subtitle="Fix a missing or incorrect attendance record."
        footer={<><Button variant="outline" onClick={() => setRequestOpen(false)}>Cancel</Button><Button loading={saving} onClick={submitRequest}>Submit request</Button></>}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Date" required><Input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} /></Field>
          <Field label="Request type" required>
            <Select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
              <option>Missed punch</option><option>Work from home</option><option>On duty</option><option>Late arrival</option><option>Early departure</option>
            </Select>
          </Field>
          <Field label="Requested in"><Input type="time" value={form.requestedIn} onChange={(event) => setForm({ ...form, requestedIn: event.target.value })} /></Field>
          <Field label="Requested out"><Input type="time" value={form.requestedOut} onChange={(event) => setForm({ ...form, requestedOut: event.target.value })} /></Field>
          <Field label="Reason" className="sm:col-span-2"><Textarea value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value })} placeholder="Explain what needs to be corrected…" /></Field>
        </div>
      </Modal>
    </div>
  );
}
