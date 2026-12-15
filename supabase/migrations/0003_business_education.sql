-- M360 Stage 3: Business & Education (ZENTRO, Placement, RM Tuition, EduSpark)

-- MODULE 04: ZENTRO Networks (Private CEO Workspace; team members are records, not app users)
create table if not exists public.zentro_projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  project_type text not null default 'client' check (project_type in ('client', 'internal_product')),
  client_name text,
  stage text not null default 'development' check (stage in ('discovery', 'development', 'testing', 'deployed', 'maintenance', 'archived')),
  status text not null default 'active',
  progress_percent numeric(5,2) not null default 0,
  github_url text,
  deployment_url text,
  budget_inr numeric(12,2) not null default 0,
  due_date date,
  risks jsonb not null default '[]'::jsonb,
  is_archived boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  version integer not null default 1
);
alter table public.zentro_projects enable row level security;
drop policy if exists "zentro_projects_owner" on public.zentro_projects;
create policy "zentro_projects_owner" on public.zentro_projects for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.zentro_team_members (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  full_name text not null,
  role_title text not null,
  email text,
  phone text,
  workload_percent integer not null default 0,
  monthly_payout_inr numeric(12,2) not null default 0,
  status text not null default 'active',
  created_at timestamptz not null default now()
);
alter table public.zentro_team_members enable row level security;
drop policy if exists "zentro_team_members_owner" on public.zentro_team_members;
create policy "zentro_team_members_owner" on public.zentro_team_members for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.zentro_crm_leads (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  company_name text not null,
  contact_name text,
  contact_email text,
  stage text not null default 'lead' check (stage in ('lead', 'enquiry', 'proposal', 'quotation', 'negotiation', 'won', 'lost')),
  deal_value_inr numeric(12,2) not null default 0,
  next_followup date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.zentro_crm_leads enable row level security;
drop policy if exists "zentro_crm_leads_owner" on public.zentro_crm_leads;
create policy "zentro_crm_leads_owner" on public.zentro_crm_leads for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.zentro_finances (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.zentro_projects(id) on delete set null,
  entry_type text not null check (entry_type in ('revenue', 'expense', 'invoice', 'payout', 'commission')),
  title text not null,
  amount_inr numeric(12,2) not null,
  status text not null default 'paid' check (status in ('pending', 'paid', 'overdue', 'cancelled')),
  entry_date date not null default current_date,
  invoice_number text,
  created_at timestamptz not null default now()
);
alter table public.zentro_finances enable row level security;
drop policy if exists "zentro_finances_owner" on public.zentro_finances;
create policy "zentro_finances_owner" on public.zentro_finances for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- MODULE 05: Placement & Career Preparation
create table if not exists public.dsa_problems (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  platform text not null default 'leetcode' check (platform in ('leetcode', 'hackerrank', 'codechef', 'gfg', 'custom')),
  difficulty text not null default 'medium' check (difficulty in ('easy', 'medium', 'hard')),
  topic text not null,
  status text not null default 'unsolved' check (status in ('unsolved', 'attempted', 'solved', 'revision')),
  problem_url text,
  solution_code text,
  time_complexity text,
  space_complexity text,
  mistake_notes text,
  next_revision_at date,
  solved_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.dsa_problems enable row level security;
drop policy if exists "dsa_problems_owner" on public.dsa_problems;
create policy "dsa_problems_owner" on public.dsa_problems for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.placement_applications (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  company_name text not null,
  role_title text not null,
  application_type text not null default 'full_time' check (application_type in ('full_time', 'internship')),
  stage text not null default 'target' check (stage in ('target', 'applied', 'oa', 'technical_1', 'technical_2', 'hr', 'offer', 'rejected')),
  ctc_lpa numeric(6,2),
  eligible boolean not null default true,
  applied_date date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.placement_applications enable row level security;
drop policy if exists "placement_applications_owner" on public.placement_applications;
create policy "placement_applications_owner" on public.placement_applications for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- MODULE 06: RM Tuition Center (11th & 12th TN State Board Physics, Maths, Chemistry; 70-mark patterns)
create table if not exists public.tuition_batches (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  grade text not null check (grade in ('11th', '12th', 'other')),
  board text not null default 'TN State Board',
  subject text not null check (subject in ('Physics', 'Mathematics', 'Chemistry', 'All')),
  schedule_summary text,
  mode text not null default 'offline' check (mode in ('offline', 'online', 'hybrid')),
  created_at timestamptz not null default now()
);
alter table public.tuition_batches enable row level security;
drop policy if exists "tuition_batches_owner" on public.tuition_batches;
create policy "tuition_batches_owner" on public.tuition_batches for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.tuition_students (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  batch_id uuid references public.tuition_batches(id) on delete set null,
  student_name text not null,
  grade text not null default '12th',
  parent_name text,
  parent_phone text,
  monthly_fee_inr numeric(10,2) not null default 0,
  fee_status text not null default 'paid' check (fee_status in ('paid', 'pending', 'partial')),
  attendance_percent numeric(5,2) not null default 100,
  strengths text,
  weaknesses text,
  created_at timestamptz not null default now()
);
alter table public.tuition_students enable row level security;
drop policy if exists "tuition_students_owner" on public.tuition_students;
create policy "tuition_students_owner" on public.tuition_students for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.tuition_tests (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  batch_id uuid references public.tuition_batches(id) on delete set null,
  title text not null,
  subject text not null default 'Physics',
  max_marks integer not null default 70,
  pattern_name text not null default 'TN State Board 70-Mark Physics',
  test_date date not null default current_date,
  syllabus_chapters jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.tuition_tests enable row level security;
drop policy if exists "tuition_tests_owner" on public.tuition_tests;
create policy "tuition_tests_owner" on public.tuition_tests for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.tuition_marks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  test_id uuid not null references public.tuition_tests(id) on delete cascade,
  student_id uuid not null references public.tuition_students(id) on delete cascade,
  marks_obtained numeric(6,2) not null,
  max_marks numeric(6,2) not null default 70,
  rank_position integer,
  remarks text,
  created_at timestamptz not null default now(),
  unique(test_id, student_id)
);
alter table public.tuition_marks enable row level security;
drop policy if exists "tuition_marks_owner" on public.tuition_marks;
create policy "tuition_marks_owner" on public.tuition_marks for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- MODULE 07: EduSpark
create table if not exists public.eduspark_mentees (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  full_name text not null,
  institution text,
  grade_or_year text,
  career_interest text,
  roadmap_summary text,
  sessions_count integer not null default 0,
  status text not null default 'active',
  created_at timestamptz not null default now()
);
alter table public.eduspark_mentees enable row level security;
drop policy if exists "eduspark_mentees_owner" on public.eduspark_mentees;
create policy "eduspark_mentees_owner" on public.eduspark_mentees for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.eduspark_events (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  event_type text not null default 'workshop' check (event_type in ('workshop', 'bootcamp', 'seminar', 'school_visit', 'mentorship')),
  institution text,
  event_date date,
  participants_count integer not null default 0,
  budget_inr numeric(10,2) not null default 0,
  status text not null default 'planned',
  created_at timestamptz not null default now()
);
alter table public.eduspark_events enable row level security;
drop policy if exists "eduspark_events_owner" on public.eduspark_events;
create policy "eduspark_events_owner" on public.eduspark_events for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
