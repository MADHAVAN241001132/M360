-- M360 Stage 4: Academics & Growth (College, Personal Dev, English, Knowledge, Achievements)

-- MODULE 08: College & Academics
create table if not exists public.college_subjects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  semester integer not null default 6,
  subject_code text not null,
  subject_name text not null,
  subject_type text not null default 'theory' check (subject_type in ('theory', 'lab', 'project')),
  credits numeric(3,1) not null default 3.0,
  faculty_name text,
  classes_held integer not null default 0,
  classes_attended integer not null default 0,
  od_count integer not null default 0,
  internal_marks numeric(5,2) not null default 0,
  expected_grade text default 'A',
  units_completed integer not null default 0,
  total_units integer not null default 5,
  created_at timestamptz not null default now()
);
alter table public.college_subjects enable row level security;
drop policy if exists "college_subjects_owner" on public.college_subjects;
create policy "college_subjects_owner" on public.college_subjects for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.college_exams (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  subject_id uuid references public.college_subjects(id) on delete cascade,
  title text not null,
  exam_type text not null default 'internal' check (exam_type in ('internal', 'semester', 'lab', 'viva', 'hackathon', 'nptel')),
  exam_date timestamptz,
  syllabus_notes text,
  score_obtained numeric(6,2),
  max_score numeric(6,2) default 100,
  created_at timestamptz not null default now()
);
alter table public.college_exams enable row level security;
drop policy if exists "college_exams_owner" on public.college_exams;
create policy "college_exams_owner" on public.college_exams for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- MODULE 09: Personal Development
create table if not exists public.pdv_books (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  author text,
  category text not null default 'leadership',
  status text not null default 'reading' check (status in ('wishlist', 'reading', 'completed')),
  progress_percent integer not null default 0,
  key_takeaways text,
  action_items jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.pdv_books enable row level security;
drop policy if exists "pdv_books_owner" on public.pdv_books;
create policy "pdv_books_owner" on public.pdv_books for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- MODULE 10: English Communication & Public Speaking
create table if not exists public.eng_vocabulary (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  word text not null,
  tamil_meaning text,
  english_meaning text not null,
  example_sentence text,
  synonyms text,
  category text not null default 'business' check (category in ('business', 'daily', 'interview', 'speech')),
  mastery_level integer not null default 1,
  next_review_at date default current_date,
  created_at timestamptz not null default now()
);
alter table public.eng_vocabulary enable row level security;
drop policy if exists "eng_vocabulary_owner" on public.eng_vocabulary;
create policy "eng_vocabulary_owner" on public.eng_vocabulary for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.eng_speaking_sessions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  topic text not null,
  mode text not null default 'one_minute' check (mode in ('one_minute', 'five_minute', 'extempore', 'roleplay', 'interview', 'speech')),
  duration_seconds integer not null default 60,
  transcript text,
  filler_words_count integer not null default 0,
  fluency_score integer,
  feedback text,
  created_at timestamptz not null default now()
);
alter table public.eng_speaking_sessions enable row level security;
drop policy if exists "eng_speaking_sessions_owner" on public.eng_speaking_sessions;
create policy "eng_speaking_sessions_owner" on public.eng_speaking_sessions for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- MODULE 11: Knowledge & Learning Hub
create table if not exists public.knw_notes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  folder_path text not null default '/General',
  title text not null,
  content_md text not null default '',
  tags jsonb not null default '[]'::jsonb,
  backlinks jsonb not null default '[]'::jsonb,
  linked_module text,
  is_offline_cached boolean not null default true,
  is_archived boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  version integer not null default 1
);
alter table public.knw_notes enable row level security;
drop policy if exists "knw_notes_owner" on public.knw_notes;
create policy "knw_notes_owner" on public.knw_notes for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create trigger trg_knw_notes_updated before update on public.knw_notes for each row execute function public.handle_updated_at();

create table if not exists public.knw_flashcards (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  deck_name text not null default 'General',
  front_text text not null,
  back_text text not null,
  ease_factor numeric(4,2) not null default 2.50,
  interval_days integer not null default 1,
  next_review_at date not null default current_date,
  created_at timestamptz not null default now()
);
alter table public.knw_flashcards enable row level security;
drop policy if exists "knw_flashcards_owner" on public.knw_flashcards;
create policy "knw_flashcards_owner" on public.knw_flashcards for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- MODULE 12: Achievements & Milestones (Never invent achievements)
create table if not exists public.ach_achievements (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text not null check (category in ('academic', 'business', 'coding', 'hackathon', 'teaching', 'fitness', 'communication', 'financial', 'personal')),
  achieved_date date not null default current_date,
  description text,
  evidence_url text,
  star_story text,
  resume_bullet text,
  is_verified boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.ach_achievements enable row level security;
drop policy if exists "ach_achievements_owner" on public.ach_achievements;
create policy "ach_achievements_owner" on public.ach_achievements for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
