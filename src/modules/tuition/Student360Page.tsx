import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle2, FileText, MessageSquare, Phone, User, Wallet } from 'lucide-react';
import { useSupabaseTable } from '@/hooks/use-supabase-table';
import { PdfPreviewDialog } from '@/components/shared/PdfPreviewDialog';
import { UniversalFileManager } from '@/components/shared/UniversalFileManager';
import { ContactActions } from '@/components/shared/ContactActions';

interface StudentRow {
  id: string;
  batch_id?: string | null;
  student_name: string;
  student_code?: string | null;
  academic_year?: string | null;
  grade: string;
  enrolled_subjects?: string | null;
  student_phone?: string | null;
  email?: string | null;
  parent_name?: string | null;
  parent_phone?: string | null;
  monthly_fee_inr?: number;
  fee_status?: string;
  attendance_percent?: number;
  admission_date?: string | null;
  status?: string;
  strengths?: string | null;
  weaknesses?: string | null;
  notes?: string | null;
}

interface BatchRow {
  id: string;
  name: string;
  grade: string;
  subject: string;
  schedule_summary?: string | null;
}

interface AttendanceRow {
  id: string;
  student_id: string;
  attendance_date: string;
  status: string;
  notes?: string | null;
}

interface MarkRow {
  id: string;
  test_id: string;
  student_id: string;
  marks_obtained: number;
  max_marks: number;
  rank_position?: number | null;
  is_absent?: boolean;
  remarks?: string | null;
}

interface TestRow {
  id: string;
  title: string;
  subject: string;
  test_date: string;
  max_marks: number;
}

interface FeeRow {
  id: string;
  student_id?: string | null;
  entry_type: string;
  title: string;
  amount_inr: number;
  status: string;
  entry_date: string;
  receipt_number?: string | null;
}

interface CommRow {
  id: string;
  student_id?: string | null;
  channel: string;
  summary: string;
  comm_date: string;
}

