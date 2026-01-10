-- Complete Schema for Assignments and Projects
-- Run this in your Supabase SQL Editor

-- 1. Create Projects Table
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR NOT NULL,
  description TEXT,
  instructions TEXT,
  age_group age_group NOT NULL,
  difficulty_level INTEGER DEFAULT 1,
  estimated_time INTEGER, -- minutes
  due_date TIMESTAMPTZ,
  max_score INTEGER DEFAULT 100,
  rubric JSONB,
  created_by UUID REFERENCES instructors(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create Assignment Submissions Table
CREATE TABLE IF NOT EXISTS assignment_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assignment_id UUID REFERENCES assignments(id) ON DELETE CASCADE,
  student_email VARCHAR NOT NULL,
  submission_data JSONB, -- stores text content, links, etc.
  attachments TEXT[], -- array of file URLs or names
  status VARCHAR DEFAULT 'submitted', -- 'submitted', 'graded'
  score INTEGER,
  feedback TEXT,
  graded_by UUID REFERENCES instructors(id),
  graded_at TIMESTAMPTZ,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create Project Submissions Table
CREATE TABLE IF NOT EXISTS project_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  student_email VARCHAR NOT NULL,
  submission_data JSONB,
  attachments TEXT[],
  status VARCHAR DEFAULT 'submitted',
  score INTEGER,
  feedback TEXT,
  graded_by UUID REFERENCES instructors(id),
  graded_at TIMESTAMPTZ,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Enable RLS
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignment_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_submissions ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies

-- Projects: Instructors can manage all, Students can view all (filtered by age group in API but allowed in DB)
DROP POLICY IF EXISTS "Service role manages projects" ON projects;
CREATE POLICY "Service role manages projects" ON projects
  FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public view projects" ON projects;
CREATE POLICY "Public view projects" ON projects
  FOR SELECT TO public USING (true);


-- Assignment Submissions: 
-- Service role (API) handles everything.
DROP POLICY IF EXISTS "Service role manages assignment_submissions" ON assignment_submissions;
CREATE POLICY "Service role manages assignment_submissions" ON assignment_submissions
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Project Submissions:
-- Service role handles everything.
DROP POLICY IF EXISTS "Service role manages project_submissions" ON project_submissions;
CREATE POLICY "Service role manages project_submissions" ON project_submissions
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- 6. Add Triggers for updated_at
DROP TRIGGER IF EXISTS update_projects_updated_at ON projects;
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_assignment_submissions_updated_at ON assignment_submissions;
CREATE TRIGGER update_assignment_submissions_updated_at BEFORE UPDATE ON assignment_submissions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_project_submissions_updated_at ON project_submissions;
CREATE TRIGGER update_project_submissions_updated_at BEFORE UPDATE ON project_submissions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 7. Create Indexes
CREATE INDEX IF NOT EXISTS idx_projects_age_group ON projects(age_group);
CREATE INDEX IF NOT EXISTS idx_projects_instructor ON projects(created_by);
CREATE INDEX IF NOT EXISTS idx_assignment_subs_student ON assignment_submissions(student_email);
CREATE INDEX IF NOT EXISTS idx_assignment_subs_assignment ON assignment_submissions(assignment_id);
CREATE INDEX IF NOT EXISTS idx_project_subs_student ON project_submissions(student_email);
CREATE INDEX IF NOT EXISTS idx_project_subs_project ON project_submissions(project_id);

SELECT 'Schema update completed successfully!' as status;
