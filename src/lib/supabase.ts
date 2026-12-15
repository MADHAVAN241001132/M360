import { createClient } from '@supabase/supabase-js';
import { envConfig } from './env';

export const supabase = envConfig.isValid
  ? createClient(envConfig.supabaseUrl, envConfig.supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'm360-auth-session',
      },
    })
  : null;

export function requireSupabase() {
  if (!supabase) {
    throw new Error(
      `Supabase is not configured. ${envConfig.error ?? 'Check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.'}`,
    );
  }
  return supabase;
}