export function Student360Page() {
  const { studentId } = useParams<{ studentId: string }>();
  const students = useSupabaseTable<StudentRow>('tuition_students');
  const batches = useSupabaseTable<BatchRow>('tuition_batches');
  const attendance = useSupabaseTable<AttendanceRow>('tuition_attendance');
  const marks = useSupabaseTable<MarkRow>('tuition_marks');
  const tests = useSupabaseTable<TestRow>('tuition_tests');
  const fees = useSupabaseTable<FeeRow>('tuition_fees');
  const comms = useSupabaseTable<CommRow>('tuition_parent_comms');

  const [commSummary, setCommSummary] = useState('');
  const [commChannel, setCommChannel] = useState('whatsapp');
  const [pdfOpen, setPdfOpen] = useState(false);

  const student = useMemo(
    () => students.data.find((s) => s.id === studentId),
    [students.data, studentId],
  );

  const batch = useMemo(
    () => batches.data.find((b) => b.id === student?.batch_id),
    [batches.data, student?.batch_id],
  );

  const studentAttendance = useMemo(
    () => attendance.data.filter((a) => a.student_id === studentId),
    [attendance.data, studentId],
  );

  const attendanceStats = useMemo(() => {
    const total = studentAttendance.length;
    const present = studentAttendance.filter((a) => a.status === 'present').length;
    const late = studentAttendance.filter((a) => a.status === 'late').length;
    const absent = studentAttendance.filter((a) => a.status === 'absent').length;
    const excused = studentAttendance.filter((a) => a.status === 'excused').length;
    const effectiveTotal = total - excused;
    const pct = effectiveTotal > 0 ? Math.round(((present + late) / effectiveTotal) * 100) : 100;
    return { total, present, late, absent, excused, pct };
  }, [studentAttendance]);

  const studentMarks = useMemo(
    () =>
      marks.data
        .filter((m) => m.student_id === studentId)
        .map((m) => {
          const test = tests.data.find((t) => t.id === m.test_id);
          return {
            ...m,
            testTitle: test?.title ?? 'Assessment',
            subject: test?.subject ?? 'PCM',
            testDate: test?.test_date ?? '',
          };
        }),
    [marks.data, tests.data, studentId],
  );

  const avgMarksPct = useMemo(() => {
    const valid = studentMarks.filter((m) => !m.is_absent && Number(m.max_marks) > 0);
    if (valid.length === 0) return 0;
    const sum = valid.reduce((a, m) => a + (Number(m.marks_obtained) / Number(m.max_marks)) * 100, 0);
    return Math.round(sum / valid.length);
  }, [studentMarks]);

  const studentFees = useMemo(
    () => fees.data.filter((f) => f.student_id === studentId),
    [fees.data, studentId],
  );

  const totalPaid = useMemo(
    () =>
      studentFees
        .filter((f) => f.entry_type === 'fee_payment' && f.status === 'paid')
        .reduce((a, f) => a + Number(f.amount_inr || 0), 0),
    [studentFees],
  );

  const studentComms = useMemo(
    () => comms.data.filter((c) => c.student_id === studentId),
    [comms.data, studentId],
  );

  if (students.isLoading) {
    return <div className="m360-card p-8 text-center text-xs text-[var(--m360-text-muted)]">Loading Student 360° profile...</div>;
  }

  if (!student) {
    return (
      <div className="m360-card p-8 text-center space-y-3">
        <p className="text-sm font-semibold">Student not found</p>
        <Link to="/tuition/students" className="inline-flex items-center gap-1.5 text-xs underline">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Student Management
        </Link>
      </div>
    );
  }

  const handleAddComm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commSummary.trim()) return;
    await comms.createRecord({
      student_id: student.id,
      channel: commChannel,
      summary: commSummary.trim(),
      comm_date: new Date().toISOString().slice(0, 10),
    });
    setCommSummary('');
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            to="/tuition/students"
            className="inline-flex items-center gap-1 text-xs text-[var(--m360-text-muted)] hover:text-[var(--m360-text)]"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Students
          </Link>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="font-headline text-xl font-semibold">{student.student_name}</h2>
            {student.student_code && (
              <span className="px-2 py-0.5 rounded text-[11px] font-mono border border-[var(--m360-border)]">
                {student.student_code}
              </span>
            )}
            <span className="px-2 py-0.5 rounded text-[11px] font-mono uppercase bg-[var(--m360-surface-secondary)] border border-[var(--m360-border)]">
              {student.status ?? 'active'}
            </span>
          </div>
          <p className="text-xs text-[var(--m360-text-muted)]">
            {student.grade} ·{' '}
            {batch ? (
              <Link to={`/tuition/batches/${batch.id}`} className="underline hover:text-[var(--m360-text)]">
                Batch: {batch.name} ({batch.subject})
              </Link>
            ) : (
              'No batch assigned'
            )}{' '}
            · Academic Year {student.academic_year ?? '2026-27'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPdfOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium"
        >
          <FileText className="w-3.5 h-3.5" /> Export Student 360° PDF
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" /> Attendance
          </div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1">{attendanceStats.pct}%</div>
          <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">
            P:{attendanceStats.present} · L:{attendanceStats.late} · A:{attendanceStats.absent} · E:{attendanceStats.excused}
          </div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" /> Test Average
          </div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1">{avgMarksPct}%</div>
          <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">
            {studentMarks.length} tests recorded
          </div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5">
            <Wallet className="w-3.5 h-3.5" /> Total Fees Paid
          </div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1">
            ₹{totalPaid.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">
            Monthly: ₹{Number(student.monthly_fee_inr ?? 0).toLocaleString('en-IN')} ({student.fee_status ?? 'paid'})
          </div>
        </div>
        <div className="m360-card p-4 space-y-1.5">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5" /> Quick Contact
          </div>
          <div className="font-medium text-xs truncate">Parent: {student.parent_name || '—'}</div>
          <ContactActions label="Parent" phone={student.parent_phone} compact />
          <ContactActions label="Student" phone={student.student_phone} email={student.email} compact />
        </div>
      </div>

      {/* Academic & Personal Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="m360-card p-5 space-y-3">
          <h3 className="font-headline text-sm font-semibold flex items-center gap-2">
            <User className="w-4 h-4" /> Student Profile & Academic Notes
          </h3>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <div className="text-[10px] uppercase text-[var(--m360-text-muted)]">Enrolled Subjects</div>
              <div className="font-medium mt-0.5">{student.enrolled_subjects || 'Physics, Mathematics, Chemistry'}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-[var(--m360-text-muted)]">Admission Date</div>
              <div className="font-medium mt-0.5">{student.admission_date || '—'}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-[var(--m360-text-muted)]">Strengths</div>
              <div className="mt-0.5">{student.strengths || '—'}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-[var(--m360-text-muted)]">Focus Areas</div>
              <div className="mt-0.5">{student.weaknesses || '—'}</div>
            </div>
          </div>
          {student.notes && (
            <div className="text-xs text-[var(--m360-text-muted)] pt-2 border-t border-[var(--m360-border-subtle)]">
              {student.notes}
            </div>
          )}
        </div>

        {/* Parent Communication Quick Log */}
        <div className="m360-card p-5 space-y-3">
          <h3 className="font-headline text-sm font-semibold flex items-center gap-2">
            <MessageSquare className="w-4 h-4" /> Parent Communication Log ({studentComms.length})
          </h3>
          <form onSubmit={handleAddComm} className="flex gap-2">
            <select
              value={commChannel}
              onChange={(e) => setCommChannel(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
            >
              <option value="whatsapp">WhatsApp</option>
              <option value="call">Call</option>
              <option value="in_person">In Person</option>
              <option value="sms">SMS</option>
            </select>
            <input
              value={commSummary}
              onChange={(e) => setCommSummary(e.target.value)}
              placeholder="Log parent update or feedback..."
              className="flex-1 px-3 py-1.5 text-xs rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium"
            >
              Log
            </button>
          </form>
          <div className="space-y-2 max-h-40 overflow-y-auto m360-scroll-subtle">
            {studentComms.length === 0 ? (
              <p className="text-xs text-[var(--m360-text-muted)]">No parent communications logged yet.</p>
            ) : (
              studentComms.map((c) => (
                <div key={c.id} className="p-2.5 rounded border border-[var(--m360-border-subtle)] text-xs">
                  <div className="flex justify-between text-[10px] font-mono text-[var(--m360-text-muted)]">
                    <span className="uppercase">{c.channel}</span>
                    <span>{c.comm_date}</span>
                  </div>
                  <div className="mt-1">{c.summary}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Test Marks & Ranks Table */}
      <div className="m360-card overflow-hidden">
        <div className="px-5 py-3 border-b border-[var(--m360-border)] font-headline text-sm font-semibold">
          Test Performance & Ranks ({studentMarks.length})
        </div>
        {studentMarks.length === 0 ? (
          <div className="p-6 text-center text-xs text-[var(--m360-text-muted)]">No test marks recorded for this student yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[var(--m360-surface-secondary)] border-b border-[var(--m360-border)] text-[10px] uppercase text-[var(--m360-text-muted)]">
                  <th className="px-4 py-2">Test</th>
                  <th className="px-4 py-2">Subject</th>
                  <th className="px-4 py-2">Date</th>
                  <th className="px-4 py-2">Score</th>
                  <th className="px-4 py-2">Rank</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--m360-border-subtle)]">
                {studentMarks.map((m) => (
                  <tr key={m.id}>
                    <td className="px-4 py-2.5 font-medium">{m.testTitle}</td>
                    <td className="px-4 py-2.5">{m.subject}</td>
                    <td className="px-4 py-2.5 font-mono">{m.testDate || '—'}</td>
                    <td className="px-4 py-2.5 font-mono tabular-nums">
                      {m.is_absent ? 'Absent' : `${m.marks_obtained} / ${m.max_marks}`}
                    </td>
                    <td className="px-4 py-2.5 font-mono font-bold">
                      {m.rank_position ? `#${m.rank_position}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Attendance & Fee History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="m360-card p-5 space-y-3">
          <h3 className="font-headline text-sm font-semibold">Recent Attendance ({studentAttendance.length})</h3>
          {studentAttendance.length === 0 ? (
            <p className="text-xs text-[var(--m360-text-muted)]">No attendance sessions recorded yet.</p>
          ) : (
            <div className="space-y-1.5 max-h-48 overflow-y-auto m360-scroll-subtle">
              {studentAttendance.slice(0, 15).map((a) => (
                <div key={a.id} className="flex items-center justify-between text-xs px-3 py-1.5 rounded bg-[var(--m360-surface-secondary)]/50">
                  <span className="font-mono">{a.attendance_date}</span>
                  <span className="uppercase font-mono text-[11px]">{a.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="m360-card p-5 space-y-3">
          <h3 className="font-headline text-sm font-semibold">Fee Ledger ({studentFees.length})</h3>
          {studentFees.length === 0 ? (
            <p className="text-xs text-[var(--m360-text-muted)]">No fee entries recorded for this student yet.</p>
          ) : (
            <div className="space-y-1.5 max-h-48 overflow-y-auto m360-scroll-subtle">
              {studentFees.map((f) => (
                <div key={f.id} className="flex items-center justify-between text-xs px-3 py-1.5 rounded bg-[var(--m360-surface-secondary)]/50">
                  <div>
                    <div className="font-medium">{f.title}</div>
                    <div className="text-[10px] font-mono text-[var(--m360-text-muted)]">{f.entry_date} · {f.status}</div>
                  </div>
                  <span className="font-mono font-semibold tabular-nums">₹{Number(f.amount_inr).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Student Documents & Report Attachments */}
      <div className="m360-card p-5 space-y-3">
        <h3 className="font-headline text-sm font-semibold">Student Documents & Attachments</h3>
        <UniversalFileManager
          moduleId="tuition"
          entityType="tuition_students"
          entityId={student.id}
          compact
        />
      </div>

      <PdfPreviewDialog
        open={pdfOpen}
        onClose={() => setPdfOpen(false)}
        filename={`rm-tuition-student-${student.student_name.toLowerCase().replace(/\s+/g, '-')}`}
        moduleName="RM Tuition Center"
        moduleId="tuition"
        defaultTitle={`Student 360° Progress Report — ${student.student_name}`}
        defaultSubtitle={`${student.grade} · ${batch?.name ?? 'General'} · Parent: ${student.parent_name ?? '—'}`}
        columns={[
          { header: 'Test', key: 'testTitle' },
          { header: 'Subject', key: 'subject' },
          { header: 'Date', key: 'testDate' },
          { header: 'Marks', key: 'marks_obtained' },
          { header: 'Max', key: 'max_marks' },
          { header: 'Rank', key: 'rank_position' },
        ]}
        rows={studentMarks as Array<Record<string, unknown>>}
        summary={[
          { label: 'Attendance', value: `${attendanceStats.pct}%` },
          { label: 'Test Average', value: `${avgMarksPct}%` },
          { label: 'Fees Paid', value: `₹${totalPaid.toLocaleString('en-IN')}` },
          { label: 'Fee Status', value: student.fee_status ?? 'paid' },
        ]}
        notes={[
          `Parent: ${student.parent_name ?? '—'} (${student.parent_phone ?? '—'})`,
          `Strengths: ${student.strengths ?? '—'}`,
          `Focus Areas: ${student.weaknesses ?? '—'}`,
        ]}
      />
    </div>
  );
}
