-- ============================================================
-- Tug of War Quiz Game — Database Migration
-- ============================================================

-- Game sessions
CREATE TABLE IF NOT EXISTS tow_games (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_code VARCHAR(6) UNIQUE NOT NULL,
  created_by UUID REFERENCES auth.users(id) NOT NULL,
  instructor_name VARCHAR(100),
  status VARCHAR(20) DEFAULT 'lobby' CHECK (status IN ('lobby', 'active', 'paused', 'finished')),
  config JSONB NOT NULL DEFAULT '{}',
  winner_team_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  finished_at TIMESTAMPTZ
);

-- Teams per game
CREATE TABLE IF NOT EXISTS tow_teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID REFERENCES tow_games(id) ON DELETE CASCADE,
  name VARCHAR(50) NOT NULL,
  color VARCHAR(20) DEFAULT 'blue',
  avatar VARCHAR(50) DEFAULT 'robot',
  score INT DEFAULT 0,
  side VARCHAR(5) CHECK (side IN ('left', 'right'))
);

-- Players in a game
CREATE TABLE IF NOT EXISTS tow_players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID REFERENCES tow_games(id) ON DELETE CASCADE,
  team_id UUID REFERENCES tow_teams(id) ON DELETE SET NULL,
  user_id UUID REFERENCES auth.users(id),
  display_name VARCHAR(50) NOT NULL,
  is_instructor BOOLEAN DEFAULT FALSE,
  joined_at TIMESTAMPTZ DEFAULT NOW()
);

-- Question bank
CREATE TABLE IF NOT EXISTS tow_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject VARCHAR(20) NOT NULL CHECK (subject IN ('math', 'ai', 'coding')),
  domain VARCHAR(50),
  difficulty VARCHAR(15) NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  age_range VARCHAR(10),
  question_text TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_index INT NOT NULL,
  explanation TEXT,
  hint TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Round history per game
CREATE TABLE IF NOT EXISTS tow_rounds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID REFERENCES tow_games(id) ON DELETE CASCADE,
  question_id UUID REFERENCES tow_questions(id),
  round_number INT NOT NULL,
  buzzed_team_id UUID REFERENCES tow_teams(id),
  buzzed_player_id UUID REFERENCES tow_players(id),
  buzzed_user_id UUID REFERENCES auth.users(id),
  answer_given INT,
  is_correct BOOLEAN,
  buzz_time_ms INT,
  was_stolen BOOLEAN DEFAULT FALSE,
  steal_team_id UUID REFERENCES tow_teams(id),
  steal_correct BOOLEAN,
  points_awarded INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_tow_games_room_code  ON tow_games(room_code);
CREATE INDEX IF NOT EXISTS idx_tow_games_created_by ON tow_games(created_by);
CREATE INDEX IF NOT EXISTS idx_tow_games_status      ON tow_games(status);
CREATE INDEX IF NOT EXISTS idx_tow_teams_game_id     ON tow_teams(game_id);
CREATE INDEX IF NOT EXISTS idx_tow_players_game_id   ON tow_players(game_id);
CREATE INDEX IF NOT EXISTS idx_tow_players_user_id   ON tow_players(user_id);
CREATE INDEX IF NOT EXISTS idx_tow_rounds_game_id    ON tow_rounds(game_id);
CREATE INDEX IF NOT EXISTS idx_tow_questions_subject ON tow_questions(subject, difficulty);

-- Row Level Security
ALTER TABLE tow_games     ENABLE ROW LEVEL SECURITY;
ALTER TABLE tow_teams     ENABLE ROW LEVEL SECURITY;
ALTER TABLE tow_players   ENABLE ROW LEVEL SECURITY;
ALTER TABLE tow_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE tow_rounds    ENABLE ROW LEVEL SECURITY;

-- tow_games policies
CREATE POLICY "Anyone can read games"
  ON tow_games FOR SELECT USING (true);
CREATE POLICY "Creator manages game"
  ON tow_games FOR ALL USING (auth.uid() = created_by);

-- tow_teams policies
CREATE POLICY "Anyone can read teams"
  ON tow_teams FOR SELECT USING (true);
CREATE POLICY "Creator manages teams"
  ON tow_teams FOR ALL
  USING (EXISTS (SELECT 1 FROM tow_games WHERE id = game_id AND created_by = auth.uid()));

-- tow_players policies
CREATE POLICY "Anyone can read players"
  ON tow_players FOR SELECT USING (true);
CREATE POLICY "Users can join games"
  ON tow_players FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own record"
  ON tow_players FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Creator manages players"
  ON tow_players FOR ALL
  USING (EXISTS (SELECT 1 FROM tow_games WHERE id = game_id AND created_by = auth.uid()));

-- tow_questions policies
CREATE POLICY "Anyone can read questions"
  ON tow_questions FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert questions"
  ON tow_questions FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- tow_rounds policies
CREATE POLICY "Anyone can read rounds"
  ON tow_rounds FOR SELECT USING (true);
CREATE POLICY "Authenticated users insert rounds"
  ON tow_rounds FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Creator manages rounds"
  ON tow_rounds FOR ALL
  USING (EXISTS (SELECT 1 FROM tow_games WHERE id = game_id AND created_by = auth.uid()));
