-- Migration 0012: Strict Relational Reconstruction V2
-- Non-destructive additive tables & columns for RM Tuition, ZENTRO, EduSpark, Placement & Contact Actions.

-- 1. RM TUITION: Enrolments, Attendance Sessions (Draft -> Submitted), Classes, Contact Numbers
alter table public.tuition_students
  add column if not exists student_phone text,
  add column if not exists email text,
  add column if not exists dob date;

create table if not exists public.tuition_enrolments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  student_id uuid not null references public.tuition_students(id) on delete cascade,
  batch_id uuid not null references public.tuition_batches(id) on delete cascade,
  subject_id uuid references public.tuition_subjects(id) on delete set null,
  academic_year_id uuid references public.tuition_academic_years(id) on delete set null,
  status text not null default 'active' check (status in ('active', 'transferred', 'archived')),
  enrolled_at date not null default current_date,
  notes text,
  created_at timestamptz not null default now(),
  unique(student_id, batch_id)
);
alter table public.tuition_enrolments enable row level security;
drop policy if exists "tuition_enrolments_owner" on public.tuition_enrolments;
create policy "tuition_enrolments_owner" on public.tuition_enrolments
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.tuition_attendance_sessions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  academic_year_id uuid references public.tuition_academic_years(id) on delete set null,
  batch_id uuid references public.tuition_batches(id) on delete set null,
  subject_id uuid references public.tuition_subjects(id) on delete set null,
  session_date date not null default current_date,
  status text not null default 'draft' check (status in ('draft', 'submitted')),
  submitted_at timestamptz,
  last_edited_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  unique(owner_id, batch_id, session_date)
);
alter table public.tuition_attendance_sessions enable row level security;
drop policy if exists "tuition_attendance_sessions_owner" on public.tuition_attendance_sessions;
create policy "tuition_attendance_sessions_owner" on public.tuition_attendance_sessions
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

alter table public.tuition_attendance
  add column if not exists session_id uuid references public.tuition_attendance_sessions(id) on delete cascade,
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.tuition_classes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  batch_id uuid references public.tuition_batches(id) on delete set null,
  subject_id uuid references public.tuition_subjects(id) on delete set null,
  title text not null,
  class_date date not null default current_date,
  start_time text not null default '18:00',
  end_time text not null default '19:30',
  mode text not null default 'offline' check (mode in ('offline', 'online', 'hybrid')),
  location_or_link text,
  status text not null default 'scheduled' check (status in ('scheduled', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);
alter table public.tuition_classes enable row level security;
drop policy if exists "tuition_classes_owner" on public.tuition_classes;
create policy "tuition_classes_owner" on public.tuition_classes
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- 2. ZENTRO: Team, Client & Meeting relational enhancements
alter table public.zentro_team_members
  add column if not exists department text,
  add column if not exists skills text,
  add column if not exists responsibilities text,
  add column if not exists joining_date date,
  add column if not exists status text not null default 'active',
  add column if not exists whatsapp_number text;

alter table public.zentro_clients
  add column if not exists website text,
  add column if not exists address text,
  add column if not exists whatsapp_number text;

alter table public.zentro_meetings
  add column if not exists meeting_type text not null default 'internal',
  add column if not exists meeting_date date default current_date,
  add column if not exists start_time text default '10:00',
  add column if not exists end_time text default '11:00',
  add column if not exists platform text default 'Google Meet',
  add column if not exists decisions text,
  add column if not exists participant_member_ids uuid[] not null default '{}',
  add column if not exists participant_client_ids uuid[] not null default '{}';

-- 3. EDUSPARK: Mentee, Institution & Program Enrolment Roster
alter table public.eduspark_mentees
  add column if not exists phone text,
  add column if not exists email text,
  add column if not exists skills text,
  add column if not exists strengths text,
  add column if not exists development_areas text,
  add column if not exists status text not null default 'active';

alter table public.eduspark_institutions
  add column if not exists email text,
  add column if not exists website text,
  add column if not exists address text;

create table if not exists public.eduspark_program_enrolments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  program_id uuid not null references public.eduspark_programs(id) on delete cascade,
  mentee_id uuid not null references public.eduspark_mentees(id) on delete cascade,
  attendance_status text not null default 'enrolled' check (attendance_status in ('enrolled', 'present', 'absent', 'completed')),
  assessment_score numeric(5,2),
  feedback text,
  certificate_issued boolean not null default false,
  created_at timestamptz not null default now(),
  unique(program_id, mentee_id)
);
alter table public.eduspark_program_enrolments enable row level security;
drop policy if exists "eduspark_program_enrolments_owner" on public.eduspark_program_enrolments;
create policy "eduspark_program_enrolments_owner" on public.eduspark_program_enrolments
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- 4. Grants
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
