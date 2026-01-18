-- 1. Announcements Table
CREATE TABLE IF NOT EXISTS announcements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR NOT NULL,
    content TEXT NOT NULL,
    author_id UUID REFERENCES instructors(id),
    target_audience VARCHAR DEFAULT 'all', -- 'all', 'instructors', 'students'
    is_pinned BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Course Resources Table
CREATE TABLE IF NOT EXISTS course_resources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
    title VARCHAR NOT NULL,
    url TEXT NOT NULL,
    resource_type VARCHAR DEFAULT 'link', -- 'link', 'video', 'pdf', 'file'
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Student Attendance Table
CREATE TABLE IF NOT EXISTS student_attendance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    class_id UUID REFERENCES courses(id), -- Specific class session ideally, but linking to course for now if events aren't separate tables
    student_id UUID, -- distinct from users table if using a separate students table, otherwise references users(id)
    date DATE DEFAULT CURRENT_DATE,
    status VARCHAR DEFAULT 'present', -- 'present', 'absent', 'late', 'excused'
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_attendance ENABLE ROW LEVEL SECURITY;

-- Simple permissive policies for now (Instructor usage)
CREATE POLICY "Enable read access for authenticated users" ON announcements FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Enable insert for authenticated users" ON announcements FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Enable read access for authenticated users" ON course_resources FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Enable insert for authenticated users" ON course_resources FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Enable delete for authenticated users" ON course_resources FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Enable read access for authenticated users" ON student_attendance FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Enable insert for authenticated users" ON student_attendance FOR INSERT WITH CHECK (auth.role() = 'authenticated');
