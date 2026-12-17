import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Award, Building2, Calendar, GraduationCap, UserPlus } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/providers/AuthProvider';
import { useSupabaseTable } from '@/hooks/use-supabase-table';
import { ActionableLink, ContactActions } from '@/components/shared/ContactActions';
import { UniversalFileManager } from '@/components/shared/UniversalFileManager';
import { EntitySelector } from '@/components/shared/EntitySelector';
import { exportStructuredPDF } from '@/engines/export-engine';

interface MenteeRow {
  id: string;
  full_name: string;
  institution?: string | null;
  grade_or_year?: string | null;
  career_interest?: string | null;
  roadmap_summary?: string | null;
  phone?: string | null;
  email?: string | null;
  skills?: string | null;
  strengths?: string | null;
  development_areas?: string | null;
}

interface InstitutionRow {
  id: string;
  name: string;
  inst_type: string;
  contact_person?: string | null;
  contact_phone?: string | null;
  email?: string | null;
  website?: string | null;
  outreach_stage?: string;
}

interface ProgramRow {
  id: string;
  title: string;
  program_type: string;
  institution_id?: string | null;
  target_audience?: string | null;
  participants_count: number;
  budget_inr: number;
}

interface EnrolmentRow {
  id: string;
  program_id: string;
  mentee_id: string;
  attendance_status: string;
  assessment_score?: number | null;
  feedback?: string | null;
  certificate_issued: boolean;
}

interface SessionRow {
  id: string;
  title: string;
  mentee_id?: string | null;
  session_date?: string | null;
  status: string;
  action_plan?: string | null;
}

export function Mentee360Page() {
  const { menteeId } = useParams<{ menteeId: string }>();
  const mentees = useSupabaseTable<MenteeRow>('eduspark_mentees');
  const sessions = useSupabaseTable<SessionRow>('eduspark_sessions');
  const enrolments = useSupabaseTable<EnrolmentRow>('eduspark_program_enrolments');
  const programs = useSupabaseTable<ProgramRow>('eduspark_programs');

  const mentee = useMemo(() => mentees.data.find((m) => m.id === menteeId), [mentees.data, menteeId]);
  const menteeSessions = useMemo(() => sessions.data.filter((s) => s.mentee_id === menteeId), [sessions.data, menteeId]);
  const menteePrograms = useMemo(
    () =>
      enrolments.data
        .filter((e) => e.mentee_id === menteeId)
        .map((e) => ({
          ...e,
          program: programs.data.find((p) => p.id === e.program_id),
        })),
    [enrolments.data, programs.data, menteeId],
  );

  if (mentees.isLoading) return <div className="m360-card p-8 text-center text-xs">Loading Mentee 360°...</div>;
  if (!mentee) return <div className="m360-card p-8 text-center text-xs">Mentee not found. <Link to="/eduspark/mentees" className="underline">Back</Link></div>;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <Link to="/eduspark/mentees" className="inline-flex items-center gap-1 text-xs text-[var(--m360-text-muted)]">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Mentees
          </Link>
          <h2 className="font-headline text-xl font-semibold mt-1">{mentee.full_name}</h2>
          <p className="text-xs text-[var(--m360-text-muted)]">
            {mentee.institution || 'Independent'} · {mentee.grade_or_year || '—'} · Career Focus: {mentee.career_interest || '—'}
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            exportStructuredPDF({
              filename: `eduspark-mentee-${mentee.id.slice(0, 8)}`,
              moduleName: 'EduSpark',
              moduleId: 'eduspark',
              title: `Mentee 360° Journey — ${mentee.full_name}`,
              subtitle: `${mentee.institution ?? ''} · ${mentee.career_interest ?? ''}`,
              columns: [
                { header: 'Session / Program', key: 'name' },
                { header: 'Status', key: 'status' },
                { header: 'Notes', key: 'notes' },
              ],
              rows: menteeSessions.map((s) => ({
                name: s.title,
                status: s.status,
                notes: s.action_plan ?? '—',
              })),
            })
          }
          className="px-3.5 py-2 rounded-lg bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium"
        >
          Export Mentee PDF
        </button>
      </div>

      <div className="m360-card p-5 space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--m360-text-muted)] flex items-center gap-1.5">
          <GraduationCap className="w-3.5 h-3.5" /> Contact & Career Roadmap
        </div>
        <ContactActions phone={mentee.phone} email={mentee.email} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
          <div><span className="text-[var(--m360-text-muted)]">Skills:</span> <strong>{mentee.skills || '—'}</strong></div>
          <div><span className="text-[var(--m360-text-muted)]">Strengths:</span> <strong>{mentee.strengths || '—'}</strong></div>
          <div className="sm:col-span-2"><span className="text-[var(--m360-text-muted)]">Roadmap:</span> {mentee.roadmap_summary || '—'}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="m360-card p-5 space-y-2">
          <h3 className="font-headline text-sm font-semibold flex items-center gap-1.5"><Calendar className="w-4 h-4" /> Mentorship Sessions ({menteeSessions.length})</h3>
          {menteeSessions.length === 0 ? (
            <p className="text-xs text-[var(--m360-text-muted)]">No sessions logged yet.</p>
          ) : (
            menteeSessions.map((s) => (
              <div key={s.id} className="p-2.5 rounded-lg border border-[var(--m360-border-subtle)] text-xs">
                <div className="font-medium">{s.title}</div>
                <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">{s.session_date || '—'} · {s.status}</div>
              </div>
            ))
          )}
        </div>

        <div className="m360-card p-5 space-y-2">
          <h3 className="font-headline text-sm font-semibold flex items-center gap-1.5"><Award className="w-4 h-4" /> Enrolled Programs ({menteePrograms.length})</h3>
          {menteePrograms.length === 0 ? (
            <p className="text-xs text-[var(--m360-text-muted)]">Not enrolled in any programs yet.</p>
          ) : (
            menteePrograms.map((ep) => (
              <Link key={ep.id} to={`/eduspark/programs/${ep.program_id}`} className="block p-2.5 rounded-lg border border-[var(--m360-border-subtle)] text-xs hover:bg-[var(--m360-surface-secondary)]">
                <div className="font-medium">{ep.program?.title ?? 'Program'}</div>
                <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">
                  Attendance: {ep.attendance_status} · Score: {ep.assessment_score ?? '—'} · Cert: {ep.certificate_issued ? 'Issued' : 'Pending'}
                </div>
              </Link>
            ))
          )}
        </div>
      </div>

      <div className="m360-card p-5 space-y-3">
        <h3 className="font-headline text-sm font-semibold">Mentee Documents & Certificates</h3>
        <UniversalFileManager moduleId="eduspark" entityType="eduspark_mentees" entityId={mentee.id} compact />
      </div>
    </div>
  );
}

