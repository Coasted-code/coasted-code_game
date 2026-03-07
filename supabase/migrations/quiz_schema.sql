-- Coasted Quiz Schema

-- 1. Quizzes Table (Stores the quiz metadata)
CREATE TABLE IF NOT EXISTS quizzes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR NOT NULL,
  description TEXT,
  metadata JSONB, -- For tags, difficulty, subject
  age_group VARCHAR, -- '6-9', '10-13', '14-17'
  created_by UUID REFERENCES instructors(id) ON DELETE SET NULL,
  is_public BOOLEAN DEFAULT false,
  status VARCHAR DEFAULT 'draft', -- 'draft', 'published', 'archived'
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Quiz Questions Table
CREATE TABLE IF NOT EXISTS quiz_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quiz_id UUID REFERENCES quizzes(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  media_url TEXT,
  question_type VARCHAR DEFAULT 'multiple_choice', -- 'multiple_choice', 'true_false', etc.
  options JSONB NOT NULL, -- Array of options: [{id: 1, text: "Red"}, ...]
  correct_answer JSONB NOT NULL, -- ID(s) of correct option(s)
  time_limit INTEGER DEFAULT 30, -- Seconds
  points INTEGER DEFAULT 1000,
  "order" INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Game Sessions (Live instances)
CREATE TABLE IF NOT EXISTS game_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quiz_id UUID REFERENCES quizzes(id) ON DELETE SET NULL,
  host_id UUID REFERENCES instructors(id) ON DELETE SET NULL,
  pin VARCHAR(6) UNIQUE NOT NULL, -- 6 digit game code
  status VARCHAR DEFAULT 'waiting', -- 'waiting', 'active', 'finished'
  current_question_index INTEGER DEFAULT -1, -- -1 = lobby
  settings JSONB, -- Randomize questions, etc.
  started_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Session Players (Students joined)
CREATE TABLE IF NOT EXISTS session_players (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES game_sessions(id) ON DELETE CASCADE,
  player_id UUID REFERENCES auth.users(id) ON DELETE SET NULL, -- Optional if guest
  nickname VARCHAR NOT NULL,
  avatar_url TEXT,
  score INTEGER DEFAULT 0,
  streak INTEGER DEFAULT 0,
  last_active_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(session_id, nickname)
);

-- 5. Session Answers (Player submissions)
CREATE TABLE IF NOT EXISTS session_answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES game_sessions(id) ON DELETE CASCADE,
  player_id UUID REFERENCES session_players(id) ON DELETE CASCADE,
  question_id UUID REFERENCES quiz_questions(id) ON DELETE CASCADE,
  answer_value JSONB, -- The selected option ID(s)
  is_correct BOOLEAN NOT NULL,
  points_awarded INTEGER DEFAULT 0,
  answered_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies

ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_answers ENABLE ROW LEVEL SECURITY;

-- Quizzes: Read Public/Own, Write Own
DROP POLICY IF EXISTS "Public read published quizzes" ON quizzes;
CREATE POLICY "Public read published quizzes" ON quizzes FOR SELECT USING (is_public = true OR auth.uid() IN (SELECT id FROM instructors WHERE id = created_by));
DROP POLICY IF EXISTS "Instructors manage own quizzes" ON quizzes;
CREATE POLICY "Instructors manage own quizzes" ON quizzes FOR ALL USING (auth.uid() IN (SELECT id FROM instructors WHERE id = created_by));

-- Questions: Read if creator or playing session (simplified: Public select allowed for simplicity)
DROP POLICY IF EXISTS "Public read questions" ON quiz_questions;
CREATE POLICY "Public read questions" ON quiz_questions FOR SELECT USING (true);
DROP POLICY IF EXISTS "Creator manages questions" ON quiz_questions;
CREATE POLICY "Creator manages questions" ON quiz_questions FOR ALL USING (
    EXISTS (SELECT 1 FROM quizzes WHERE id = quiz_questions.quiz_id AND created_by IN (SELECT id FROM instructors WHERE id = auth.uid()))
);

-- Sessions: Host manages
DROP POLICY IF EXISTS "Host manages sessions" ON game_sessions;
CREATE POLICY "Host manages sessions" ON game_sessions FOR ALL USING (
    auth.uid() IN (SELECT id FROM instructors WHERE id = host_id)
);
-- Sessions: Players can read active sessions by PIN (needed for joining)
DROP POLICY IF EXISTS "Players read active sessions" ON game_sessions;
CREATE POLICY "Players read active sessions" ON game_sessions FOR SELECT USING (status != 'finished');

-- Players: Public insert (Join), Read Self/Host
DROP POLICY IF EXISTS "Anyone can join session" ON session_players;
CREATE POLICY "Anyone can join session" ON session_players FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Players read own data" ON session_players;
CREATE POLICY "Players read own data" ON session_players FOR SELECT USING (true); -- Simplified visibility for lobby

-- Answers: Insert Own, Read Host
DROP POLICY IF EXISTS "Players submit answers" ON session_answers;
CREATE POLICY "Players submit answers" ON session_answers FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Host reads answers" ON session_answers;
CREATE POLICY "Host reads answers" ON session_answers FOR SELECT USING (
    EXISTS (SELECT 1 FROM game_sessions WHERE id = session_answers.session_id AND host_id IN (SELECT id FROM instructors WHERE id = auth.uid()))
);

-- Indexes for Speed
CREATE INDEX IF NOT EXISTS idx_game_sessions_pin ON game_sessions(pin);
CREATE INDEX IF NOT EXISTS idx_session_players_session ON session_players(session_id);
CREATE INDEX IF NOT EXISTS idx_quiz_questions_quiz ON quiz_questions(quiz_id);

-- Realtime
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'game_sessions') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE game_sessions;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'session_players') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE session_players;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'session_answers') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE session_answers;
  END IF;
END $$;
