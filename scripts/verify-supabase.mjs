import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { Client } from 'pg';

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

function parsePgConnectionString(raw) {
  const withoutProto = raw.replace(/^postgresql:\/\//, '').replace(/^postgres:\/\//, '');
  const lastAt = withoutProto.lastIndexOf('@');
  const creds = withoutProto.slice(0, lastAt);
  const hostPart = withoutProto.slice(lastAt + 1);
  const firstColon = creds.indexOf(':');
  const user = creds.slice(0, firstColon);
  const password = creds.slice(firstColon + 1);
  const [hostPort, dbName = 'postgres'] = hostPart.split('/');
  const [host, portStr = '5432'] = hostPort.split(':');
  return { host, port: Number(portStr), database: dbName, user, password, ssl: { rejectUnauthorized: false } };
}

async function main() {
  loadEnvLocal();
  const url = process.env.VITE_SUPABASE_URL;
  const anonKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  const dbUrl = process.env.SUPABASE_DB_URL;

  const pgClient = new Client(parsePgConnectionString(dbUrl));
  await pgClient.connect();
  const rlsRes = await pgClient.query(`
    select tablename, rowsecurity
    from pg_tables
    where schemaname = 'public' and tablename != '_m360_migrations'
    order by tablename
  `);
  const withoutRls = rlsRes.rows.filter((r) => !r.rowsecurity);
  console.log(`RLS check: ${rlsRes.rows.length} tables checked, ${withoutRls.length} without RLS.`);
  if (withoutRls.length > 0) {
    console.error('Tables missing RLS:', withoutRls.map((r) => r.tablename));
    process.exit(1);
  }
  await pgClient.end();

  // Verify unauthenticated anon client is blocked from reading tasks
  const anonClient = createClient(url, anonKey);
  const { data: anonTasks, error: anonErr } = await anonClient.from('tasks').select('id').limit(1);
  console.log('Anon read check on tasks:', { rowsReturned: anonTasks?.length ?? 0, error: anonErr?.message ?? null });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
