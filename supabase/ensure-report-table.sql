-- Ensure end_of_class_reports table exists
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
  attachments TEXT[],
  pdf_url TEXT,
  lead_instructor_notes TEXT,
  review_status VARCHAR DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add pdf_url column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'end_of_class_reports' AND column_name = 'pdf_url') THEN
        ALTER TABLE end_of_class_reports ADD COLUMN pdf_url TEXT;
    END IF;
END $$;
