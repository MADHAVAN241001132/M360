import { useMemo, useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { ModuleCrudPage } from '@/components/shared/ModuleCrudPage';
import { TN_PHYSICS_70_MARK_PATTERN, rankTuitionMarks } from '@/engines/calculations';
import { exportStructuredPDF } from '@/engines/export-engine';
import { useSupabaseTable } from '@/hooks/use-supabase-table';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/providers/AuthProvider';
import { Student360Page } from './Student360Page';
import { BatchDetailsPage } from './BatchDetailsPage';
import { logGlobalActivity } from '@/engines/relationship-engine';
import { ModuleHeroBanner } from '@/components/shared/ModuleHeroBanner';

interface TuitionBatch {
  id: string;
  name: string;
  grade: string;
  subject: string;
  schedule_summary?: string;
}

interface TuitionStudent {
  id: string;
  batch_id?: string | null;
  student_name: string;
  student_code?: string;
  grade: string;
  fee_status?: string;
  status?: string;
  attendance_percent?: number;
}

interface TuitionTest {
  id: string;
  batch_id?: string | null;
  title: string;
  subject: string;
  max_marks: number;
  test_date: string;
}

interface TuitionMark {
  id: string;
  test_id: string;
  student_id: string;
  marks_obtained: number;
  max_marks: number;
  rank_position?: number | null;
  is_absent?: boolean;
  remarks?: string | null;
}

interface TuitionAttendanceSession {
  id: string;
  batch_id?: string | null;
  session_date: string;
  status: 'draft' | 'submitted';
  submitted_at?: string | null;
  last_edited_at?: string | null;
}

interface TuitionAttendance {
  id: string;
  session_id?: string | null;
  batch_id?: string | null;
  student_id: string;
  attendance_date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  notes?: string | null;
}

interface QuestionItem {
  id: string;
  grade: string;
  subject: string;
  chapter: string;
  mark_category: number;
  question_text: string;
  answer_key?: string;
}

function TuitionDashboard() {
  const students = useSupabaseTable<TuitionStudent>('tuition_students');
  const batches = useSupabaseTable<TuitionBatch>('tuition_batches');
  const tests = useSupabaseTable<TuitionTest>('tuition_tests');
  const syllabus = useSupabaseTable<{ id: string; subject: string; status: string }>('tuition_syllabus');
  const activeStudents = students.data.filter((s) => s.status !== 'archived');
  const pendingFees = activeStudents.filter((s) => s.fee_status !== 'paid').length;
  const taughtCount = syllabus.data.filter((s) => s.status === 'taught' || s.status === 'revised').length;

  const subjectProgress = (['Physics', 'Mathematics', 'Chemistry'] as const).map((subj) => {
    const items = syllabus.data.filter((s) => s.subject === subj);
    const done = items.filter((s) => s.status === 'taught' || s.status === 'revised').length;
    const pct = items.length > 0 ? Math.round((done / items.length) * 100) : 0;
    return { subject: subj, total: items.length, done, pct };
  });

  return (
    <div className="space-y-6">
      <ModuleHeroBanner
        badge="06 · RM Tuition Center"
        title="Teach. Inspire. Transform."
        subtitle="Tamil Nadu State Board Class 11 & 12 Physics, Mathematics & Chemistry · Student 360° Connected Ecosystem"
        accentHex="#8B5CF6"
        privacyLevel={1}
        actions={
          <>
            <Link to="/tuition/students" className="px-3.5 py-2 rounded-xl border border-[var(--m360-border)] bg-[var(--m360-surface)] text-xs font-medium">
              Manage Students
            </Link>
            <Link to="/tuition/attendance" className="px-3.5 py-2 rounded-xl border border-[var(--m360-border)] bg-[var(--m360-surface)] text-xs font-medium">
              Take Attendance
            </Link>
            <Link to="/tuition/paper-studio" className="px-3.5 py-2 rounded-xl bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium">
              70-Mark Paper Studio
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> Active Students</div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1">{activeStudents.length}</div>
          <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">{students.data.length - activeStudents.length} archived</div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5"><BookOpen className="w-3.5 h-3.5" /> Active Batches</div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1">{batches.data.length}</div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5"><ClipboardCheck className="w-3.5 h-3.5" /> Syllabus Progress</div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1">{taughtCount} / {syllabus.data.length}</div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5"><Wallet className="w-3.5 h-3.5" /> Pending Fees</div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1">{pendingFees} students</div>
          <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">Tests: {tests.data.length}</div>
        </div>
      </div>

      {/* Batch Roster Distribution & Subject Syllabus Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="m360-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-headline text-sm font-semibold">Batch-wise Student Count</h3>
            <Link to="/tuition/batches" className="text-xs text-[var(--m360-text-muted)] hover:underline">View Batches →</Link>
          </div>
          {batches.data.length === 0 ? (
            <p className="text-xs text-[var(--m360-text-muted)]">No batches created yet.</p>
          ) : (
            <div className="space-y-2.5">
              {batches.data.map((b) => {
                const count = activeStudents.filter((s) => s.batch_id === b.id).length;
                const pct = activeStudents.length > 0 ? Math.round((count / activeStudents.length) * 100) : 0;
                return (
                  <Link key={b.id} to={`/tuition/batches/${b.id}`} className="block space-y-1 group">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium group-hover:underline">{b.name} ({b.grade} · {b.subject})</span>
                      <span className="font-mono tabular-nums">{count} students</span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--m360-surface-secondary)] overflow-hidden">
                      <div className="h-full bg-violet-500 rounded-full" style={{ width: `${Math.max(4, pct)}%` }} />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="m360-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-headline text-sm font-semibold">Subject-wise Syllabus Progress (PCM)</h3>
            <Link to="/tuition/syllabus" className="text-xs text-[var(--m360-text-muted)] hover:underline">Syllabus →</Link>
          </div>
          <div className="space-y-3">
            {subjectProgress.map((sp) => (
              <div key={sp.subject} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium">{sp.subject}</span>
                  <span className="font-mono tabular-nums text-[var(--m360-text-muted)]">
                    {sp.total > 0 ? `${sp.done}/${sp.total} (${sp.pct}%)` : 'Not tracked yet'}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[var(--m360-surface-secondary)] overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${sp.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="m360-card p-5 space-y-3">
        <h3 className="font-headline text-sm font-semibold flex items-center gap-2"><FileSpreadsheet className="w-4 h-4" /> Tuition Workspaces</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 text-xs">
          {[
            { label: 'Students & 360° Profiles', to: '/tuition/students' },
            { label: 'Batches & Rosters', to: '/tuition/batches' },
            { label: 'Class Scheduling', to: '/tuition/classes' },
            { label: 'Subjects (PCM)', to: '/tuition/subjects' },
            { label: 'Attendance Workflow', to: '/tuition/attendance' },
            { label: 'Syllabus (PCM)', to: '/tuition/syllabus' },
            { label: 'Homework', to: '/tuition/homework' },
            { label: 'Question Bank', to: '/tuition/questions' },
            { label: 'Question Paper Studio', to: '/tuition/paper-studio' },
            { label: 'Tests', to: '/tuition/tests' },
            { label: 'Marks & Auto Ranks', to: '/tuition/marks' },
            { label: 'Fees & Accounts', to: '/tuition/fees' },
            { label: 'Parent Comms', to: '/tuition/parents' },
            { label: 'Study Materials', to: '/tuition/materials' },
          ].map((item) => (
            <Link key={item.to} to={item.to} className="flex items-center justify-between px-3 py-2.5 rounded-xl border border-[var(--m360-border)] hover:bg-[var(--m360-surface-secondary)]">
              <span>{item.label}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[var(--m360-text-muted)]" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function AttendanceRosterView() {
  const { user } = useAuth();
  const batches = useSupabaseTable<TuitionBatch>('tuition_batches');
  const students = useSupabaseTable<TuitionStudent>('tuition_students');
  const enrolments = useSupabaseTable<{ id: string; student_id: string; batch_id: string; status: string }>('tuition_enrolments');
  const sessions = useSupabaseTable<TuitionAttendanceSession>('tuition_attendance_sessions');
  const attendance = useSupabaseTable<TuitionAttendance>('tuition_attendance');

  const [selectedBatchId, setSelectedBatchId] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [search, setSearch] = useState('');
  const [draftStatuses, setDraftStatuses] = useState<Record<string, 'present' | 'absent' | 'late' | 'excused'>>({});
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [isEditingSubmitted, setIsEditingSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const effectiveBatchId = selectedBatchId || batches.data[0]?.id || 'all';

  const activeRoster = useMemo(() => {
    const enrolledIds = new Set(
      enrolments.data
        .filter((e) => (effectiveBatchId === 'all' ? true : e.batch_id === effectiveBatchId) && e.status === 'active')
        .map((e) => e.student_id),
    );
    const q = search.trim().toLowerCase();
    return students.data.filter((s) => {
      if (s.status === 'archived') return false;
      const inBatch = effectiveBatchId === 'all' || s.batch_id === effectiveBatchId || enrolledIds.has(s.id);
      if (!inBatch) return false;
      if (!q) return true;
      return s.student_name.toLowerCase().includes(q) || (s.student_code ?? '').toLowerCase().includes(q);
    });
  }, [students.data, enrolments.data, effectiveBatchId, search]);

  const currentSession = useMemo(() => {
    const bId = effectiveBatchId === 'all' ? null : effectiveBatchId;
    return sessions.data.find((s) => (s.batch_id ?? null) === bId && s.session_date === date);
  }, [sessions.data, effectiveBatchId, date]);

  const savedDateMap = useMemo(() => {
    const map = new Map<string, TuitionAttendance>();
    for (const a of attendance.data) {
      if (a.attendance_date === date) map.set(a.student_id, a);
    }
    return map;
  }, [attendance.data, date]);

  const getStudentStatus = (studentId: string): 'present' | 'absent' | 'late' | 'excused' | 'unmarked' => {
    return draftStatuses[studentId] ?? savedDateMap.get(studentId)?.status ?? 'unmarked';
  };

  const counters = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;
    let excused = 0;
    let unmarked = 0;
    for (const s of activeRoster) {
      const st = getStudentStatus(s.id);
      if (st === 'present') present++;
      else if (st === 'absent') absent++;
      else if (st === 'late') late++;
      else if (st === 'excused') excused++;
      else unmarked++;
    }
    return { present, absent, late, excused, unmarked };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeRoster, draftStatuses, savedDateMap]);

  const isLockedSubmitted = currentSession?.status === 'submitted' && !isEditingSubmitted;

  const markAllPresent = () => {
    if (isLockedSubmitted) return;
    const next: Record<string, 'present' | 'absent' | 'late' | 'excused'> = { ...draftStatuses };
    for (const s of activeRoster) next[s.id] = 'present';
    setDraftStatuses(next);
  };

  const persistSession = async (targetStatus: 'draft' | 'submitted') => {
    if (!supabase || !user?.id || activeRoster.length === 0) return;
    if (targetStatus === 'submitted' && counters.unmarked > 0) {
      setStatusMsg(`Cannot submit: ${counters.unmarked} student(s) are still unmarked.`);
      return;
    }

    setSaving(true);
    setStatusMsg(null);
    const bId = effectiveBatchId === 'all' ? null : effectiveBatchId;
    const nowIso = new Date().toISOString();

    let sessionId = currentSession?.id;
    if (sessionId) {
      const { error: sErr } = await supabase
        .from('tuition_attendance_sessions')
        .update({
          status: targetStatus,
          submitted_at: targetStatus === 'submitted' ? (currentSession?.submitted_at ?? nowIso) : null,
          last_edited_at: nowIso,
        })
        .eq('id', sessionId);
      if (sErr) {
        setSaving(false);
        setStatusMsg(`Session error: ${sErr.message}`);
        return;
      }
    } else {
      const { data: createdSess, error: cErr } = await supabase
        .from('tuition_attendance_sessions')
        .insert({
          owner_id: user.id,
          batch_id: bId,
          session_date: date,
          status: targetStatus,
          submitted_at: targetStatus === 'submitted' ? nowIso : null,
          last_edited_at: nowIso,
        })
        .select('id')
        .single();
      if (cErr || !createdSess) {
        setSaving(false);
        setStatusMsg(`Session error: ${cErr?.message ?? 'Failed to create session'}`);
        return;
      }
      sessionId = createdSess.id;
    }

    const rowsToUpsert = activeRoster
      .map((s) => {
        const st = getStudentStatus(s.id);
        if (st === 'unmarked') return null;
        return {
          owner_id: user.id,
          session_id: sessionId,
          batch_id: bId ?? s.batch_id ?? null,
          student_id: s.id,
          attendance_date: date,
          status: st,
          notes: draftNotes[s.id] ?? savedDateMap.get(s.id)?.notes ?? null,
          updated_at: nowIso,
        };
      })
      .filter((r): r is NonNullable<typeof r> => r !== null);

    if (rowsToUpsert.length > 0) {
      const { error: aErr } = await supabase
        .from('tuition_attendance')
        .upsert(rowsToUpsert, { onConflict: 'student_id,attendance_date' });
      if (aErr) {
        setSaving(false);
        setStatusMsg(`Attendance error: ${aErr.message}`);
        return;
      }
    }

    await logGlobalActivity({
      ownerId: user.id,
      moduleId: 'tuition',
      entityType: 'tuition_attendance_sessions',
      entityId: sessionId,
      action: targetStatus === 'submitted' ? 'submit_attendance' : 'save_draft',
      summary: `Attendance ${targetStatus} for ${date} (${counters.present}P/${counters.absent}A/${counters.late}L/${counters.excused}E)`,
    });

    await Promise.all([sessions.refetch(), attendance.refetch()]);
    setIsEditingSubmitted(false);
    setSaving(false);
    setStatusMsg(
      targetStatus === 'submitted'
        ? `Attendance submitted and synced to Student 360° profiles (${date}).`
        : `Draft saved for ${date}.`,
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-headline text-xl font-semibold">Attendance Workflow</h2>
            {currentSession && (
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase border ${
                  currentSession.status === 'submitted'
                    ? 'border-[var(--m360-success)] text-[var(--m360-success)]'
                    : 'border-[var(--m360-warning)] text-[var(--m360-warning)]'
                }`}
              >
                {currentSession.status}
              </span>
            )}
          </div>
          <p className="text-xs text-[var(--m360-text-muted)]">
            Select batch & date → Mark roster → Save Draft or Submit Attendance → Edit anytime with full audit trail.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!isLockedSubmitted && (
            <button
              type="button"
              onClick={markAllPresent}
              disabled={activeRoster.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--m360-border)] text-xs font-medium disabled:opacity-50"
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> Mark All Present
            </button>
          )}
          {isLockedSubmitted ? (
            <button
              type="button"
              onClick={() => setIsEditingSubmitted(true)}
              className="px-4 py-2 rounded-lg bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium"
            >
              Edit Submitted Attendance
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={saving || activeRoster.length === 0}
                onClick={() => persistSession('draft')}
                className="px-3.5 py-2 rounded-lg border border-[var(--m360-border)] text-xs font-medium disabled:opacity-50"
              >
                Save Draft
              </button>
              <button
                type="button"
                disabled={saving || activeRoster.length === 0 || counters.unmarked > 0}
                onClick={() => persistSession('submitted')}
                className="px-4 py-2 rounded-lg bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium disabled:opacity-50"
              >
                {saving ? 'Submitting...' : isEditingSubmitted ? 'Save Changes' : 'Submit Attendance'}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="m360-card p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] font-medium text-[var(--m360-text-muted)] mb-1">Batch</label>
          <select
            value={effectiveBatchId}
            onChange={(e) => {
              setSelectedBatchId(e.target.value);
              setDraftStatuses({});
              setIsEditingSubmitted(false);
            }}
            className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
          >
            <option value="all">All Active Batches</option>
            {batches.data.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} ({b.grade} {b.subject})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-medium text-[var(--m360-text-muted)] mb-1">Session Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setDraftStatuses({});
              setIsEditingSubmitted(false);
            }}
            className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-[var(--m360-text-muted)] mb-1">Search Student</label>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter roster..."
            className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
          />
        </div>
      </div>

      {/* Live Attendance Summary Bar */}
      <div className="m360-card p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap gap-3 font-mono">
          <span>Present: <strong>{counters.present}</strong></span>
          <span>Absent: <strong>{counters.absent}</strong></span>
          <span>Late: <strong>{counters.late}</strong></span>
          <span>Excused: <strong>{counters.excused}</strong></span>
          {counters.unmarked > 0 && <span className="text-[var(--m360-warning)]">Unmarked: <strong>{counters.unmarked}</strong></span>}
        </div>
        {currentSession?.submitted_at && (
          <span className="text-[11px] font-mono text-[var(--m360-text-muted)]">
            Submitted: {new Date(currentSession.submitted_at).toLocaleString('en-IN')}
          </span>
        )}
      </div>

      {statusMsg && (
        <div className="m360-card p-3 text-xs font-medium border-[var(--m360-primary)]/40">
          {statusMsg}
        </div>
      )}

      {activeRoster.length === 0 ? (
        <div className="m360-card p-10 text-center space-y-2">
          <p className="text-sm font-semibold">No active students in this roster</p>
          <p className="text-xs text-[var(--m360-text-muted)]">
            Add students in <Link to="/tuition/students" className="underline">Student Management</Link> and they will automatically appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {activeRoster.map((s) => {
            const st = getStudentStatus(s.id);
            const batchName = batches.data.find((b) => b.id === s.batch_id)?.name ?? 'Unassigned';
            const noteVal = draftNotes[s.id] ?? savedDateMap.get(s.id)?.notes ?? '';
            return (
              <div key={s.id} className="m360-card p-4 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="min-w-0">
                    <Link to={`/tuition/students/${s.id}`} className="font-headline text-sm font-semibold hover:underline truncate block">
                      {s.student_name}
                    </Link>
                    <div className="text-[11px] text-[var(--m360-text-muted)] font-mono">
                      {s.grade} · {batchName}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {(['present', 'absent', 'late', 'excused'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        disabled={isLockedSubmitted}
                        onClick={() => setDraftStatuses((prev) => ({ ...prev, [s.id]: opt }))}
                        className={`px-2 py-1.5 rounded text-[11px] font-medium capitalize border transition-colors disabled:opacity-60 ${
                          st === opt
                            ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)] border-[var(--m360-primary)]'
                            : 'border-[var(--m360-border)] hover:bg-[var(--m360-surface-secondary)]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
                {!isLockedSubmitted && (
                  <input
                    value={noteVal}
                    onChange={(e) => setDraftNotes((prev) => ({ ...prev, [s.id]: e.target.value }))}
                    placeholder="Optional remark (e.g. arrived 10m late)..."
                    className="w-full px-2.5 py-1.5 text-xs rounded border border-[var(--m360-border-subtle)] bg-[var(--m360-surface-secondary)]"
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MarksView() {
  const { user } = useAuth();
  const students = useSupabaseTable<TuitionStudent>('tuition_students');
  const tests = useSupabaseTable<TuitionTest>('tuition_tests');
  const marks = useSupabaseTable<TuitionMark>('tuition_marks');

  const [selectedTestId, setSelectedTestId] = useState('');
  const [draftScores, setDraftScores] = useState<Record<string, { marks: string; absent: boolean; remarks: string }>>({});
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const activeTest = tests.data.find((t) => t.id === selectedTestId) ?? tests.data[0];

  const eligibleStudents = useMemo(() => {
    return students.data.filter(
      (s) =>
        s.status !== 'archived' &&
        (!activeTest?.batch_id || s.batch_id === activeTest.batch_id),
    );
  }, [students.data, activeTest]);

  const existingTestMarks = useMemo(() => {
    if (!activeTest) return new Map<string, TuitionMark>();
    const map = new Map<string, TuitionMark>();
    for (const m of marks.data) {
      if (m.test_id === activeTest.id) map.set(m.student_id, m);
    }
    return map;
  }, [marks.data, activeTest]);

  const ranked = useMemo(() => {
    const filtered = activeTest ? marks.data.filter((m) => m.test_id === activeTest.id && !m.is_absent) : [];
    return rankTuitionMarks(
      filtered.map((m) => ({
        studentId: m.student_id,
        studentName: students.data.find((s) => s.id === m.student_id)?.student_name ?? 'Student',
        marksObtained: Number(m.marks_obtained),
        maxMarks: Number(m.max_marks),
      })),
    );
  }, [marks.data, activeTest, students.data]);

  const handleBulkSaveAndRank = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTest || !supabase || !user?.id) return;
    setFeedback(null);

    const rowsToSave: Array<Record<string, unknown>> = [];
    for (const s of eligibleStudents) {
      const existing = existingTestMarks.get(s.id);
      const draft = draftScores[s.id];
      const isAbsent = draft ? draft.absent : existing?.is_absent ?? false;
      const rawMarks = draft ? draft.marks : existing ? String(existing.marks_obtained) : '';
      if (!isAbsent && rawMarks === '') continue;

      const numericMarks = isAbsent ? 0 : Number(rawMarks);
      if (!isAbsent && (Number.isNaN(numericMarks) || numericMarks < 0 || numericMarks > activeTest.max_marks)) {
        setFeedback(`Invalid marks for ${s.student_name}: must be between 0 and ${activeTest.max_marks}.`);
        return;
      }
      rowsToSave.push({
        owner_id: user.id,
        test_id: activeTest.id,
        student_id: s.id,
        marks_obtained: numericMarks,
        max_marks: activeTest.max_marks,
        is_absent: isAbsent,
        remarks: draft?.remarks ?? existing?.remarks ?? null,
      });
    }

    if (rowsToSave.length === 0) {
      setFeedback('Enter marks or mark absent for at least one student.');
      return;
    }

    setSaving(true);
    const { error } = await supabase
      .from('tuition_marks')
      .upsert(rowsToSave, { onConflict: 'test_id,student_id' });
    if (error) {
      setSaving(false);
      setFeedback(`Error saving marks: ${error.message}`);
      return;
    }

    // Recompute ranks for non-absent students
    const computed = rankTuitionMarks(
      rowsToSave
        .filter((r) => !r.is_absent)
        .map((r) => ({
          studentId: String(r.student_id),
          studentName: '',
          marksObtained: Number(r.marks_obtained),
          maxMarks: Number(r.max_marks),
        })),
    );
    for (const r of computed) {
      await supabase
        .from('tuition_marks')
        .update({ rank_position: r.rank })
        .eq('test_id', activeTest.id)
        .eq('student_id', r.studentId);
    }

    setSaving(false);
    setFeedback(`Saved marks and updated ranks for ${rowsToSave.length} students.`);
    await marks.refetch();
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-headline text-xl font-semibold">Marks & Auto-Ranking</h2>
        <p className="text-xs text-[var(--m360-text-muted)]">
          Select a test to auto-load eligible students, enter marks in bulk, validate max marks, and compute tie-aware ranks.
        </p>
      </div>

      {tests.data.length === 0 ? (
        <div className="m360-card p-8 text-center text-xs text-[var(--m360-text-muted)]">
          No tests created yet. <Link to="/tuition/tests" className="underline">Create a test</Link> first.
        </div>
      ) : (
        <>
          <div className="m360-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex-1 max-w-md">
              <label className="block text-[11px] font-medium text-[var(--m360-text-muted)] mb-1">Select Test</label>
              <select
                value={activeTest?.id ?? ''}
                onChange={(e) => setSelectedTestId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
              >
                {tests.data.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({t.subject} · Max {t.max_marks}m)
                  </option>
                ))}
              </select>
            </div>
            <div className="text-xs font-mono text-[var(--m360-text-muted)]">
              Max Marks: <strong className="text-[var(--m360-text)]">{activeTest?.max_marks}</strong> · Eligible: {eligibleStudents.length}
            </div>
          </div>

          <form onSubmit={handleBulkSaveAndRank} className="m360-card overflow-hidden">
            <div className="overflow-x-auto m360-scroll-subtle">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--m360-border)] bg-[var(--m360-surface-secondary)] text-[10px] uppercase text-[var(--m360-text-muted)]">
                    <th className="px-4 py-2.5">Student</th>
                    <th className="px-4 py-2.5">Grade</th>
                    <th className="px-4 py-2.5">Marks (/{activeTest?.max_marks})</th>
                    <th className="px-4 py-2.5">Absent</th>
                    <th className="px-4 py-2.5">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--m360-border-subtle)]">
                  {eligibleStudents.map((s) => {
                    const existing = existingTestMarks.get(s.id);
                    const draft = draftScores[s.id];
                    const val = draft ? draft.marks : existing ? String(existing.marks_obtained) : '';
                    const isAbsent = draft ? draft.absent : existing?.is_absent ?? false;
                    const remarks = draft ? draft.remarks : existing?.remarks ?? '';

                    return (
                      <tr key={s.id}>
                        <td className="px-4 py-2.5 font-medium">
                          <Link to={`/tuition/students/${s.id}`} className="hover:underline">
                            {s.student_name}
                          </Link>
                        </td>
                        <td className="px-4 py-2.5 font-mono">{s.grade}</td>
                        <td className="px-4 py-2.5">
                          <input
                            type="number"
                            step="0.5"
                            min={0}
                            max={activeTest?.max_marks}
                            disabled={isAbsent}
                            value={isAbsent ? '' : val}
                            onChange={(e) =>
                              setDraftScores((prev) => ({
                                ...prev,
                                [s.id]: { marks: e.target.value, absent: isAbsent, remarks },
                              }))
                            }
                            placeholder="0"
                            className="w-24 px-2.5 py-1.5 rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)] font-mono tabular-nums disabled:opacity-40"
                          />
                        </td>
                        <td className="px-4 py-2.5">
                          <input
                            type="checkbox"
                            checked={isAbsent}
                            onChange={(e) =>
                              setDraftScores((prev) => ({
                                ...prev,
                                [s.id]: { marks: val, absent: e.target.checked, remarks },
                              }))
                            }
                          />
                        </td>
                        <td className="px-4 py-2.5">
                          <input
                            type="text"
                            value={remarks}
                            onChange={(e) =>
                              setDraftScores((prev) => ({
                                ...prev,
                                [s.id]: { marks: val, absent: isAbsent, remarks: e.target.value },
                              }))
                            }
                            placeholder="Optional remark"
                            className="w-full min-w-[140px] px-2.5 py-1.5 rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t border-[var(--m360-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-[var(--m360-text-muted)]">{feedback || 'All changes save directly to Supabase.'}</div>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium"
              >
                {saving ? 'Saving & Ranking...' : 'Save Marks & Auto-Rank'}
              </button>
            </div>
          </form>

          {ranked.length > 0 && (
            <div className="m360-card overflow-x-auto">
              <div className="px-4 py-3 border-b border-[var(--m360-border)] text-xs font-semibold uppercase tracking-wider text-[var(--m360-text-muted)]">
                Leaderboard · {activeTest?.title}
              </div>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--m360-border)] bg-[var(--m360-surface-secondary)] text-[11px] uppercase text-[var(--m360-text-muted)]">
                    <th className="px-4 py-2.5">Rank</th>
                    <th className="px-4 py-2.5">Student</th>
                    <th className="px-4 py-2.5">Marks</th>
                    <th className="px-4 py-2.5">Percentage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--m360-border-subtle)] text-xs">
                  {ranked.map((r, i) => (
                    <tr key={`${r.studentId}-${i}`}>
                      <td className="px-4 py-2.5 font-mono font-bold">#{r.rank}</td>
                      <td className="px-4 py-2.5">
                        <Link to={`/tuition/students/${r.studentId}`} className="hover:underline font-medium">
                          {r.studentName}
                        </Link>
                      </td>
                      <td className="px-4 py-2.5 font-mono tabular-nums">{r.marksObtained} / {r.maxMarks}</td>
                      <td className="px-4 py-2.5 font-mono tabular-nums">{r.percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function QuestionPaperStudio() {
  const questions = useSupabaseTable<QuestionItem>('tuition_question_bank');
  const papers = useSupabaseTable<{ id: string; title: string }>('tuition_question_papers');
  const [title, setTitle] = useState('RM Tuition · Class 12 Physics Revision Test (70 Marks)');
  const [includeAnswerKey, setIncludeAnswerKey] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const selectedQuestions = questions.data.filter((q) => selectedIds.includes(q.id));
  const totalSelectedMarks = selectedQuestions.reduce((acc, q) => acc + Number(q.mark_category || 0), 0);

  const toggleQ = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSaveAndExport = async () => {
    await papers.createRecord({
      title,
      grade: '12th',
      subject: 'Physics',
      pattern_name: TN_PHYSICS_70_MARK_PATTERN.name,
      total_marks: totalSelectedMarks || 70,
      answer_key_included: includeAnswerKey,
      sections: selectedQuestions.map((q) => ({ id: q.id, marks: q.mark_category, text: q.question_text })),
    } as Record<string, unknown>);

    exportStructuredPDF({
      filename: 'rm-tuition-question-paper',
      moduleName: 'RM Tuition Center',
      moduleId: 'tuition',
      title,
      subtitle: `${TN_PHYSICS_70_MARK_PATTERN.name} · Printable Question Paper`,
      columns: [
        { header: 'Q#', key: 'qnum' },
        { header: 'Marks', key: 'marks' },
        { header: 'Question', key: 'question' },
        ...(includeAnswerKey ? [{ header: 'Answer Key', key: 'key' }] : []),
      ],
      rows: selectedQuestions.map((q, idx) => ({
        qnum: `Q${idx + 1}`,
        marks: `${q.mark_category}m`,
        question: q.question_text,
        key: q.answer_key ?? '—',
      })),
      summary: [
        { label: 'Total Marks', value: String(totalSelectedMarks || 70) },
        { label: 'Questions', value: String(selectedQuestions.length) },
        { label: 'Answer Key', value: includeAnswerKey ? 'Included' : 'Hidden' },
      ],
    });
  };

  return (
    <div className="space-y-4">
      <div className="m360-card p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-lg font-semibold">Question Paper Studio</h2>
            <p className="text-xs text-[var(--m360-text-muted)]">{TN_PHYSICS_70_MARK_PATTERN.name} · Printable PDF & Answer Key</p>
          </div>
          <div className="font-mono text-sm font-bold tabular-nums">
            Selected Marks: {totalSelectedMarks} / 70
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {TN_PHYSICS_70_MARK_PATTERN.sections.map((s) => (
            <div key={s.part} className="p-2.5 rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]">
              <div className="font-medium">{s.part}</div>
              <div className="font-mono text-[11px] text-[var(--m360-text-muted)]">{s.count} × {s.marksEach} = {s.total}m · {s.choice}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full sm:flex-1 sm:min-w-[240px] px-3 py-2 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]" />
          <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
            <input type="checkbox" checked={includeAnswerKey} onChange={(e) => setIncludeAnswerKey(e.target.checked)} />
            Include Answer Key
          </label>
          <button type="button" onClick={handleSaveAndExport} className="px-4 py-2 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium">
            Save Template & Export PDF
          </button>
        </div>
      </div>

      <div className="m360-card divide-y divide-[var(--m360-border-subtle)]">
        <div className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--m360-text-muted)]">
          Select Questions from Question Bank ({questions.data.length})
        </div>
        {questions.data.length === 0 ? (
          <div className="p-6 text-center text-xs text-[var(--m360-text-muted)]">
            No questions in Question Bank yet. <Link to="/tuition/questions" className="underline">Add questions</Link> first.
          </div>
        ) : (
          questions.data.map((q) => (
            <label key={q.id} className="p-3.5 flex items-start gap-3 text-xs cursor-pointer hover:bg-[var(--m360-surface-secondary)]">
              <input type="checkbox" checked={selectedIds.includes(q.id)} onChange={() => toggleQ(q.id)} className="mt-0.5" />
              <div className="flex-1">
                <div className="font-mono text-[10px] text-[var(--m360-text-muted)]">{q.grade} {q.subject} · {q.chapter} · {q.mark_category} Marks</div>
                <div className="text-sm">{q.question_text}</div>
              </div>
            </label>
          ))
        )}
      </div>
    </div>
  );
}

export function TuitionWorkspace() {
  const batches = useSupabaseTable<TuitionBatch>('tuition_batches');
  const students = useSupabaseTable<TuitionStudent>('tuition_students');

  const batchOptions = useMemo(
    () => [
      { value: '', label: 'Unassigned' },
      ...batches.data.map((b) => ({ value: b.id, label: `${b.name} (${b.grade} · ${b.subject})` })),
    ],
    [batches.data],
  );

  const activeStudentOptions = useMemo(
    () =>
      students.data
        .filter((s) => s.status !== 'archived')
        .map((s) => ({ value: s.id, label: `${s.student_name} (${s.grade})` })),
    [students.data],
  );

  return (
    <Routes>
      <Route index element={<TuitionDashboard />} />
      <Route
        path="students"
        element={
          <ModuleCrudPage
            moduleId="tuition"
            title="Student Management"
            subtitle="Canonical student registry — feeds Batches, Attendance, Homework, Marks, Fees & 360° Profiles"
            tableName="tuition_students"
            ctaLabel="Add Student"
            fields={[
              { key: 'student_name', label: 'Student Name', type: 'text', required: true },
              { key: 'student_code', label: 'Student Code', type: 'text', placeholder: 'e.g. RMT-2026-001' },
              { key: 'batch_id', label: 'Assigned Batch', type: 'select', options: batchOptions },
              { key: 'grade', label: 'Class', type: 'select', options: [{ value: '12th', label: '12th' }, { value: '11th', label: '11th' }] },
              { key: 'academic_year', label: 'Academic Year', type: 'text', placeholder: '2026-27' },
              { key: 'school_name', label: 'School Name', type: 'text' },
              { key: 'enrolled_subjects', label: 'Subjects', type: 'text', placeholder: 'Physics, Mathematics, Chemistry' },
              { key: 'student_phone', label: 'Student Mobile', type: 'text', placeholder: '+91...' },
              { key: 'email', label: 'Email', type: 'text' },
              { key: 'parent_name', label: 'Parent Name', type: 'text' },
              { key: 'parent_phone', label: 'Parent Phone', type: 'text', placeholder: '+91...' },
              { key: 'monthly_fee_inr', label: 'Monthly Fee ₹', type: 'number' },
              { key: 'fee_status', label: 'Fee Status', type: 'select', options: [{ value: 'paid', label: 'Paid' }, { value: 'pending', label: 'Pending' }, { value: 'partial', label: 'Partial' }] },
              { key: 'admission_date', label: 'Admission Date', type: 'date' },
              { key: 'status', label: 'Status', type: 'select', options: [{ value: 'active', label: 'Active' }, { value: 'archived', label: 'Archived' }] },
              { key: 'notes', label: 'Academic Notes', type: 'textarea' },
            ]}
            columns={[
              { key: 'student_name', label: 'Student' },
              { key: 'student_code', label: 'Code' },
              { key: 'grade', label: 'Class' },
              { key: 'parent_name', label: 'Parent' },
              { key: 'monthly_fee_inr', label: 'Fee ₹', isNumeric: true },
              { key: 'fee_status', label: 'Fee Status' },
            ]}
            extraRecordActions={(row) => (
              <Link
                to={`/tuition/students/${row.id}`}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-[11px] font-medium"
              >
                <UserCheck className="w-3 h-3" /> 360° Profile
              </Link>
            )}
          />
        }
      />
      <Route path="students/:studentId" element={<Student360Page />} />
      <Route path="batches/:batchId" element={<BatchDetailsPage />} />
      <Route
        path="batches"
        element={
          <ModuleCrudPage
            moduleId="tuition"
            title="Batch Management"
            subtitle="11th & 12th TN State Board batches & live student rosters"
            tableName="tuition_batches"
            ctaLabel="New Batch"
            fields={[
              { key: 'name', label: 'Batch Name', type: 'text', required: true },
              { key: 'grade', label: 'Grade', type: 'select', options: [{ value: '12th', label: '12th' }, { value: '11th', label: '11th' }] },
              { key: 'subject', label: 'Subject', type: 'select', options: [{ value: 'Physics', label: 'Physics' }, { value: 'Mathematics', label: 'Mathematics' }, { value: 'Chemistry', label: 'Chemistry' }, { value: 'All', label: 'All PCM' }] },
              { key: 'schedule_summary', label: 'Schedule', type: 'text' },
            ]}
            columns={[
              { key: 'name', label: 'Batch' },
              { key: 'grade', label: 'Grade' },
              { key: 'subject', label: 'Subject' },
              { key: 'schedule_summary', label: 'Schedule' },
            ]}
            extraRecordActions={(row) => (
              <Link
                to={`/tuition/batches/${row.id}`}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-[11px] font-medium"
              >
                <Users className="w-3 h-3" /> Roster & Details
              </Link>
            )}
          />
        }
      />
      <Route
        path="classes"
        element={
          <ModuleCrudPage
            moduleId="tuition"
            title="Class Scheduling"
            subtitle="Schedule offline/online classes by batch and subject"
            tableName="tuition_classes"
            ctaLabel="Schedule Class"
            fields={[
              { key: 'title', label: 'Class Title', type: 'text', required: true },
              { key: 'batch_id', label: 'Batch', type: 'select', options: batchOptions },
              { key: 'class_date', label: 'Date', type: 'date', required: true },
              { key: 'start_time', label: 'Start Time', type: 'text', placeholder: '18:00' },
              { key: 'end_time', label: 'End Time', type: 'text', placeholder: '19:30' },
              { key: 'mode', label: 'Mode', type: 'select', options: [{ value: 'offline', label: 'Offline' }, { value: 'online', label: 'Online' }, { value: 'hybrid', label: 'Hybrid' }] },
              { key: 'location_or_link', label: 'Room / Meeting Link', type: 'text' },
            ]}
            columns={[
              { key: 'title', label: 'Class' },
              { key: 'class_date', label: 'Date' },
              { key: 'start_time', label: 'Time' },
              { key: 'mode', label: 'Mode' },
            ]}
          />
        }
      />
      <Route
        path="subjects"
        element={
          <ModuleCrudPage
            moduleId="tuition"
            title="Subject Management"
            subtitle="Canonical TN State Board subjects (Physics, Maths, Chemistry)"
            tableName="tuition_subjects"
            ctaLabel="Add Subject"
            fields={[
              { key: 'name', label: 'Subject Name', type: 'text', required: true },
              { key: 'code', label: 'Code', type: 'text' },
              { key: 'grade', label: 'Class', type: 'select', options: [{ value: '12th', label: '12th' }, { value: '11th', label: '11th' }] },
              { key: 'board', label: 'Board', type: 'text', placeholder: 'TN State Board' },
            ]}
            columns={[
              { key: 'name', label: 'Subject' },
              { key: 'code', label: 'Code' },
              { key: 'grade', label: 'Class' },
              { key: 'board', label: 'Board' },
            ]}
          />
        }
      />
      <Route path="attendance" element={<AttendanceRosterView />} />
      <Route
        path="syllabus"
        element={
          <ModuleCrudPage
            moduleId="tuition"
            title="Syllabus Management (PCM)"
            subtitle="Class → Subject → Unit → Chapter hierarchy"
            tableName="tuition_syllabus"
            ctaLabel="Add Chapter"
            fields={[
              { key: 'grade', label: 'Class', type: 'select', options: [{ value: '12th', label: '12th' }, { value: '11th', label: '11th' }] },
              { key: 'subject', label: 'Subject', type: 'select', options: [{ value: 'Physics', label: 'Physics' }, { value: 'Mathematics', label: 'Mathematics' }, { value: 'Chemistry', label: 'Chemistry' }] },
              { key: 'unit_name', label: 'Unit', type: 'text', required: true },
              { key: 'chapter_name', label: 'Chapter', type: 'text', required: true },
              { key: 'status', label: 'Status', type: 'select', options: [{ value: 'pending', label: 'Pending' }, { value: 'in_progress', label: 'In Progress' }, { value: 'taught', label: 'Taught' }, { value: 'revised', label: 'Revised' }] },
            ]}
            columns={[
              { key: 'grade', label: 'Class' },
              { key: 'subject', label: 'Subject' },
              { key: 'unit_name', label: 'Unit' },
              { key: 'chapter_name', label: 'Chapter' },
              { key: 'status', label: 'Status' },
            ]}
          />
        }
      />
      <Route
        path="homework"
        element={
          <ModuleCrudPage
            moduleId="tuition"
            title="Homework Management"
            subtitle="Batch assignments, due dates & completion tracking"
            tableName="tuition_homework"
            ctaLabel="Assign Homework"
            fields={[
              { key: 'title', label: 'Homework Title', type: 'text', required: true },
              { key: 'batch_id', label: 'Batch', type: 'select', options: batchOptions },
              { key: 'subject', label: 'Subject', type: 'text' },
              { key: 'due_date', label: 'Due Date', type: 'date' },
              { key: 'status', label: 'Status', type: 'select', options: [{ value: 'assigned', label: 'Assigned' }, { value: 'evaluating', label: 'Evaluating' }, { value: 'completed', label: 'Completed' }] },
              { key: 'description', label: 'Instructions', type: 'textarea' },
            ]}
            columns={[
              { key: 'title', label: 'Title' },
              { key: 'subject', label: 'Subject' },
              { key: 'due_date', label: 'Due' },
              { key: 'status', label: 'Status' },
            ]}
          />
        }
      />
      <Route
        path="questions"
        element={
          <ModuleCrudPage
            moduleId="tuition"
            title="Question Bank"
            subtitle="1-mark, 2-mark, 3-mark & 5-mark TN State Board questions"
            tableName="tuition_question_bank"
            ctaLabel="Add Question"
            fields={[
              { key: 'grade', label: 'Class', type: 'select', options: [{ value: '12th', label: '12th' }, { value: '11th', label: '11th' }] },
              { key: 'subject', label: 'Subject', type: 'select', options: [{ value: 'Physics', label: 'Physics' }, { value: 'Mathematics', label: 'Mathematics' }, { value: 'Chemistry', label: 'Chemistry' }] },
              { key: 'chapter', label: 'Chapter', type: 'text', required: true },
              { key: 'mark_category', label: 'Marks', type: 'select', options: [{ value: '1', label: '1 Mark' }, { value: '2', label: '2 Marks' }, { value: '3', label: '3 Marks' }, { value: '5', label: '5 Marks' }] },
              { key: 'difficulty', label: 'Difficulty', type: 'select', options: [{ value: 'easy', label: 'Easy' }, { value: 'medium', label: 'Medium' }, { value: 'hard', label: 'Hard' }] },
              { key: 'question_text', label: 'Question', type: 'textarea', required: true },
              { key: 'answer_key', label: 'Answer Key', type: 'textarea' },
            ]}
            columns={[
              { key: 'subject', label: 'Subject' },
              { key: 'chapter', label: 'Chapter' },
              { key: 'mark_category', label: 'Marks', isNumeric: true },
              { key: 'difficulty', label: 'Difficulty' },
              { key: 'question_text', label: 'Question' },
            ]}
          />
        }
      />
      <Route path="paper-studio" element={<QuestionPaperStudio />} />
      <Route
        path="tests"
        element={
          <ModuleCrudPage
            moduleId="tuition"
            title="Test Management"
            subtitle="Unit tests, revision tests & full syllabus tests linked to batches"
            tableName="tuition_tests"
            ctaLabel="Create Test"
            fields={[
              { key: 'title', label: 'Test Title', type: 'text', required: true },
              { key: 'batch_id', label: 'Batch', type: 'select', options: batchOptions },
              { key: 'subject', label: 'Subject', type: 'text' },
              { key: 'max_marks', label: 'Max Marks', type: 'number' },
              { key: 'test_date', label: 'Test Date', type: 'date' },
            ]}
            columns={[
              { key: 'title', label: 'Test' },
              { key: 'subject', label: 'Subject' },
              { key: 'max_marks', label: 'Max', isNumeric: true },
              { key: 'test_date', label: 'Date' },
            ]}
          />
        }
      />
      <Route path="marks" element={<MarksView />} />
      <Route
        path="fees"
        element={
          <ModuleCrudPage
            moduleId="tuition"
            title="Fees & Accounts"
            subtitle="Monthly fee payments, receipts & tuition expenses linked to student accounts"
            tableName="tuition_fees"
            ctaLabel="Record Fee Entry"
            fields={[
              { key: 'student_id', label: 'Student', type: 'select', options: [{ value: '', label: 'General / Non-student' }, ...activeStudentOptions] },
              { key: 'title', label: 'Description', type: 'text', required: true },
              { key: 'entry_type', label: 'Type', type: 'select', options: [{ value: 'fee_payment', label: 'Fee Payment' }, { value: 'expense', label: 'Expense' }, { value: 'discount', label: 'Discount' }] },
              { key: 'amount_inr', label: 'Amount ₹', type: 'number', required: true },
              { key: 'status', label: 'Status', type: 'select', options: [{ value: 'paid', label: 'Paid' }, { value: 'pending', label: 'Pending' }, { value: 'partial', label: 'Partial' }] },
              { key: 'entry_date', label: 'Date', type: 'date' },
              { key: 'receipt_number', label: 'Receipt #', type: 'text' },
            ]}
            columns={[
              { key: 'title', label: 'Description' },
              { key: 'entry_type', label: 'Type' },
              { key: 'amount_inr', label: 'Amount ₹', isNumeric: true },
              { key: 'status', label: 'Status' },
              { key: 'entry_date', label: 'Date' },
            ]}
          />
        }
      />
      <Route
        path="parents"
        element={
          <ModuleCrudPage
            moduleId="tuition"
            title="Parent Communication"
            subtitle="Communication logs, meetings & WhatsApp reminders linked to students"
            tableName="tuition_parent_comms"
            ctaLabel="Log Communication"
            fields={[
              { key: 'student_id', label: 'Student', type: 'select', options: activeStudentOptions },
              { key: 'channel', label: 'Channel', type: 'select', options: [{ value: 'whatsapp', label: 'WhatsApp' }, { value: 'call', label: 'Phone Call' }, { value: 'in_person', label: 'In Person' }, { value: 'sms', label: 'SMS' }] },
              { key: 'summary', label: 'Summary', type: 'textarea', required: true },
              { key: 'comm_date', label: 'Date', type: 'date' },
            ]}
            columns={[
              { key: 'comm_date', label: 'Date' },
              { key: 'channel', label: 'Channel' },
              { key: 'summary', label: 'Summary' },
            ]}
          />
        }
      />
      <Route
        path="materials"
        element={
          <ModuleCrudPage
            moduleId="tuition"
            title="Study Materials"
            subtitle="Notes, worksheets, previous papers & answer keys"
            tableName="tuition_materials"
            ctaLabel="Add Material"
            fields={[
              { key: 'title', label: 'Title', type: 'text', required: true },
              { key: 'grade', label: 'Class', type: 'text' },
              { key: 'subject', label: 'Subject', type: 'text' },
              { key: 'material_type', label: 'Type', type: 'select', options: [{ value: 'notes', label: 'Notes' }, { value: 'worksheet', label: 'Worksheet' }, { value: 'prev_paper', label: 'Previous Paper' }, { value: 'answer_key', label: 'Answer Key' }] },
              { key: 'url_or_path', label: 'Link / Path', type: 'text' },
            ]}
            columns={[
              { key: 'title', label: 'Material' },
              { key: 'subject', label: 'Subject' },
              { key: 'material_type', label: 'Type' },
            ]}
          />
        }
      />
    </Routes>
  );
}
