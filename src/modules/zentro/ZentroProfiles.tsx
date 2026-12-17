import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Briefcase, Building2, CheckCircle2, FileText, Users, Wallet } from 'lucide-react';
import { useSupabaseTable } from '@/hooks/use-supabase-table';
import { useTasks } from '@/hooks/use-tasks';
import { ActionableLink, ContactActions } from '@/components/shared/ContactActions';
import { UniversalFileManager } from '@/components/shared/UniversalFileManager';
import { exportStructuredPDF } from '@/engines/export-engine';

interface ProjectRow {
  id: string;
  name: string;
  project_type: string;
  client_id?: string | null;
  manager_member_id?: string | null;
  client_name?: string | null;
  stage: string;
  progress_percent: number;
  budget_inr: number;
  github_url?: string | null;
  deployment_url?: string | null;
  start_date?: string | null;
  target_date?: string | null;
}

interface TeamRow {
  id: string;
  full_name: string;
  role_title: string;
  department?: string | null;
  skills?: string | null;
  responsibilities?: string | null;
  email?: string | null;
  phone?: string | null;
  whatsapp_number?: string | null;
  joining_date?: string | null;
  workload_percent: number;
  monthly_payout_inr: number;
  status?: string;
}

interface ClientRow {
  id: string;
  company_name: string;
  contact_person?: string | null;
  email?: string | null;
  phone?: string | null;
  whatsapp_number?: string | null;
  website?: string | null;
  address?: string | null;
  requirements?: string | null;
}

interface MeetingRow {
  id: string;
  title: string;
  project_id?: string | null;
  client_id?: string | null;
  meeting_date?: string | null;
  start_time?: string | null;
  meeting_link?: string | null;
  status?: string;
  participant_member_ids?: string[];
}

interface FinanceRow {
  id: string;
  title: string;
  entry_type: string;
  amount_inr: number;
  status: string;
  entry_date?: string;
}

