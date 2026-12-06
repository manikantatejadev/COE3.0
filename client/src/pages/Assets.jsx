import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApi } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate, inr } from '../lib/format.js';
import { Icon } from '../lib/icons.jsx';
import { cn } from '../lib/utils.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Drawer from '../components/ui/Drawer.jsx';
import Modal from '../components/ui/Modal.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { SectionCard } from '../components/ui/Card.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { Field, Input, Select, Textarea } from '../components/ui/Input.jsx';
import { DataState, StatGrid, StatusBadge, InfoRow } from '../components/common.jsx';

const typeIcon = { Laptop: 'Laptop', Monitor: 'Monitor', Phone: 'Smartphone', Tablet: 'Tablet', Accessory: 'Keyboard', Furniture: 'Armchair', 'Network': 'Router', Other: 'Box' };

function AssetDrawer({ asset, open, onClose, canManage, onReturn, onAssign, busy }) {
  const [assignee, setAssignee] = useState('');
  if (!asset) return null;
  return (
    <Drawer open={open} onClose={onClose} title={asset.name} subtitle={`${asset.tag} · ${asset.type}`} footer={<Button variant="outline" size="sm" onClick={onClose}>Close</Button>}>
      <div className="flex items-center gap-4 rounded-2xl bg-gradient-to-br from-brand-600 to-accent-500 p-5 text-white">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15"><Icon name={typeIcon[asset.type] || 'Box'} size={26} /></span>
        <div>
          <p className="font-display text-xl font-bold">{asset.name}</p>
          <p className="text-xs text-white/75">{asset.model}</p>
          <p className="mt-1 font-mono text-[11px] text-white/60">{asset.tag}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {[
          ['Status', asset.status, 'Activity'],
          ['Condition', asset.condition, 'ShieldCheck'],
          ['Assigned to', asset.assignedTo || 'Unassigned', 'UserRound'],
          ['Location', asset.location, 'MapPin'],
          ['Purchased on', formatDate(asset.purchasedOn), 'Calendar'],
          ['Warranty until', formatDate(asset.warrantyUntil), 'BadgeCheck'],
        ].map(([label, value, icon]) => (
          <div key={label} className="surface flex items-start gap-3 p-3">
            <span className="icon-tile h-8 w-8 bg-white text-brand-500 dark:bg-white/10 dark:text-brand-300"><Icon name={icon} size={15} /></span>
            <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">{label}</p><p className="truncate text-sm font-semibold text-ink-900 dark:text-white">{value}</p></div>
          </div>
        ))}
      </div>

      <div className="mt-4 divide-y divide-ink-100 rounded-xl border border-ink-100 px-4 dark:divide-white/[0.06] dark:border-white/[0.07]">
        <InfoRow label="Serial number" value={asset.serial} mono />
        <InfoRow label="Asset value" value={inr(asset.value)} />
        <InfoRow label="Warranty status" value={new Date(asset.warrantyUntil) > new Date() ? 'Active' : 'Expired'} />
      </div>

      {canManage && (
        <div className="mt-5 rounded-xl border border-dashed border-ink-200 p-4 dark:border-white/10">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-ink-400">Manage asset</p>
          <div className="flex flex-wrap items-end gap-2">
            <Field label="Assign to employee" className="min-w-[200px] flex-1">
              <Input value={assignee} onChange={(e) => setAssignee(e.target.value)} placeholder="Employee ID (e.g. emp-001)" />
            </Field>
            <Button size="sm" variant="outline" loading={busy === `${asset.id}-assign`} onClick={() => onAssign(asset, assignee)} disabled={!assignee}>Assign</Button>
            <Button size="sm" variant="outline" loading={busy === `${asset.id}-return`} onClick={() => onReturn(asset)} disabled={!asset.assignedToId}>Return</Button>
          </div>
        </div>
      )}
    </Drawer>
  );
}

