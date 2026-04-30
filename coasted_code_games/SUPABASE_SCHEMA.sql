-- Coasted Code Games — Supabase schema
-- Run in the SQL editor of the new Supabase project before pointing the app at it.

create type if not exists user_role as enum ('student', 'instructor');

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text not null,
  role user_role not null default 'student',
  created_at timestamptz default now()
);

create table if not exists tutorials (
  id uuid primary key default gen_random_uuid(),
  instructor_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  description text,
  youtube_url text not null,
  category text,
  age_min int default 6,
  age_max int default 17,
  created_at timestamptz default now()
);

-- Quiz / generic live game session (for `coasted_quiz` flow)
create table if not exists game_sessions (
  id uuid primary key default gen_random_uuid(),
  host_id uuid references profiles(id) on delete set null,
  game_type text not null, -- 'quiz' | 'tug' | 'relay'
  pin text unique not null,
  status text not null default 'lobby',
  config jsonb,
  created_at timestamptz default now()
);

create table if not exists session_players (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references game_sessions(id) on delete cascade,
  user_id uuid references profiles(id) on delete set null,
  display_name text not null,
  team text,
  score int default 0,
  joined_at timestamptz default now()
);

create table if not exists quiz_questions (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references game_sessions(id) on delete cascade,
  prompt text not null,
  choices jsonb not null,
  correct_index int not null,
  order_index int not null
);

-- Tug of Code (mirrors patterns the ported game already expects)
create table if not exists tow_games (
  id uuid primary key default gen_random_uuid(),
  pin text unique not null,
  host_id uuid references profiles(id) on delete set null,
  status text default 'lobby',
  created_at timestamptz default now()
);

create table if not exists tow_teams (
  id uuid primary key default gen_random_uuid(),
  game_id uuid references tow_games(id) on delete cascade,
  name text not null,
  score int default 0
);

create table if not exists tow_players (
  id uuid primary key default gen_random_uuid(),
  game_id uuid references tow_games(id) on delete cascade,
  team_id uuid references tow_teams(id) on delete set null,
  user_id uuid references profiles(id) on delete set null,
  display_name text not null
);

create table if not exists tow_questions (
  id uuid primary key default gen_random_uuid(),
  game_id uuid references tow_games(id) on delete cascade,
  prompt text not null,
  answer text not null,
  order_index int not null
);

-- ─── RLS ─────────────────────────────────────────────────────────────────────
alter table profiles enable row level security;
alter table tutorials enable row level security;
alter table game_sessions enable row level security;
alter table session_players enable row level security;
alter table quiz_questions enable row level security;
alter table tow_games enable row level security;
alter table tow_teams enable row level security;
alter table tow_players enable row level security;
alter table tow_questions enable row level security;

-- Profiles: read your own; insert on signup
create policy "profiles self read" on profiles for select using (auth.uid() = id);
create policy "profiles self insert" on profiles for insert with check (auth.uid() = id);
create policy "profiles self update" on profiles for update using (auth.uid() = id);

-- Tutorials: anyone signed in can read; instructors can insert/update/delete their own
create policy "tutorials read all" on tutorials for select using (auth.role() = 'authenticated');
create policy "tutorials instructor insert" on tutorials for insert
  with check (auth.uid() = instructor_id and exists (
    select 1 from profiles p where p.id = auth.uid() and p.role = 'instructor'
  ));
create policy "tutorials instructor update" on tutorials for update using (auth.uid() = instructor_id);
create policy "tutorials instructor delete" on tutorials for delete using (auth.uid() = instructor_id);

-- Game sessions: read all (so students can browse); instructors can create
create policy "sessions read" on game_sessions for select using (auth.role() = 'authenticated');
create policy "sessions instructor write" on game_sessions for insert
  with check (auth.uid() = host_id);
create policy "sessions host update" on game_sessions for update using (auth.uid() = host_id);

-- Session players: any signed-in user can join; read open
create policy "sp read" on session_players for select using (auth.role() = 'authenticated');
create policy "sp insert self" on session_players for insert with check (auth.uid() = user_id);

-- Quiz questions: read by all; instructor writes (gated through session ownership)
create policy "qq read" on quiz_questions for select using (auth.role() = 'authenticated');
create policy "qq instructor write" on quiz_questions for insert
  with check (exists (
    select 1 from game_sessions gs where gs.id = session_id and gs.host_id = auth.uid()
  ));

-- Tug of Code (same pattern)
create policy "tow_games read" on tow_games for select using (auth.role() = 'authenticated');
create policy "tow_games host write" on tow_games for insert with check (auth.uid() = host_id);
create policy "tow_games host update" on tow_games for update using (auth.uid() = host_id);
create policy "tow_teams read" on tow_teams for select using (auth.role() = 'authenticated');
create policy "tow_players read" on tow_players for select using (auth.role() = 'authenticated');
create policy "tow_players join" on tow_players for insert with check (auth.uid() = user_id);
create policy "tow_questions read" on tow_questions for select using (auth.role() = 'authenticated');
