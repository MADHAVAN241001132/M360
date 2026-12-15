import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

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

async function main() {
  loadEnvLocal();
  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const email = process.env.M360_OWNER_EMAIL;
  const password = process.env.M360_OWNER_PASSWORD;

  if (!url || !serviceKey || !email || !password) {
    console.error('Required: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, M360_OWNER_EMAIL, M360_OWNER_PASSWORD');
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Check if owner already exists
  const { data: usersData, error: listErr } = await supabase.auth.admin.listUsers();
  if (listErr) throw listErr;

  let owner = usersData.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  if (!owner) {
    const { data: created, error: createErr } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: 'Madhavan', role: 'owner' },
    });
    if (createErr) throw createErr;
    owner = created.user;
    console.log('Owner account created:', owner.id);
  } else {
    const { error: updateErr } = await supabase.auth.admin.updateUserById(owner.id, {
      password,
      email_confirm: true,
    });
    if (updateErr) throw updateErr;
    console.log('Owner account verified/updated:', owner.id);
  }

  // Ensure owner_profiles and app_preferences exist
  await supabase.from('owner_profiles').upsert({
    id: owner.id,
    email,
    full_name: 'Madhavan',
    tagline: 'Your Life. In Every Dimension.',
    timezone: 'Asia/Kolkata',
  });

  await supabase.from('app_preferences').upsert({
    owner_id: owner.id,
  }, { onConflict: 'owner_id' });

  // Ensure 14 private storage buckets exist
  const buckets = [
    'm360-profile',
    'm360-documents',
    'm360-zentro',
    'm360-tuition',
    'm360-academics',
    'm360-knowledge',
    'm360-certificates',
    'm360-achievements',
    'm360-vision-boards',
    'm360-health-vault',
    'm360-journal-vault',
    'm360-finance-docs',
    'm360-reports',
    'm360-backups',
  ];

  const { data: existingBuckets } = await supabase.storage.listBuckets();
  const existingNames = new Set((existingBuckets ?? []).map((b) => b.name));

  let createdBuckets = 0;
  for (const name of buckets) {
    if (!existingNames.has(name)) {
      const { error } = await supabase.storage.createBucket(name, {
        public: false,
        fileSizeLimit: 20 * 1024 * 1024,
      });
      if (error) {
        console.warn(`Bucket ${name} warning:`, error.message);
      } else {
        createdBuckets++;
      }
    }
  }

  console.log(`Storage buckets verified (${buckets.length} total, ${createdBuckets} newly created, all private).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
