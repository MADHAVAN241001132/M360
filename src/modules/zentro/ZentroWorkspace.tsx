import { useMemo, useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { ArrowUpRight, Briefcase, Users, TrendingUp, Package, FileText, Plus, CheckCircle2, Video } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { ModuleCrudPage } from '@/components/shared/ModuleCrudPage';
import { useSupabaseTable } from '@/hooks/use-supabase-table';
import { useTasks } from '@/hooks/use-tasks';
import { EntitySelector } from '@/components/shared/EntitySelector';
import { ActionableLink } from '@/components/shared/ContactActions';
import { ModuleHeroBanner } from '@/components/shared/ModuleHeroBanner';
import { exportStructuredPDF } from '@/engines/export-engine';
import { ZentroClient360Page, ZentroProject360Page, ZentroTeam360Page } from './ZentroProfiles';

interface FinEntry {
  id: string;
  entry_type: string;
  amount_inr: number;
  status: string;
}

function ZentroDashboard() {
  const projects = useSupabaseTable<{ id: string; stage: string; name: string; progress_percent?: number }>('zentro_projects');
  const products = useSupabaseTable<{ id: string; stage: string }>('zentro_products');
  const team = useSupabaseTable<{ id: string; workload_percent: number }>('zentro_team_members');
  const clients = useSupabaseTable<{ id: string }>('zentro_clients');
  const leads = useSupabaseTable<{ id: string; stage: string; deal_value_inr: number }>('zentro_crm_leads');
  const finances = useSupabaseTable<FinEntry>('zentro_finances');
  const { tasks } = useTasks('zentro');

  const financials = useMemo(() => {
    let revenue = 0;
    let expenses = 0;
    let pendingInvoices = 0;
    for (const f of finances.data) {
      const amt = Number(f.amount_inr || 0);
      if (f.entry_type === 'revenue' && f.status === 'paid') revenue += amt;
      if (f.entry_type === 'expense' || f.entry_type === 'payout' || f.entry_type === 'commission') expenses += amt;
      if (f.entry_type === 'invoice' && f.status !== 'paid') pendingInvoices += amt;
    }
    return { revenue, expenses, profit: revenue - expenses, pendingInvoices };
  }, [finances.data]);

  const pipelineValue = leads.data
    .filter((l) => l.stage !== 'lost')
    .reduce((a, l) => a + Number(l.deal_value_inr || 0), 0);

  const chartData = [
    { name: 'Revenue', amount: financials.revenue },
    { name: 'Expenses', amount: financials.expenses },
    { name: 'Pending Inv', amount: financials.pendingInvoices },
  ];

  return (
    <div className="space-y-6">
      <ModuleHeroBanner
        badge="04 · ZENTRO Networks"
        title="Connect. Create. Conquer."
        subtitle="CEO Command Centre · Projects, Products, CRM Pipeline, Team & Business Finance (strictly isolated from Personal Finance)"
        accentHex="#38BDF8"
        privacyLevel={2}
        actions={
          <>
            <Link to="/zentro/projects" className="px-3.5 py-2 rounded-xl bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium">
              + Project
            </Link>
            <Link to="/zentro/meetings" className="px-3.5 py-2 rounded-xl border border-[var(--m360-border)] bg-[var(--m360-surface)] text-xs font-medium">
              Schedule Meeting
            </Link>
            <Link to="/zentro/proposals" className="px-3.5 py-2 rounded-xl border border-[var(--m360-border)] bg-[var(--m360-surface)] text-xs font-medium">
              + Quotation
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5" /> Net Business Profit
          </div>
          <div className="font-display text-xl font-bold tabular-nums mt-1">₹{financials.profit.toLocaleString('en-IN')}</div>
          <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">Pending: ₹{financials.pendingInvoices.toLocaleString('en-IN')}</div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5" /> Active Projects
          </div>
          <div className="font-display text-xl font-bold tabular-nums mt-1">{projects.data.length}</div>
          <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">{tasks.filter((t) => t.status !== 'done').length} open ZENTRO tasks</div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5">
            <Package className="w-3.5 h-3.5" /> Internal Products
          </div>
          <div className="font-display text-xl font-bold tabular-nums mt-1">{products.data.length}</div>
          <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">Clients: {clients.data.length}</div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" /> Sales Pipeline
          </div>
          <div className="font-display text-xl font-bold tabular-nums mt-1">₹{pipelineValue.toLocaleString('en-IN')}</div>
          <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">Team records: {team.data.length}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="m360-card p-5 lg:col-span-7 h-72">
          <h3 className="font-headline text-sm font-semibold mb-3">Business Cash Flow (INR)</h3>
          <ResponsiveContainer width="100%" height="88%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" tick={{ fill: 'var(--m360-text-muted)', fontSize: 12 }} />
              <YAxis tick={{ fill: 'var(--m360-text-muted)', fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="amount" fill="var(--m360-primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="m360-card p-5 lg:col-span-5 space-y-2.5">
          <h3 className="font-headline text-sm font-semibold flex items-center gap-2">
            <FileText className="w-4 h-4" /> Dedicated Submodules
          </h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {[
              { label: 'Projects', to: '/zentro/projects' },
              { label: 'Products', to: '/zentro/products' },
              { label: 'Team Directory', to: '/zentro/team' },
              { label: 'Clients', to: '/zentro/clients' },
              { label: 'CRM Pipeline', to: '/zentro/crm' },
              { label: 'Quotations', to: '/zentro/proposals' },
              { label: 'Business Finance', to: '/zentro/finance' },
              { label: 'Meetings', to: '/zentro/meetings' },
              { label: 'Strategy & Risks', to: '/zentro/strategy' },
              { label: 'Business Tasks', to: '/zentro/tasks' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center justify-between px-3 py-2 rounded border border-[var(--m360-border)] hover:bg-[var(--m360-surface-secondary)]"
              >
                <span>{item.label}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[var(--m360-text-muted)]" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

interface ZentroMeetingRow {
  id: string;
  title: string;
  meeting_type?: string;
  project_id?: string | null;
  client_id?: string | null;
  meeting_date?: string | null;
  start_time?: string | null;
  end_time?: string | null;
  platform?: string | null;
  meeting_link?: string | null;
  participants?: string | null;
  participant_member_ids?: string[];
  agenda?: string | null;
  minutes?: string | null;
  decisions?: string | null;
  status?: string;
}

function ZentroMeetingsWorkspace() {
  const meetings = useSupabaseTable<ZentroMeetingRow>('zentro_meetings');
  const team = useSupabaseTable<{ id: string; full_name: string; role_title: string }>('zentro_team_members');
  const clients = useSupabaseTable<{ id: string; company_name: string }>('zentro_clients');
  const projects = useSupabaseTable<{ id: string; name: string }>('zentro_projects');
  const { createRecord: createTask } = useTasks('zentro');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [meetingType, setMeetingType] = useState('internal');
  const [projectId, setProjectId] = useState('');
  const [clientId, setClientId] = useState('');
  const [memberIds, setMemberIds] = useState<string[]>([]);
  const [meetingDate, setMeetingDate] = useState(new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('11:00');
  const [meetingLink, setMeetingLink] = useState('');
  const [agenda, setAgenda] = useState('');
  const [minutes, setMinutes] = useState('');
  const [decisions, setDecisions] = useState('');
  const [actionItemText, setActionItemText] = useState<Record<string, string>>({});

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setProjectId('');
    setClientId('');
    setMemberIds([]);
    setMeetingLink('');
    setAgenda('');
    setMinutes('');
    setDecisions('');
    setShowForm(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const participantNames = team.data
      .filter((t) => memberIds.includes(t.id))
      .map((t) => t.full_name)
      .join(', ');

    const payload: Record<string, unknown> = {
      title: title.trim(),
      meeting_type: meetingType,
      project_id: projectId || null,
      client_id: clientId || null,
      participant_member_ids: memberIds,
      participants: participantNames || 'Madhavan',
      meeting_date: meetingDate,
      start_time: startTime,
      end_time: endTime,
      meeting_link: meetingLink || null,
      agenda: agenda || null,
      minutes: minutes || null,
      decisions: decisions || null,
      status: editingId ? undefined : 'scheduled',
    };

    if (editingId) {
      await meetings.updateRecord({ id: editingId, updates: payload });
    } else {
      await meetings.createRecord(payload);
    }
    resetForm();
  };

  const startEdit = (m: ZentroMeetingRow) => {
    setEditingId(m.id);
    setTitle(m.title);
    setMeetingType(m.meeting_type ?? 'internal');
    setProjectId(m.project_id ?? '');
    setClientId(m.client_id ?? '');
    setMemberIds(m.participant_member_ids ?? []);
    setMeetingDate(m.meeting_date ?? new Date().toISOString().slice(0, 10));
    setStartTime(m.start_time ?? '10:00');
    setEndTime(m.end_time ?? '11:00');
    setMeetingLink(m.meeting_link ?? '');
    setAgenda(m.agenda ?? '');
    setMinutes(m.minutes ?? '');
    setDecisions(m.decisions ?? '');
    setShowForm(true);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-xl font-semibold">Meetings & Minutes</h2>
          <p className="text-xs text-[var(--m360-text-muted)]">
            Schedule with existing team members & clients, record decisions, join calls & push follow-up tasks to Planner.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium"
        >
          <Plus className="w-3.5 h-3.5" /> Schedule Meeting
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="m360-card p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[var(--m360-text-muted)] mb-1">Meeting Title *</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} required className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--m360-text-muted)] mb-1">Type</label>
              <select value={meetingType} onChange={(e) => setMeetingType(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]">
                <option value="internal">Internal Sync</option>
                <option value="client">Client Call</option>
                <option value="sprint">Sprint Review</option>
                <option value="strategy">CEO Strategy</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--m360-text-muted)] mb-1">Project</label>
              <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]">
                <option value="">None</option>
                {projects.data.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--m360-text-muted)] mb-1">Client</label>
              <select value={clientId} onChange={(e) => setClientId(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]">
                <option value="">None</option>
                {clients.data.map((c) => <option key={c.id} value={c.id}>{c.company_name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--m360-text-muted)] mb-1">Date</label>
              <input type="date" value={meetingDate} onChange={(e) => setMeetingDate(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--m360-text-muted)] mb-1">Start / End</label>
              <div className="flex gap-2">
                <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="flex-1 px-2 py-2 text-xs rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]" />
                <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="flex-1 px-2 py-2 text-xs rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]" />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[var(--m360-text-muted)] mb-1">Meeting Link (Google Meet / Zoom)</label>
              <input value={meetingLink} onChange={(e) => setMeetingLink(e.target.value)} placeholder="https://meet.google.com/..." className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]" />
            </div>
          </div>

          <EntitySelector
            label="Select Team Participants"
            multiple
            entities={team.data.map((t) => ({ id: t.id, label: t.full_name, sublabel: t.role_title }))}
            value={memberIds}
            onChange={(v) => setMemberIds(Array.isArray(v) ? v : [v])}
            placeholder="Search team members..."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <textarea rows={2} value={agenda} onChange={(e) => setAgenda(e.target.value)} placeholder="Agenda..." className="px-3 py-2 text-xs rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]" />
            <textarea rows={2} value={minutes} onChange={(e) => setMinutes(e.target.value)} placeholder="Meeting minutes..." className="px-3 py-2 text-xs rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]" />
            <textarea rows={2} value={decisions} onChange={(e) => setDecisions(e.target.value)} placeholder="Key decisions..." className="px-3 py-2 text-xs rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]" />
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={resetForm} className="px-3 py-2 rounded-lg border border-[var(--m360-border)] text-xs">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium">
              {editingId ? 'Save Changes' : 'Schedule Meeting'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {meetings.data.map((m) => (
          <div key={m.id} className="m360-card p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-headline text-base font-semibold">{m.title}</h3>
                <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">
                  {m.meeting_date || '—'} · {m.start_time || '10:00'}–{m.end_time || '11:00'} · {m.status ?? 'scheduled'}
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase border border-[var(--m360-border)]">
                {m.meeting_type ?? 'internal'}
              </span>
            </div>

            {m.participants && (
              <div className="text-xs text-[var(--m360-text-muted)]">Participants: <strong className="text-[var(--m360-text)]">{m.participants}</strong></div>
            )}
            {m.agenda && <p className="text-xs text-[var(--m360-text-muted)] line-clamp-2">Agenda: {m.agenda}</p>}
            {m.decisions && <p className="text-xs"><strong>Decisions:</strong> {m.decisions}</p>}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <ActionableLink kind="meeting" url={m.meeting_link} />
              <button type="button" onClick={() => startEdit(m)} className="px-2.5 py-1.5 rounded-lg border border-[var(--m360-border)] text-xs">Edit</button>
              {m.status !== 'completed' && (
                <button
                  type="button"
                  onClick={() => meetings.updateRecord({ id: m.id, updates: { status: 'completed' } })}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--m360-border)] text-xs"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Complete
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  exportStructuredPDF({
                    filename: `zentro-meeting-${m.id.slice(0, 8)}`,
                    moduleName: 'ZENTRO Networks',
                    moduleId: 'zentro',
                    title: `Meeting Minutes — ${m.title}`,
                    subtitle: `${m.meeting_date ?? ''} · Participants: ${m.participants ?? 'Madhavan'}`,
                    columns: [
                      { header: 'Section', key: 'section' },
                      { header: 'Details', key: 'details' },
                    ],
                    rows: [
                      { section: 'Agenda', details: m.agenda ?? '—' },
                      { section: 'Minutes', details: m.minutes ?? '—' },
                      { section: 'Decisions', details: m.decisions ?? '—' },
                    ],
                  })
                }
                className="px-2.5 py-1.5 rounded-lg border border-[var(--m360-border)] text-xs"
              >
                PDF Minutes
              </button>
            </div>

            {/* Follow-up Action Item -> Universal Task Engine */}
            <div className="pt-2 border-t border-[var(--m360-border-subtle)] flex gap-2">
              <input
                value={actionItemText[m.id] ?? ''}
                onChange={(e) => setActionItemText((prev) => ({ ...prev, [m.id]: e.target.value }))}
                placeholder="Add follow-up task to Planner..."
                className="flex-1 px-2.5 py-1.5 text-xs rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
              />
              <button
                type="button"
                onClick={async () => {
                  const txt = (actionItemText[m.id] ?? '').trim();
                  if (!txt) return;
                  await createTask({ title: `[Meeting: ${m.title}] ${txt}`, module: 'zentro', priority: 'high', estimated_minutes: 30 });
                  setActionItemText((prev) => ({ ...prev, [m.id]: '' }));
                }}
                className="px-3 py-1.5 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium"
              >
                + Task
              </button>
            </div>
          </div>
        ))}
        {meetings.data.length === 0 && (
          <div className="m360-card p-8 text-center text-xs text-[var(--m360-text-muted)] md:col-span-2">
            <Video className="w-5 h-5 mx-auto mb-2 opacity-60" />
            No meetings scheduled yet. Click <strong>Schedule Meeting</strong> to create one.
          </div>
        )}
      </div>
    </div>
  );
}

export function ZentroWorkspace() {
  const clients = useSupabaseTable<{ id: string; company_name: string }>('zentro_clients');
  const team = useSupabaseTable<{ id: string; full_name: string; role_title: string }>('zentro_team_members');

  const clientOptions = useMemo(
    () => [
      { value: '', label: 'Internal / No Client' },
      ...clients.data.map((c) => ({ value: c.id, label: c.company_name })),
    ],
    [clients.data],
  );

  const teamOptions = useMemo(
    () => [
      { value: '', label: 'Madhavan (Owner)' },
      ...team.data.map((t) => ({ value: t.id, label: `${t.full_name} (${t.role_title})` })),
    ],
    [team.data],
  );

  return (
    <Routes>
      <Route index element={<ZentroDashboard />} />
      <Route
        path="projects"
        element={
          <ModuleCrudPage
            moduleId="zentro"
            title="ZEN-02 · Project Management"
            subtitle="Client & internal projects, milestones, GitHub, deployment links & budgets"
            tableName="zentro_projects"
            fields={[
              { key: 'name', label: 'Project Name', type: 'text', required: true },
              { key: 'project_type', label: 'Type', type: 'select', options: [{ value: 'client', label: 'Client Project' }, { value: 'internal_product', label: 'Internal Project' }] },
              { key: 'client_id', label: 'Linked Client', type: 'select', options: clientOptions },
              { key: 'manager_member_id', label: 'Project Lead', type: 'select', options: teamOptions },
              { key: 'client_name', label: 'Client Name (Label)', type: 'text' },
              { key: 'start_date', label: 'Start Date', type: 'date' },
              { key: 'target_date', label: 'Target Date', type: 'date' },
              { key: 'stage', label: 'Stage', type: 'select', options: [{ value: 'discovery', label: 'Discovery' }, { value: 'development', label: 'Development' }, { value: 'testing', label: 'Testing' }, { value: 'deployed', label: 'Deployed' }, { value: 'maintenance', label: 'Maintenance' }] },
              { key: 'progress_percent', label: 'Progress %', type: 'number' },
              { key: 'budget_inr', label: 'Budget ₹', type: 'number' },
              { key: 'github_url', label: 'GitHub URL', type: 'text' },
              { key: 'deployment_url', label: 'Live URL', type: 'text' },
            ]}
            columns={[
              { key: 'name', label: 'Project' },
              { key: 'project_type', label: 'Type' },
              { key: 'client_name', label: 'Client' },
              { key: 'stage', label: 'Stage' },
              { key: 'progress_percent', label: 'Progress %', isNumeric: true },
              { key: 'budget_inr', label: 'Budget ₹', isNumeric: true },
            ]}
            extraRecordActions={(row) => (
              <Link
                to={`/zentro/projects/${row.id}`}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-[11px] font-medium"
              >
                360° Project
              </Link>
            )}
          />
        }
      />
      <Route path="projects/:projectId" element={<ZentroProject360Page />} />
      <Route
        path="products"
        element={
          <ModuleCrudPage
            moduleId="zentro"
            title="ZEN-03 · Product Management"
            subtitle="Internal products separated from client projects · Versions, pricing & roadmaps"
            tableName="zentro_products"
            fields={[
              { key: 'name', label: 'Product Name', type: 'text', required: true },
              { key: 'stage', label: 'Stage', type: 'select', options: [{ value: 'ideation', label: 'Ideation' }, { value: 'design', label: 'Design' }, { value: 'development', label: 'Development' }, { value: 'beta', label: 'Beta' }, { value: 'launched', label: 'Launched' }, { value: 'scaling', label: 'Scaling' }] },
              { key: 'current_version', label: 'Version', type: 'text', placeholder: '1.0.0' },
              { key: 'pricing_model', label: 'Pricing Model', type: 'text' },
              { key: 'monthly_revenue_inr', label: 'MRR ₹', type: 'number' },
              { key: 'target_customers', label: 'Target Customers', type: 'text' },
              { key: 'vision', label: 'Product Vision', type: 'textarea' },
            ]}
            columns={[
              { key: 'name', label: 'Product' },
              { key: 'stage', label: 'Stage' },
              { key: 'current_version', label: 'Version' },
              { key: 'pricing_model', label: 'Pricing' },
              { key: 'monthly_revenue_inr', label: 'MRR ₹', isNumeric: true },
            ]}
          />
        }
      />
      <Route
        path="team"
        element={
          <ModuleCrudPage
            moduleId="zentro"
            title="ZEN-04 · Team Management"
            subtitle="Managed team member records (never separate application login accounts)"
            tableName="zentro_team_members"
            fields={[
              { key: 'full_name', label: 'Full Name', type: 'text', required: true },
              { key: 'role_title', label: 'Role / Position', type: 'text', required: true },
              { key: 'email', label: 'Email', type: 'text' },
              { key: 'phone', label: 'Phone', type: 'text' },
              { key: 'workload_percent', label: 'Workload %', type: 'number' },
              { key: 'monthly_payout_inr', label: 'Monthly Payout ₹', type: 'number' },
            ]}
            columns={[
              { key: 'full_name', label: 'Member' },
              { key: 'role_title', label: 'Role' },
              { key: 'workload_percent', label: 'Workload %', isNumeric: true },
              { key: 'monthly_payout_inr', label: 'Payout ₹', isNumeric: true },
            ]}
            extraRecordActions={(row) => (
              <Link
                to={`/zentro/team/${row.id}`}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-[11px] font-medium"
              >
                360° Profile
              </Link>
            )}
          />
        }
      />
      <Route path="team/:memberId" element={<ZentroTeam360Page />} />
      <Route
        path="tasks"
        element={
          <ModuleCrudPage
            moduleId="zentro"
            title="ZEN-05 · Business Tasks (Universal Planner Linked)"
            subtitle="Tasks saved here automatically appear in the Daily Planner with zero duplication"
            tableName="tasks"
            offlineCapable
            fields={[
              { key: 'title', label: 'Task Title', type: 'text', required: true },
              { key: 'module', label: 'Module Scope', type: 'select', options: [{ value: 'zentro', label: 'ZENTRO Networks' }] },
              { key: 'priority', label: 'Priority', type: 'select', options: [{ value: 'critical', label: 'Critical' }, { value: 'high', label: 'High' }, { value: 'medium', label: 'Medium' }, { value: 'low', label: 'Low' }] },
              { key: 'status', label: 'Status', type: 'select', options: [{ value: 'todo', label: 'To Do' }, { value: 'in_progress', label: 'In Progress' }, { value: 'done', label: 'Done' }] },
              { key: 'estimated_minutes', label: 'Est Minutes', type: 'number' },
            ]}
            columns={[
              { key: 'title', label: 'Task' },
              { key: 'priority', label: 'Priority' },
              { key: 'status', label: 'Status' },
              { key: 'estimated_minutes', label: 'Est (m)', isNumeric: true },
            ]}
          />
        }
      />
      <Route
        path="clients"
        element={
          <ModuleCrudPage
            moduleId="zentro"
            title="ZEN-06 · Client Management"
            subtitle="Client companies, contacts, requirements & follow-up timeline"
            tableName="zentro_clients"
            fields={[
              { key: 'company_name', label: 'Company Name', type: 'text', required: true },
              { key: 'contact_person', label: 'Contact Person', type: 'text' },
              { key: 'email', label: 'Email', type: 'text' },
              { key: 'phone', label: 'Phone', type: 'text' },
              { key: 'whatsapp_number', label: 'WhatsApp', type: 'text' },
              { key: 'website', label: 'Website URL', type: 'text' },
              { key: 'status', label: 'Status', type: 'select', options: [{ value: 'active', label: 'Active' }, { value: 'prospect', label: 'Prospect' }, { value: 'inactive', label: 'Inactive' }] },
              { key: 'next_followup', label: 'Next Follow-up', type: 'date' },
              { key: 'requirements', label: 'Requirements', type: 'textarea' },
            ]}
            columns={[
              { key: 'company_name', label: 'Company' },
              { key: 'contact_person', label: 'Contact' },
              { key: 'status', label: 'Status' },
              { key: 'next_followup', label: 'Follow-up' },
            ]}
            extraRecordActions={(row) => (
              <Link
                to={`/zentro/clients/${row.id}`}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-[11px] font-medium"
              >
                360° Client
              </Link>
            )}
          />
        }
      />
      <Route path="clients/:clientId" element={<ZentroClient360Page />} />
      <Route
        path="crm"
        element={
          <ModuleCrudPage
            moduleId="zentro"
            title="ZEN-07 · CRM & Sales Pipeline"
            subtitle="Leads, enquiries, qualification, deal values & follow-ups"
            tableName="zentro_crm_leads"
            fields={[
              { key: 'company_name', label: 'Company / Lead', type: 'text', required: true },
              { key: 'contact_name', label: 'Contact Name', type: 'text' },
              { key: 'stage', label: 'Stage', type: 'select', options: [{ value: 'lead', label: 'Lead' }, { value: 'enquiry', label: 'Enquiry' }, { value: 'proposal', label: 'Proposal' }, { value: 'quotation', label: 'Quotation' }, { value: 'negotiation', label: 'Negotiation' }, { value: 'won', label: 'Won' }, { value: 'lost', label: 'Lost' }] },
              { key: 'deal_value_inr', label: 'Deal Value ₹', type: 'number' },
              { key: 'next_followup', label: 'Follow-up', type: 'date' },
            ]}
            columns={[
              { key: 'company_name', label: 'Company' },
              { key: 'contact_name', label: 'Contact' },
              { key: 'stage', label: 'Stage' },
              { key: 'deal_value_inr', label: 'Value ₹', isNumeric: true },
            ]}
          />
        }
      />
      <Route
        path="proposals"
        element={
          <ModuleCrudPage
            moduleId="zentro"
            title="ZEN-08 · Proposals & Quotations"
            subtitle="Pricing breakdown, discounts, taxes, terms & validity tracking"
            tableName="zentro_proposals"
            fields={[
              { key: 'title', label: 'Proposal / Quotation Title', type: 'text', required: true },
              { key: 'doc_type', label: 'Type', type: 'select', options: [{ value: 'quotation', label: 'Quotation' }, { value: 'proposal', label: 'Proposal' }] },
              { key: 'subtotal_inr', label: 'Subtotal ₹', type: 'number' },
              { key: 'discount_inr', label: 'Discount ₹', type: 'number' },
              { key: 'tax_percent', label: 'Tax %', type: 'number' },
              { key: 'total_inr', label: 'Total ₹', type: 'number', required: true },
              { key: 'valid_until', label: 'Valid Until', type: 'date' },
              { key: 'status', label: 'Status', type: 'select', options: [{ value: 'draft', label: 'Draft' }, { value: 'sent', label: 'Sent' }, { value: 'accepted', label: 'Accepted' }, { value: 'rejected', label: 'Rejected' }] },
              { key: 'terms', label: 'Terms & Milestones', type: 'textarea' },
            ]}
            columns={[
              { key: 'title', label: 'Document' },
              { key: 'doc_type', label: 'Type' },
              { key: 'total_inr', label: 'Total ₹', isNumeric: true },
              { key: 'status', label: 'Status' },
              { key: 'valid_until', label: 'Valid Until' },
            ]}
          />
        }
      />
      <Route
        path="finance"
        element={
          <ModuleCrudPage
            moduleId="zentro"
            title="ZEN-09 · Business Finance"
            subtitle="Company revenue, invoices, expenses, payouts & commissions (separate from Personal Finance)"
            tableName="zentro_finances"
            fields={[
              { key: 'title', label: 'Entry Title', type: 'text', required: true },
              { key: 'entry_type', label: 'Type', type: 'select', options: [{ value: 'revenue', label: 'Revenue' }, { value: 'invoice', label: 'Invoice' }, { value: 'expense', label: 'Expense' }, { value: 'payout', label: 'Team Payout' }, { value: 'commission', label: 'Commission' }] },
              { key: 'amount_inr', label: 'Amount ₹', type: 'number', required: true },
              { key: 'status', label: 'Status', type: 'select', options: [{ value: 'paid', label: 'Paid' }, { value: 'pending', label: 'Pending' }, { value: 'overdue', label: 'Overdue' }] },
              { key: 'entry_date', label: 'Date', type: 'date' },
              { key: 'invoice_number', label: 'Invoice #', type: 'text' },
            ]}
            columns={[
              { key: 'title', label: 'Title' },
              { key: 'entry_type', label: 'Type' },
              { key: 'amount_inr', label: 'Amount ₹', isNumeric: true },
              { key: 'status', label: 'Status' },
              { key: 'entry_date', label: 'Date' },
            ]}
          />
        }
      />
      <Route path="meetings" element={<ZentroMeetingsWorkspace />} />
      <Route
        path="strategy"
        element={
          <ModuleCrudPage
            moduleId="zentro"
            title="ZEN-11 · Business Strategy, Decisions & Risks"
            subtitle="Company vision, quarterly objectives, competitor analysis & risk register"
            tableName="zentro_strategy"
            fields={[
              { key: 'title', label: 'Title', type: 'text', required: true },
              { key: 'entry_type', label: 'Category', type: 'select', options: [{ value: 'objective', label: 'Objective' }, { value: 'decision', label: 'Decision' }, { value: 'risk', label: 'Risk' }, { value: 'competitor', label: 'Competitor' }, { value: 'idea', label: 'Business Idea' }] },
              { key: 'horizon', label: 'Horizon', type: 'text', placeholder: 'Q1 2027' },
              { key: 'impact_level', label: 'Impact', type: 'select', options: [{ value: 'critical', label: 'Critical' }, { value: 'high', label: 'High' }, { value: 'medium', label: 'Medium' }, { value: 'low', label: 'Low' }] },
              { key: 'details', label: 'Details', type: 'textarea' },
            ]}
            columns={[
              { key: 'title', label: 'Item' },
              { key: 'entry_type', label: 'Category' },
              { key: 'impact_level', label: 'Impact' },
              { key: 'horizon', label: 'Horizon' },
            ]}
          />
        }
      />
      <Route path="analytics" element={<ZentroDashboard />} />
    </Routes>
  );
}
