-- Create projects table for instructor-created projects
-- Run this in your Supabase SQL editor

-- Ensure age_group enum exists
DO $$ BEGIN
    CREATE TYPE age_group AS ENUM ('6-9', '10-13', '14-17');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create projects table
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR NOT NULL,
  description TEXT,
  instructions TEXT NOT NULL,
  age_group age_group NOT NULL,
  difficulty_level INTEGER DEFAULT 1,
  estimated_time INTEGER,
  due_date TIMESTAMPTZ,
  max_score INTEGER DEFAULT 100,
  rubric JSONB,
  created_by UUID REFERENCES instructors(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create project_submissions table
CREATE TABLE IF NOT EXISTS project_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  student_email VARCHAR NOT NULL,
  submission_data JSONB DEFAULT '{}',
  attachments TEXT[] DEFAULT ARRAY[]::TEXT[],
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  score INTEGER,
  feedback TEXT,
  graded BOOLEAN DEFAULT false,
  graded_at TIMESTAMPTZ,
  graded_by UUID REFERENCES instructors(id)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_projects_age_group ON projects(age_group);
CREATE INDEX IF NOT EXISTS idx_projects_created_by ON projects(created_by);
CREATE INDEX IF NOT EXISTS idx_project_submissions_project_id ON project_submissions(project_id);
CREATE INDEX IF NOT EXISTS idx_project_submissions_student_email ON project_submissions(student_email);

-- Enable RLS
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_submissions ENABLE ROW LEVEL SECURITY;

-- Allow service role to manage projects
CREATE POLICY "Allow service role to manage projects" ON projects
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Allow service role to manage project submissions
CREATE POLICY "Allow service role to manage project submissions" ON project_submissions
  FOR ALL TO service_role USING (true) WITH CHECK (true);

