-- M360 Stage 2: Universal Productivity Engines (Planner, Goals & Vision Board, Habits & Routines)

-- Universal Tasks (Single Source of Truth across all 19 modules)
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  module text not null default 'planner',
  source_record_id uuid,
  parent_task_id uuid references public.tasks(id) on delete cascade,
  goal_id uuid,
  status text not null default 'todo' check (status in ('inbox', 'todo', 'in_progress', 'done', 'cancelled', 'backlog')),
  priority text not null default 'medium' check (priority in ('critical', 'high', 'medium', 'low')),
  due_at timestamptz,
  scheduled_start timestamptz,
  scheduled_end timestamptz,
  estimated_minutes integer not null default 30,
  actual_minutes integer not null default 0,
  recurrence_rule text,
  dependencies jsonb not null default '[]'::jsonb,
  tags jsonb not null default '[]'::jsonb,
  is_archived boolean not null default false,
  deleted_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  version integer not null default 1
);
create index if not exists idx_tasks_owner_status on public.tasks(owner_id, status, is_archived) where deleted_at is null;
create index if not exists idx_tasks_owner_module on public.tasks(owner_id, module);
create index if not exists idx_tasks_owner_due on public.tasks(owner_id, due_at);
alter table public.tasks enable row level security;
drop policy if exists "tasks_owner" on public.tasks;
create policy "tasks_owner" on public.tasks for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create trigger trg_tasks_updated before update on public.tasks for each row execute function public.handle_updated_at();

-- Calendar Events & Time Blocks
create table if not exists public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  module text not null default 'planner',
  event_type text not null default 'block' check (event_type in ('block', 'college', 'tuition', 'zentro', 'exam', 'protected', 'family', 'recreation', 'meeting')),
  start_at timestamptz not null,
  end_at timestamptz not null,
  is_protected boolean not null default false,
  recurrence_rule text,
  location text,
  notes text,
  task_id uuid references public.tasks(id) on delete set null,
  is_archived boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  version integer not null default 1
);
create index if not exists idx_calendar_events_owner_range on public.calendar_events(owner_id, start_at, end_at) where deleted_at is null;
alter table public.calendar_events enable row level security;
drop policy if exists "calendar_events_owner" on public.calendar_events;
create policy "calendar_events_owner" on public.calendar_events for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create trigger trg_calendar_events_updated before update on public.calendar_events for each row execute function public.handle_updated_at();

-- Adaptive Day Modes (All 15 modes + Custom builder)
create table if not exists public.day_modes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  slug text not null,
  name text not null,
  description text,
  is_system boolean not null default true,
  is_active boolean not null default false,
  active_date date,
  college_hours numeric(4,2) not null default 0,
  commute_minutes integer not null default 0,
  tuition_hours numeric(4,2) not null default 0,
  sleep_hours numeric(4,2) not null default 7.5,
  protected_personal_hours numeric(4,2) not null default 2.5,
  focus_blocks jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(owner_id, slug)
);
alter table public.day_modes enable row level security;
drop policy if exists "day_modes_owner" on public.day_modes;
create policy "day_modes_owner" on public.day_modes for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- Focus / Pomodoro Sessions
create table if not exists public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete set null,
  module text not null default 'planner',
  duration_minutes integer not null default 25,
  actual_minutes integer not null default 0,
  mode text not null default 'pomodoro' check (mode in ('pomodoro', 'deep_work', 'sprint')),
  status text not null default 'completed' check (status in ('running', 'paused', 'completed', 'aborted')),
  started_at timestamptz not null default now(),
  ended_at timestamptz
);
alter table public.focus_sessions enable row level security;
drop policy if exists "focus_sessions_owner" on public.focus_sessions;
create policy "focus_sessions_owner" on public.focus_sessions for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- Goals & Vision Board
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  parent_goal_id uuid references public.goals(id) on delete cascade,
  title text not null,
  description text,
  horizon text not null default 'quarterly' check (horizon in ('mission', '10y', '5y', '3y', '1y', 'annual', 'quarterly', 'monthly')),
  category text not null default 'personal',
  module text not null default 'goals',
  priority text not null default 'high' check (priority in ('critical', 'high', 'medium', 'low')),
  status text not null default 'active' check (status in ('draft', 'active', 'paused', 'completed', 'archived')),
  target_date date,
  progress_percent numeric(5,2) not null default 0,
  outcome_verified boolean not null default false,
  smart_specific text,
  smart_measurable text,
  smart_achievable text,
  smart_relevant text,
  budget_amount numeric(12,2) not null default 0,
  time_budget_hours numeric(8,2) not null default 0,
  risks jsonb not null default '[]'::jsonb,
  is_archived boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  version integer not null default 1
);
create index if not exists idx_goals_owner_status on public.goals(owner_id, status) where deleted_at is null;
alter table public.goals enable row level security;
drop policy if exists "goals_owner" on public.goals;
create policy "goals_owner" on public.goals for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create trigger trg_goals_updated before update on public.goals for each row execute function public.handle_updated_at();

create table if not exists public.goal_milestones (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  goal_id uuid not null references public.goals(id) on delete cascade,
  title text not null,
  due_date date,
  is_completed boolean not null default false,
  verified_evidence text,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.goal_milestones enable row level security;
drop policy if exists "goal_milestones_owner" on public.goal_milestones;
create policy "goal_milestones_owner" on public.goal_milestones for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.vision_boards (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  theme text not null default 'monochrome',
  items jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  version integer not null default 1
);
alter table public.vision_boards enable row level security;
drop policy if exists "vision_boards_owner" on public.vision_boards;
create policy "vision_boards_owner" on public.vision_boards for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- Habits & Routine Tracker
create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text not null default 'productivity',
  habit_type text not null default 'build' check (habit_type in ('build', 'reduce')),
  frequency text not null default 'daily' check (frequency in ('daily', 'weekdays', 'weekends', 'custom')),
  target_value numeric(8,2) not null default 1,
  unit text not null default 'check',
  minimum_effort_alt text,
  current_streak integer not null default 0,
  best_streak integer not null default 0,
  linked_module text,
  is_archived boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  version integer not null default 1
);
alter table public.habits enable row level security;
drop policy if exists "habits_owner" on public.habits;
create policy "habits_owner" on public.habits for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create trigger trg_habits_updated before update on public.habits for each row execute function public.handle_updated_at();

create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  habit_id uuid not null references public.habits(id) on delete cascade,
  log_date date not null default current_date,
  value numeric(8,2) not null default 1,
  status text not null default 'completed' check (status in ('completed', 'partial', 'rest', 'missed')),
  notes text,
  created_at timestamptz not null default now(),
  unique(habit_id, log_date)
);
alter table public.habit_logs enable row level security;
drop policy if exists "habit_logs_owner" on public.habit_logs;
create policy "habit_logs_owner" on public.habit_logs for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.routines (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  routine_type text not null default 'morning' check (routine_type in ('morning', 'evening', 'college', 'weekend', 'exam', 'custom')),
  steps jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.routines enable row level security;
drop policy if exists "routines_owner" on public.routines;
create policy "routines_owner" on public.routines for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
