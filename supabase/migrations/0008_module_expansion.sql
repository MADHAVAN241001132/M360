-- M360 Issue #02: Non-destructive Module Architecture Expansion Migration
-- Adds dedicated relational entities for ZENTRO, RM Tuition, EduSpark, Placement, and shared workflows.
-- Preserves all existing tables and owner records.

-- ============================================================
-- ZENTRO NETWORKS (ZEN-01 to ZEN-13)
-- ============================================================
create table if not exists public.zentro_products (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  vision text,
  target_customers text,
  stage text not null default 'ideation' check (stage in ('ideation', 'design', 'development', 'beta', 'launched', 'scaling', 'archived')),
  current_version text default '0.1.0',
  pricing_model text,
  monthly_revenue_inr numeric(12,2) not null default 0,
  demo_url text,
  docs_url text,
  github_url text,
  roadmap jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  version integer not null default 1
);
alter table public.zentro_products enable row level security;
drop policy if exists "zentro_products_owner" on public.zentro_products;
create policy "zentro_products_owner" on public.zentro_products for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.zentro_clients (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  company_name text not null,
  contact_person text,
  email text,
  phone text,
  requirements text,
  status text not null default 'active' check (status in ('active', 'prospect', 'inactive', 'archived')),
  next_followup date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.zentro_clients enable row level security;
drop policy if exists "zentro_clients_owner" on public.zentro_clients;
create policy "zentro_clients_owner" on public.zentro_clients for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.zentro_proposals (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  client_id uuid references public.zentro_clients(id) on delete set null,
  doc_type text not null default 'quotation' check (doc_type in ('proposal', 'quotation')),
  title text not null,
  line_items jsonb not null default '[]'::jsonb,
  subtotal_inr numeric(12,2) not null default 0,
  discount_inr numeric(12,2) not null default 0,
  tax_percent numeric(5,2) not null default 0,
  total_inr numeric(12,2) not null default 0,
  status text not null default 'draft' check (status in ('draft', 'sent', 'accepted', 'rejected', 'expired')),
  valid_until date,
  terms text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.zentro_proposals enable row level security;
drop policy if exists "zentro_proposals_owner" on public.zentro_proposals;
create policy "zentro_proposals_owner" on public.zentro_proposals for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.zentro_meetings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  meeting_at timestamptz not null default now(),
  participants text,
  meeting_link text,
  agenda text,
  minutes text,
  decisions text,
  action_items jsonb not null default '[]'::jsonb,
  status text not null default 'scheduled' check (status in ('scheduled', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);
alter table public.zentro_meetings enable row level security;
drop policy if exists "zentro_meetings_owner" on public.zentro_meetings;
create policy "zentro_meetings_owner" on public.zentro_meetings for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.zentro_strategy (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  entry_type text not null default 'objective' check (entry_type in ('vision', 'objective', 'decision', 'risk', 'competitor', 'idea')),
  title text not null,
  horizon text default 'quarterly',
  impact_level text default 'high' check (impact_level in ('low', 'medium', 'high', 'critical')),
  status text not null default 'active',
  details text,
  created_at timestamptz not null default now()
);
alter table public.zentro_strategy enable row level security;
drop policy if exists "zentro_strategy_owner" on public.zentro_strategy;
create policy "zentro_strategy_owner" on public.zentro_strategy for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- ============================================================
-- RM TUITION CENTER (RMT-01 to RMT-17)
-- ============================================================
create table if not exists public.tuition_attendance (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  batch_id uuid references public.tuition_batches(id) on delete set null,
  student_id uuid not null references public.tuition_students(id) on delete cascade,
  attendance_date date not null default current_date,
  status text not null default 'present' check (status in ('present', 'absent', 'late')),
  notes text,
  created_at timestamptz not null default now(),
  unique(student_id, attendance_date)
);
alter table public.tuition_attendance enable row level security;
drop policy if exists "tuition_attendance_owner" on public.tuition_attendance;
create policy "tuition_attendance_owner" on public.tuition_attendance for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.tuition_syllabus (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  grade text not null default '12th' check (grade in ('11th', '12th')),
  subject text not null default 'Physics' check (subject in ('Physics', 'Mathematics', 'Chemistry')),
  unit_name text not null,
  chapter_name text not null,
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'taught', 'revised')),
  priority text not null default 'high' check (priority in ('critical', 'high', 'medium', 'low')),
  estimated_hours numeric(4,1) not null default 4.0,
  actual_hours numeric(4,1) not null default 0,
  notes text,
  created_at timestamptz not null default now()
);
alter table public.tuition_syllabus enable row level security;
drop policy if exists "tuition_syllabus_owner" on public.tuition_syllabus;
create policy "tuition_syllabus_owner" on public.tuition_syllabus for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.tuition_homework (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  batch_id uuid references public.tuition_batches(id) on delete set null,
  title text not null,
  subject text not null default 'Physics',
  due_date date,
  description text,
  status text not null default 'assigned' check (status in ('assigned', 'evaluating', 'completed')),
  created_at timestamptz not null default now()
);
alter table public.tuition_homework enable row level security;
drop policy if exists "tuition_homework_owner" on public.tuition_homework;
create policy "tuition_homework_owner" on public.tuition_homework for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.tuition_question_bank (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  grade text not null default '12th' check (grade in ('11th', '12th')),
  subject text not null default 'Physics' check (subject in ('Physics', 'Mathematics', 'Chemistry')),
  chapter text not null,
  mark_category integer not null default 1 check (mark_category in (1, 2, 3, 5, 10)),
  difficulty text not null default 'medium' check (difficulty in ('easy', 'medium', 'hard')),
  question_text text not null,
  answer_key text,
  is_compulsory_candidate boolean not null default false,
  usage_count integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.tuition_question_bank enable row level security;
drop policy if exists "tuition_question_bank_owner" on public.tuition_question_bank;
create policy "tuition_question_bank_owner" on public.tuition_question_bank for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.tuition_question_papers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  grade text not null default '12th',
  subject text not null default 'Physics',
  pattern_name text not null default 'TN State Board 70-Mark Physics',
  total_marks integer not null default 70,
  sections jsonb not null default '[]'::jsonb,
  answer_key_included boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.tuition_question_papers enable row level security;
drop policy if exists "tuition_question_papers_owner" on public.tuition_question_papers;
create policy "tuition_question_papers_owner" on public.tuition_question_papers for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.tuition_fees (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  student_id uuid references public.tuition_students(id) on delete set null,
  entry_type text not null default 'fee_payment' check (entry_type in ('fee_payment', 'expense', 'discount')),
  title text not null,
  amount_inr numeric(10,2) not null,
  status text not null default 'paid' check (status in ('paid', 'pending', 'partial')),
  entry_date date not null default current_date,
  receipt_number text,
  created_at timestamptz not null default now()
);
alter table public.tuition_fees enable row level security;
drop policy if exists "tuition_fees_owner" on public.tuition_fees;
create policy "tuition_fees_owner" on public.tuition_fees for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.tuition_parent_comms (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  student_id uuid references public.tuition_students(id) on delete cascade,
  channel text not null default 'whatsapp' check (channel in ('whatsapp', 'call', 'in_person', 'sms')),
  summary text not null,
  comm_date date not null default current_date,
  created_at timestamptz not null default now()
);
alter table public.tuition_parent_comms enable row level security;
drop policy if exists "tuition_parent_comms_owner" on public.tuition_parent_comms;
create policy "tuition_parent_comms_owner" on public.tuition_parent_comms for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.tuition_materials (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  grade text not null default '12th',
  subject text not null default 'Physics',
  chapter text,
  title text not null,
  material_type text not null default 'notes' check (material_type in ('notes', 'worksheet', 'prev_paper', 'answer_key', 'revision')),
  url_or_path text,
  created_at timestamptz not null default now()
);
alter table public.tuition_materials enable row level security;
drop policy if exists "tuition_materials_owner" on public.tuition_materials;
create policy "tuition_materials_owner" on public.tuition_materials for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- ============================================================
-- EDUSPARK (EDU-01 to EDU-16)
-- ============================================================
create table if not exists public.eduspark_sessions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  mentee_id uuid references public.eduspark_mentees(id) on delete set null,
  title text not null,
  session_type text not null default 'individual' check (session_type in ('individual', 'group')),
  session_date timestamptz not null default now(),
  objectives text,
  notes text,
  action_plan text,
  status text not null default 'scheduled' check (status in ('scheduled', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);
alter table public.eduspark_sessions enable row level security;
drop policy if exists "eduspark_sessions_owner" on public.eduspark_sessions;
create policy "eduspark_sessions_owner" on public.eduspark_sessions for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.eduspark_institutions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  inst_type text not null default 'school' check (inst_type in ('school', 'college', 'ngo', 'community')),
  contact_person text,
  contact_phone text,
  outreach_stage text not null default 'lead' check (outreach_stage in ('lead', 'contacted', 'proposal', 'scheduled', 'partnered')),
  notes text,
  created_at timestamptz not null default now()
);
alter table public.eduspark_institutions enable row level security;
drop policy if exists "eduspark_institutions_owner" on public.eduspark_institutions;
create policy "eduspark_institutions_owner" on public.eduspark_institutions for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.eduspark_programs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  program_type text not null default 'workshop' check (program_type in ('workshop', 'bootcamp', 'course', 'curriculum', 'speech')),
  target_audience text,
  curriculum_notes text,
  status text not null default 'planned' check (status in ('planned', 'active', 'completed')),
  participants_count integer not null default 0,
  budget_inr numeric(10,2) not null default 0,
  created_at timestamptz not null default now()
);
alter table public.eduspark_programs enable row level security;
drop policy if exists "eduspark_programs_owner" on public.eduspark_programs;
create policy "eduspark_programs_owner" on public.eduspark_programs for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.eduspark_volunteers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  full_name text not null,
  role_title text not null,
  skills text,
  phone text,
  contributions text,
  created_at timestamptz not null default now()
);
alter table public.eduspark_volunteers enable row level security;
drop policy if exists "eduspark_volunteers_owner" on public.eduspark_volunteers;
create policy "eduspark_volunteers_owner" on public.eduspark_volunteers for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- ============================================================
-- PLACEMENT & CAREER PREP (PLC-01 to PLC-20)
-- ============================================================
create table if not exists public.placement_topics (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  category text not null default 'dsa' check (category in ('dsa', 'language', 'cs_subject', 'dev_skill', 'system_design', 'aptitude', 'reasoning', 'verbal')),
  name text not null,
  mastery_percent integer not null default 0 check (mastery_percent between 0 and 100),
  status text not null default 'in_progress' check (status in ('not_started', 'in_progress', 'mastered', 'revision')),
  notes text,
  created_at timestamptz not null default now()
);
alter table public.placement_topics enable row level security;
drop policy if exists "placement_topics_owner" on public.placement_topics;
create policy "placement_topics_owner" on public.placement_topics for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.placement_interviews (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  interview_type text not null default 'technical' check (interview_type in ('technical', 'hr', 'coding', 'system_design', 'company_mock')),
  company_or_topic text not null,
  interview_date timestamptz not null default now(),
  score integer check (score between 1 and 10),
  feedback text,
  questions_asked text,
  created_at timestamptz not null default now()
);
alter table public.placement_interviews enable row level security;
drop policy if exists "placement_interviews_owner" on public.placement_interviews;
create policy "placement_interviews_owner" on public.placement_interviews for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.placement_resumes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  version_label text not null,
  target_role text not null,
  file_url_or_path text,
  highlights text,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.placement_resumes enable row level security;
drop policy if exists "placement_resumes_owner" on public.placement_resumes;
create policy "placement_resumes_owner" on public.placement_resumes for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- Grant privileges to authenticated role for all newly added tables (RLS enforces owner_id = auth.uid())
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on all functions in schema public to authenticated;
