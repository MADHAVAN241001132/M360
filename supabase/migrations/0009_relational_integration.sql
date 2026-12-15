-- Migration 0009: Relational Integration, Student 360° Lifecycle & Cross-Module Foreign Keys
-- Non-destructive additive migration

-- 1. RM Tuition Students: canonical master attributes & archive lifecycle
alter table public.tuition_students
  add column if not exists student_code text,
  add column if not exists academic_year text not null default '2026-27',
  add column if not exists enrolled_subjects text default 'Physics, Mathematics, Chemistry',
  add column if not exists admission_date date default current_date,
  add column if not exists status text not null default 'active' check (status in ('active', 'archived')),
  add column if not exists notes text,
  add column if not exists updated_at timestamptz not null default now();

-- 2. RM Tuition Attendance: support 'excused' status cleanly
alter table public.tuition_attendance drop constraint if exists tuition_attendance_status_check;
alter table public.tuition_attendance
  add constraint tuition_attendance_status_check check (status in ('present', 'absent', 'late', 'excused'));

-- 3. RM Tuition Marks: explicit absent flag
alter table public.tuition_marks
  add column if not exists is_absent boolean not null default false;

-- 4. RM Tuition Homework Submissions (Student <-> Homework relational link)
create table if not exists public.tuition_homework_submissions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  homework_id uuid not null references public.tuition_homework(id) on delete cascade,
  student_id uuid not null references public.tuition_students(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'submitted', 'checked', 'incomplete')),
  remarks text,
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  unique(homework_id, student_id)
);
alter table public.tuition_homework_submissions enable row level security;
drop policy if exists "tuition_homework_submissions_owner" on public.tuition_homework_submissions;
create policy "tuition_homework_submissions_owner" on public.tuition_homework_submissions
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- 5. ZENTRO relational FKs (Projects <-> Clients / Team, Meetings <-> Projects / Clients)
alter table public.zentro_projects
  add column if not exists client_id uuid references public.zentro_clients(id) on delete set null,
  add column if not exists manager_member_id uuid references public.zentro_team_members(id) on delete set null,
  add column if not exists start_date date,
  add column if not exists target_date date,
  add column if not exists updated_at timestamptz not null default now();

alter table public.zentro_meetings
  add column if not exists project_id uuid references public.zentro_projects(id) on delete set null,
  add column if not exists client_id uuid references public.zentro_clients(id) on delete set null;

-- 6. Ensure authenticated role privileges on all public tables & sequences
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
