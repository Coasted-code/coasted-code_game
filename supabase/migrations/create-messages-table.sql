-- Create messages table for student-instructor communication
-- Run this in your Supabase SQL editor

-- First, ensure age_group enum exists
DO $$ BEGIN
    CREATE TYPE age_group AS ENUM ('6-9', '10-13', '14-17');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create assignments table if it doesn't exist (required for foreign key)
CREATE TABLE IF NOT EXISTS assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lesson_id UUID,
  title VARCHAR NOT NULL,
  description TEXT,
  instructions TEXT,
  age_group age_group NOT NULL,
  difficulty_level INTEGER DEFAULT 1,
  estimated_time INTEGER,
  submission_type VARCHAR,
  due_date TIMESTAMPTZ,
  max_score INTEGER DEFAULT 100,
  rubric JSONB,
  created_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for assignments
CREATE INDEX IF NOT EXISTS idx_assignments_age_group ON assignments(age_group);
CREATE INDEX IF NOT EXISTS idx_assignments_created_by ON assignments(created_by);

CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_email VARCHAR NOT NULL,
  instructor_id UUID,
  message TEXT NOT NULL,
  sender_type VARCHAR NOT NULL CHECK (sender_type IN ('student', 'instructor')),
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_messages_student_email ON messages(student_email);
CREATE INDEX IF NOT EXISTS idx_messages_instructor_id ON messages(instructor_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at);

-- Create assignment_submissions table if it doesn't exist
CREATE TABLE IF NOT EXISTS assignment_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assignment_id UUID,
  student_email VARCHAR NOT NULL,
  submission_data JSONB DEFAULT '{}',
  attachments TEXT[],
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  score INTEGER,
  feedback TEXT,
  graded_at TIMESTAMPTZ,
  graded_by UUID
);

-- Add foreign key constraints if the referenced tables exist
DO $$ 
BEGIN
  -- Add foreign key to assignments if both tables exist
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'assignments') THEN
    IF NOT EXISTS (
      SELECT 1 FROM information_schema.table_constraints 
      WHERE constraint_name = 'assignment_submissions_assignment_id_fkey'
    ) THEN
      ALTER TABLE assignment_submissions 
      ADD CONSTRAINT assignment_submissions_assignment_id_fkey 
      FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE CASCADE;
    END IF;
  END IF;

  -- Add foreign key to instructors if both tables exist
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'instructors') THEN
    IF NOT EXISTS (
      SELECT 1 FROM information_schema.table_constraints 
      WHERE constraint_name = 'assignment_submissions_graded_by_fkey'
    ) THEN
      ALTER TABLE assignment_submissions 
      ADD CONSTRAINT assignment_submissions_graded_by_fkey 
      FOREIGN KEY (graded_by) REFERENCES instructors(id);
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM information_schema.table_constraints 
      WHERE constraint_name = 'messages_instructor_id_fkey'
    ) THEN
      ALTER TABLE messages 
      ADD CONSTRAINT messages_instructor_id_fkey 
      FOREIGN KEY (instructor_id) REFERENCES instructors(id) ON DELETE CASCADE;
    END IF;
  END IF;
END $$;

-- Set default value for attachments column if needed (using ALTER)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'assignment_submissions' 
    AND column_name = 'attachments'
    AND column_default IS NOT NULL
  ) THEN
    ALTER TABLE assignment_submissions 
    ALTER COLUMN attachments SET DEFAULT ARRAY[]::TEXT[];
  END IF;
END $$;

-- Create indexes for assignment submissions
CREATE INDEX IF NOT EXISTS idx_submissions_assignment_id ON assignment_submissions(assignment_id);
CREATE INDEX IF NOT EXISTS idx_submissions_student_email ON assignment_submissions(student_email);

-- Enable RLS
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignment_submissions ENABLE ROW LEVEL SECURITY;

-- Allow service role to manage messages
CREATE POLICY "Allow service role to manage messages" ON messages
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Allow service role to manage submissions
CREATE POLICY "Allow service role to manage submissions" ON assignment_submissions
  FOR ALL TO service_role USING (true) WITH CHECK (true);

