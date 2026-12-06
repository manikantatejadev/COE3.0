import { useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useApi } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate, todayISO } from '../lib/format.js';
import { Icon } from '../lib/icons.jsx';
import { cn } from '../lib/utils.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Drawer from '../components/ui/Drawer.jsx';
import Modal from '../components/ui/Modal.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { SectionCard } from '../components/ui/Card.jsx';
import Progress, { CircularProgress } from '../components/ui/Progress.jsx';
import ChartCard, { ChartTooltip } from '../components/charts/ChartCard.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import { Field, Input, Select, Textarea } from '../components/ui/Input.jsx';
import { DataState, StatGrid, StatusBadge, InfoRow } from '../components/common.jsx';
import Can from '../components/Can.jsx';

function GoalCard({ goal, onUpdate }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-display text-sm font-bold text-ink-900 dark:text-white">{goal.title}</p>
            <Badge tone={goal.status === 'At risk' ? 'danger' : 'success'}>{goal.status}</Badge>
          </div>
          <p className="mt-0.5 text-[11px] text-ink-400">{goal.owner} · {goal.category} · {goal.weight}% weight</p>
        </div>
        <CircularProgress value={goal.progress} size={52} label={`${goal.progress}%`} />
      </div>

      <div className="mt-3">
        <Progress value={goal.progress} tone={goal.status === 'At risk' ? 'rose' : 'brand'} size="sm" />
      </div>

      {goal.alignment && goal.alignment !== '—' && (
        <p className="mt-2 inline-flex items-center gap-1 text-[10px] text-ink-400"><Icon name="Link2" size={11} /> {goal.alignment}</p>
      )}

      <div className="mt-3 space-y-2">
        {goal.keyResults?.map((kr) => (
          <div key={kr.id} className="rounded-lg bg-ink-50/70 px-3 py-2 dark:bg-white/[0.03]">
            <div className="flex items-center justify-between gap-2">
              <p className="min-w-0 truncate text-[11px] font-medium text-ink-700 dark:text-ink-200">{kr.title}</p>
              <span className="shrink-0 text-[10px] font-semibold text-ink-500">{kr.current} / {kr.target}</span>
            </div>
            <Progress value={kr.progress} tone={kr.progress >= 70 ? 'emerald' : kr.progress >= 40 ? 'amber' : 'rose'} size="sm" className="mt-1.5" />
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between">
        <span className="text-[10px] text-ink-400">Due {formatDate(goal.due)}</span>
        <Button size="xs" variant="outline" onClick={() => setOpen(true)}><Icon name="TrendingUp" size={12} /> Update</Button>
      </div>

      <ProgressModal goal={goal} open={open} onClose={() => setOpen(false)} onUpdate={onUpdate} />
    </div>
  );
}

function ProgressModal({ goal, open, onClose, onUpdate }) {
  const [progress, setProgress] = useState(goal.progress);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      await onUpdate(goal, { progress });
      onClose();
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal open={open} onClose={onClose} title="Update progress" subtitle={goal.title} footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button loading={busy} onClick={save}>Save progress</Button></>}>
      <div className="space-y-5">
        <div className="flex items-center justify-center"><CircularProgress value={progress} size={110} stroke={10} label={`${progress}%`} sublabel="Complete" /></div>
        <input type="range" min="0" max="100" value={progress} onChange={(e) => setProgress(Number(e.target.value))} className="w-full accent-brand-600" />
        <div className="flex flex-wrap gap-2">
          {[0, 25, 50, 75, 100].map((value) => (
            <button key={value} onClick={() => setProgress(value)} className="rounded-lg border border-ink-200 px-2.5 py-1 text-[11px] font-semibold text-ink-500 hover:border-brand-300 hover:text-brand-600 dark:border-white/10 dark:text-ink-300">{value}%</button>
          ))}
        </div>
      </div>
    </Modal>
  );
}

