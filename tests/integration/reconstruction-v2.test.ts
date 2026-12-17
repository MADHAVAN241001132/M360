// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';
import {
  isSafeHttpUrl,
  normalizePhoneForDial,
  normalizePhoneForWhatsApp,
} from '../../src/components/shared/ContactActions';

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

describe('M360 Strict Reconstruction — Contact Actions & Relational Workflows', () => {
  it('validates phone normalization, WhatsApp digits, and blocks unsafe javascript: URLs', () => {
    expect(normalizePhoneForDial('9876543210')).toBe('+919876543210');
    expect(normalizePhoneForDial('+91 98765-43210')).toBe('+919876543210');
    expect(normalizePhoneForWhatsApp('9876543210')).toBe('919876543210');
    expect(isSafeHttpUrl('https://github.com/MADHAVAN241001132/M360')).toBe('https://github.com/MADHAVAN241001132/M360');
    expect(isSafeHttpUrl('javascript:alert(1)')).toBeNull();
  });

  it('persists Tuition Enrolments + Draft/Submitted/Edited Attendance Sessions + ZENTRO Meetings + EduSpark Program Rosters', async () => {
    if (!supabaseUrl || !supabaseAnon) throw new Error('Missing Supabase env vars');
    const sb = createClient(supabaseUrl, supabaseAnon, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: authData, error: authErr } = await sb.auth.signInWithPassword({
      email: ownerEmail,
      password: ownerPassword,
    });
    expect(authErr).toBeNull();
    const ownerId = authData.user!.id;

    const batchId = crypto.randomUUID();
    const studentId = crypto.randomUUID();
    const sessionId = crypto.randomUUID();
    const memberId = crypto.randomUUID();
    const meetingId = crypto.randomUUID();
    const programId = crypto.randomUUID();
    const menteeId = crypto.randomUUID();
    const today = new Date().toISOString().slice(0, 10);

    try {
      // 1. RM Tuition Enrolment & Draft -> Submitted -> Edit Attendance Session
      expect((await sb.from('tuition_batches').insert({ id: batchId, owner_id: ownerId, name: '__recon_batch__', grade: '12th', subject: 'Physics' })).error).toBeNull();
      expect((await sb.from('tuition_students').insert({ id: studentId, owner_id: ownerId, batch_id: batchId, student_name: '__recon_student__', student_phone: '9876543210', parent_phone: '9123456780', grade: '12th' })).error).toBeNull();
      expect((await sb.from('tuition_enrolments').insert({ owner_id: ownerId, student_id: studentId, batch_id: batchId, status: 'active' })).error).toBeNull();

      expect((await sb.from('tuition_attendance_sessions').insert({ id: sessionId, owner_id: ownerId, batch_id: batchId, session_date: today, status: 'draft' })).error).toBeNull();
      expect((await sb.from('tuition_attendance').upsert({ owner_id: ownerId, session_id: sessionId, batch_id: batchId, student_id: studentId, attendance_date: today, status: 'present' }, { onConflict: 'student_id,attendance_date' })).error).toBeNull();

      // Submit session
      expect((await sb.from('tuition_attendance_sessions').update({ status: 'submitted', submitted_at: new Date().toISOString() }).eq('id', sessionId)).error).toBeNull();
      // Edit submitted attendance (same row, no duplicate)
      expect((await sb.from('tuition_attendance').upsert({ owner_id: ownerId, session_id: sessionId, batch_id: batchId, student_id: studentId, attendance_date: today, status: 'late', notes: '10m late' }, { onConflict: 'student_id,attendance_date' })).error).toBeNull();

      const { data: attRows } = await sb.from('tuition_attendance').select('status').eq('student_id', studentId).eq('attendance_date', today);
      expect(attRows).toHaveLength(1);
      expect(attRows![0].status).toBe('late');

      // 2. ZENTRO Meeting with participant_member_ids
      expect((await sb.from('zentro_team_members').insert({ id: memberId, owner_id: ownerId, full_name: '__recon_member__', role_title: 'Lead' })).error).toBeNull();
      expect((await sb.from('zentro_meetings').insert({ id: meetingId, owner_id: ownerId, title: '__recon_meeting__', participant_member_ids: [memberId], meeting_date: today, status: 'scheduled' })).error).toBeNull();

      // 3. EduSpark Program Enrolment Roster
      expect((await sb.from('eduspark_programs').insert({ id: programId, owner_id: ownerId, title: '__recon_program__', program_type: 'workshop' })).error).toBeNull();
      expect((await sb.from('eduspark_mentees').insert({ id: menteeId, owner_id: ownerId, full_name: '__recon_mentee__' })).error).toBeNull();
      expect((await sb.from('eduspark_program_enrolments').insert({ owner_id: ownerId, program_id: programId, mentee_id: menteeId, attendance_status: 'present', certificate_issued: true })).error).toBeNull();
    } finally {
      await sb.from('eduspark_program_enrolments').delete().eq('program_id', programId);
      await sb.from('eduspark_mentees').delete().eq('id', menteeId);
      await sb.from('eduspark_programs').delete().eq('id', programId);
      await sb.from('zentro_meetings').delete().eq('id', meetingId);
      await sb.from('zentro_team_members').delete().eq('id', memberId);
      await sb.from('tuition_attendance').delete().eq('student_id', studentId);
      await sb.from('tuition_attendance_sessions').delete().eq('id', sessionId);
      await sb.from('tuition_enrolments').delete().eq('student_id', studentId);
      await sb.from('tuition_students').delete().eq('id', studentId);
      await sb.from('tuition_batches').delete().eq('id', batchId);
    }
  }, 40_000);
});
