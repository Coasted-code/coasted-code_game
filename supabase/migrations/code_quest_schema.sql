-- Code Quest Database Schema (Instructor-managed version)

-- 1. Players (Child accounts linked to instructors)
CREATE TABLE IF NOT EXISTS cq_players (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  instructor_id UUID REFERENCES instructors(id) ON DELETE CASCADE,
  nickname TEXT,
  avatar_metadata JSONB DEFAULT '{"color": "#8B5CF6", "accessory": "none"}'::jsonb,
  avatar_config JSONB DEFAULT '{}', -- Stores current cosmetic setup
  total_stars INTEGER DEFAULT 0,
  current_world INTEGER DEFAULT 1,
  current_level INTEGER DEFAULT 1,
  streak_count INTEGER DEFAULT 0,
  last_played TIMESTAMPTZ,
  difficulty_level INTEGER DEFAULT 3, -- 1 to 10 scale
  badges TEXT[] DEFAULT '{}',
  cosmetics TEXT[] DEFAULT '{}', -- List of unlocked cosmetic IDs
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Levels
CREATE TABLE IF NOT EXISTS cq_levels (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  world_number INTEGER NOT NULL,
  level_number INTEGER NOT NULL,
  grid_size INTEGER DEFAULT 4,
  grid_map JSONB NOT NULL, -- 2D array of cell types
  available_blocks TEXT[] NOT NULL,
  max_blocks INTEGER NOT NULL,
  star_positions JSONB NOT NULL,
  obstacle_positions JSONB NOT NULL,
  start_position JSONB NOT NULL, -- {x, y}
  end_position JSONB NOT NULL, -- {x, y}
  par_moves INTEGER,
  tutorial_steps JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(world_number, level_number)
);

-- 3. Game Sessions (Tracking performance for AI engine)
CREATE TABLE IF NOT EXISTS cq_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  player_id UUID REFERENCES cq_players(id) ON DELETE CASCADE,
  level_id UUID REFERENCES cq_levels(id) ON DELETE CASCADE,
  attempts INTEGER DEFAULT 0,
  hints_used INTEGER DEFAULT 0,
  stars_earned INTEGER DEFAULT 0,
  time_taken INTEGER DEFAULT 0, -- in seconds
  mistakes_log JSONB DEFAULT '[]',
  completed BOOLEAN DEFAULT false,
  difficulty_at_start INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies

ALTER TABLE cq_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE cq_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE cq_sessions ENABLE ROW LEVEL SECURITY;

-- Instructors manage their assigned players
-- Note: Assuming auth.uid() corresponds to instructor ID in some contexts, 
-- or we use a separate session/token mechanism. 
-- For pure DB RLS with Supabase Auth (if instructors are in auth.users):
DROP POLICY IF EXISTS "Instructors manage their players" ON cq_players;
CREATE POLICY "Instructors manage their players" ON cq_players FOR ALL USING (
    instructor_id = auth.uid()
);

-- Public read levels
DROP POLICY IF EXISTS "Anyone can read levels" ON cq_levels;
CREATE POLICY "Anyone can read levels" ON cq_levels FOR SELECT USING (true);

-- Instructors manage their players' sessions
DROP POLICY IF EXISTS "Instructors manage player sessions" ON cq_sessions;
CREATE POLICY "Instructors manage player sessions" ON cq_sessions FOR ALL USING (
    EXISTS (SELECT 1 FROM cq_players WHERE id = cq_sessions.player_id AND instructor_id = auth.uid())
);

-- Realtime
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'cq_players') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE cq_players;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'cq_sessions') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE cq_sessions;
  END IF;
END $$;
