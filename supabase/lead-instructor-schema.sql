-- Lead Instructor Portal Schema Extensions

-- 1. Updates to Instructors Table (add role)
ALTER TABLE instructors ADD COLUMN IF NOT EXISTS role VARCHAR DEFAULT 'instructor';
-- Ensure existing instructors are marked as 'instructor'
UPDATE instructors SET role = 'instructor' WHERE role IS NULL;
-- Add constraint for valid roles if desired, or just handle in app logic.
-- ALTER TABLE instructors ADD CONSTRAINT check_role CHECK (role IN ('instructor', 'lead_instructor'));

-- 2. Instructor Class Assignments (Many-to-Many with roles)
CREATE TABLE IF NOT EXISTS instructor_class_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  class_id UUID REFERENCES courses(id) ON DELETE CASCADE, -- Assuming 'courses' table is 'Class' entity
  instructor_id UUID REFERENCES instructors(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES instructors(id), -- Lead Instructor who assigned
  role_in_class VARCHAR DEFAULT 'main', -- 'main', 'assistant'
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  status VARCHAR DEFAULT 'active', -- 'active', 'ended'
  UNIQUE(class_id, instructor_id)
);

-- 3. End of Class Reports
CREATE TABLE IF NOT EXISTS end_of_class_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  class_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  instructor_id UUID REFERENCES instructors(id) ON DELETE CASCADE,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  attendance_count INTEGER,
  topics_covered TEXT,
  student_engagement_rating INTEGER CHECK (student_engagement_rating BETWEEN 1 AND 5),
  challenges TEXT,
  recommendations TEXT,
  next_steps TEXT,
  attachments TEXT[], -- Array of file URLs
  lead_instructor_notes TEXT,
  review_status VARCHAR DEFAULT 'pending', -- 'pending', 'reviewed', 'flagged'
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Meetings
CREATE TABLE IF NOT EXISTS meetings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_by UUID REFERENCES instructors(id), -- Lead Instructor
  title VARCHAR NOT NULL,
  agenda TEXT,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  meeting_link VARCHAR,
  status VARCHAR DEFAULT 'scheduled', -- 'scheduled', 'completed', 'cancelled'
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Meeting Participants
CREATE TABLE IF NOT EXISTS meeting_participants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  meeting_id UUID REFERENCES meetings(id) ON DELETE CASCADE,
  instructor_id UUID REFERENCES instructors(id) ON DELETE CASCADE,
  status VARCHAR DEFAULT 'invited', -- 'invited', 'accepted', 'declined'
  UNIQUE(meeting_id, instructor_id)
);

-- Select permissions for Lead Instructor (managed via RLS or app logic)
-- Enable RLS
ALTER TABLE instructor_class_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE end_of_class_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE meeting_participants ENABLE ROW LEVEL SECURITY;

-- Policies (simplified for now, refine as needed)
-- Service role has full access
CREATE POLICY "Service role full access assignments" ON instructor_class_assignments FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "Service role full access reports" ON end_of_class_reports FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "Service role full access meetings" ON meetings FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Instructors readown assignments
CREATE POLICY "Instructors view own assignments" ON instructor_class_assignments FOR SELECT USING (instructor_id = auth.uid()); -- Note: auth.uid() might need mapping if using custom auth
-- Lead instructors view all assignments (logic handled in API mostly if using service role, but for RLS:)
-- Assuming auth.uid() matches instructor.id (if using Supabase Auth with custom mapping or if instructors table is linked to auth.users)

-- Triggers for updated_at
CREATE TRIGGER update_end_of_class_reports_updated_at BEFORE UPDATE ON end_of_class_reports FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_meetings_updated_at BEFORE UPDATE ON meetings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Indexes
CREATE INDEX IF NOT EXISTS idx_assignments_class_id ON instructor_class_assignments(class_id);
CREATE INDEX IF NOT EXISTS idx_assignments_instructor_id ON instructor_class_assignments(instructor_id);
CREATE INDEX IF NOT EXISTS idx_reports_class_id ON end_of_class_reports(class_id);
CREATE INDEX IF NOT EXISTS idx_reports_instructor_id ON end_of_class_reports(instructor_id);
CREATE INDEX IF NOT EXISTS idx_meetings_start_time ON meetings(start_time);
