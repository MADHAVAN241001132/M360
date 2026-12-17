-- Migration 0010: M360 Experience 2.0 — Universal File Manager, Entity Relationship Engine,
-- Automation Studio, Global Activity Timeline & Relational Tuition/EduSpark/Placement Enhancements.
-- Strictly non-destructive additive migration.

-- 1. Universal Document & Media Registry (metadata in Postgres, binaries in private Supabase Storage)
create table if not exists public.m360_documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  bucket_name text not null default 'm360-private-docs',
  storage_path text not null,
  file_name text not null,
  mime_type text,
  file_size_bytes bigint not null default 0,
  module_id text not null default 'knowledge',
  category text default 'general',
  tags text[] not null default '{}',
  version integer not null default 1,
  is_archived boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.m360_documents enable row level security;
drop policy if exists "m360_documents_owner" on public.m360_documents;
create policy "m360_documents_owner" on public.m360_documents
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- 2. Universal Entity Relationship Engine (many-to-many linking without duplicate records)
create table if not exists public.m360_entity_links (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  source_type text not null,
  source_id uuid not null,
  target_type text not null,
  target_id uuid not null,
  relationship_type text not null default 'related',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique(owner_id, source_type, source_id, target_type, target_id, relationship_type)
);
create index if not exists idx_m360_entity_links_source on public.m360_entity_links(owner_id, source_type, source_id);
create index if not exists idx_m360_entity_links_target on public.m360_entity_links(owner_id, target_type, target_id);
alter table public.m360_entity_links enable row level security;
drop policy if exists "m360_entity_links_owner" on public.m360_entity_links;
create policy "m360_entity_links_owner" on public.m360_entity_links
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- 3. Cross-Module Automation Studio
create table if not exists public.m360_automation_rules (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  trigger_event text not null,
  condition_json jsonb not null default '{}'::jsonb,
  action_type text not null,
  action_config jsonb not null default '{}'::jsonb,
  is_enabled boolean not null default true,
  requires_approval boolean not null default false,
  last_run_at timestamptz,
  run_count integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.m360_automation_rules enable row level security;
drop policy if exists "m360_automation_rules_owner" on public.m360_automation_rules;
create policy "m360_automation_rules_owner" on public.m360_automation_rules
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.m360_automation_logs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  rule_id uuid references public.m360_automation_rules(id) on delete set null,
  status text not null default 'executed' check (status in ('executed', 'skipped', 'failed', 'pending_approval')),
  summary text not null,
  payload jsonb not null default '{}'::jsonb,
  executed_at timestamptz not null default now()
);
alter table public.m360_automation_logs enable row level security;
drop policy if exists "m360_automation_logs_owner" on public.m360_automation_logs;
create policy "m360_automation_logs_owner" on public.m360_automation_logs
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- 4. Global Activity Timeline (secret-free audit trail)
create table if not exists public.m360_activity_logs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  module_id text not null,
  entity_type text not null,
  entity_id text,
  action text not null,
  summary text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists idx_m360_activity_owner_created on public.m360_activity_logs(owner_id, created_at desc);
alter table public.m360_activity_logs enable row level security;
drop policy if exists "m360_activity_logs_owner" on public.m360_activity_logs;
create policy "m360_activity_logs_owner" on public.m360_activity_logs
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- 5. RM Tuition Canonical Academic Years & Subjects + Student enhancements
create table if not exists public.tuition_academic_years (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  label text not null,
  start_date date,
  end_date date,
  is_current boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.tuition_academic_years enable row level security;
drop policy if exists "tuition_academic_years_owner" on public.tuition_academic_years;
create policy "tuition_academic_years_owner" on public.tuition_academic_years
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.tuition_subjects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  code text,
  grade text not null default '12th',
  board text not null default 'TN State Board',
  created_at timestamptz not null default now()
);
alter table public.tuition_subjects enable row level security;
drop policy if exists "tuition_subjects_owner" on public.tuition_subjects;
create policy "tuition_subjects_owner" on public.tuition_subjects
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

alter table public.tuition_students
  add column if not exists school_name text,
  add column if not exists academic_goals text,
  add column if not exists photo_document_id uuid references public.m360_documents(id) on delete set null;

-- 6. EduSpark Relational Links (Sessions <-> Mentees/Institutions, Programs <-> Institutions)
alter table public.eduspark_sessions
  add column if not exists mentee_id uuid references public.eduspark_mentees(id) on delete set null,
  add column if not exists institution_id uuid references public.eduspark_institutions(id) on delete set null,
  add column if not exists session_date date;

alter table public.eduspark_programs
  add column if not exists institution_id uuid references public.eduspark_institutions(id) on delete set null;

-- 7. Grants for authenticated role
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