export default function Assets() {
  const { data, loading, error, refresh } = useApi('/assets');
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState('mine');
  const [selected, setSelected] = useState(null);
  const [requestOpen, setRequestOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');
  const [form, setForm] = useState({ item: '', reason: '' });

  useEffect(() => {
    if (searchParams.get('action') === 'request') {
      setRequestOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete('action');
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const types = useMemo(() => [...new Set(data?.assets?.map((a) => a.type) || [])], [data]);

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = search.toLowerCase();
    return data.assets.filter((asset) =>
      (!status || asset.status === status) &&
      (!type || asset.type === type) &&
      (!q || [asset.name, asset.tag, asset.model, asset.serial, asset.assignedTo].join(' ').toLowerCase().includes(q))
    );
  }, [data, search, status, type]);

  const submitRequest = async () => {
    setSaving(true);
    try {
      const result = await api.post('/assets/requests', form);
      toast.success(result.message || 'Asset request submitted.');
      setRequestOpen(false);
      setForm({ item: '', reason: '' });
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not submit the request.');
    } finally {
      setSaving(false);
    }
  };

  const decide = async (request, decision) => {
    setBusy(request.id);
    try {
      const result = await api.post(`/assets/requests/${request.id}/decision`, { decision });
      toast.success(result.message || 'Request updated.');
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not update the request.');
    } finally {
      setBusy(null);
    }
  };

  const assign = async (asset, employeeId) => {
    setBusy(`${asset.id}-assign`);
    try {
      const result = await api.post(`/assets/${asset.id}/assign`, { employeeId });
      toast.success(result.message || 'Asset assigned.');
      setSelected(result.asset);
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not assign the asset.');
    } finally {
      setBusy(null);
    }
  };

  const returnAsset = async (asset) => {
    setBusy(`${asset.id}-return`);
    try {
      const result = await api.post(`/assets/${asset.id}/return`);
      toast.success(result.message || 'Asset returned.');
      setSelected(result.asset);
      await refresh();
    } catch (err) {
      toast.error(err.message || 'Could not return the asset.');
    } finally {
      setBusy(null);
    }
  };

  if (loading || error) {
    return (
      <div>
        <PageHeader eyebrow="Operations" title="Assets" />
        <DataState loading={loading} error={error} retry={refresh} />
      </div>
    );
  }

  const tabs = [
    { id: 'mine', label: 'My assets', icon: 'Laptop', count: data.myAssets.length },
    { id: 'inventory', label: 'Inventory', icon: 'Boxes', count: data.assets.length },
    { id: 'requests', label: 'Requests', icon: 'ClipboardList', count: data.requests.length },
    { id: 'catalog', label: 'Catalog', icon: 'ShoppingBag', count: data.catalog.length },
  ];

  const renderAssets = (list, emptyTitle) => (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {list.length === 0 ? (
        <div className="sm:col-span-2 xl:col-span-3"><EmptyState icon="Laptop" title={emptyTitle} description="Request an asset and it will appear here once approved." action={<Button size="sm" onClick={() => setRequestOpen(true)}>Request an asset</Button>} /></div>
      ) : list.map((asset) => (
        <button key={asset.id} onClick={() => setSelected(asset)} className="card card-hover flex items-start gap-3 p-5 text-left">
          <span className="icon-tile h-11 w-11 bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300"><Icon name={typeIcon[asset.type] || 'Box'} size={20} /></span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-sm font-bold text-ink-900 dark:text-white">{asset.name}</p>
            <p className="truncate text-[11px] text-ink-400">{asset.tag} · {asset.model}</p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <StatusBadge status={asset.status} />
              <Badge tone="neutral">{asset.condition}</Badge>
            </div>
            <p className="mt-2 text-[10px] text-ink-400">{asset.assignedTo ? `Assigned to ${asset.assignedTo}` : 'In stock'} · {asset.location}</p>
          </div>
        </button>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operations"
        title="Assets"
        subtitle="Track company devices, warranties and requests in one inventory."
        actions={<Button size="sm" onClick={() => setRequestOpen(true)}><Icon name="Plus" size={15} /> Request an asset</Button>}
      />

      <DataState loading={loading} error={error} retry={refresh}>
        <StatGrid
          stats={[
            { label: 'Total assets', value: data.stats.total, hint: `${data.stats.assigned} assigned`, icon: 'Boxes', tone: 'brand' },
            { label: 'Inventory value', value: inr(data.stats.totalValue, true), hint: 'Current book value', icon: 'Wallet', tone: 'emerald' },
            { label: 'In repair', value: data.stats.inRepair, hint: `${data.stats.inStock} in stock`, icon: 'Wrench', tone: 'amber' },
            { label: 'Pending requests', value: data.stats.pendingRequests, hint: `${data.stats.expiringWarranty} warranties expiring`, icon: 'ClipboardList', tone: 'sky' },
          ]}
        />

        <Tabs value={tab} onChange={setTab} tabs={tabs} variant="underline" />

        {tab === 'mine' && renderAssets(data.myAssets, 'You have no assigned assets')}

        {tab === 'inventory' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[200px] flex-1 sm:max-w-sm">
                <Icon name="Search" size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, tag, serial…" className="pl-9" />
              </div>
              <Select value={type} onChange={(e) => setType(e.target.value)} className="w-auto min-w-[140px]">
                <option value="">All types</option>
                {types.map((item) => <option key={item}>{item}</option>)}
              </Select>
              <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-auto min-w-[150px]">
                <option value="">All statuses</option>
                {['Assigned', 'In stock', 'In repair', 'Retired'].map((item) => <option key={item}>{item}</option>)}
              </Select>
              <span className="text-xs font-medium text-ink-400">{filtered.length} asset(s)</span>
            </div>
            {renderAssets(filtered, 'No assets match your filters')}
          </div>
        )}

        {tab === 'requests' && (
          <SectionCard title="Asset requests" subtitle="Approvals for hardware and workplace needs" icon="ClipboardList" bodyClassName="p-0 sm:p-0">
            {data.requests.length === 0 ? <EmptyState icon="ClipboardList" title="No requests" /> : (
              <div className="divide-y divide-ink-100 dark:divide-white/[0.06]">
                {data.requests.map((request) => (
                  <div key={request.id} className="flex flex-wrap items-center gap-4 px-5 py-4 sm:px-6">
                    <span className="icon-tile bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300"><Icon name="Package" size={16} /></span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink-900 dark:text-white">{request.item}</p>
                      <p className="text-[11px] text-ink-400">{request.employee} · {request.reason || 'No reason provided'} · {formatDate(request.requestedOn)}</p>
                    </div>
                    <StatusBadge status={request.status} />
                    {data.canManage && request.status === 'Pending' && (
                      <div className="flex gap-2">
                        <Button size="xs" variant="outline" loading={busy === request.id} onClick={() => decide(request, 'reject')}>Reject</Button>
                        <Button size="xs" variant="success" loading={busy === request.id} onClick={() => decide(request, 'approve')}>Approve</Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        )}

        {tab === 'catalog' && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {data.catalog.map((item) => (
              <div key={item.id} className="card card-hover p-5">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ backgroundColor: `${item.color}1a`, color: item.color }}><Icon name={typeIcon[item.type] || item.icon || 'Box'} size={22} /></span>
                <p className="mt-3 font-display text-base font-bold text-ink-900 dark:text-white">{item.type}</p>
                <p className="text-[11px] text-ink-400">{item.count} in inventory</p>
                <Button size="sm" variant="outline" className="mt-4 w-full" onClick={() => { setForm({ item: item.type, reason: '' }); setRequestOpen(true); }}><Icon name="Plus" size={13} /> Request</Button>
              </div>
            ))}
          </div>
        )}
      </DataState>

      <AssetDrawer asset={selected} open={Boolean(selected)} onClose={() => setSelected(null)} canManage={data.canManage} onReturn={returnAsset} onAssign={assign} busy={busy} />

      <Modal
        open={requestOpen}
        onClose={() => setRequestOpen(false)}
        title="Request an asset"
        subtitle="Tell us what you need and why."
        footer={<><Button variant="outline" onClick={() => setRequestOpen(false)}>Cancel</Button><Button loading={saving} onClick={submitRequest} disabled={!form.item}>Submit request</Button></>}
      >
        <div className="space-y-4">
          <Field label="What do you need?" required>
            <Input value={form.item} onChange={(e) => setForm({ ...form, item: e.target.value })} placeholder="e.g. Ergonomic chair, 27-inch monitor" list="asset-types" />
            <datalist id="asset-types">{data.catalog.map((item) => <option key={item.id} value={item.type} />)}</datalist>
          </Field>
          <Field label="Reason"><Textarea rows={3} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Why do you need this asset?" /></Field>
        </div>
      </Modal>
    </div>
  );
}
