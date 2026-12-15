-- M360 Stage 6 & 7: AI Personal Assistant, Analytics, Integrations, Reports, Storage & RPCs

-- MODULE 18: AI Personal Assistant (Server-side Privacy Levels 0-4, Approval Queue, Audit)
create table if not exists public.ai_privacy_rules (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  module_key text not null,
  privacy_level integer not null check (privacy_level between 0 and 4),
  updated_at timestamptz not null default now(),
  unique(owner_id, module_key)
);
alter table public.ai_privacy_rules enable row level security;
drop policy if exists "ai_privacy_rules_owner" on public.ai_privacy_rules;
create policy "ai_privacy_rules_owner" on public.ai_privacy_rules for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'New Conversation',
  module_scope text not null default 'general',
  provider text not null default 'gemini' check (provider in ('gemini', 'openai', 'anthropic')),
  model text not null default 'gemini-2.5-flash',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.ai_conversations enable row level security;
drop policy if exists "ai_conversations_owner" on public.ai_conversations;
create policy "ai_conversations_owner" on public.ai_conversations for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  sources jsonb not null default '[]'::jsonb,
  tokens_used integer not null default 0,
  cost_usd numeric(10,6) not null default 0,
  created_at timestamptz not null default now()
);
alter table public.ai_messages enable row level security;
drop policy if exists "ai_messages_owner" on public.ai_messages;
create policy "ai_messages_owner" on public.ai_messages for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.ai_memories (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  module_scope text not null default 'general',
  memory_text text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.ai_memories enable row level security;
drop policy if exists "ai_memories_owner" on public.ai_memories;
create policy "ai_memories_owner" on public.ai_memories for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.ai_approval_queue (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  target_module text not null,
  action_type text not null,
  title text not null,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'executed')),
  idempotency_key text not null,
  executed_at timestamptz,
  created_at timestamptz not null default now(),
  unique(owner_id, idempotency_key)
);
alter table public.ai_approval_queue enable row level security;
drop policy if exists "ai_approval_queue_owner" on public.ai_approval_queue;
create policy "ai_approval_queue_owner" on public.ai_approval_queue for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- MODULE 19: Life Analytics & Performance
create table if not exists public.ana_custom_metrics (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  module text not null,
  unit text not null default 'score',
  weight numeric(4,2) not null default 1.0,
  target_value numeric(10,2),
  created_at timestamptz not null default now()
);
alter table public.ana_custom_metrics enable row level security;
drop policy if exists "ana_custom_metrics_owner" on public.ana_custom_metrics;
create policy "ana_custom_metrics_owner" on public.ana_custom_metrics for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- System: Integrations (67 catalog items), Automations, Reports
create table if not exists public.sys_integrations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  integration_key text not null,
  name text not null,
  category text not null,
  status text not null default 'disconnected' check (status in ('connected', 'disconnected', 'configuration_required', 'authorization_required', 'unsupported', 'manual_import', 'quick_access', 'sync_failed')),
  config jsonb not null default '{}'::jsonb,
  last_synced_at timestamptz,
  updated_at timestamptz not null default now(),
  unique(owner_id, integration_key)
);
alter table public.sys_integrations enable row level security;
drop policy if exists "sys_integrations_owner" on public.sys_integrations;
create policy "sys_integrations_owner" on public.sys_integrations for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.sys_automations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  trigger_type text not null,
  target_module text not null,
  is_enabled boolean not null default false,
  schedule_cron text,
  config jsonb not null default '{}'::jsonb,
  last_run_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.sys_automations enable row level security;
drop policy if exists "sys_automations_owner" on public.sys_automations;
create policy "sys_automations_owner" on public.sys_automations for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- RPC: Command Centre live summary (never returns Journal raw content)
create or replace function public.get_command_centre_summary()
returns jsonb
language plpgsql
security invoker
as $$
declare
  uid uuid := auth.uid();
  res jsonb;
begin
  if uid is null then
    raise exception 'Unauthorized';
  end if;

  select jsonb_build_object(
    'tasks_open', (select count(*) from public.tasks where owner_id = uid and status in ('inbox','todo','in_progress') and deleted_at is null and not is_archived),
    'tasks_done_today', (select count(*) from public.tasks where owner_id = uid and status = 'done' and completed_at::date = current_date),
    'goals_active', (select count(*) from public.goals where owner_id = uid and status = 'active' and deleted_at is null),
    'habits_total', (select count(*) from public.habits where owner_id = uid and not is_archived and deleted_at is null),
    'habits_done_today', (select count(*) from public.habit_logs where owner_id = uid and log_date = current_date and status = 'completed'),
    'zentro_active_projects', (select count(*) from public.zentro_projects where owner_id = uid and status = 'active' and deleted_at is null),
    'dsa_solved', (select count(*) from public.dsa_problems where owner_id = uid and status = 'solved'),
    'tuition_students', (select count(*) from public.tuition_students where owner_id = uid),
    'ai_pending_approvals', (select count(*) from public.ai_approval_queue where owner_id = uid and status = 'pending'),
    'unread_notifications', (select count(*) from public.notifications where owner_id = uid and not is_read)
  ) into res;

  return res;
end;
$$;

-- RPC: Server-side AI Privacy Level check (Enforces Level 0 for Journal & Medical Vault)
create or replace function public.get_module_ai_privacy_level(p_module text)
returns integer
language plpgsql
security invoker
as $$
declare
  uid uuid := auth.uid();
  lvl integer;
begin
  if p_module in ('journal', 'jrn', 'medical_vault') then
    return 0;
  end if;

  select privacy_level into lvl
  from public.ai_privacy_rules
  where owner_id = uid and module_key = p_module;

  if lvl is not null then
    -- Level 0 modules cannot be escalated accidentally without explicit override
    return lvl;
  end if;

  return case
    when p_module in ('tuition', 'rmt', 'health', 'hft', 'finance', 'fin', 'family', 'fam') then 1
    when p_module in ('zentro', 'zen', 'eduspark', 'edu', 'college', 'col', 'personal_dev', 'pdv', 'knowledge', 'knw', 'achievements', 'ach', 'recreation', 'rec', 'ai', 'aia', 'analytics', 'ana') then 2
    when p_module in ('placement', 'plc', 'english', 'eng', 'planner', 'pln', 'goals', 'gvb', 'habits', 'hab') then 3
    else 2
  end;
end;
$$;
