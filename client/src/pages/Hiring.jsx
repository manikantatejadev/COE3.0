import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApi } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate, inr, todayISO } from '../lib/format.js';
import { chartColors } from '../lib/constants.js';
import { Icon } from '../lib/icons.jsx';
import { cn } from '../lib/utils.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Drawer from '../components/ui/Drawer.jsx';
import Modal from '../components/ui/Modal.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { SectionCard } from '../components/ui/Card.jsx';
import ChartCard, { ChartTooltip } from '../components/charts/ChartCard.jsx';
import Progress from '../components/ui/Progress.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import { Field, Input, Select, Textarea } from '../components/ui/Input.jsx';
import { DataState, StatGrid, StatusBadge, InfoRow } from '../components/common.jsx';
import Can from '../components/Can.jsx';

const stageTone = { Applied: 'neutral', Screening: 'info', Interview: 'brand', Offer: 'warning', Hired: 'success', Rejected: 'danger' };
const stageIcon = { Applied: 'FileText', Screening: 'Phone', Interview: 'Video', Offer: 'FileSignature', Hired: 'UserCheck', Rejected: 'UserX' };

function CandidateDrawer({ candidate, open, onClose, stages, onStage, busy }) {
  if (!candidate) return null;
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={candidate.name}
      subtitle={`${candidate.role} · ${candidate.department}`}
      footer={
        <>
          <Button variant="outline" size="sm" onClick={onClose}>Close</Button>
          <div className="flex items-center gap-2">
            <Select value={candidate.stage} onChange={(e) => onStage(candidate, e.target.value)} disabled={Boolean(busy)} className="h-9 w-40 text-xs">
              {stages.map((stage) => <option key={stage} value={stage}>{stage}</option>)}
            </Select>
          </div>
        </>
      }
    >
      <div className="flex items-center gap-4">
        <Avatar name={candidate.name} size="xl" />
        <div className="min-w-0">
          <p className="font-display text-xl font-bold text-ink-900 dark:text-white">{candidate.name}</p>
          <p className="text-sm text-ink-500 dark:text-ink-400">{candidate.role}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge status={candidate.stage} />
            <Badge tone="neutral">{candidate.source}</Badge>
            {candidate.rating > 0 && <Badge tone="warning"><Icon name="Star" size={11} /> {candidate.rating}</Badge>}
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {[
          ['Email', candidate.email, 'Mail'],
          ['Phone', candidate.phone || '—', 'Phone'],
          ['Experience', `${candidate.experience} years`, 'Briefcase'],
          ['Current company', candidate.currentCompany || '—', 'Building2'],
          ['Expected CTC', candidate.expectedCtc || '—', 'Wallet'],
          ['Applied on', formatDate(candidate.appliedOn), 'Calendar'],
          ['Location', candidate.location || '—', 'MapPin'],
          ['Hiring manager', candidate.hiringManager || '—', 'UserRound'],
        ].map(([label, value, icon]) => (
          <div key={label} className="surface flex items-start gap-3 p-3">
            <span className="icon-tile h-8 w-8 bg-white text-brand-500 dark:bg-white/10 dark:text-brand-300"><Icon name={icon} size={15} /></span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">{label}</p>
              <p className="truncate text-sm font-semibold text-ink-900 dark:text-white">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {candidate.skills?.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-ink-400">Skills</p>
          <div className="flex flex-wrap gap-2">
            {candidate.skills.map((skill) => <Badge key={skill} tone="brand">{skill}</Badge>)}
          </div>
        </div>
      )}

      {candidate.notes && (
        <div className="mt-5 rounded-xl bg-ink-50 p-4 text-sm text-ink-600 dark:bg-white/[0.04] dark:text-ink-300">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-ink-400">Recruiter notes</p>
          {candidate.notes}
        </div>
      )}

      <div className="mt-5 rounded-xl border border-dashed border-ink-200 p-4 dark:border-white/10">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-ink-400">Move stage</p>
        <div className="flex flex-wrap gap-2">
          {stages.filter((s) => s !== candidate.stage).map((stage) => (
            <button key={stage} disabled={Boolean(busy)} onClick={() => onStage(candidate, stage)} className="rounded-lg border border-ink-200 px-2.5 py-1.5 text-[11px] font-semibold text-ink-600 transition hover:border-brand-300 hover:text-brand-600 disabled:opacity-50 dark:border-white/10 dark:text-ink-300">
              {stage}
            </button>
          ))}
        </div>
      </div>
    </Drawer>
  );
}

export default function Hiring() {
  const { data, loading, error, refresh } = useApi('/hiring');
  const toast = useToast();
  const [tab, setTab] = useState('pipeline');
  const [selected, setSelected] = useState(null);
  const [stageFilter, setStageFilter] = useState('');
  const [reqFilter, setReqFilter] = useState('');
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(null);
  const [reqOpen, setReqOpen] = useState(false);
  const [candOpen, setCandOpen] = useState(false);
  const [feedbackFor, setFeedbackFor] = useState(null);
  const [saving, setSaving] = useState(false);
  const [reqForm, setReqForm] = useState({ title: '', department: 'Engineering', location: 'Bengaluru', headcount: 1, budget: '', targetDate: '', description: '' });
  const [candForm, setCandForm] = useState({ name: '', email: '', phone: '', requisitionId: '', source: 'LinkedIn', experience: 0, expectedCtc: '' });
  const [feedback, setFeedback] = useState({ rating: 4, recommendation: 'Yes', notes: '' });

  const stages = data?.stages || ['Applied', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected'];

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = search.toLowerCase();
    return data.allCandidates.filter((candidate) =>
      (!stageFilter || candidate.stage === stageFilter) &&
      (!reqFilter || candidate.requisitionId === reqFilter) &&
      (!q || [candidate.name, candidate.role, candidate.email, candidate.source].join(' ').toLowerCase().includes(q))
    );
  }, [data, stageFilter, reqFilter, search]);

  const moveStage = async (candidate, stage) => {
    setBusy(candidate.id);
    try {
      const result = await api.patch(`/hiring/candidates/${candidate.id}/stage`, { stage });
      toast.success(result.message || `Moved to ${stage}.`);
      setSelected((current) => (current?.id === candidate.id ? { ...current, stage } : current));
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not move the candidate.');
    } finally {
      setBusy(null);
    }
  };

  const createRequisition = async () => {
    setSaving(true);
    try {
      const result = await api.post('/hiring/requisitions', reqForm);
      toast.success(result.message || 'Requisition created.');
      setReqOpen(false);
      setReqForm({ title: '', department: 'Engineering', location: 'Bengaluru', headcount: 1, budget: '', targetDate: '', description: '' });
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not create the requisition.');
    } finally {
      setSaving(false);
    }
  };

  const createCandidate = async () => {
    setSaving(true);
    try {
      const result = await api.post('/hiring/candidates', candForm);
      toast.success(result.message || 'Candidate added.');
      setCandOpen(false);
      setCandForm({ name: '', email: '', phone: '', requisitionId: '', source: 'LinkedIn', experience: 0, expectedCtc: '' });
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not add the candidate.');
    } finally {
      setSaving(false);
    }
  };

  const offerDecision = async (offer, decision) => {
    setBusy(offer.id);
    try {
      const result = await api.post(`/hiring/offers/${offer.id}/decision`, { decision });
      toast.success(result.message || 'Offer updated.');
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not update the offer.');
    } finally {
      setBusy(null);
    }
  };

  const submitFeedback = async () => {
    setSaving(true);
    try {
      const result = await api.post(`/hiring/interviews/${feedbackFor.id}/feedback`, feedback);
      toast.success(result.message || 'Feedback submitted.');
      setFeedbackFor(null);
      setFeedback({ rating: 4, recommendation: 'Yes', notes: '' });
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not submit feedback.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || error) {
    return (
      <div>
        <PageHeader eyebrow="Talent" title="Hiring" />
        <DataState loading={loading} error={error} retry={refresh} />
      </div>
    );
  }

  const tabs = [
    { id: 'pipeline', label: 'Pipeline', icon: 'Columns3', count: data.allCandidates.length },
    { id: 'requisitions', label: 'Requisitions', icon: 'Briefcase', count: data.requisitions.length },
    { id: 'interviews', label: 'Interviews', icon: 'Video', count: data.interviews.length },
    { id: 'offers', label: 'Offers', icon: 'FileSignature', count: data.offers.length },
    { id: 'analytics', label: 'Analytics', icon: 'BarChart3' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Talent"
        title="Hiring"
        subtitle="Move candidates through a clear pipeline and keep every interview on track."
        actions={
          <Can module="Hiring" action="create">
            <>
              <Button variant="outline" size="sm" onClick={() => setCandOpen(true)}><Icon name="UserPlus" size={15} /> Add candidate</Button>
              <Button size="sm" onClick={() => setReqOpen(true)}><Icon name="Plus" size={15} /> New requisition</Button>
            </>
          </Can>
        }
      />

      <DataState loading={loading} error={error} retry={refresh}>
        <StatGrid
          stats={[
            { label: 'Open requisitions', value: data.stats.openRequisitions, hint: `${data.stats.openPositions} positions`, icon: 'Briefcase', tone: 'brand' },
            { label: 'Active candidates', value: data.stats.activeCandidates, hint: 'In the pipeline', icon: 'UsersRound', tone: 'sky' },
            { label: 'Interviews this week', value: data.stats.interviewsThisWeek, hint: 'Scheduled or completed', icon: 'Video', tone: 'violet' },
            { label: 'Offer acceptance', value: `${data.stats.offerAcceptance}%`, hint: `${data.stats.offersPending} offers pending`, icon: 'FileSignature', tone: 'emerald' },
          ]}
        />

        <Tabs value={tab} onChange={setTab} tabs={tabs} variant="underline" />

        {tab === 'pipeline' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
                <Icon name="Search" size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search candidates…" className="pl-9" />
              </div>
              <Select value={reqFilter} onChange={(e) => setReqFilter(e.target.value)} className="w-auto min-w-[190px]">
                <option value="">All requisitions</option>
                {data.requisitions.map((req) => <option key={req.id} value={req.id}>{req.title}</option>)}
              </Select>
              <Select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)} className="w-auto min-w-[150px]">
                <option value="">All stages</option>
                {stages.map((stage) => <option key={stage} value={stage}>{stage}</option>)}
              </Select>
              <span className="text-xs font-medium text-ink-400">{filtered.length} candidate(s)</span>
            </div>

            <div className="scrollbar-thin grid grid-flow-col auto-cols-[minmax(260px,1fr)] gap-4 overflow-x-auto pb-2">
              {stages.map((stage) => {
                const list = filtered.filter((c) => c.stage === stage);
                return (
                  <div key={stage} className="rounded-2xl border border-ink-100 bg-ink-50/50 p-3 dark:border-white/[0.06] dark:bg-white/[0.02]">
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={cn('flex h-6 w-6 items-center justify-center rounded-lg',
                          stage === 'Hired' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300' : stage === 'Rejected' ? 'bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300' : 'bg-brand-100 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300')}>
                          <Icon name={stageIcon[stage] || 'Circle'} size={13} />
                        </span>
                        <p className="text-xs font-bold text-ink-800 dark:text-ink-100">{stage}</p>
                      </div>
                      <Badge tone={stageTone[stage] || 'neutral'}>{list.length}</Badge>
                    </div>
                    <div className="space-y-2.5">
                      {list.length === 0 && <p className="rounded-xl border border-dashed border-ink-200 py-6 text-center text-[11px] text-ink-400 dark:border-white/10">No candidates</p>}
                      {list.map((candidate) => (
                        <button key={candidate.id} onClick={() => setSelected(candidate)} className="w-full rounded-xl border border-ink-100 bg-white p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md dark:border-white/[0.07] dark:bg-[#0d1424] dark:hover:border-brand-500/30">
                          <div className="flex items-center gap-2.5">
                            <Avatar name={candidate.name} size="sm" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-bold text-ink-900 dark:text-white">{candidate.name}</p>
                              <p className="truncate text-[10px] text-ink-400">{candidate.role}</p>
                            </div>
                          </div>
                          <div className="mt-2.5 flex items-center justify-between">
                            <span className="rounded-md bg-ink-50 px-1.5 py-0.5 text-[9px] font-semibold text-ink-500 dark:bg-white/[0.06] dark:text-ink-300">{candidate.source}</span>
                            <span className="flex items-center gap-1 text-[10px] font-semibold text-amber-500"><Icon name="Star" size={10} /> {candidate.rating || '—'}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'requisitions' && (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.requisitions.map((req) => {
              const fill = Math.round(((req.filled || 0) / Math.max(1, req.headcount || 1)) * 100);
              return (
                <div key={req.id} className="card card-hover p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-display text-base font-bold text-ink-900 dark:text-white">{req.title}</p>
                      <p className="text-[11px] text-ink-400">{req.department} · {req.location}</p>
                    </div>
                    <Badge tone={req.priority === 'High' ? 'danger' : req.priority === 'Medium' ? 'warning' : 'neutral'}>{req.priority}</Badge>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-ink-50 py-2 dark:bg-white/[0.04]"><p className="text-[10px] font-semibold uppercase text-ink-400">Openings</p><p className="text-sm font-bold text-ink-900 dark:text-white">{req.openings}</p></div>
                    <div className="rounded-lg bg-ink-50 py-2 dark:bg-white/[0.04]"><p className="text-[10px] font-semibold uppercase text-ink-400">Applicants</p><p className="text-sm font-bold text-ink-900 dark:text-white">{req.applicants}</p></div>
                    <div className="rounded-lg bg-ink-50 py-2 dark:bg-white/[0.04]"><p className="text-[10px] font-semibold uppercase text-ink-400">Filled</p><p className="text-sm font-bold text-ink-900 dark:text-white">{req.filled}</p></div>
                  </div>
                  <div className="mt-4">
                    <Progress value={fill} tone={fill >= 100 ? 'emerald' : 'brand'} showLabel label="Hiring progress" />
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] text-ink-500 dark:text-ink-400">
                    <span className="inline-flex items-center gap-1"><Icon name="UserRound" size={12} /> {req.hiringManager}</span>
                    <span className="inline-flex items-center gap-1"><Icon name="Wallet" size={12} /> {req.budget}</span>
                    <span className="inline-flex items-center gap-1"><Icon name="Calendar" size={12} /> {formatDate(req.targetDate)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'interviews' && (
          <SectionCard title="Interview schedule" subtitle="Upcoming rounds and feedback status" icon="Video" bodyClassName="p-0 sm:p-0">
            {data.interviews.length === 0 ? <EmptyState icon="Video" title="No interviews scheduled" /> : (
              <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
                {data.interviews.map((interview) => (
                  <div key={interview.id} className="flex flex-wrap items-center gap-4 px-5 py-4 sm:px-6">
                    <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                      <span className="text-[9px] font-bold uppercase">{new Date(interview.date).toLocaleDateString('en-IN', { month: 'short' })}</span>
                      <span className="text-sm font-bold leading-none">{new Date(interview.date).getDate()}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink-900 dark:text-white">{interview.candidate} <span className="font-normal text-ink-400">· {interview.round}</span></p>
                      <p className="text-[11px] text-ink-400">{interview.role} · {interview.time} · {interview.duration} min · {interview.mode}</p>
                    </div>
                    <div className="hidden text-right sm:block">
                      <p className="text-[10px] font-semibold uppercase text-ink-400">Panel</p>
                      <p className="text-xs text-ink-600 dark:text-ink-300">{interview.panel.join(', ')}</p>
                    </div>
                    <StatusBadge status={interview.status} />
                    <Button size="xs" variant="outline" onClick={() => setFeedbackFor(interview)}><Icon name="MessageSquarePlus" size={13} /> Feedback</Button>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        )}

        {tab === 'offers' && (
          <div className="grid gap-4 md:grid-cols-2">
            {data.offers.map((offer) => (
              <div key={offer.id} className="card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-base font-bold text-ink-900 dark:text-white">{offer.candidate}</p>
                    <p className="text-[11px] text-ink-400">{offer.role} · {offer.department}</p>
                  </div>
                  <StatusBadge status={offer.status} />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="surface p-3"><p className="text-[10px] font-semibold uppercase text-ink-400">CTC</p><p className="mt-0.5 font-mono text-sm font-bold text-ink-900 dark:text-white">{inr(offer.ctc, true)}</p></div>
                  <div className="surface p-3"><p className="text-[10px] font-semibold uppercase text-ink-400">Joining</p><p className="mt-0.5 text-sm font-bold text-ink-900 dark:text-white">{formatDate(offer.joiningDate)}</p></div>
                </div>
                <div className="mt-3 divide-y divide-ink-100 dark:divide-white/[0.06]">
                  <InfoRow label="Released on" value={formatDate(offer.releasedOn)} />
                  <InfoRow label="Expires on" value={formatDate(offer.expiresOn)} />
                  <InfoRow label="Approved by" value={offer.approvedBy} />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Can module="Hiring" action="approve">
                    <>
                      <Button size="xs" variant="outline" loading={busy === offer.id} onClick={() => offerDecision(offer, 'approve')}>Release</Button>
                      <Button size="xs" variant="success" loading={busy === offer.id} onClick={() => offerDecision(offer, 'accept')}>Mark accepted</Button>
                      <Button size="xs" variant="danger" loading={busy === offer.id} onClick={() => offerDecision(offer, 'reject')}>Decline</Button>
                    </>
                  </Can>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'analytics' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard title="Hiring funnel" subtitle="Candidates by stage" icon="Filter" height={280}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.funnel} layout="vertical" margin={{ top: 8, right: 24, left: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" horizontal={false} />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#909bb5' }} />
                  <YAxis type="category" dataKey="stage" axisLine={false} tickLine={false} tick={{ fill: '#909bb5' }} width={72} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="count" name="Candidates" radius={[0, 6, 6, 0]} maxBarSize={26}>
                    {data.funnel.map((entry) => <Cell key={entry.stage} fill={entry.color || chartColors.brand} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Source mix" subtitle="Where candidates come from" icon="Share2" height={280}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data.sources} dataKey="candidates" nameKey="source" innerRadius={58} outerRadius={92} paddingAngle={3}>
                    {data.sources.map((entry) => <Cell key={entry.source} fill={entry.color || chartColors.brand} />)}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {data.sources.map((source) => (
                  <div key={source.source} className="flex items-center gap-2 text-[11px]">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: source.color }} />
                    <span className="min-w-0 flex-1 truncate text-ink-500 dark:text-ink-400">{source.source}</span>
                    <span className="font-semibold text-ink-900 dark:text-white">{source.candidates}</span>
                  </div>
                ))}
              </div>
            </ChartCard>

            <SectionCard title="Hiring health" icon="Gauge" className="lg:col-span-2">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  ['Time to fill', `${data.stats.timeToFill} days`, 'Target 30 days', 'Timer', 'brand'],
                  ['Avg days to offer', `${data.stats.avgDaysToOffer} days`, 'From application', 'CalendarClock', 'sky'],
                  ['Offer acceptance', `${data.stats.offerAcceptance}%`, 'Rolling 90 days', 'ThumbsUp', 'emerald'],
                  ['Offers pending', data.stats.offersPending, 'Awaiting candidate', 'Hourglass', 'amber'],
                ].map(([label, value, hint, icon, tone]) => (
                  <div key={label} className="surface p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">{label}</p>
                      <Icon name={icon} size={15} className="text-ink-400" />
                    </div>
                    <p className="mt-2 font-display text-xl font-bold text-ink-900 dark:text-white">{value}</p>
                    <p className="text-[11px] text-ink-400">{hint}</p>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        )}
      </DataState>

      <CandidateDrawer candidate={selected} open={Boolean(selected)} onClose={() => setSelected(null)} stages={stages} onStage={moveStage} busy={busy} />

      <Modal
        open={reqOpen}
        onClose={() => setReqOpen(false)}
        title="New requisition"
        subtitle="Open a role and start building the pipeline."
        footer={<><Button variant="outline" onClick={() => setReqOpen(false)}>Cancel</Button><Button loading={saving} onClick={createRequisition} disabled={!reqForm.title}>Create requisition</Button></>}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Role title" required className="sm:col-span-2"><Input value={reqForm.title} onChange={(e) => setReqForm({ ...reqForm, title: e.target.value })} placeholder="e.g. Staff Backend Engineer" /></Field>
          <Field label="Department"><Select value={reqForm.department} onChange={(e) => setReqForm({ ...reqForm, department: e.target.value })}>{['Engineering', 'Design', 'Data', 'People', 'Finance', 'Sales', 'Marketing', 'Operations'].map((d) => <option key={d}>{d}</option>)}</Select></Field>
          <Field label="Location"><Select value={reqForm.location} onChange={(e) => setReqForm({ ...reqForm, location: e.target.value })}>{['Bengaluru', 'Mumbai', 'Pune', 'Hyderabad', 'Chennai', 'Remote'].map((l) => <option key={l}>{l}</option>)}</Select></Field>
          <Field label="Headcount"><Input type="number" min="1" value={reqForm.headcount} onChange={(e) => setReqForm({ ...reqForm, headcount: e.target.value })} /></Field>
          <Field label="Budget"><Input value={reqForm.budget} onChange={(e) => setReqForm({ ...reqForm, budget: e.target.value })} placeholder="₹24–30 LPA" /></Field>
          <Field label="Target date"><Input type="date" value={reqForm.targetDate} onChange={(e) => setReqForm({ ...reqForm, targetDate: e.target.value })} /></Field>
          <Field label="Description" className="sm:col-span-2"><Textarea rows={3} value={reqForm.description} onChange={(e) => setReqForm({ ...reqForm, description: e.target.value })} placeholder="What will this person own?" /></Field>
        </div>
      </Modal>

      <Modal
        open={candOpen}
        onClose={() => setCandOpen(false)}
        title="Add candidate"
        subtitle="Drop a new applicant into the pipeline."
        footer={<><Button variant="outline" onClick={() => setCandOpen(false)}>Cancel</Button><Button loading={saving} onClick={createCandidate} disabled={!candForm.name || !candForm.email || !candForm.requisitionId}>Add candidate</Button></>}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" required><Input value={candForm.name} onChange={(e) => setCandForm({ ...candForm, name: e.target.value })} placeholder="Candidate name" /></Field>
          <Field label="Email" required><Input type="email" value={candForm.email} onChange={(e) => setCandForm({ ...candForm, email: e.target.value })} placeholder="name@email.com" /></Field>
          <Field label="Phone"><Input value={candForm.phone} onChange={(e) => setCandForm({ ...candForm, phone: e.target.value })} placeholder="+91 …" /></Field>
          <Field label="Requisition" required>
            <Select value={candForm.requisitionId} onChange={(e) => setCandForm({ ...candForm, requisitionId: e.target.value })}>
              <option value="">Select a role</option>
              {data.requisitions.map((req) => <option key={req.id} value={req.id}>{req.title}</option>)}
            </Select>
          </Field>
          <Field label="Source"><Select value={candForm.source} onChange={(e) => setCandForm({ ...candForm, source: e.target.value })}>{['LinkedIn', 'Referral', 'Careers page', 'Agency', 'Campus'].map((s) => <option key={s}>{s}</option>)}</Select></Field>
          <Field label="Experience (years)"><Input type="number" min="0" value={candForm.experience} onChange={(e) => setCandForm({ ...candForm, experience: e.target.value })} /></Field>
          <Field label="Expected CTC"><Input value={candForm.expectedCtc} onChange={(e) => setCandForm({ ...candForm, expectedCtc: e.target.value })} placeholder="₹28 LPA" /></Field>
        </div>
      </Modal>

      <Modal
        open={Boolean(feedbackFor)}
        onClose={() => setFeedbackFor(null)}
        title="Interview feedback"
        subtitle={feedbackFor ? `${feedbackFor.candidate} · ${feedbackFor.round}` : ''}
        footer={<><Button variant="outline" onClick={() => setFeedbackFor(null)}>Cancel</Button><Button loading={saving} onClick={submitFeedback}>Submit feedback</Button></>}
      >
        <div className="space-y-4">
          <Field label="Rating">
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((value) => (
                <button key={value} onClick={() => setFeedback({ ...feedback, rating: value })} className={cn('flex h-10 w-10 items-center justify-center rounded-xl border text-sm font-bold transition', feedback.rating === value ? 'border-brand-400 bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300' : 'border-ink-200 text-ink-400 dark:border-white/10')}>{value}</button>
              ))}
            </div>
          </Field>
          <Field label="Recommendation">
            <Select value={feedback.recommendation} onChange={(e) => setFeedback({ ...feedback, recommendation: e.target.value })}>
              {['Strong yes', 'Yes', 'Neutral', 'No', 'Strong no'].map((option) => <option key={option}>{option}</option>)}
            </Select>
          </Field>
          <Field label="Notes"><Textarea rows={4} value={feedback.notes} onChange={(e) => setFeedback({ ...feedback, notes: e.target.value })} placeholder="Strengths, concerns and next steps…" /></Field>
        </div>
      </Modal>
    </div>
  );
}
