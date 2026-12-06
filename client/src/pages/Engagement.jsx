import { useState } from 'react';
import { useApi } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate } from '../lib/format.js';
import { Icon } from '../lib/icons.jsx';
import { cn } from '../lib/utils.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Modal from '../components/ui/Modal.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { SectionCard } from '../components/ui/Card.jsx';
import Progress from '../components/ui/Progress.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import { Field, Input, Select, Textarea } from '../components/ui/Input.jsx';
import { DataState, StatGrid } from '../components/common.jsx';
import Can from '../components/Can.jsx';

const badgeTone = { Ownership: 'brand', Teamwork: 'teal', 'Customer First': 'sky', Excellence: 'violet', Craft: 'warning', Kindness: 'pink' };
const toneMap = { brand: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300', teal: 'bg-accent-50 text-accent-600 dark:bg-accent-500/15 dark:text-accent-300', sky: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300', violet: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300', warning: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300', pink: 'bg-pink-50 text-pink-600 dark:bg-pink-500/15 dark:text-pink-300' };

export default function Engagement() {
  const { data, loading, error, refresh } = useApi('/engagement');
  const toast = useToast();
  const [tab, setTab] = useState('feed');
  const [kudoOpen, setKudoOpen] = useState(false);
  const [announceOpen, setAnnounceOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(null);
  const [kudoForm, setKudoForm] = useState({ toId: '', badge: 'Teamwork', message: '' });
  const [announceForm, setAnnounceForm] = useState({ title: '', body: '', category: 'General' });

  const sendKudo = async () => {
    setSaving(true);
    try {
      const result = await api.post('/engagement/kudos', kudoForm);
      toast.success(result.message || 'Kudos sent!');
      setKudoOpen(false);
      setKudoForm({ toId: '', badge: 'Teamwork', message: '' });
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not send kudos.');
    } finally {
      setSaving(false);
    }
  };

  const clap = async (kudo) => {
    setBusy(kudo.id);
    try {
      await api.post(`/engagement/kudos/${kudo.id}/clap`);
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not clap.');
    } finally {
      setBusy(null);
    }
  };

  const vote = async (poll, option) => {
    setBusy(poll.id);
    try {
      const result = await api.post(`/engagement/polls/${poll.id}/vote`, { option });
      toast.success(result.message || 'Vote recorded.');
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not record your vote.');
    } finally {
      setBusy(null);
    }
  };

  const postAnnouncement = async () => {
    setSaving(true);
    try {
      const result = await api.post('/engagement/announcements', announceForm);
      toast.success(result.message || 'Announcement posted.');
      setAnnounceOpen(false);
      setAnnounceForm({ title: '', body: '', category: 'General' });
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not post the announcement.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || error) {
    return (
      <div>
        <PageHeader eyebrow="Talent" title="Engagement" />
        <DataState loading={loading} error={error} retry={refresh} />
      </div>
    );
  }

  const tabs = [
    { id: 'feed', label: 'Feed', icon: 'Newspaper', count: data.announcements.length },
    { id: 'kudos', label: 'Kudos wall', icon: 'HeartHandshake', count: data.kudos.length },
    { id: 'polls', label: 'Polls', icon: 'Vote', count: data.polls.length },
    { id: 'celebrations', label: 'Celebrations', icon: 'PartyPopper', count: data.celebrations.length },
    { id: 'surveys', label: 'Surveys', icon: 'ClipboardList', count: data.surveys.length },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Talent"
        title="Engagement"
        subtitle="Celebrate wins, share news and keep a pulse on how people feel."
        actions={
          <>
            <Can module="Engagement" action="administer">
              <Button variant="outline" size="sm" onClick={() => setAnnounceOpen(true)}><Icon name="Megaphone" size={15} /> Announcement</Button>
            </Can>
            <Button size="sm" onClick={() => setKudoOpen(true)}><Icon name="HeartHandshake" size={15} /> Give kudos</Button>
          </>
        }
      />

      <DataState loading={loading} error={error} retry={refresh}>
        <StatGrid
          stats={[
            { label: 'Kudos this month', value: data.stats.kudosThisMonth, hint: 'Recognition moments', icon: 'HeartHandshake', tone: 'pink' },
            { label: 'Participation', value: `${data.stats.participation}%`, hint: 'Active employees', icon: 'UsersRound', tone: 'brand' },
            { label: 'eNPS', value: data.stats.enps, hint: 'Employee net promoter', icon: 'Smile', tone: 'emerald' },
            { label: 'Survey completion', value: `${data.stats.surveyCompletion}%`, hint: `${data.stats.pollsOpen} polls open`, icon: 'ClipboardList', tone: 'sky' },
          ]}
        />

        <Tabs value={tab} onChange={setTab} tabs={tabs} variant="underline" />

        {tab === 'feed' && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              {data.announcements.map((item) => (
                <div key={item.id} className="card overflow-hidden">
                  <div className="h-1.5 w-full" style={{ backgroundColor: item.color }} />
                  <div className="p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      {item.pinned && <Badge tone="warning"><Icon name="Pin" size={11} /> Pinned</Badge>}
                      <Badge tone="brand">{item.category}</Badge>
                      <span className="text-[11px] text-ink-400">{formatDate(item.date)}</span>
                    </div>
                    <h3 className="mt-2 font-display text-lg font-bold text-ink-900 dark:text-white">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-600 dark:text-ink-300">{item.body}</p>
                    <div className="mt-4 flex items-center gap-4 border-t border-ink-100 pt-3 dark:border-white/[0.06]">
                      <div className="flex items-center gap-2">
                        <Avatar name={item.author} size="xs" />
                        <span className="text-[11px] font-semibold text-ink-600 dark:text-ink-300">{item.author}</span>
                      </div>
                      <span className="ml-auto inline-flex items-center gap-1 text-[11px] text-ink-400"><Icon name="Heart" size={13} /> {item.likes}</span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-ink-400"><Icon name="MessageCircle" size={13} /> {item.comments}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-6">
              <SectionCard title="Celebrations" icon="PartyPopper" action={<button onClick={() => setTab('celebrations')} className="text-xs font-semibold text-brand-600 dark:text-brand-300">All</button>}>
                <div className="space-y-3">
                  {data.celebrations.slice(0, 4).map((item) => (
                    <div key={item.id} className="flex items-center gap-3">
                      <Avatar name={item.name} size="md" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-ink-900 dark:text-white">{item.name}</p>
                        <p className="text-[10px] text-ink-400">{item.type} · {formatDate(item.date)}</p>
                      </div>
                      <span className="text-lg">{item.type === 'Birthday' ? '🎂' : '🎉'}</span>
                    </div>
                  ))}
                </div>
              </SectionCard>

              <SectionCard title="Open polls" icon="Vote" action={<button onClick={() => setTab('polls')} className="text-xs font-semibold text-brand-600 dark:text-brand-300">All</button>}>
                <div className="space-y-3">
                  {data.polls.map((poll) => (
                    <div key={poll.id} className="rounded-xl border border-ink-100 p-3 dark:border-white/[0.07]">
                      <p className="text-xs font-semibold text-ink-900 dark:text-white">{poll.question}</p>
                      <p className="mt-1 text-[10px] text-ink-400">{poll.totalVotes} votes · ends {formatDate(poll.endsOn)}</p>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </div>
          </div>
        )}

        {tab === 'kudos' && (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.kudos.map((kudo) => (
              <div key={kudo.id} className="card card-hover flex flex-col p-5">
                <div className="flex items-center gap-3">
                  <Avatar name={kudo.to} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink-900 dark:text-white">{kudo.to}</p>
                    <p className="truncate text-[10px] text-ink-400">{kudo.toTitle}</p>
                  </div>
                  <span className={cn('flex h-9 w-9 items-center justify-center rounded-xl', toneMap[badgeTone[kudo.badge]] || toneMap.brand)}>
                    <Icon name="Award" size={16} />
                  </span>
                </div>
                <Badge tone={badgeTone[kudo.badge] || 'brand'} className="mt-3 self-start">{kudo.badge}</Badge>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-600 dark:text-ink-300">“{kudo.message}”</p>
                <div className="mt-4 flex items-center justify-between border-t border-ink-100 pt-3 dark:border-white/[0.06]">
                  <span className="text-[10px] text-ink-400">From {kudo.from} · {formatDate(kudo.date)}</span>
                  <button disabled={busy === kudo.id} onClick={() => clap(kudo)} className="inline-flex items-center gap-1 rounded-lg bg-ink-50 px-2 py-1 text-[11px] font-semibold text-ink-600 transition hover:bg-brand-50 hover:text-brand-600 dark:bg-white/[0.05] dark:text-ink-300">
                    <Icon name="Hand" size={12} /> {kudo.claps}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'polls' && (
          <div className="grid gap-4 lg:grid-cols-2">
            {data.polls.map((poll) => {
              const total = poll.options.reduce((sum, option) => sum + option.votes, 0) || 1;
              return (
                <div key={poll.id} className="card p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-display text-base font-bold text-ink-900 dark:text-white">{poll.question}</p>
                      <p className="text-[11px] text-ink-400">By {poll.author} · ends {formatDate(poll.endsOn)}</p>
                    </div>
                    {poll.voted && <Badge tone="success">Voted</Badge>}
                  </div>
                  <div className="mt-4 space-y-2.5">
                    {poll.options.map((option) => {
                      const pct = Math.round((option.votes / total) * 100);
                      const voted = poll.voted === option.label;
                      return (
                        <button key={option.label} disabled={Boolean(poll.voted) || busy === poll.id} onClick={() => vote(poll, option.label)} className={cn('w-full rounded-xl border p-3 text-left transition disabled:cursor-default', voted ? 'border-brand-300 bg-brand-50/60 dark:border-brand-500/30 dark:bg-brand-500/10' : 'border-ink-100 hover:border-brand-200 dark:border-white/[0.07] dark:hover:border-brand-500/30')}>
                          <div className="flex items-center justify-between text-xs font-semibold text-ink-800 dark:text-ink-100">
                            <span>{option.label} {voted && <Icon name="Check" size={12} className="ml-1 inline text-brand-500" />}</span>
                            <span>{pct}%</span>
                          </div>
                          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-100 dark:bg-white/10">
                            <div className={cn('h-full rounded-full transition-all duration-700', voted ? 'bg-brand-500' : 'bg-ink-300 dark:bg-white/25')} style={{ width: `${pct}%` }} />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-3 text-[11px] text-ink-400">{poll.totalVotes} total votes</p>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'celebrations' && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {data.celebrations.map((item) => (
              <div key={item.id} className="card card-hover flex items-center gap-4 p-5">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-100 to-amber-100 text-2xl dark:from-pink-500/20 dark:to-amber-500/20">{item.type === 'Birthday' ? '🎂' : '🎉'}</span>
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-bold text-ink-900 dark:text-white">{item.name}</p>
                  <p className="text-[11px] text-ink-400">{item.type} · {formatDate(item.date)}</p>
                  <p className="mt-0.5 text-[11px] text-ink-500 dark:text-ink-400">{item.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'surveys' && (
          <div className="grid gap-4 lg:grid-cols-2">
            {data.surveys.map((survey) => (
              <div key={survey.id} className="card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-base font-bold text-ink-900 dark:text-white">{survey.title}</p>
                    <p className="text-[11px] text-ink-400">{survey.questions} questions · {survey.anonymous ? 'Anonymous' : 'Named'} · ends {formatDate(survey.endsOn)}</p>
                  </div>
                  <Badge tone={survey.status === 'Open' ? 'success' : 'neutral'}>{survey.status}</Badge>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="surface p-3"><p className="text-[10px] font-semibold uppercase text-ink-400">Responses</p><p className="mt-0.5 text-sm font-bold text-ink-900 dark:text-white">{survey.responses}/{survey.total}</p></div>
                  <div className="surface p-3"><p className="text-[10px] font-semibold uppercase text-ink-400">Avg score</p><p className="mt-0.5 text-sm font-bold text-ink-900 dark:text-white">{survey.avgScore} / 5</p></div>
                </div>
                <div className="mt-3"><Progress value={Math.round((survey.responses / Math.max(1, survey.total)) * 100)} tone="brand" showLabel label="Completion" /></div>
                <Button size="sm" className="mt-4 w-full" variant="outline"><Icon name="ClipboardList" size={14} /> Take survey</Button>
              </div>
            ))}
          </div>
        )}
      </DataState>

      <Modal
        open={kudoOpen}
        onClose={() => setKudoOpen(false)}
        title="Give kudos"
        subtitle="Recognise a colleague for living our values."
        footer={<><Button variant="outline" onClick={() => setKudoOpen(false)}>Cancel</Button><Button loading={saving} onClick={sendKudo} disabled={!kudoForm.toId || !kudoForm.message}>Send kudos</Button></>}
      >
        <div className="space-y-4">
          <Field label="Colleague">
            <Select value={kudoForm.toId} onChange={(e) => setKudoForm({ ...kudoForm, toId: e.target.value })}>
              <option value="">Select a colleague</option>
              {data.colleagues.map((person) => <option key={person.id} value={person.id}>{person.name} — {person.designation}</option>)}
            </Select>
          </Field>
          <Field label="Badge">
            <div className="flex flex-wrap gap-2">
              {data.badges.map((badge) => (
                <button key={badge} onClick={() => setKudoForm({ ...kudoForm, badge })} className={cn('rounded-lg border px-3 py-1.5 text-xs font-semibold transition', kudoForm.badge === badge ? 'border-brand-400 bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300' : 'border-ink-200 text-ink-500 dark:border-white/10 dark:text-ink-300')}>{badge}</button>
              ))}
            </div>
          </Field>
          <Field label="Message"><Textarea rows={4} value={kudoForm.message} onChange={(e) => setKudoForm({ ...kudoForm, message: e.target.value })} placeholder="What did they do? Why did it matter?" /></Field>
        </div>
      </Modal>

      <Modal
        open={announceOpen}
        onClose={() => setAnnounceOpen(false)}
        title="New announcement"
        subtitle="Share news with the whole company."
        footer={<><Button variant="outline" onClick={() => setAnnounceOpen(false)}>Cancel</Button><Button loading={saving} onClick={postAnnouncement} disabled={!announceForm.title || !announceForm.body}>Publish</Button></>}
      >
        <div className="space-y-4">
          <Field label="Title" required><Input value={announceForm.title} onChange={(e) => setAnnounceForm({ ...announceForm, title: e.target.value })} placeholder="What's the news?" /></Field>
          <Field label="Category"><Select value={announceForm.category} onChange={(e) => setAnnounceForm({ ...announceForm, category: e.target.value })}>{['General', 'Product', 'Event', 'People', 'Policy'].map((c) => <option key={c}>{c}</option>)}</Select></Field>
          <Field label="Message" required><Textarea rows={5} value={announceForm.body} onChange={(e) => setAnnounceForm({ ...announceForm, body: e.target.value })} placeholder="Share the details…" /></Field>
        </div>
      </Modal>
    </div>
  );
}
