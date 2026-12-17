import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Calendar, CheckCircle2, ClipboardList, UserPlus, Users, Wallet } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/providers/AuthProvider';
import { useSupabaseTable } from '@/hooks/use-supabase-table';
import { ContactActions } from '@/components/shared/ContactActions';
import { EntitySelector } from '@/components/shared/EntitySelector';

interface BatchRow {
  id: string;
  name: string;
  grade: string;
  board: string;
  subject: string;
  schedule_summary?: string | null;
  mode: string;
}

interface StudentRow {
  id: string;
  batch_id?: string | null;
  student_name: string;
  student_code?: string | null;
  student_phone?: string | null;
  parent_name?: string | null;
  parent_phone?: string | null;
  email?: string | null;
  grade: string;
  fee_status?: string;
  status?: string;
  admission_date?: string | null;
}

interface EnrolmentRow {
  id: string;
  student_id: string;
  batch_id: string;
  status: string;
  enrolled_at: string;
}

interface AttendanceRow {
  id: string;
  student_id: string;
  batch_id?: string | null;
  attendance_date: string;
  status: string;
}

interface TestRow {
  id: string;
  batch_id?: string | null;
  title: string;
  subject: string;
  max_marks: number;
  test_date: string;
}

interface HomeworkRow {
  id: string;
  batch_id?: string | null;
  title: string;
  subject: string;
  due_date?: string | null;
  status: string;
}

type BatchTab = 'overview' | 'students' | 'attendance' | 'tests' | 'homework';