export function ZentroProject360Page() {
  const { projectId } = useParams<{ projectId: string }>();
  const projects = useSupabaseTable<ProjectRow>('zentro_projects');
  const clients = useSupabaseTable<ClientRow>('zentro_clients');
  const team = useSupabaseTable<TeamRow>('zentro_team_members');
  const meetings = useSupabaseTable<MeetingRow>('zentro_meetings');
  const { tasks, createRecord: createTask, toggleDone } = useTasks('zentro');
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const project = useMemo(() => projects.data.find((p) => p.id === projectId), [projects.data, projectId]);
  const client = useMemo(() => clients.data.find((c) => c.id === project?.client_id), [clients.data, project?.client_id]);
  const lead = useMemo(() => team.data.find((t) => t.id === project?.manager_member_id), [team.data, project?.manager_member_id]);
  const projectMeetings = useMemo(() => meetings.data.filter((m) => m.project_id === projectId), [meetings.data, projectId]);

  if (projects.isLoading) {
    return <div className="m360-card p-8 text-center text-xs text-[var(--m360-text-muted)]">Loading Project 360°...</div>;
  }
  if (!project) {
    return <div className="m360-card p-8 text-center text-xs">Project not found. <Link to="/zentro/projects" className="underline">Back</Link></div>;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <Link to="/zentro/projects" className="inline-flex items-center gap-1 text-xs text-[var(--m360-text-muted)] hover:text-[var(--m360-text)]">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Projects
          </Link>
          <h2 className="font-headline text-xl font-semibold mt-1">{project.name}</h2>
          <p className="text-xs text-[var(--m360-text-muted)]">
            Stage: <strong className="uppercase">{project.stage}</strong> · Progress: <strong>{project.progress_percent}%</strong> · Budget: <strong>₹{Number(project.budget_inr || 0).toLocaleString('en-IN')}</strong>
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            exportStructuredPDF({
              filename: `zentro-project-${project.id.slice(0, 8)}`,
              moduleName: 'ZENTRO Networks',
              moduleId: 'zentro',
              title: `Project Report — ${project.name}`,
              subtitle: `Stage: ${project.stage} · Client: ${client?.company_name ?? project.client_name ?? 'Internal'}`,
              columns: [
                { header: 'Field', key: 'field' },
                { header: 'Value', key: 'value' },
              ],
              rows: [
                { field: 'Project Lead', value: lead?.full_name ?? 'Madhavan' },
                { field: 'Client', value: client?.company_name ?? project.client_name ?? 'Internal' },
                { field: 'Progress', value: `${project.progress_percent}%` },
                { field: 'Budget', value: `₹${Number(project.budget_inr || 0).toLocaleString('en-IN')}` },
                { field: 'GitHub', value: project.github_url ?? '—' },
                { field: 'Live URL', value: project.deployment_url ?? '—' },
              ],
            })
          }
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium"
        >
          <FileText className="w-3.5 h-3.5" /> Export Project PDF
        </button>
      </div>

      {/* Links & Stakeholders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="m360-card p-5 space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--m360-text-muted)] flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5" /> Stakeholders & Repositories
          </div>
          <div className="text-xs space-y-1.5">
            <div>
              Client:{' '}
              {client ? (
                <Link to={`/zentro/clients/${client.id}`} className="font-semibold underline">{client.company_name}</Link>
              ) : (
                <span>{project.client_name || 'Internal Product'}</span>
              )}
            </div>
            <div>
              Project Lead:{' '}
              {lead ? (
                <Link to={`/zentro/team/${lead.id}`} className="font-semibold underline">{lead.full_name} ({lead.role_title})</Link>
              ) : (
                <span>Madhavan (CEO)</span>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <ActionableLink kind="github" url={project.github_url} />
            <ActionableLink kind="deployment" url={project.deployment_url} />
          </div>
        </div>

        <div className="m360-card p-5 space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--m360-text-muted)]">
            Quick Add Project Task (Universal Planner)
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newTaskTitle.trim()) return;
              await createTask({ title: `[${project.name}] ${newTaskTitle.trim()}`, module: 'zentro', priority: 'high', estimated_minutes: 45 });
              setNewTaskTitle('');
            }}
            className="flex gap-2"
          >
            <input
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Add project milestone or task..."
              className="flex-1 px-3 py-2 text-xs rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
            />
            <button type="submit" className="px-3.5 py-2 rounded-lg bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium">
              Add
            </button>
          </form>
          <div className="space-y-1.5 max-h-36 overflow-y-auto m360-scroll-subtle">
            {tasks.slice(0, 6).map((t) => (
              <label key={t.id} className="flex items-center gap-2 text-xs cursor-pointer">
                <input type="checkbox" checked={t.status === 'done'} onChange={() => toggleDone(t)} />
                <span className={t.status === 'done' ? 'line-through text-[var(--m360-text-muted)]' : ''}>{t.title}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Related Meetings */}
      <div className="m360-card p-5 space-y-3">
        <h3 className="font-headline text-sm font-semibold">Linked Meetings ({projectMeetings.length})</h3>
        {projectMeetings.length === 0 ? (
          <p className="text-xs text-[var(--m360-text-muted)]">No meetings linked to this project yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            {projectMeetings.map((m) => (
              <div key={m.id} className="p-3 rounded-lg border border-[var(--m360-border-subtle)] flex items-center justify-between gap-2">
                <div>
                  <div className="font-medium">{m.title}</div>
                  <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">{m.meeting_date || '—'} · {m.status ?? 'scheduled'}</div>
                </div>
                <ActionableLink kind="meeting" url={m.meeting_link} label="Join" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Project Documents */}
      <div className="m360-card p-5 space-y-3">
        <h3 className="font-headline text-sm font-semibold">Project Documents & Agreements</h3>
        <UniversalFileManager moduleId="zentro" entityType="zentro_projects" entityId={project.id} compact />
      </div>
    </div>
  );
}

export function ZentroTeam360Page() {
  const { memberId } = useParams<{ memberId: string }>();
  const team = useSupabaseTable<TeamRow>('zentro_team_members');
  const projects = useSupabaseTable<ProjectRow>('zentro_projects');
  const meetings = useSupabaseTable<MeetingRow>('zentro_meetings');

  const member = useMemo(() => team.data.find((t) => t.id === memberId), [team.data, memberId]);
  const memberProjects = useMemo(() => projects.data.filter((p) => p.manager_member_id === memberId), [projects.data, memberId]);
  const memberMeetings = useMemo(
    () => meetings.data.filter((m) => (m.participant_member_ids ?? []).includes(memberId ?? '')),
    [meetings.data, memberId],
  );

  if (team.isLoading) return <div className="m360-card p-8 text-center text-xs">Loading Team Member 360°...</div>;
  if (!member) return <div className="m360-card p-8 text-center text-xs">Team member not found. <Link to="/zentro/team" className="underline">Back</Link></div>;

  return (
    <div className="space-y-5">
      <div>
        <Link to="/zentro/team" className="inline-flex items-center gap-1 text-xs text-[var(--m360-text-muted)] hover:text-[var(--m360-text)]">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Team Directory
        </Link>
        <h2 className="font-headline text-xl font-semibold mt-1">{member.full_name}</h2>
        <p className="text-xs text-[var(--m360-text-muted)]">
          {member.role_title}{member.department ? ` · ${member.department}` : ''} · Workload: {member.workload_percent}% · Payout: ₹{Number(member.monthly_payout_inr || 0).toLocaleString('en-IN')}/mo
        </p>
      </div>

      <div className="m360-card p-5 space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--m360-text-muted)] flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5" /> Direct Contact & Profile
        </div>
        <ContactActions phone={member.phone} whatsapp={member.whatsapp_number} email={member.email} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
          <div><span className="text-[var(--m360-text-muted)]">Skills:</span> <strong>{member.skills || '—'}</strong></div>
          <div><span className="text-[var(--m360-text-muted)]">Joining Date:</span> <strong>{member.joining_date || '—'}</strong></div>
          <div className="sm:col-span-2"><span className="text-[var(--m360-text-muted)]">Responsibilities:</span> {member.responsibilities || '—'}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="m360-card p-5 space-y-2">
          <h3 className="font-headline text-sm font-semibold">Led Projects ({memberProjects.length})</h3>
          {memberProjects.length === 0 ? (
            <p className="text-xs text-[var(--m360-text-muted)]">No projects assigned yet.</p>
          ) : (
            memberProjects.map((p) => (
              <Link key={p.id} to={`/zentro/projects/${p.id}`} className="block p-2.5 rounded-lg border border-[var(--m360-border-subtle)] text-xs hover:bg-[var(--m360-surface-secondary)]">
                <div className="font-medium">{p.name}</div>
                <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">{p.stage} · {p.progress_percent}%</div>
              </Link>
            ))
          )}
        </div>

        <div className="m360-card p-5 space-y-2">
          <h3 className="font-headline text-sm font-semibold">Meetings ({memberMeetings.length})</h3>
          {memberMeetings.length === 0 ? (
            <p className="text-xs text-[var(--m360-text-muted)]">No meetings recorded yet.</p>
          ) : (
            memberMeetings.map((m) => (
              <div key={m.id} className="p-2.5 rounded-lg border border-[var(--m360-border-subtle)] text-xs">
                <div className="font-medium">{m.title}</div>
                <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">{m.meeting_date || '—'}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function ZentroClient360Page() {
  const { clientId } = useParams<{ clientId: string }>();
  const clients = useSupabaseTable<ClientRow>('zentro_clients');
  const projects = useSupabaseTable<ProjectRow>('zentro_projects');
  const finances = useSupabaseTable<FinanceRow>('zentro_finances');

  const client = useMemo(() => clients.data.find((c) => c.id === clientId), [clients.data, clientId]);
  const clientProjects = useMemo(() => projects.data.filter((p) => p.client_id === clientId), [projects.data, clientId]);

  if (clients.isLoading) return <div className="m360-card p-8 text-center text-xs">Loading Client 360°...</div>;
  if (!client) return <div className="m360-card p-8 text-center text-xs">Client not found. <Link to="/zentro/clients" className="underline">Back</Link></div>;

  return (
    <div className="space-y-5">
      <div>
        <Link to="/zentro/clients" className="inline-flex items-center gap-1 text-xs text-[var(--m360-text-muted)] hover:text-[var(--m360-text)]">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Clients
        </Link>
        <h2 className="font-headline text-xl font-semibold mt-1">{client.company_name}</h2>
        <p className="text-xs text-[var(--m360-text-muted)]">
          Contact: {client.contact_person || '—'} · {clientProjects.length} associated project(s)
        </p>
      </div>

      <div className="m360-card p-5 space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--m360-text-muted)] flex items-center gap-1.5">
          <Building2 className="w-3.5 h-3.5" /> Client Communication & Website
        </div>
        <ContactActions phone={client.phone} whatsapp={client.whatsapp_number} email={client.email} />
        <ActionableLink kind="website" url={client.website} />
        {client.requirements && (
          <div className="text-xs text-[var(--m360-text-muted)] pt-2 border-t border-[var(--m360-border-subtle)]">
            {client.requirements}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="m360-card p-5 space-y-2">
          <h3 className="font-headline text-sm font-semibold flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" /> Associated Projects</h3>
          {clientProjects.length === 0 ? (
            <p className="text-xs text-[var(--m360-text-muted)]">No projects linked to this client yet.</p>
          ) : (
            clientProjects.map((p) => (
              <Link key={p.id} to={`/zentro/projects/${p.id}`} className="block p-2.5 rounded-lg border border-[var(--m360-border-subtle)] text-xs hover:bg-[var(--m360-surface-secondary)]">
                <div className="font-medium">{p.name}</div>
                <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">{p.stage} · ₹{Number(p.budget_inr || 0).toLocaleString('en-IN')}</div>
              </Link>
            ))
          )}
        </div>

        <div className="m360-card p-5 space-y-2">
          <h3 className="font-headline text-sm font-semibold flex items-center gap-1.5"><Wallet className="w-4 h-4" /> Recent Business Finance</h3>
          <div className="space-y-1.5 text-xs max-h-48 overflow-y-auto m360-scroll-subtle">
            {finances.data.slice(0, 6).map((f) => (
              <div key={f.id} className="flex items-center justify-between p-2 rounded bg-[var(--m360-surface-secondary)]/50">
                <span className="truncate">{f.title}</span>
                <span className="font-mono">₹{Number(f.amount_inr || 0).toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="m360-card p-5 space-y-3">
        <h3 className="font-headline text-sm font-semibold">Client Documents</h3>
        <UniversalFileManager moduleId="zentro" entityType="zentro_clients" entityId={client.id} compact />
      </div>
    </div>
  );
}
