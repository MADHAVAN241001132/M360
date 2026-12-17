import { useMemo } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { ArrowUpRight, GraduationCap, Users, Calendar, Building2 } from 'lucide-react';
import { ModuleCrudPage } from '@/components/shared/ModuleCrudPage';
import { useSupabaseTable } from '@/hooks/use-supabase-table';
import { Institution360Page, Mentee360Page, ProgramDetailsPage } from './EduSparkProfiles';

function EduSparkDashboard() {
  const mentees = useSupabaseTable<{ id: string }>('eduspark_mentees');
  const sessions = useSupabaseTable<{ id: string }>('eduspark_sessions');
  const programs = useSupabaseTable<{ id: string; participants_count: number }>('eduspark_programs');
  const institutions = useSupabaseTable<{ id: string }>('eduspark_institutions');
  const events = useSupabaseTable<{ id: string; participants_count: number }>('eduspark_events');
  const volunteers = useSupabaseTable<{ id: string }>('eduspark_volunteers');

  const studentsReached =
    programs.data.reduce((a, p) => a + Number(p.participants_count || 0), 0) +
    events.data.reduce((a, e) => a + Number(e.participants_count || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-xl font-semibold">EduSpark · Founder Command Centre</h2>
          <p className="text-xs text-[var(--m360-text-muted)]">
            Independent educational initiative · Mentorship, workshops, outreach & verified social impact
          </p>
        </div>
        <Link to="/eduspark/sessions" className="px-3.5 py-2 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium">
          + Schedule Session
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5"><GraduationCap className="w-3.5 h-3.5" /> Students Reached</div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1">{studentsReached}</div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> Active Mentees</div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1">{mentees.data.length}</div>
          <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">Volunteers: {volunteers.data.length}</div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> Sessions & Events</div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1">{sessions.data.length + events.data.length}</div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5" /> Institutions</div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1">{institutions.data.length}</div>
        </div>
      </div>

      <div className="m360-card p-5 space-y-3">
        <h3 className="font-headline text-sm font-semibold">Dedicated EduSpark Workspaces</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
          {[
            { label: 'Mentees', to: '/eduspark/mentees' },
            { label: 'Mentorship Sessions', to: '/eduspark/sessions' },
            { label: 'Educational Programs', to: '/eduspark/programs' },
            { label: 'Institutions & Outreach', to: '/eduspark/institutions' },
            { label: 'Events & Seminars', to: '/eduspark/events' },
            { label: 'Volunteers', to: '/eduspark/volunteers' },
          ].map((item) => (
            <Link key={item.to} to={item.to} className="flex items-center justify-between px-3 py-2 rounded border border-[var(--m360-border)] hover:bg-[var(--m360-surface-secondary)]">
              <span>{item.label}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[var(--m360-text-muted)]" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export function EduSparkWorkspace() {
  const mentees = useSupabaseTable<{ id: string; full_name: string }>('eduspark_mentees');
  const institutions = useSupabaseTable<{ id: string; name: string }>('eduspark_institutions');

  const menteeOptions = useMemo(
    () => [
      { value: '', label: 'Group / General Session' },
      ...mentees.data.map((m) => ({ value: m.id, label: m.full_name })),
    ],
    [mentees.data],
  );

  const institutionOptions = useMemo(
    () => [
      { value: '', label: 'Other / Custom' },
      ...institutions.data.map((i) => ({ value: i.name, label: i.name })),
    ],
    [institutions.data],
  );

  return (
    <Routes>
      <Route index element={<EduSparkDashboard />} />
      <Route path="mentees" element={<ModuleCrudPage moduleId="eduspark" title="Mentee Management" subtitle="Career aspirations, roadmaps, strengths & mentorship tracking" tableName="eduspark_mentees" ctaLabel="Register Mentee" fields={[{ key: 'full_name', label: 'Mentee Name', type: 'text', required: true }, { key: 'institution', label: 'Institution', type: 'text' }, { key: 'grade_or_year', label: 'Grade / Year', type: 'text' }, { key: 'phone', label: 'Mobile', type: 'text' }, { key: 'email', label: 'Email', type: 'text' }, { key: 'career_interest', label: 'Career Interest', type: 'text' }, { key: 'skills', label: 'Skills', type: 'text' }, { key: 'strengths', label: 'Strengths', type: 'text' }, { key: 'roadmap_summary', label: 'Roadmap Notes', type: 'textarea' }]} columns={[{ key: 'full_name', label: 'Name' }, { key: 'institution', label: 'Institution' }, { key: 'grade_or_year', label: 'Level' }, { key: 'career_interest', label: 'Interest' }]} extraRecordActions={(row) => <Link to={`/eduspark/mentees/${row.id}`} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-[11px] font-medium">360° Profile</Link>} />} />
      <Route path="mentees/:menteeId" element={<Mentee360Page />} />
      <Route path="sessions" element={<ModuleCrudPage moduleId="eduspark" title="Mentorship Sessions" subtitle="1-on-1 & group guidance sessions, notes & action plans" tableName="eduspark_sessions" fields={[{ key: 'title', label: 'Session Title', type: 'text', required: true }, { key: 'mentee_id', label: 'Mentee', type: 'select', options: menteeOptions }, { key: 'session_date', label: 'Date', type: 'date' }, { key: 'session_type', label: 'Type', type: 'select', options: [{ value: 'individual', label: 'Individual' }, { value: 'group', label: 'Group' }] }, { key: 'status', label: 'Status', type: 'select', options: [{ value: 'scheduled', label: 'Scheduled' }, { value: 'completed', label: 'Completed' }, { value: 'cancelled', label: 'Cancelled' }] }, { key: 'objectives', label: 'Objectives', type: 'textarea' }, { key: 'action_plan', label: 'Action Plan', type: 'textarea' }]} columns={[{ key: 'title', label: 'Session' }, { key: 'session_type', label: 'Type' }, { key: 'status', label: 'Status' }]} />} />
      <Route path="programs" element={<ModuleCrudPage moduleId="eduspark" title="Educational Programs" subtitle="Workshops, bootcamps, curriculum & participant rosters" tableName="eduspark_programs" ctaLabel="Create Program" fields={[{ key: 'title', label: 'Program Title', type: 'text', required: true }, { key: 'program_type', label: 'Type', type: 'select', options: [{ value: 'workshop', label: 'Workshop' }, { value: 'bootcamp', label: 'Bootcamp' }, { value: 'course', label: 'Course' }, { value: 'curriculum', label: 'Curriculum' }, { value: 'speech', label: 'Speech' }] }, { key: 'target_audience', label: 'Audience', type: 'text' }, { key: 'participants_count', label: 'Participants', type: 'number' }, { key: 'budget_inr', label: 'Budget ₹', type: 'number' }, { key: 'curriculum_notes', label: 'Curriculum Notes', type: 'textarea' }]} columns={[{ key: 'title', label: 'Program' }, { key: 'program_type', label: 'Type' }, { key: 'target_audience', label: 'Audience' }, { key: 'participants_count', label: 'Reached', isNumeric: true }]} extraRecordActions={(row) => <Link to={`/eduspark/programs/${row.id}`} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-[11px] font-medium">Roster & Certs</Link>} />} />
      <Route path="programs/:programId" element={<ProgramDetailsPage />} />
      <Route path="institutions" element={<ModuleCrudPage moduleId="eduspark" title="Institutions & Outreach Pipeline" subtitle="Schools, colleges, contacts & partnership tracking" tableName="eduspark_institutions" ctaLabel="Register Institution" fields={[{ key: 'name', label: 'Institution Name', type: 'text', required: true }, { key: 'inst_type', label: 'Type', type: 'select', options: [{ value: 'school', label: 'School' }, { value: 'college', label: 'College' }, { value: 'ngo', label: 'NGO' }, { value: 'community', label: 'Community' }] }, { key: 'contact_person', label: 'Contact Person', type: 'text' }, { key: 'contact_phone', label: 'Phone', type: 'text' }, { key: 'email', label: 'Email', type: 'text' }, { key: 'website', label: 'Website', type: 'text' }, { key: 'outreach_stage', label: 'Stage', type: 'select', options: [{ value: 'lead', label: 'Lead' }, { value: 'contacted', label: 'Contacted' }, { value: 'proposal', label: 'Proposal' }, { value: 'scheduled', label: 'Scheduled' }, { value: 'partnered', label: 'Partnered' }] }]} columns={[{ key: 'name', label: 'Institution' }, { key: 'inst_type', label: 'Type' }, { key: 'contact_person', label: 'Contact' }, { key: 'outreach_stage', label: 'Stage' }]} extraRecordActions={(row) => <Link to={`/eduspark/institutions/${row.id}`} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-[11px] font-medium">360° Profile</Link>} />} />
      <Route path="institutions/:institutionId" element={<Institution360Page />} />
      <Route path="events" element={<ModuleCrudPage moduleId="eduspark" title="Events & Seminars" subtitle="School visits, seminars, budgets & attendance" tableName="eduspark_events" fields={[{ key: 'title', label: 'Event Title', type: 'text', required: true }, { key: 'event_type', label: 'Type', type: 'select', options: [{ value: 'workshop', label: 'Workshop' }, { value: 'bootcamp', label: 'Bootcamp' }, { value: 'seminar', label: 'Seminar' }, { value: 'school_visit', label: 'School Visit' }, { value: 'mentorship', label: 'Mentorship' }] }, { key: 'institution', label: 'Institution', type: 'select', options: institutionOptions }, { key: 'event_date', label: 'Date', type: 'date' }, { key: 'participants_count', label: 'Participants', type: 'number' }, { key: 'budget_inr', label: 'Budget ₹', type: 'number' }]} columns={[{ key: 'title', label: 'Event' }, { key: 'event_type', label: 'Type' }, { key: 'institution', label: 'Institution' }, { key: 'participants_count', label: 'Participants', isNumeric: true }]} />} />
      <Route path="volunteers" element={<ModuleCrudPage moduleId="eduspark" title="EDU-12 · Volunteer Management" subtitle="Volunteer roles, skills & contribution tracking" tableName="eduspark_volunteers" fields={[{ key: 'full_name', label: 'Name', type: 'text', required: true }, { key: 'role_title', label: 'Role', type: 'text', required: true }, { key: 'skills', label: 'Skills', type: 'text' }, { key: 'phone', label: 'Phone', type: 'text' }, { key: 'contributions', label: 'Contributions', type: 'textarea' }]} columns={[{ key: 'full_name', label: 'Name' }, { key: 'role_title', label: 'Role' }, { key: 'skills', label: 'Skills' }]} />} />
    </Routes>
  );
}