export function BatchDetailsPage() {
  const { batchId } = useParams<{ batchId: string }>();
  const { user } = useAuth();
  const batches = useSupabaseTable<BatchRow>('tuition_batches');
  const students = useSupabaseTable<StudentRow>('tuition_students');
  const enrolments = useSupabaseTable<EnrolmentRow>('tuition_enrolments');
  const attendance = useSupabaseTable<AttendanceRow>('tuition_attendance');
  const tests = useSupabaseTable<TestRow>('tuition_tests');
  const homework = useSupabaseTable<HomeworkRow>('tuition_homework');

  const [tab, setTab] = useState<BatchTab>('students');
  const [selectedToEnrol, setSelectedToEnrol] = useState<string>('');
  const [enrolMsg, setEnrolMsg] = useState<string | null>(null);

  const batch = useMemo(() => batches.data.find((b) => b.id === batchId), [batches.data, batchId]);

  const enrolledStudents = useMemo(() => {
    const enrolledIds = new Set(
      enrolments.data
        .filter((e) => e.batch_id === batchId && e.status === 'active')
        .map((e) => e.student_id),
    );
    return students.data.filter(
      (s) => s.status !== 'archived' && (s.batch_id === batchId || enrolledIds.has(s.id)),
    );
  }, [students.data, enrolments.data, batchId]);

  const availableToAdd = useMemo(() => {
    const currentIds = new Set(enrolledStudents.map((s) => s.id));
    return students.data
      .filter((s) => s.status !== 'archived' && !currentIds.has(s.id))
      .map((s) => ({
        id: s.id,
        label: s.student_name,
        sublabel: `${s.grade}${s.student_code ? ` · ${s.student_code}` : ''}`,
      }));
  }, [students.data, enrolledStudents]);

  const batchTests = useMemo(() => tests.data.filter((t) => t.batch_id === batchId), [tests.data, batchId]);
  const batchHomework = useMemo(() => homework.data.filter((h) => h.batch_id === batchId), [homework.data, batchId]);
  const batchAttendance = useMemo(
    () => attendance.data.filter((a) => a.batch_id === batchId),
    [attendance.data, batchId],
  );

  const handleEnrolExisting = async () => {
    if (!selectedToEnrol || !batchId || !user?.id || !supabase) return;
    setEnrolMsg(null);
    await supabase.from('tuition_enrolments').upsert(
      {
        owner_id: user.id,
        student_id: selectedToEnrol,
        batch_id: batchId,
        status: 'active',
        enrolled_at: new Date().toISOString().slice(0, 10),
      },
      { onConflict: 'student_id,batch_id' },
    );
    await supabase
      .from('tuition_students')
      .update({ batch_id: batchId })
      .eq('id', selectedToEnrol)
      .eq('owner_id', user.id);

    setSelectedToEnrol('');
    setEnrolMsg('Student enrolled in batch roster.');
    await Promise.all([enrolments.refetch(), students.refetch()]);
  };

  const handleRemoveFromBatch = async (studentId: string) => {
    if (!batchId || !user?.id || !supabase) return;
    await supabase
      .from('tuition_enrolments')
      .update({ status: 'transferred' })
      .eq('student_id', studentId)
      .eq('batch_id', batchId)
      .eq('owner_id', user.id);
    await supabase
      .from('tuition_students')
      .update({ batch_id: null })
      .eq('id', studentId)
      .eq('batch_id', batchId)
      .eq('owner_id', user.id);
    await Promise.all([enrolments.refetch(), students.refetch()]);
  };

  if (batches.isLoading) {
    return <div className="m360-card p-8 text-center text-xs text-[var(--m360-text-muted)]">Loading batch details...</div>;
  }

  if (!batch) {
    return (
      <div className="m360-card p-8 text-center space-y-3">
        <p className="text-sm font-semibold">Batch not found</p>
        <Link to="/tuition/batches" className="text-xs underline">← Back to Batches</Link>
      </div>
    );
  }

  const pendingFeeCount = enrolledStudents.filter((s) => s.fee_status !== 'paid').length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <Link to="/tuition/batches" className="inline-flex items-center gap-1 text-xs text-[var(--m360-text-muted)] hover:text-[var(--m360-text)]">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Batches
          </Link>
          <h2 className="font-headline text-xl font-semibold mt-1">{batch.name}</h2>
          <p className="text-xs text-[var(--m360-text-muted)]">
            {batch.grade} · {batch.board} · {batch.subject} · {batch.schedule_summary || 'Schedule not set'} ({batch.mode})
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/tuition/attendance"
            className="px-3.5 py-2 rounded-lg bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium"
          >
            Take Attendance
          </Link>
          <Link
            to="/tuition/students"
            className="px-3.5 py-2 rounded-lg border border-[var(--m360-border)] text-xs font-medium"
          >
            Register New Student
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> Enrolled Students</div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1">{enrolledStudents.length}</div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5" /> Attendance Logs</div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1">{batchAttendance.length}</div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5"><ClipboardList className="w-3.5 h-3.5" /> Tests & Homework</div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1">{batchTests.length} / {batchHomework.length}</div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5"><Wallet className="w-3.5 h-3.5" /> Pending Fees</div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1">{pendingFeeCount}</div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-1.5 overflow-x-auto m360-scroll-hidden border-b border-[var(--m360-border)] pb-2">
        {(
          [
            { id: 'students', label: `Students Roster (${enrolledStudents.length})` },
            { id: 'overview', label: 'Overview' },
            { id: 'attendance', label: `Attendance (${batchAttendance.length})` },
            { id: 'tests', label: `Tests (${batchTests.length})` },
            { id: 'homework', label: `Homework (${batchHomework.length})` },
          ] as Array<{ id: BatchTab; label: string }>
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              tab === t.id
                ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)]'
                : 'text-[var(--m360-text-muted)] hover:bg-[var(--m360-surface-secondary)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'students' && (
        <div className="space-y-4">
          <div className="m360-card p-4 flex flex-col sm:flex-row sm:items-end gap-3">
            <div className="flex-1">
              <EntitySelector
                label="Enrol Existing Student into This Batch"
                entities={availableToAdd}
                value={selectedToEnrol}
                onChange={(v) => setSelectedToEnrol(String(v))}
                placeholder="Search existing students by name or code..."
              />
            </div>
            <button
              type="button"
              disabled={!selectedToEnrol}
              onClick={handleEnrolExisting}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium disabled:opacity-50"
            >
              <UserPlus className="w-3.5 h-3.5" /> Enrol Student
            </button>
          </div>
          {enrolMsg && <p className="text-xs text-[var(--m360-success)]">{enrolMsg}</p>}

          {enrolledStudents.length === 0 ? (
            <div className="m360-card p-8 text-center text-xs text-[var(--m360-text-muted)]">
              No students enrolled in {batch.name} yet. Enrol an existing student above or register a new student.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {enrolledStudents.map((s) => (
                <div key={s.id} className="m360-card p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link to={`/tuition/students/${s.id}`} className="font-headline text-sm font-semibold hover:underline">
                        {s.student_name}
                      </Link>
                      <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">
                        {s.student_code || s.id.slice(0, 8)} · {s.grade} · Fee: {s.fee_status ?? 'paid'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveFromBatch(s.id)}
                      className="text-[11px] text-[var(--m360-text-muted)] hover:text-[var(--m360-error)]"
                    >
                      Transfer Out
                    </button>
                  </div>
                  <ContactActions
                    label="Student"
                    phone={s.student_phone}
                    email={s.email}
                    compact
                  />
                  <ContactActions
                    label={`Parent${s.parent_name ? ` (${s.parent_name})` : ''}`}
                    phone={s.parent_phone}
                    compact
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'overview' && (
        <div className="m360-card p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div><span className="text-[var(--m360-text-muted)]">Batch Name:</span> <strong>{batch.name}</strong></div>
          <div><span className="text-[var(--m360-text-muted)]">Class & Board:</span> <strong>{batch.grade} · {batch.board}</strong></div>
          <div><span className="text-[var(--m360-text-muted)]">Subject:</span> <strong>{batch.subject}</strong></div>
          <div><span className="text-[var(--m360-text-muted)]">Mode:</span> <strong className="capitalize">{batch.mode}</strong></div>
          <div className="sm:col-span-2"><span className="text-[var(--m360-text-muted)]">Schedule:</span> <strong>{batch.schedule_summary || '—'}</strong></div>
        </div>
      )}

      {tab === 'attendance' && (
        <div className="m360-card divide-y divide-[var(--m360-border-subtle)] text-xs">
          {batchAttendance.length === 0 ? (
            <div className="p-6 text-center text-[var(--m360-text-muted)]">No attendance submitted for this batch yet.</div>
          ) : (
            batchAttendance.slice(0, 30).map((a) => {
              const st = students.data.find((s) => s.id === a.student_id);
              return (
                <div key={a.id} className="px-4 py-2.5 flex items-center justify-between">
                  <div>
                    <Link to={`/tuition/students/${a.student_id}`} className="font-medium hover:underline">
                      {st?.student_name ?? a.student_id.slice(0, 8)}
                    </Link>
                    <span className="ml-2 font-mono text-[11px] text-[var(--m360-text-muted)]">{a.attendance_date}</span>
                  </div>
                  <span className="uppercase font-mono text-[11px]">{a.status}</span>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'tests' && (
        <div className="m360-card divide-y divide-[var(--m360-border-subtle)] text-xs">
          {batchTests.length === 0 ? (
            <div className="p-6 text-center text-[var(--m360-text-muted)]">No tests assigned to this batch yet.</div>
          ) : (
            batchTests.map((t) => (
              <div key={t.id} className="px-4 py-3 flex items-center justify-between">
                <div>
                  <div className="font-medium">{t.title}</div>
                  <div className="text-[11px] text-[var(--m360-text-muted)] font-mono">{t.subject} · {t.test_date}</div>
                </div>
                <span className="font-mono font-semibold">{t.max_marks} marks</span>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'homework' && (
        <div className="m360-card divide-y divide-[var(--m360-border-subtle)] text-xs">
          {batchHomework.length === 0 ? (
            <div className="p-6 text-center text-[var(--m360-text-muted)]">No homework assigned to this batch yet.</div>
          ) : (
            batchHomework.map((h) => (
              <div key={h.id} className="px-4 py-3 flex items-center justify-between">
                <div>
                  <div className="font-medium flex items-center gap-1.5"><BookOpen className="w-3.5 h-3.5" /> {h.title}</div>
                  <div className="text-[11px] text-[var(--m360-text-muted)] font-mono flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> Due: {h.due_date || '—'} · {h.subject}
                  </div>
                </div>
                <span className="uppercase font-mono text-[11px]">{h.status}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
