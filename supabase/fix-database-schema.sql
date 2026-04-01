-- Fix assignment_submissions missing columns used by table triggers or application logic
ALTER TABLE assignment_submissions ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now());
ALTER TABLE assignment_submissions ADD COLUMN IF NOT EXISTS graded BOOLEAN DEFAULT false;

-- Fix project_submissions missing columns used by table triggers or application logic
ALTER TABLE project_submissions ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now());
