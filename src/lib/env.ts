import { z } from 'zod';

const envSchema = z.object({
  VITE_SUPABASE_URL: z.string().url('VITE_SUPABASE_URL must be a valid URL'),
  VITE_SUPABASE_PUBLISHABLE_KEY: z.string().min(20, 'VITE_SUPABASE_PUBLISHABLE_KEY is required'),
  VITE_APP_NAME: z.string().default('M360'),
  VITE_APP_OWNER: z.string().default('Madhavan'),
});

const raw = {
  VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL ?? '',
  VITE_SUPABASE_PUBLISHABLE_KEY:
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY ?? '',
  VITE_APP_NAME: import.meta.env.VITE_APP_NAME ?? 'M360',
  VITE_APP_OWNER: import.meta.env.VITE_APP_OWNER ?? 'Madhavan',
};

const parsed = envSchema.safeParse(raw);

export const envConfig = {
  isValid: parsed.success,
  error: parsed.success ? null : parsed.error.issues.map((i) => i.message).join('; '),
  supabaseUrl: raw.VITE_SUPABASE_URL,
  supabaseKey: raw.VITE_SUPABASE_PUBLISHABLE_KEY,
  appName: raw.VITE_APP_NAME,
  appOwner: raw.VITE_APP_OWNER,
};
