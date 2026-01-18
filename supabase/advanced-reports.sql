-- Add PDF support to reports
ALTER TABLE end_of_class_reports 
ADD COLUMN IF NOT EXISTS pdf_url TEXT;

-- Create comments table for bidirectional communication
CREATE TABLE IF NOT EXISTS report_comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID REFERENCES end_of_class_reports(id) ON DELETE CASCADE,
    author_id UUID NOT NULL, -- Can be instructor_id or lead_instructor_id (users table)
    role VARCHAR NOT NULL, -- 'instructor' or 'lead_instructor'
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE report_comments ENABLE ROW LEVEL SECURITY;

-- Allow read access to involved parties
DROP POLICY IF EXISTS "Users can view comments on their reports" ON report_comments;
CREATE POLICY "Users can view comments on their reports"
    ON report_comments FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM end_of_class_reports r
            WHERE r.id = report_comments.report_id
            AND (r.instructor_id = auth.uid() OR auth.jwt() ->> 'role' = 'lead_instructor')
        )
    );

-- Allow insert access
DROP POLICY IF EXISTS "Users can comment on reports" ON report_comments;
CREATE POLICY "Users can comment on reports"
    ON report_comments FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM end_of_class_reports r
            WHERE r.id = report_comments.report_id
            AND (r.instructor_id = auth.uid() OR auth.jwt() ->> 'role' = 'lead_instructor')
        )
    );

-- Create Storage Bucket for Reports
INSERT INTO storage.buckets (id, name, public)
VALUES ('class-reports', 'class-reports', true)
ON CONFLICT (id) DO NOTHING;

-- Storage Policy: Allow authenticated uploads
DROP POLICY IF EXISTS "Authenticated users can upload reports" ON storage.objects;
CREATE POLICY "Authenticated users can upload reports"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK ( bucket_id = 'class-reports' );

-- Storage Policy: Allow public read (or restricted to auth)
DROP POLICY IF EXISTS "Authenticated users can read reports" ON storage.objects;
CREATE POLICY "Authenticated users can read reports"
ON storage.objects FOR SELECT
TO authenticated
USING ( bucket_id = 'class-reports' );
