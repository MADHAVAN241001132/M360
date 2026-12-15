-- M360 Stage 5: Personal Life (Health, Personal Finance, Family, Journal, Recreation)

-- MODULE 13: Health & Fitness
create table if not exists public.hft_workouts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  workout_date date not null default current_date,
  split_name text not null,
  exercises jsonb not null default '[]'::jsonb,
  duration_minutes integer not null default 45,
  total_volume_kg numeric(10,2) not null default 0,
  energy_level integer check (energy_level between 1 and 10),
  notes text,
  created_at timestamptz not null default now()
);
alter table public.hft_workouts enable row level security;
drop policy if exists "hft_workouts_owner" on public.hft_workouts;
create policy "hft_workouts_owner" on public.hft_workouts for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.hft_daily_logs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null default current_date,
  weight_kg numeric(5,2),
  sleep_hours numeric(4,2),
  sleep_quality integer check (sleep_quality between 1 and 10),
  water_liters numeric(4,2) default 0,
  calories integer default 0,
  protein_grams integer default 0,
  steps integer default 0,
  mood_score integer check (mood_score between 1 and 10),
  stress_level integer check (stress_level between 1 and 10),
  is_rest_day boolean not null default false,
  created_at timestamptz not null default now(),
  unique(owner_id, log_date)
);
alter table public.hft_daily_logs enable row level security;
drop policy if exists "hft_daily_logs_owner" on public.hft_daily_logs;
create policy "hft_daily_logs_owner" on public.hft_daily_logs for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- Medical Vault (Level 0 AI exclusion by default; no medical diagnosis)
create table if not exists public.hft_medical_records (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  record_type text not null check (record_type in ('appointment', 'report', 'prescription', 'symptom', 'history')),
  title text not null,
  record_date date not null default current_date,
  doctor_or_clinic text,
  notes text,
  storage_path text,
  is_vault_locked boolean not null default true,
  ai_access_excluded boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.hft_medical_records enable row level security;
drop policy if exists "hft_medical_records_owner" on public.hft_medical_records;
create policy "hft_medical_records_owner" on public.hft_medical_records for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- MODULE 14: Personal Finance (Strictly separate from ZENTRO business finance; zero bank passwords/PINs/OTPs)
create table if not exists public.fin_transactions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  tx_type text not null check (tx_type in ('income', 'expense', 'transfer', 'investment', 'loan_repayment')),
  category text not null,
  title text not null,
  amount_inr numeric(12,2) not null,
  payment_method text not null default 'upi' check (payment_method in ('cash', 'upi', 'bank', 'card')),
  need_or_want text default 'need' check (need_or_want in ('need', 'want', 'savings')),
  tx_date date not null default current_date,
  is_recurring boolean not null default false,
  notes text,
  created_at timestamptz not null default now()
);
create index if not exists idx_fin_transactions_owner_date on public.fin_transactions(owner_id, tx_date desc);
alter table public.fin_transactions enable row level security;
drop policy if exists "fin_transactions_owner" on public.fin_transactions;
create policy "fin_transactions_owner" on public.fin_transactions for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.fin_budgets_goals (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('monthly_budget', 'savings_goal', 'emergency_fund', 'fd', 'rd', 'loan', 'lent', 'borrowed')),
  title text not null,
  category text,
  target_amount_inr numeric(12,2) not null default 0,
  current_amount_inr numeric(12,2) not null default 0,
  due_date date,
  status text not null default 'active',
  created_at timestamptz not null default now()
);
alter table public.fin_budgets_goals enable row level security;
drop policy if exists "fin_budgets_goals_owner" on public.fin_budgets_goals;
create policy "fin_budgets_goals_owner" on public.fin_budgets_goals for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- MODULE 15: Family & Relationships (No relationship scoring or intrusive monitoring)
create table if not exists public.fam_contacts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  full_name text not null,
  relation text not null,
  phone text,
  birthday date,
  is_emergency_contact boolean not null default false,
  notes text,
  created_at timestamptz not null default now()
);
alter table public.fam_contacts enable row level security;
drop policy if exists "fam_contacts_owner" on public.fam_contacts;
create policy "fam_contacts_owner" on public.fam_contacts for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.fam_occasions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  occasion_type text not null default 'family_time' check (occasion_type in ('family_time', 'birthday', 'anniversary', 'festival', 'outing', 'errand', 'commitment')),
  occasion_date date not null default current_date,
  is_protected_time boolean not null default true,
  checklist jsonb not null default '[]'::jsonb,
  gift_idea text,
  created_at timestamptz not null default now()
);
alter table public.fam_occasions enable row level security;
drop policy if exists "fam_occasions_owner" on public.fam_occasions;
create policy "fam_occasions_owner" on public.fam_occasions for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- MODULE 16: Journal & Self Reflection (STRICT LEVEL 0 — ZERO AI ACCESS)
create table if not exists public.jrn_entries (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  entry_type text not null default 'daily' check (entry_type in ('daily', 'morning', 'evening', 'freeform', 'weekly', 'monthly', 'annual', 'decision', 'letter', 'idea')),
  title text,
  content text not null,
  mood text,
  energy integer check (energy between 1 and 10),
  stress integer check (stress between 1 and 10),
  gratitude text,
  is_favourite boolean not null default false,
  is_locked boolean not null default true,
  entry_date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  version integer not null default 1
);
alter table public.jrn_entries enable row level security;
drop policy if exists "jrn_entries_owner" on public.jrn_entries;
create policy "jrn_entries_owner" on public.jrn_entries for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- MODULE 17: Entertainment & Recreation (Never penalize rest or recreation)
create table if not exists public.rec_items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  item_type text not null check (item_type in ('movie', 'series', 'music', 'hobby', 'trip', 'game', 'sport', 'detox')),
  title text not null,
  status text not null default 'wishlist' check (status in ('wishlist', 'in_progress', 'completed')),
  rating integer check (rating between 1 and 10),
  progress_note text,
  budget_inr numeric(10,2) default 0,
  planned_date date,
  created_at timestamptz not null default now()
);
alter table public.rec_items enable row level security;
drop policy if exists "rec_items_owner" on public.rec_items;
create policy "rec_items_owner" on public.rec_items for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
