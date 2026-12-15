import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';
import { rankTuitionMarks } from '../../src/engines/calculations';
import { buildStructuredPdfDocument } from '../../src/engines/export-engine';

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i === -1) continue;
    const k = t.slice(0, i).trim();
    const v = t.slice(i + 1).trim();
    if (!process.env[k]) process.env[k] = v;
  }
}

loadEnvLocal();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnon = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const ownerEmail = process.env.M360_OWNER_EMAIL || 'madhavanraja01@gmail.com';
const ownerPassword = process.env.M360_OWNER_PASSWORD || 'Maddy07@01';

describe('RM Tuition Student 360° Relational E2E & PDF Export', () => {
  it('verifies end-to-end relational lifecycle from Batch -> Student -> Attendance/Homework/Marks/Fees/Comms -> Edit/Archive -> PDF & cleanup', async () => {
    if (!supabaseUrl || !supabaseAnon) {
      throw new Error('Missing Supabase env vars');
    }

    const client = createClient(supabaseUrl, supabaseAnon, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: authData, error: authErr } = await client.auth.signInWithPassword({
      email: ownerEmail,
      password: ownerPassword,
    });
    expect(authErr).toBeNull();
    const ownerId = authData.user!.id;

    const batchId = crypto.randomUUID();
    const studentId = crypto.randomUUID();
    const testId = crypto.randomUUID();
    const hwId = crypto.randomUUID();

    try {
      // 1. Create Batch
      const { error: bErr } = await client.from('tuition_batches').insert({
        id: batchId,
        owner_id: ownerId,
        name: '__m360_rmt_test_batch__',
        grade: '12th',
        subject: 'Physics',
        schedule_summary: 'Mon-Wed-Fri 6 PM',
      });
      expect(bErr).toBeNull();

      // 2. Create Student linked to Batch
      const { error: sErr } = await client.from('tuition_students').insert({
        id: studentId,
        owner_id: ownerId,
        batch_id: batchId,
        student_name: '__m360_rmt_test_student__',
        student_code: 'RMT-TEST-001',
        grade: '12th',
        academic_year: '2026-27',
        enrolled_subjects: 'Physics, Mathematics',
        parent_name: 'Test Parent',
        parent_phone: '9999900000',
        monthly_fee_inr: 2500,
        fee_status: 'paid',
        status: 'active',
      });
      expect(sErr).toBeNull();

      // 3. Attendance upsert for student
      const today = new Date().toISOString().slice(0, 10);
      const { error: aErr } = await client.from('tuition_attendance').upsert(
        {
          owner_id: ownerId,
          batch_id: batchId,
          student_id: studentId,
          attendance_date: today,
          status: 'present',
        },
        { onConflict: 'student_id,attendance_date' },
      );
      expect(aErr).toBeNull();

      // 4. Homework & Student submission
      const { error: hErr } = await client.from('tuition_homework').insert({
        id: hwId,
        owner_id: ownerId,
        batch_id: batchId,
        title: '__m360_rmt_test_hw__',
        subject: 'Physics',
        status: 'assigned',
      });
      expect(hErr).toBeNull();

      const { error: hsErr } = await client.from('tuition_homework_submissions').insert({
        owner_id: ownerId,
        homework_id: hwId,
        student_id: studentId,
        status: 'submitted',
      });
      expect(hsErr).toBeNull();

      // 5. Test, Marks & Auto-Rank
      const { error: tErr } = await client.from('tuition_tests').insert({
        id: testId,
        owner_id: ownerId,
        batch_id: batchId,
        title: '__m360_rmt_test_exam__',
        subject: 'Physics',
        max_marks: 70,
        test_date: today,
      });
      expect(tErr).toBeNull();

      const ranks = rankTuitionMarks([
        { studentId, studentName: '__m360_rmt_test_student__', marksObtained: 66, maxMarks: 70 },
      ]);
      expect(ranks[0].rank).toBe(1);

      const { error: mErr } = await client.from('tuition_marks').insert({
        owner_id: ownerId,
        test_id: testId,
        student_id: studentId,
        marks_obtained: 66,
        max_marks: 70,
        rank_position: ranks[0].rank,
        is_absent: false,
      });
      expect(mErr).toBeNull();

      // 6. Fee Payment & Parent Comm
      const { error: fErr } = await client.from('tuition_fees').insert({
        owner_id: ownerId,
        student_id: studentId,
        entry_type: 'fee_payment',
        title: '__m360_rmt_test_fee__',
        amount_inr: 2500,
        status: 'paid',
        entry_date: today,
      });
      expect(fErr).toBeNull();

      const { error: cErr } = await client.from('tuition_parent_comms').insert({
        owner_id: ownerId,
        student_id: studentId,
        channel: 'whatsapp',
        summary: '__m360_rmt_test_comm__',
        comm_date: today,
      });
      expect(cErr).toBeNull();

      // 7. Edit student name & verify updated record
      const { data: updatedStudent, error: uErr } = await client
        .from('tuition_students')
        .update({ student_name: '__m360_rmt_test_student_edited__' })
        .eq('id', studentId)
        .select('student_name')
        .single();
      expect(uErr).toBeNull();
      expect(updatedStudent?.student_name).toBe('__m360_rmt_test_student_edited__');

      // 8. Archive student & verify historical marks remain while active query excludes archived
      const { error: archErr } = await client
        .from('tuition_students')
        .update({ status: 'archived' })
        .eq('id', studentId);
      expect(archErr).toBeNull();

      const { data: activeStudents } = await client
        .from('tuition_students')
        .select('id')
        .eq('batch_id', batchId)
        .neq('status', 'archived');
      expect(activeStudents ?? []).toHaveLength(0);

      const { data: preservedMarks } = await client
        .from('tuition_marks')
        .select('marks_obtained, rank_position')
        .eq('student_id', studentId);
      expect(preservedMarks ?? []).toHaveLength(1);
      expect(Number(preservedMarks![0].marks_obtained)).toBe(66);

      // 9. PDF generation & Level 0 protection
      const doc = buildStructuredPdfDocument({
        filename: 'test-student-360',
        moduleName: 'RM Tuition Center',
        moduleId: 'tuition',
        title: 'Student 360° Report',
        columns: [
          { header: 'Student', key: 'student' },
          { header: 'Marks', key: 'marks' },
        ],
        rows: [{ student: '__m360_rmt_test_student_edited__', marks: '66 / 70' }],
        summary: [{ label: 'Rank', value: '#1' }],
      });
      expect(doc.getNumberOfPages()).toBeGreaterThanOrEqual(1);
      expect(() =>
        buildStructuredPdfDocument({
          filename: 'blocked',
          moduleName: 'Journal',
          moduleId: 'journal',
          title: 'Private',
          columns: [],
          rows: [],
        }),
      ).toThrow();
    } finally {
      // Cleanup all isolated test records
      await client.from('tuition_parent_comms').delete().eq('student_id', studentId);
      await client.from('tuition_fees').delete().eq('student_id', studentId);
      await client.from('tuition_marks').delete().eq('student_id', studentId);
      await client.from('tuition_homework_submissions').delete().eq('student_id', studentId);
      await client.from('tuition_attendance').delete().eq('student_id', studentId);
      await client.from('tuition_tests').delete().eq('id', testId);
      await client.from('tuition_homework').delete().eq('id', hwId);
      await client.from('tuition_students').delete().eq('id', studentId);
      await client.from('tuition_batches').delete().eq('id', batchId);
    }
  }, 30_000);
});