export default function Performance() {
  const { data, loading, error, refresh } = useApi('/performance');
  const toast = useToast();
  const [tab, setTab] = useState('goals');
  const [goalOpen, setGoalOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [reviewFor, setReviewFor] = useState(null);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(null);
  const [goalForm, setGoalForm] = useState({ title: '', category: 'Team OKR', weight: 20, due: todayISO(), keyResults: [{ title: '', target: '100%', current: '0%' }] });
  const [feedbackForm, setFeedbackForm] = useState({ toId: '', type: 'Praise', message: '' });
  const [reviewForm, setReviewForm] = useState({ rating: 4, note: '' });

  const updateGoal = async (goal, payload) => {
    try {
      const result = await api.post(`/performance/goals/${goal.id}/progress`, payload);
      toast.success(result.message || 'Progress updated.');
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not update progress.');
    }
  };

  const createGoal = async () => {
    setSaving(true);
    try {
      const result = await api.post('/performance/goals', goalForm);
      toast.success(result.message || 'Goal created.');
      setGoalOpen(false);
      setGoalForm({ title: '', category: 'Team OKR', weight: 20, due: todayISO(), keyResults: [{ title: '', target: '100%', current: '0%' }] });
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not create the goal.');
    } finally {
      setSaving(false);
    }
  };

  const sendFeedback = async () => {
    setSaving(true);
    try {
      const result = await api.post('/performance/feedback', feedbackForm);
      toast.success(result.message || 'Feedback shared.');
      setFeedbackOpen(false);
      setFeedbackForm({ toId: '', type: 'Praise', message: '' });
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not share feedback.');
    } finally {
      setSaving(false);
    }
  };

  const completeReview = async (review) => {
    setBusy(review.id);
    try {
      const result = await api.post(`/performance/reviews/${review.id}/decision`, { decision: 'complete', rating: reviewForm.rating, note: reviewForm.note });
      toast.success(result.message || 'Review completed.');
      setReviewFor(null);
      setReviewForm({ rating: 4, note: '' });
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not complete the review.');
    } finally {
      setBusy(null);
    }
  };

  if (loading || error) {
    return (
      <div>
        <PageHeader eyebrow="Talent" title="Performance" />
        <DataState loading={loading} error={error} retry={refresh} />
      </div>
    );
  }

  const myGoals = data.goals;
  const teamGoals = data.teamGoals.filter((g) => !myGoals.find((m) => m.id === g.id));
  const activeCycle = data.cycles.find((c) => c.status === 'Active') || data.cycles[0];

  const tabs = [
    { id: 'goals', label: 'Goals & OKRs', icon: 'Target', count: myGoals.length + teamGoals.length },
    { id: 'reviews', label: 'Reviews', icon: 'ClipboardCheck', count: data.reviews.length },
    { id: 'feedback', label: 'Feedback', icon: 'MessageSquareHeart', count: data.feedback.length },
    { id: 'cycles', label: 'Cycles', icon: 'RefreshCw', count: data.cycles.length },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Talent"
        title="Performance"
        subtitle="Set clear goals, share honest feedback and run fair review cycles."
        actions={
          <Can module="Performance" action="create">
            <>
              <Button variant="outline" size="sm" onClick={() => setFeedbackOpen(true)}><Icon name="MessageSquareHeart" size={15} /> Give feedback</Button>
              <Button size="sm" onClick={() => setGoalOpen(true)}><Icon name="Plus" size={15} /> New goal</Button>
            </>
          </Can>
        }
      />

      <DataState loading={loading} error={error} retry={refresh}>
        <StatGrid
          stats={[
            { label: 'Active goals', value: data.stats.goalsActive, hint: `${data.stats.onTrack} on track`, icon: 'Target', tone: 'brand' },
            { label: 'At risk', value: data.stats.atRisk, hint: 'Needs attention', icon: 'TriangleAlert', tone: 'rose' },
            { label: 'Reviews pending', value: data.stats.reviewsPending, hint: 'Across open cycle', icon: 'ClipboardCheck', tone: 'amber' },
            { label: 'Average rating', value: data.stats.avgRating, hint: `Cycle ${data.stats.cycleCompletion}% complete`, icon: 'Star', tone: 'emerald' },
          ]}
        />

        <Tabs value={tab} onChange={setTab} tabs={tabs} variant="underline" />

        {tab === 'goals' && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <SectionCard title="My goals" subtitle="Your objectives for this cycle" icon="Target" action={<Can module="Performance" action="create"><Button size="xs" variant="outline" onClick={() => setGoalOpen(true)}><Icon name="Plus" size={12} /> Add</Button></Can>}>
                {myGoals.length === 0 ? (
                  <EmptyState icon="Target" title="No personal goals yet" description="Create your first goal to start tracking progress." action={<Can module="Performance" action="create"><Button size="sm" onClick={() => setGoalOpen(true)}>Create a goal</Button></Can>} />
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {myGoals.map((goal) => <GoalCard key={goal.id} goal={goal} onUpdate={updateGoal} />)}
                  </div>
                )}
              </SectionCard>

              <SectionCard title="Team goals" subtitle="What the wider team is working towards" icon="UsersRound">
                {teamGoals.length === 0 ? <EmptyState icon="UsersRound" title="No team goals" description="Team objectives will appear here." /> : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {teamGoals.slice(0, 6).map((goal) => <GoalCard key={goal.id} goal={goal} onUpdate={updateGoal} />)}
                  </div>
                )}
              </SectionCard>
            </div>

            <div className="space-y-6">
              <SectionCard title="Rating distribution" subtitle="Latest closed cycle" icon="BarChart3">
                <div className="h-[190px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={data.stats.ratings} dataKey="count" nameKey="rating" innerRadius={46} outerRadius={76} paddingAngle={3}>
                        {data.stats.ratings.map((entry) => <Cell key={entry.rating} fill={entry.color} />)}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-2 space-y-1.5">
                  {data.stats.ratings.map((rating) => (
                    <div key={rating.rating} className="flex items-center gap-2 text-[11px]">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: rating.color }} />
                      <span className="min-w-0 flex-1 truncate text-ink-500 dark:text-ink-400">{rating.rating}</span>
                      <span className="font-semibold text-ink-900 dark:text-white">{rating.count}</span>
                    </div>
                  ))}
                </div>
              </SectionCard>

              <SectionCard title="Active cycle" subtitle={activeCycle?.name} icon="RefreshCw" action={<Badge tone="warning">{activeCycle?.status}</Badge>}>
                <div className="mb-4 flex items-center justify-between">
                  <div><p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Completion</p><p className="font-display text-2xl font-bold text-ink-900 dark:text-white">{activeCycle?.completion}%</p></div>
                  <CircularProgress value={activeCycle?.completion || 0} size={56} />
                </div>
                <div className="space-y-2.5">
                  {activeCycle?.phases.map((phase) => (
                    <div key={phase.name} className="flex items-center gap-2.5">
                      <span className={cn('flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold',
                        phase.status === 'done' ? 'bg-emerald-500 text-white' : phase.status === 'active' ? 'bg-brand-500 text-white' : 'bg-ink-100 text-ink-400 dark:bg-white/10')}>
                        {phase.status === 'done' ? <Icon name="Check" size={10} /> : '•'}
                      </span>
                      <span className={cn('flex-1 text-[11px] font-medium', phase.status === 'pending' ? 'text-ink-400' : 'text-ink-800 dark:text-ink-100')}>{phase.name}</span>
                      <span className="text-[10px] text-ink-400">{formatDate(phase.due)}</span>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </div>
          </div>
        )}

        {tab === 'reviews' && (
          <SectionCard title="Review cycle" subtitle={activeCycle?.name} icon="ClipboardCheck" bodyClassName="p-0 sm:p-0">
            {data.reviews.length === 0 ? <EmptyState icon="ClipboardCheck" title="No reviews" /> : (
              <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
                {data.reviews.map((review) => (
                  <div key={review.id} className="flex flex-wrap items-center gap-4 px-5 py-4 sm:px-6">
                    <Avatar name={review.employee} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink-900 dark:text-white">{review.employee}</p>
                      <p className="text-[11px] text-ink-400">Manager {review.manager} · due {formatDate(review.due)}</p>
                    </div>
                    <div className="hidden gap-4 sm:flex">
                      <div className="text-center"><p className="text-[9px] font-bold uppercase text-ink-400">Self</p><StatusBadge status={review.selfStatus} /></div>
                      <div className="text-center"><p className="text-[9px] font-bold uppercase text-ink-400">Manager</p><StatusBadge status={review.managerStatus} /></div>
                      <div className="text-center"><p className="text-[9px] font-bold uppercase text-ink-400">Peers</p><Badge tone="neutral">{review.peerStatus}</Badge></div>
                    </div>
                    <div className="flex items-center gap-2">
                      {review.overall ? <Badge tone="warning"><Icon name="Star" size={11} /> {review.overall}</Badge> : <span className="text-[11px] text-ink-400">Not rated</span>}
                      <Can module="Performance" action="approve">
                        <Button size="xs" variant="outline" onClick={() => { setReviewFor(review); setReviewForm({ rating: review.overall || 4, note: '' }); }}>Review</Button>
                      </Can>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        )}

        {tab === 'feedback' && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              {data.feedback.map((item) => (
                <div key={item.id} className="card p-5">
                  <div className="flex items-start gap-3">
                    <Avatar name={item.from} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-ink-900 dark:text-white">{item.from}</p>
                        <Icon name="ArrowRight" size={12} className="text-ink-300" />
                        <p className="text-sm font-semibold text-ink-600 dark:text-ink-300">{item.to}</p>
                        <Badge tone={item.type === 'Praise' ? 'success' : item.type === 'Constructive' ? 'warning' : 'brand'}>{item.type}</Badge>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-ink-600 dark:text-ink-300">{item.message}</p>
                      <p className="mt-2 text-[10px] text-ink-400">{formatDate(item.date)} · {item.visibility}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <SectionCard title="Share feedback" subtitle="Specific, timely and kind" icon="MessageSquareHeart">
              <div className="space-y-3">
                <Field label="To">
                  <Select value={feedbackForm.toId} onChange={(e) => setFeedbackForm({ ...feedbackForm, toId: e.target.value })}>
                    <option value="">Select colleague</option>
                    {[...new Map(data.teamGoals.map((g) => [g.employeeId, g.owner])).entries()].map(([id, name]) => (
                      <option key={id} value={id}>{name}</option>
                    ))}
                  </Select>
                </Field>
                <Field label="Type"><Select value={feedbackForm.type} onChange={(e) => setFeedbackForm({ ...feedbackForm, type: e.target.value })}>{['Praise', 'Constructive', 'Peer feedback'].map((t) => <option key={t}>{t}</option>)}</Select></Field>
                <Field label="Message"><Textarea rows={4} value={feedbackForm.message} onChange={(e) => setFeedbackForm({ ...feedbackForm, message: e.target.value })} placeholder="What did they do well? What could be even better?" /></Field>
                <Button className="w-full" loading={saving} onClick={sendFeedback} disabled={!feedbackForm.toId || !feedbackForm.message}>Share feedback</Button>
              </div>
            </SectionCard>
          </div>
        )}

        {tab === 'cycles' && (
          <div className="grid gap-4 lg:grid-cols-2">
            {data.cycles.map((cycle) => (
              <div key={cycle.id} className="card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-base font-bold text-ink-900 dark:text-white">{cycle.name}</p>
                    <p className="text-[11px] text-ink-400">{cycle.period} · {cycle.participants} participants</p>
                  </div>
                  <Badge tone={cycle.status === 'Active' ? 'warning' : 'success'}>{cycle.status}</Badge>
                </div>
                <div className="mt-4"><Progress value={cycle.completion} tone={cycle.completion >= 100 ? 'emerald' : 'brand'} showLabel label="Completion" /></div>
                <div className="mt-4 space-y-2">
                  {cycle.phases.map((phase) => (
                    <div key={phase.name} className="flex items-center justify-between rounded-lg bg-ink-50/70 px-3 py-1.5 text-[11px] dark:bg-white/[0.03]">
                      <span className="text-ink-600 dark:text-ink-300">{phase.name}</span>
                      <StatusBadge status={phase.status === 'done' ? 'Completed' : phase.status === 'active' ? 'In progress' : 'Pending'} />
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-[10px] text-ink-400">Rating scale: {cycle.ratingScale}</p>
              </div>
            ))}
          </div>
        )}
      </DataState>

      <Modal
        open={goalOpen}
        onClose={() => setGoalOpen(false)}
        title="Create a goal"
        subtitle="Define the outcome and how you will measure it."
        size="lg"
        footer={<><Button variant="outline" onClick={() => setGoalOpen(false)}>Cancel</Button><Button loading={saving} onClick={createGoal} disabled={!goalForm.title}>Create goal</Button></>}
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Goal title" required className="sm:col-span-2"><Input value={goalForm.title} onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })} placeholder="e.g. Improve onboarding NPS to 60" /></Field>
            <Field label="Category"><Select value={goalForm.category} onChange={(e) => setGoalForm({ ...goalForm, category: e.target.value })}>{['Company OKR', 'Team OKR', 'Personal', 'Development'].map((c) => <option key={c}>{c}</option>)}</Select></Field>
            <Field label="Weight (%)"><Input type="number" min="5" max="100" value={goalForm.weight} onChange={(e) => setGoalForm({ ...goalForm, weight: e.target.value })} /></Field>
            <Field label="Due date"><Input type="date" value={goalForm.due} onChange={(e) => setGoalForm({ ...goalForm, due: e.target.value })} /></Field>
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="label mb-0">Key results</p>
              <Button variant="outline" size="xs" onClick={() => setGoalForm((current) => ({ ...current, keyResults: [...current.keyResults, { title: '', target: '100%', current: '0%' }] }))}><Icon name="Plus" size={12} /> Add key result</Button>
            </div>
            <div className="space-y-2">
              {goalForm.keyResults.map((kr, index) => (
                <div key={index} className="grid gap-2 sm:grid-cols-[1fr_120px]">
                  <Input value={kr.title} onChange={(e) => setGoalForm((current) => ({ ...current, keyResults: current.keyResults.map((item, i) => i === index ? { ...item, title: e.target.value } : item) }))} placeholder="Key result" />
                  <Input value={kr.target} onChange={(e) => setGoalForm((current) => ({ ...current, keyResults: current.keyResults.map((item, i) => i === index ? { ...item, target: e.target.value } : item) }))} placeholder="Target" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        open={Boolean(reviewFor)}
        onClose={() => setReviewFor(null)}
        title="Manager review"
        subtitle={reviewFor ? `${reviewFor.employee} · ${reviewFor.type}` : ''}
        footer={<><Button variant="outline" onClick={() => setReviewFor(null)}>Cancel</Button><Button loading={busy === reviewFor?.id} onClick={() => completeReview(reviewFor)}>Complete review</Button></>}
      >
        <div className="space-y-4">
          <Field label="Overall rating">
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5].map((value) => (
                <button key={value} onClick={() => setReviewForm({ ...reviewForm, rating: value })} className={cn('flex h-10 w-10 items-center justify-center rounded-xl border text-sm font-bold transition', reviewForm.rating === value ? 'border-brand-400 bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300' : 'border-ink-200 text-ink-400 dark:border-white/10')}>{value}</button>
              ))}
            </div>
          </Field>
          <Field label="Manager summary"><Textarea rows={4} value={reviewForm.note} onChange={(e) => setReviewForm({ ...reviewForm, note: e.target.value })} placeholder="Highlights, growth areas and next steps…" /></Field>
          <div className="rounded-xl bg-ink-50 p-3 text-[11px] text-ink-500 dark:bg-white/[0.04] dark:text-ink-400">
            Rating scale: {data.ratingScale.join(' · ')}
          </div>
        </div>
      </Modal>

      <Modal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        title="Share feedback"
        subtitle="Recognition or growth — be specific."
        footer={<><Button variant="outline" onClick={() => setFeedbackOpen(false)}>Cancel</Button><Button loading={saving} onClick={sendFeedback} disabled={!feedbackForm.toId || !feedbackForm.message}>Share</Button></>}
      >
        <div className="space-y-4">
          <Field label="Colleague">
            <Select value={feedbackForm.toId} onChange={(e) => setFeedbackForm({ ...feedbackForm, toId: e.target.value })}>
              <option value="">Select a colleague</option>
              {data.teamGoals.map((goal) => <option key={goal.employeeId} value={goal.employeeId}>{goal.owner}</option>)}
            </Select>
          </Field>
          <Field label="Type"><Select value={feedbackForm.type} onChange={(e) => setFeedbackForm({ ...feedbackForm, type: e.target.value })}>{['Praise', 'Constructive', 'Peer feedback'].map((t) => <option key={t}>{t}</option>)}</Select></Field>
          <Field label="Message"><Textarea rows={4} value={feedbackForm.message} onChange={(e) => setFeedbackForm({ ...feedbackForm, message: e.target.value })} /></Field>
        </div>
      </Modal>
    </div>
  );
}
