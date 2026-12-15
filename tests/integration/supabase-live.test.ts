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

describe('Supabase Live Backend & RLS Integration', () => {
  it('blocks unauthenticated reads and allows owner CRUD + RPCs with cleanup', async () => {
    if (!supabaseUrl || !supabaseAnon) {
      throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY');
    }

    const anon = createClient(supabaseUrl, supabaseAnon, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // 1. Anon must be blocked by RLS
    const { data: anonRows } = await anon.from('tasks').select('id').limit(1);
    expect(anonRows ?? []).toHaveLength(0);

    // 2. Owner sign-in
    const { data: authData, error: authErr } = await anon.auth.signInWithPassword({
      email: ownerEmail,
      password: ownerPassword,
    });
    expect(authErr).toBeNull();
    expect(authData.user?.email).toBe(ownerEmail);

    // 3. Create isolated test task, read it back, then delete it
    const testId = crypto.randomUUID();
    const { error: insertErr } = await anon.from('tasks').insert({
      id: testId,
      owner_id: authData.user!.id,
      title: '__m360_live_test_task__',
      module: 'planner',
      status: 'todo',
      priority: 'low',
      estimated_minutes: 15,
    });
    expect(insertErr).toBeNull();

    const { data: fetched, error: fetchErr } = await anon
      .from('tasks')
      .select('id, title')
      .eq('id', testId)
      .single();
    expect(fetchErr).toBeNull();
    expect(fetched?.title).toBe('__m360_live_test_task__');

    // 4. Verify RPCs
    const { data: summary, error: rpcErr } = await anon.rpc('get_command_centre_summary');
    expect(rpcErr).toBeNull();
    expect(summary).toBeTruthy();

    const { data: jrnLevel } = await anon.rpc('get_module_ai_privacy_level', { p_module: 'journal' });
    expect(jrnLevel).toBe(0);

    // 5. Cleanup isolated test record
    const { error: delErr } = await anon.from('tasks').delete().eq('id', testId);
    expect(delErr).toBeNull();

    await anon.auth.signOut();
  }, 30_000);
});
