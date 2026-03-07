-- Fix Assignments Table Schema and Policies

-- 1. Ensure assignments table exists (if not already)
CREATE TABLE IF NOT EXISTS assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR NOT NULL,
  description TEXT,
  instructions TEXT,
  age_group VARCHAR NOT NULL,
  difficulty_level INTEGER DEFAULT 1,
  estimated_time INTEGER,
  submission_type VARCHAR DEFAULT 'document',
  due_date TIMESTAMPTZ,
  max_score INTEGER DEFAULT 100,
  rubric JSONB,
  course_id VARCHAR, -- Can be linked to a course module
  created_by UUID, -- Will add FK below
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2a. CLEANUP: Handle orphan assignments (assignments with created_by that doesn't exist in instructors)
-- This fixes the "insert or update on table ... violates foreign key constraint" error
UPDATE assignments 
SET created_by = NULL 
WHERE created_by IS NOT NULL 
AND created_by NOT IN (SELECT id FROM instructors);

-- 2. Add Foreign Key to Instructors (Critical for the join to work)
-- First, identifying if the constraint already exists to avoid errors is hard in pure SQL script without plpgsql, 
-- so we'll just try to add it. If it fails, it might already exist or data might be invalid.
-- safely adding it:
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'fk_assignments_instructors') THEN
    ALTER TABLE assignments 
    ADD CONSTRAINT fk_assignments_instructors 
    FOREIGN KEY (created_by) 
    REFERENCES instructors(id)
    ON DELETE SET NULL;
  END IF;
END $$;

-- 3. Enable RLS
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies

-- Allow Instructors to see/edit their own assignments
DROP POLICY IF EXISTS "Instructors manage own assignments" ON assignments;
CREATE POLICY "Instructors manage own assignments" ON assignments
  FOR ALL TO public
  USING (auth.uid() IN (
      SELECT id FROM instructors WHERE email = current_setting('request.jwt.claim.email', true)
  ));
  -- Note: The implementation uses service_role for instructor API mostly, but good to have this.

-- Allow Service Role full access
DROP POLICY IF EXISTS "Service role manages assignments" ON assignments;
CREATE POLICY "Service role manages assignments" ON assignments
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Allow Students (Public/Authenticated) to view all assignments
-- The API does filtering by age group if needed, but the DB should allow reading.
DROP POLICY IF EXISTS "Public view assignments" ON assignments;
CREATE POLICY "Public view assignments" ON assignments
  FOR SELECT TO public USING (true);

-- 5. Fix potential missing columns in assignments if it was created simply before
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assignments' AND column_name = 'course_id') THEN
    ALTER TABLE assignments ADD COLUMN course_id VARCHAR;
  END IF;
END $$;

-- 6. Grant access to authenticated users
GRANT SELECT ON assignments TO authenticated;
GRANT SELECT ON assignments TO service_role;
GRANT ALL ON assignments TO service_role;

SELECT 'Assignments schema fixed successfully' as status;
