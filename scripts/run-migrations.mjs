import fs from 'node:fs';
import path from 'node:path';
import { Client } from 'pg';

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

function parsePgConnectionString(raw) {
  // Handle passwords containing '@' safely by splitting on the last '@'
  const withoutProto = raw.replace(/^postgresql:\/\//, '').replace(/^postgres:\/\//, '');
  const lastAt = withoutProto.lastIndexOf('@');
  if (lastAt === -1) throw new Error('Invalid SUPABASE_DB_URL format');
  const creds = withoutProto.slice(0, lastAt);
  const hostPart = withoutProto.slice(lastAt + 1);
  const firstColon = creds.indexOf(':');
  const user = creds.slice(0, firstColon);
  const password = creds.slice(firstColon + 1);
  const [hostPort, dbName = 'postgres'] = hostPart.split('/');
  const [host, portStr = '5432'] = hostPort.split(':');
  return {
    host,
    port: Number(portStr),
    database: dbName,
    user,
    password,
    ssl: { rejectUnauthorized: false },
  };
}

async function main() {
  loadEnvLocal();
  const dbUrl = process.env.SUPABASE_DB_URL;
  if (!dbUrl) {
    console.error('Missing SUPABASE_DB_URL in environment or .env.local');
    process.exit(1);
  }

  const client = new Client(parsePgConnectionString(dbUrl));
  await client.connect();
  console.log('Connected to Supabase PostgreSQL.');

  await client.query(`
    create table if not exists public._m360_migrations (
      filename text primary key,
      applied_at timestamptz not null default now()
    );
  `);

  const migrationsDir = path.resolve(process.cwd(), 'supabase/migrations');
  const files = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort();

  const appliedRes = await client.query('select filename from public._m360_migrations');
  const applied = new Set(appliedRes.rows.map((r) => r.filename));

  let appliedCount = 0;
  for (const file of files) {
    if (applied.has(file)) {
      console.log(`Skipping already applied: ${file}`);
      continue;
    }
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    console.log(`Applying migration: ${file}...`);
    await client.query('begin');
    try {
      await client.query(sql);
      await client.query('insert into public._m360_migrations (filename) values ($1)', [file]);
      await client.query('commit');
      appliedCount++;
      console.log(`Applied ${file}`);
    } catch (err) {
      await client.query('rollback');
      console.error(`Failed migration ${file}:`, err.message);
      process.exit(1);
    }
  }

  const tablesRes = await client.query(`
    select count(*)::int as cnt
    from information_schema.tables
    where table_schema = 'public' and table_type = 'BASE TABLE'
  `);

  console.log(`Migration complete. Newly applied: ${appliedCount}. Total public tables: ${tablesRes.rows[0].cnt}`);
  await client.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
