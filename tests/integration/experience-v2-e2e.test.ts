// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';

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

describe('M360 Experience 2.0 — Cross-Module Relational & File Storage E2E', () => {
  it('verifies ZENTRO, EduSpark, Placement, Universal File Manager (private signed URL), Entity Links & Automation Studio with clean teardown', async () => {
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

    const teamId = crypto.randomUUID();
    const clientId = crypto.randomUUID();
    const projectId = crypto.randomUUID();
    const meetingId = crypto.randomUUID();
    const instId = crypto.randomUUID();
    const menteeId = crypto.randomUUID();
    const sessionId = crypto.randomUUID();
    const topicId = crypto.randomUUID();
    const docId = crypto.randomUUID();
    const ruleId = crypto.randomUUID();
    const storagePath = `${ownerId}/test/${Date.now()}-v2-check.txt`;

    try {
      // 1. ZENTRO Relational Flow
      expect((await sb.from('zentro_team_members').insert({ id: teamId, owner_id: ownerId, full_name: '__v2_lead__', role_title: 'Engineer' })).error).toBeNull();
      expect((await sb.from('zentro_clients').insert({ id: clientId, owner_id: ownerId, company_name: '__v2_client__' })).error).toBeNull();
      expect((await sb.from('zentro_projects').insert({ id: projectId, owner_id: ownerId, name: '__v2_project__', client_id: clientId, manager_member_id: teamId, stage: 'development' })).error).toBeNull();
      expect((await sb.from('zentro_meetings').insert({ id: meetingId, owner_id: ownerId, title: '__v2_meeting__', project_id: projectId, client_id: clientId })).error).toBeNull();

      // 2. EduSpark Relational Flow
      expect((await sb.from('eduspark_institutions').insert({ id: instId, owner_id: ownerId, name: '__v2_school__', inst_type: 'school' })).error).toBeNull();
      expect((await sb.from('eduspark_mentees').insert({ id: menteeId, owner_id: ownerId, full_name: '__v2_mentee__' })).error).toBeNull();
      expect((await sb.from('eduspark_sessions').insert({ id: sessionId, owner_id: ownerId, title: '__v2_session__', mentee_id: menteeId, institution_id: instId })).error).toBeNull();

      // 3. Placement Topic
      expect((await sb.from('placement_topics').insert({ id: topicId, owner_id: ownerId, name: '__v2_dp_topic__', mastery_percent: 40 })).error).toBeNull();

      // 4. Universal File Manager (private upload + Postgres metadata + Entity Link + Signed URL)
      const { error: upErr } = await sb.storage
        .from('m360-private-docs')
        .upload(storagePath, Buffer.from('M360 V2 private doc check'), { contentType: 'text/plain' });
      expect(upErr).toBeNull();

      expect((await sb.from('m360_documents').insert({
        id: docId,
        owner_id: ownerId,
        bucket_name: 'm360-private-docs',
        storage_path: storagePath,
        file_name: 'v2-check.txt',
        mime_type: 'text/plain',
        file_size_bytes: 24,
        module_id: 'zentro',
      })).error).toBeNull();

      expect((await sb.from('m360_entity_links').insert({
        owner_id: ownerId,
        source_type: 'zentro_projects',
        source_id: projectId,
        target_type: 'document',
        target_id: docId,
        relationship_type: 'attachment',
      })).error).toBeNull();

      const { data: signed, error: signErr } = await sb.storage
        .from('m360-private-docs')
        .createSignedUrl(storagePath, 120);
      expect(signErr).toBeNull();
      expect(signed?.signedUrl).toContain('token=');

      // 5. Automation Studio
      expect((await sb.from('m360_automation_rules').insert({
        id: ruleId,
        owner_id: ownerId,
        name: '__v2_rule__',
        trigger_event: 'zentro.meeting.created',
        action_type: 'create_planner_task',
      })).error).toBeNull();
    } finally {
      await sb.from('m360_automation_rules').delete().eq('id', ruleId);
      await sb.from('m360_entity_links').delete().eq('source_id', projectId);
      await sb.from('m360_documents').delete().eq('id', docId);
      await sb.storage.from('m360-private-docs').remove([storagePath]);
      await sb.from('placement_topics').delete().eq('id', topicId);
      await sb.from('eduspark_sessions').delete().eq('id', sessionId);
      await sb.from('eduspark_mentees').delete().eq('id', menteeId);
      await sb.from('eduspark_institutions').delete().eq('id', instId);
      await sb.from('zentro_meetings').delete().eq('id', meetingId);
      await sb.from('zentro_projects').delete().eq('id', projectId);
      await sb.from('zentro_clients').delete().eq('id', clientId);
      await sb.from('zentro_team_members').delete().eq('id', teamId);
    }
  }, 40_000);
});
