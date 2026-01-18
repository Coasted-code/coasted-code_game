-- 1. Students Table
CREATE TABLE IF NOT EXISTS students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR NOT NULL,
    email VARCHAR,
    age_group VARCHAR, -- '7-9', '10-13', '14+'
    bio TEXT,
    cohort VARCHAR,
    current_class_id UUID REFERENCES courses(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Announcements Table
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

-- 3. Course Resources Table
CREATE TABLE IF NOT EXISTS course_resources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
    title VARCHAR NOT NULL,
    url TEXT NOT NULL,
    resource_type VARCHAR DEFAULT 'link', -- 'link', 'video', 'pdf', 'file'
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Student Attendance Table (Updated to link to students)
CREATE TABLE IF NOT EXISTS student_attendance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    class_id UUID REFERENCES courses(id),
    student_id UUID REFERENCES students(id), -- Updated to reference students table
    date DATE DEFAULT CURRENT_DATE,
    status VARCHAR DEFAULT 'present', -- 'present', 'absent', 'late', 'excused'
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_attendance ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid confusion/errors on re-run
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON students;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON students;
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON announcements;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON announcements;
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON course_resources;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON course_resources;
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON course_resources;
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON student_attendance;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON student_attendance;

-- Create Policies
CREATE POLICY "Enable read access for authenticated users" ON students FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Enable insert for authenticated users" ON students FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Enable read access for authenticated users" ON announcements FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Enable insert for authenticated users" ON announcements FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Enable read access for authenticated users" ON course_resources FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Enable insert for authenticated users" ON course_resources FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Enable delete for authenticated users" ON course_resources FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Enable read access for authenticated users" ON student_attendance FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Enable insert for authenticated users" ON student_attendance FOR INSERT WITH CHECK (auth.role() = 'authenticated');
