// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';
import { getProvidersStatusAsync, handleAIRequest } from '../../server/ai-handler';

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

describe('AI Provider Discovery & Live Gemini Inference', () => {
  it('discovers Gemini models excluding deprecated gemini-2.5-flash, enforces Level 0, and returns genuine Gemini 3.5 Flash Lite response', async () => {
    const statusRes = await getProvidersStatusAsync(true);
    expect(statusRes.status).toBe(200);
    const providers = statusRes.body.providers as Record<
      string,
      { configured: boolean; models: string[]; defaultModel: string }
    >;
    expect(providers.gemini.configured).toBe(true);
    expect(providers.gemini.defaultModel).toBe('gemini-3.5-flash-lite');
    expect(providers.gemini.models).toContain('gemini-3.5-flash-lite');
    expect(providers.gemini.models).not.toContain('gemini-2.5-flash');

    if (!supabaseUrl || !supabaseAnon) throw new Error('Missing Supabase env vars');
    const client = createClient(supabaseUrl, supabaseAnon, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authErr } = await client.auth.signInWithPassword({
      email: ownerEmail,
      password: ownerPassword,
    });
    expect(authErr).toBeNull();
    const token = authData.session!.access_token;

    // Level 0 isolation check
    const level0Res = await handleAIRequest(`Bearer ${token}`, {
      provider: 'gemini',
      model: 'gemini-3.5-flash-lite',
      moduleScope: 'journal',
      prompt: 'Hello',
    });
    expect(level0Res.status).toBe(403);

    // Real Gemini 3.5 Flash Lite inference check
    const liveRes = await handleAIRequest(`Bearer ${token}`, {
      provider: 'gemini',
      model: 'gemini-3.5-flash-lite',
      moduleScope: 'planner',
      prompt: 'Reply with exactly: M360_LIVE_OK',
    });
    expect(liveRes.status).toBe(200);
    expect(liveRes.body.ok).toBe(true);
    expect(String(liveRes.body.text ?? '')).toContain('M360_LIVE_OK');
  }, 30_000);
});
