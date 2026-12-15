import { useMemo, useState } from 'react';
import { ModuleCrudPage } from '@/components/shared/ModuleCrudPage';
import { useSupabaseTable } from '@/hooks/use-supabase-table';
import { calculateAttendanceEligibility, calculateWeightedCGPA } from '@/engines/calculations';

interface CollegeSubject {
  id: string;
  subject_code: string;
  subject_name: string;
  credits: number;
  classes_held: number;
  classes_attended: number;
  od_count: number;
  expected_grade: string;
}

export function CollegeWorkspace() {
  const [tab, setTab] = useState<'subjects' | 'exams'>('subjects');
  const subjects = useSupabaseTable<CollegeSubject>('college_subjects');

  const cgpaSummary = useMemo(
    () =>
      calculateWeightedCGPA(
        subjects.data.map((s) => ({ credits: Number(s.credits), grade: s.expected_grade || 'A' })),
      ),
    [subjects.data],
  );

  const avgAttendance = useMemo(() => {
    const held = subjects.data.reduce((a, s) => a + Number(s.classes_held || 0), 0);
    const att = subjects.data.reduce((a, s) => a + Number(s.classes_attended || 0), 0);
    const od = subjects.data.reduce((a, s) => a + Number(s.od_count || 0), 0);
    return calculateAttendanceEligibility(held, att, od);
  }, [subjects.data]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)]">Simulated Weighted CGPA</div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1">
            {cgpaSummary.cgpa !== null ? cgpaSummary.cgpa : '—'}
          </div>
          <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">{cgpaSummary.totalCredits} credits</div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)]">Attendance (with OD)</div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1">
            {avgAttendance.effectivePercent !== null ? `${avgAttendance.effectivePercent}%` : '—'}
          </div>
          <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">
            {avgAttendance.eligible === null ? 'No classes logged' : avgAttendance.eligible ? 'Eligible (>=75%)' : 'Below 75% threshold'}
          </div>
        </div>
        <div className="m360-card p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase text-[var(--m360-text-muted)]">REC OD Pass</div>
            <div className="text-xs text-[var(--m360-text-muted)] mt-1">Included in effective attendance</div>
          </div>
        </div>
      </div>

      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={() => setTab('subjects')}
          className={`px-3 py-1.5 rounded text-xs font-medium border ${
            tab === 'subjects'
              ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)] border-[var(--m360-primary)]'
              : 'border-[var(--m360-border)] text-[var(--m360-text-muted)]'
          }`}
        >
          Subjects & Attendance
        </button>
        <button
          type="button"
          onClick={() => setTab('exams')}
          className={`px-3 py-1.5 rounded text-xs font-medium border ${
            tab === 'exams'
              ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)] border-[var(--m360-primary)]'
              : 'border-[var(--m360-border)] text-[var(--m360-text-muted)]'
          }`}
        >
          Exams, NPTEL & Hackathons
        </button>
      </div>

      {tab === 'subjects' ? (
        <ModuleCrudPage
          moduleId="college"
          title="College Subjects & Attendance"
          subtitle="Credits, faculty, OD tracking, internal marks & CGPA simulation"
          tableName="college_subjects"
          fields={[
            { key: 'subject_code', label: 'Subject Code', type: 'text', required: true },
            { key: 'subject_name', label: 'Subject Name', type: 'text', required: true },
            { key: 'credits', label: 'Credits', type: 'number' },
            { key: 'classes_held', label: 'Classes Held', type: 'number' },
            { key: 'classes_attended', label: 'Attended', type: 'number' },
            { key: 'od_count', label: 'OD Count', type: 'number' },
            {
              key: 'expected_grade',
              label: 'Expected Grade',
              type: 'select',
              options: ['O', 'A+', 'A', 'B+', 'B', 'C'].map((g) => ({ value: g, label: g })),
            },
          ]}
          columns={[
            { key: 'subject_code', label: 'Code' },
            { key: 'subject_name', label: 'Subject' },
            { key: 'credits', label: 'Credits', isNumeric: true },
            { key: 'classes_attended', label: 'Attended', isNumeric: true },
            { key: 'classes_held', label: 'Held', isNumeric: true },
            { key: 'expected_grade', label: 'Grade' },
          ]}
        />
      ) : (
        <ModuleCrudPage
          moduleId="college"
          title="College Exams, NPTEL & Hackathons"
          subtitle="Internal assessments, semester exams, labs, hackathons & certifications"
          tableName="college_exams"
          fields={[
            { key: 'title', label: 'Exam / Event Title', type: 'text', required: true },
            {
              key: 'exam_type',
              label: 'Type',
              type: 'select',
              options: [
                { value: 'internal', label: 'Internal' },
                { value: 'semester', label: 'Semester' },
                { value: 'lab', label: 'Lab' },
                { value: 'hackathon', label: 'Hackathon' },
                { value: 'nptel', label: 'NPTEL' },
              ],
            },
            { key: 'exam_date', label: 'Date', type: 'date' },
            { key: 'score_obtained', label: 'Score', type: 'number' },
          ]}
          columns={[
            { key: 'title', label: 'Title' },
            { key: 'exam_type', label: 'Type' },
            { key: 'exam_date', label: 'Date' },
            { key: 'score_obtained', label: 'Score', isNumeric: true },
          ]}
        />
      )}
    </div>
  );
}