export function Institution360Page() {
  const { institutionId } = useParams<{ institutionId: string }>();
  const institutions = useSupabaseTable<InstitutionRow>('eduspark_institutions');
  const programs = useSupabaseTable<ProgramRow>('eduspark_programs');

  const inst = useMemo(() => institutions.data.find((i) => i.id === institutionId), [institutions.data, institutionId]);
  const instPrograms = useMemo(() => programs.data.filter((p) => p.institution_id === institutionId), [programs.data, institutionId]);

  if (institutions.isLoading) return <div className="m360-card p-8 text-center text-xs">Loading Institution 360°...</div>;
  if (!inst) return <div className="m360-card p-8 text-center text-xs">Institution not found. <Link to="/eduspark/institutions" className="underline">Back</Link></div>;

  return (
    <div className="space-y-5">
      <div>
        <Link to="/eduspark/institutions" className="inline-flex items-center gap-1 text-xs text-[var(--m360-text-muted)]">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Institutions
        </Link>
        <h2 className="font-headline text-xl font-semibold mt-1">{inst.name}</h2>
        <p className="text-xs text-[var(--m360-text-muted)]">
          {inst.inst_type} · Stage: {inst.outreach_stage ?? 'lead'} · Contact: {inst.contact_person || '—'}
        </p>
      </div>

      <div className="m360-card p-5 space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--m360-text-muted)] flex items-center gap-1.5">
          <Building2 className="w-3.5 h-3.5" /> Institution Contacts
        </div>
        <ContactActions phone={inst.contact_phone} email={inst.email} />
        <ActionableLink kind="website" url={inst.website} />
      </div>

      <div className="m360-card p-5 space-y-2">
        <h3 className="font-headline text-sm font-semibold">Associated Programs ({instPrograms.length})</h3>
        {instPrograms.length === 0 ? (
          <p className="text-xs text-[var(--m360-text-muted)]">No programs linked yet.</p>
        ) : (
          instPrograms.map((p) => (
            <Link key={p.id} to={`/eduspark/programs/${p.id}`} className="block p-2.5 rounded-lg border border-[var(--m360-border-subtle)] text-xs">
              <div className="font-medium">{p.title}</div>
              <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">{p.program_type} · {p.participants_count} reached</div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

export function ProgramDetailsPage() {
  const { programId } = useParams<{ programId: string }>();
  const { user } = useAuth();
  const programs = useSupabaseTable<ProgramRow>('eduspark_programs');
  const mentees = useSupabaseTable<MenteeRow>('eduspark_mentees');
  const enrolments = useSupabaseTable<EnrolmentRow>('eduspark_program_enrolments');
  const [selectedMentee, setSelectedMentee] = useState('');

  const program = useMemo(() => programs.data.find((p) => p.id === programId), [programs.data, programId]);
  const roster = useMemo(
    () =>
      enrolments.data
        .filter((e) => e.program_id === programId)
        .map((e) => ({ ...e, mentee: mentees.data.find((m) => m.id === e.mentee_id) })),
    [enrolments.data, mentees.data, programId],
  );

  const available = useMemo(() => {
    const enrolledIds = new Set(roster.map((r) => r.mentee_id));
    return mentees.data
      .filter((m) => !enrolledIds.has(m.id))
      .map((m) => ({ id: m.id, label: m.full_name, sublabel: m.institution ?? '' }));
  }, [mentees.data, roster]);

  if (programs.isLoading) return <div className="m360-card p-8 text-center text-xs">Loading Program...</div>;
  if (!program) return <div className="m360-card p-8 text-center text-xs">Program not found. <Link to="/eduspark/programs" className="underline">Back</Link></div>;

  const enrolMentee = async () => {
    if (!selectedMentee || !programId || !user?.id || !supabase) return;
    await supabase.from('eduspark_program_enrolments').upsert(
      { owner_id: user.id, program_id: programId, mentee_id: selectedMentee, attendance_status: 'enrolled' },
      { onConflict: 'program_id,mentee_id' },
    );
    setSelectedMentee('');
    await enrolments.refetch();
  };

  return (
    <div className="space-y-5">
      <div>
        <Link to="/eduspark/programs" className="inline-flex items-center gap-1 text-xs text-[var(--m360-text-muted)]">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Programs
        </Link>
        <h2 className="font-headline text-xl font-semibold mt-1">{program.title}</h2>
        <p className="text-xs text-[var(--m360-text-muted)]">{program.program_type} · {roster.length} enrolled participant(s)</p>
      </div>

      <div className="m360-card p-4 flex flex-col sm:flex-row sm:items-end gap-3">
        <div className="flex-1">
          <EntitySelector
            label="Enrol Mentee into Program Roster"
            entities={available}
            value={selectedMentee}
            onChange={(v) => setSelectedMentee(String(v))}
            placeholder="Search mentees..."
          />
        </div>
        <button
          type="button"
          disabled={!selectedMentee}
          onClick={enrolMentee}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium disabled:opacity-50"
        >
          <UserPlus className="w-3.5 h-3.5" /> Enrol Mentee
        </button>
      </div>

      <div className="m360-card divide-y divide-[var(--m360-border-subtle)] text-xs">
        {roster.length === 0 ? (
          <div className="p-6 text-center text-[var(--m360-text-muted)]">No mentees enrolled in this program yet.</div>
        ) : (
          roster.map((r) => (
            <div key={r.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <Link to={`/eduspark/mentees/${r.mentee_id}`} className="font-semibold hover:underline">
                  {r.mentee?.full_name ?? r.mentee_id.slice(0, 8)}
                </Link>
                <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">
                  Status: {r.attendance_status} · Cert: {r.certificate_issued ? 'Issued' : 'Not issued'}
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['present', 'absent', 'completed'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => enrolments.updateRecord({ id: r.id, updates: { attendance_status: st } })}
                    className={`px-2.5 py-1 rounded border text-[11px] capitalize ${
                      r.attendance_status === st ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)]' : 'border-[var(--m360-border)]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => enrolments.updateRecord({ id: r.id, updates: { certificate_issued: !r.certificate_issued } })}
                  className="px-2.5 py-1 rounded border border-[var(--m360-border)] text-[11px]"
                >
                  {r.certificate_issued ? 'Revoke Cert' : 'Issue Cert'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
