-- Create instructor_schedule table for Coasted Code
-- Run this in your Supabase SQL editor

-- First, ensure instructors table exists
CREATE TABLE IF NOT EXISTS instructors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR UNIQUE NOT NULL,
  name VARCHAR NOT NULL,
  bio TEXT,
  specialization TEXT[],
  password_hash VARCHAR NOT NULL,
  profile_image VARCHAR,
  timezone VARCHAR DEFAULT 'UTC',
  status VARCHAR DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ensure age_group enum exists
DO $$ BEGIN
    CREATE TYPE age_group AS ENUM ('6-9', '10-13', '14-17');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create instructor_schedule table if it doesn't exist
CREATE TABLE IF NOT EXISTS instructor_schedule (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  instructor_id UUID NOT NULL REFERENCES instructors(id) ON DELETE CASCADE,
  title VARCHAR NOT NULL,
  description TEXT,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  event_type VARCHAR DEFAULT 'class', -- 'class', 'office_hours', 'workshop', 'meeting'
  age_group age_group,
  max_students INTEGER,
  meeting_link VARCHAR,
  is_recurring BOOLEAN DEFAULT false,
  recurrence_pattern JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_instructor_schedule_instructor_id ON instructor_schedule(instructor_id);
CREATE INDEX IF NOT EXISTS idx_instructor_schedule_start_time ON instructor_schedule(start_time);
CREATE INDEX IF NOT EXISTS idx_instructor_schedule_age_group ON instructor_schedule(age_group);
CREATE INDEX IF NOT EXISTS idx_instructor_schedule_instructor_time ON instructor_schedule(instructor_id, start_time);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_instructor_schedule_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to automatically update updated_at
DROP TRIGGER IF EXISTS update_instructor_schedule_updated_at ON instructor_schedule;
CREATE TRIGGER update_instructor_schedule_updated_at 
    BEFORE UPDATE ON instructor_schedule 
    FOR EACH ROW 
    EXECUTE FUNCTION update_instructor_schedule_updated_at();

-- Enable RLS (Row Level Security)
ALTER TABLE instructor_schedule ENABLE ROW LEVEL SECURITY;

-- Drop existing policy if it exists (to avoid conflicts)
DROP POLICY IF EXISTS "Allow service role to manage instructor_schedule" ON instructor_schedule;

-- RLS Policy: Allow service role to manage all schedules
-- This is needed for the API routes using supabaseAdmin
CREATE POLICY "Allow service role to manage instructor_schedule" ON instructor_schedule
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- RLS Policy: Allow authenticated users to view schedules (if needed)
-- CREATE POLICY "Allow authenticated users to view schedules" ON instructor_schedule
--   FOR SELECT TO authenticated USING (true);

-- Verify table was created
SELECT 
    table_name, 
    column_name, 
    data_type 
FROM information_schema.columns 
WHERE table_name = 'instructor_schedule' 
ORDER BY ordinal_position;

