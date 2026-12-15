-- M360 Core Foundation Migration
-- Enables extensions, owner profiles, preferences, audit, sync, notifications, and RLS helpers.

create extension if not exists "pgcrypto";
create extension if not exists "pg_trgm";

-- Helper: auto-update updated_at and increment version
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  if to_jsonb(new) ? 'version' then
    new.version = coalesce(old.version, 1) + 1;
  end if;
  return new;
end;
$$;

-- Helper: strict single-owner check
create or replace function public.is_record_owner(record_owner_id uuid)
returns boolean
language sql
stable
as $$
  select auth.uid() is not null and auth.uid() = record_owner_id;
$$;

-- Owner Profile (Single Private Owner: Madhavan)
create table if not exists public.owner_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default 'Madhavan',
  tagline text not null default 'Your Life. In Every Dimension.',
  timezone text not null default 'Asia/Kolkata',
  avatar_path text,
  app_lock_enabled boolean not null default false,
  inactivity_lock_minutes integer not null default 15,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.owner_profiles enable row level security;
drop policy if exists "owner_profiles_select" on public.owner_profiles;
create policy "owner_profiles_select" on public.owner_profiles for select using (auth.uid() = id);
drop policy if exists "owner_profiles_insert" on public.owner_profiles;
create policy "owner_profiles_insert" on public.owner_profiles for insert with check (auth.uid() = id);
drop policy if exists "owner_profiles_update" on public.owner_profiles;
create policy "owner_profiles_update" on public.owner_profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- Application Preferences
create table if not exists public.app_preferences (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  theme_mode text not null default 'light' check (theme_mode in ('light', 'oled', 'soft-dark', 'system')),
  accent_color text not null default '#2563EB',
  module_accents_enabled boolean not null default true,
  font_scale text not null default 'md' check (font_scale in ('sm', 'md', 'lg')),
  reduced_motion boolean not null default false,
  low_bandwidth_mode boolean not null default false,
  sensitive_offline_cache boolean not null default false,
  hide_financial_balances boolean not null default false,
  pinned_routes jsonb not null default '["/","/planner","/goals","/habits","/zentro","/placement","/ai"]'::jsonb,
  recent_routes jsonb not null default '[]'::jsonb,
  dashboard_layout jsonb not null default '{}'::jsonb,
  planner_prefs jsonb not null default '{"sleepStart":"23:00","sleepEnd":"06:30","collegeCommuteMinutes":45,"defaultFocusMinutes":25}'::jsonb,
  ai_prefs jsonb not null default '{"enabled":true,"paused":false,"defaultProvider":"gemini","defaultModel":"gemini-2.5-flash","monthlyBudgetUsd":20}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  version integer not null default 1,
  unique(owner_id)
);

alter table public.app_preferences enable row level security;
drop policy if exists "app_preferences_owner" on public.app_preferences;
create policy "app_preferences_owner" on public.app_preferences for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create trigger trg_app_preferences_updated before update on public.app_preferences
for each row execute function public.handle_updated_at();

-- Universal Tags
create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  color text not null default '#737373',
  module_scope text,
  created_at timestamptz not null default now(),
  unique(owner_id, name)
);
alter table public.tags enable row level security;
drop policy if exists "tags_owner" on public.tags;
create policy "tags_owner" on public.tags for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- Cross-module Record Relationships
create table if not exists public.record_links (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  source_module text not null,
  source_id uuid not null,
  target_module text not null,
  target_id uuid not null,
  link_type text not null default 'related',
  created_at timestamptz not null default now()
);
create index if not exists idx_record_links_source on public.record_links(owner_id, source_module, source_id);
create index if not exists idx_record_links_target on public.record_links(owner_id, target_module, target_id);
alter table public.record_links enable row level security;
drop policy if exists "record_links_owner" on public.record_links;
create policy "record_links_owner" on public.record_links for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- Audit Logs (Immutable append-only for owner)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  module text not null,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists idx_audit_logs_owner_created on public.audit_logs(owner_id, created_at desc);
alter table public.audit_logs enable row level security;
drop policy if exists "audit_logs_select" on public.audit_logs;
create policy "audit_logs_select" on public.audit_logs for select using (auth.uid() = owner_id);
drop policy if exists "audit_logs_insert" on public.audit_logs;
create policy "audit_logs_insert" on public.audit_logs for insert with check (auth.uid() = owner_id);

-- Notifications & Reminders
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  module text not null,
  title text not null,
  body text,
  severity text not null default 'info' check (severity in ('info', 'success', 'warning', 'error')),
  action_route text,
  is_read boolean not null default false,
  remind_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists idx_notifications_owner_unread on public.notifications(owner_id, is_read, created_at desc);
alter table public.notifications enable row level security;
drop policy if exists "notifications_owner" on public.notifications;
create policy "notifications_owner" on public.notifications for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- Offline Sync History & Idempotency Log
create table if not exists public.sync_log (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  client_mutation_id text not null,
  table_name text not null,
  operation text not null check (operation in ('insert', 'update', 'delete')),
  record_id uuid not null,
  status text not null default 'synced' check (status in ('synced', 'conflict', 'failed')),
  conflict_payload jsonb,
  created_at timestamptz not null default now(),
  unique(owner_id, client_mutation_id)
);
alter table public.sync_log enable row level security;
drop policy if exists "sync_log_owner" on public.sync_log;
create policy "sync_log_owner" on public.sync_log for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- Backup Records
create table if not exists public.backup_records (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  scope text not null default 'full',
  storage_path text,
  size_bytes bigint not null default 0,
  checksum text,
  encrypted boolean not null default true,
  status text not null default 'completed',
  created_at timestamptz not null default now()
);
alter table public.backup_records enable row level security;
drop policy if exists "backup_records_owner" on public.backup_records;
create policy "backup_records_owner" on public.backup_records for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
