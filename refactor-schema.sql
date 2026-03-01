-- Coasted Code Schema Refactor & Age Group Standardization
-- This script standardizes age groups and enhances course structure

-- 1. Create the new standardized age group enum
DO $$ BEGIN
    CREATE TYPE age_group_new AS ENUM ('AGE_6_9', 'AGE_10_13', 'AGE_14_17');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. Create course status enum
DO $$ BEGIN
    CREATE TYPE course_status AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. Standardize Users table
-- If age_band exists as VARCHAR, we'll convert it
ALTER TABLE users ADD COLUMN IF NOT EXISTS age_group_v2 age_group_new;

UPDATE users 
SET age_group_v2 = CASE 
    WHEN age_band IN ('6-9', 'AGE_6_9') THEN 'AGE_6_9'::age_group_new
    WHEN age_band IN ('10-13', 'AGE_10_13') THEN 'AGE_10_13'::age_group_new
    WHEN age_band IN ('14-17', 'AGE_14_17') THEN 'AGE_14_17'::age_group_new
END
WHERE age_band IS NOT NULL;

-- 4. Standardize Enrollments table
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS age_group_v2 age_group_new;

UPDATE enrollments 
SET age_group_v2 = CASE 
    WHEN age_band IN ('6-9', 'AGE_6_9') THEN 'AGE_6_9'::age_group_new
    WHEN age_band IN ('10-13', 'AGE_10_13') THEN 'AGE_10_13'::age_group_new
    WHEN age_band IN ('14-17', 'AGE_14_17') THEN 'AGE_14_17'::age_group_new
END
WHERE age_band IS NOT NULL;

-- 5. Refactor Courses table
ALTER TABLE courses ADD COLUMN IF NOT EXISTS age_groups age_group_new[] DEFAULT '{}';
ALTER TABLE courses ADD COLUMN IF NOT EXISTS status course_status DEFAULT 'DRAFT';
ALTER TABLE courses ADD COLUMN IF NOT EXISTS learning_outcomes TEXT[] DEFAULT '{}';
ALTER TABLE courses ADD COLUMN IF NOT EXISTS difficulty_level_v2 VARCHAR DEFAULT 'Beginner'; -- Beginner, Intermediate, Advanced
ALTER TABLE courses ADD COLUMN IF NOT EXISTS estimated_duration VARCHAR;

-- Migrate single age_group if it exists
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'courses' AND column_name = 'age_group') THEN
        UPDATE courses 
        SET age_groups = ARRAY[CASE 
            WHEN age_group::text IN ('6-9', 'AGE_6_9') THEN 'AGE_6_9'::age_group_new
            WHEN age_group::text IN ('10-13', 'AGE_10_13') THEN 'AGE_10_13'::age_group_new
            WHEN age_group::text IN ('14-17', 'AGE_14_17') THEN 'AGE_14_17'::age_group_new
        END]::age_group_new[]
        WHERE age_group IS NOT NULL;
    END IF;
END $$;

-- Set Status based on is_published
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'courses' AND column_name = 'is_published') THEN
        UPDATE courses SET status = CASE WHEN is_published = true THEN 'PUBLISHED'::course_status ELSE 'DRAFT'::course_status END;
    END IF;
END $$;

-- 6. New Modules and Lessons structure (or refine existing)
-- Modules table
CREATE TABLE IF NOT EXISTS modules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
    title VARCHAR NOT NULL,
    description TEXT,
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Lessons table
CREATE TABLE IF NOT EXISTS lessons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    module_id UUID REFERENCES modules(id) ON DELETE CASCADE,
    title VARCHAR NOT NULL,
    description TEXT,
    content_text TEXT,
    video_url VARCHAR,
    order_index INTEGER DEFAULT 0,
    is_preview BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Lesson Assets (Slides, extra resources)
CREATE TABLE IF NOT EXISTS lesson_assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lesson_id UUID REFERENCES lessons(id) ON DELETE CASCADE,
    asset_type VARCHAR NOT NULL, -- 'SLIDES', 'RESOURCE'
    url VARCHAR NOT NULL,
    filename VARCHAR,
    mime_type VARCHAR,
    size INTEGER,
    created_by UUID, -- Can be instructor ID
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. RLS Policies for Visibility
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Students see published courses matching age group" ON courses;
CREATE POLICY "Students see published courses matching age group" ON courses
    FOR SELECT
    USING (
        status = 'PUBLISHED' 
        AND (
            EXISTS (
                SELECT 1 FROM users 
                WHERE users.id = auth.uid() 
                AND users.age_group_v2 = ANY(courses.age_groups)
            )
        )
    );

-- Instructors can manage their own courses
DROP POLICY IF EXISTS "Instructors can manage own courses" ON courses;
CREATE POLICY "Instructors can manage own courses" ON courses
    FOR ALL
    USING (instructor_id = auth.uid());

-- Indexes
CREATE INDEX IF NOT EXISTS idx_courses_status_age ON courses(status, age_groups);
CREATE INDEX IF NOT EXISTS idx_modules_course ON modules(course_id);
CREATE INDEX IF NOT EXISTS idx_lessons_module ON lessons(module_id);
CREATE INDEX IF NOT EXISTS idx_assets_lesson ON lesson_assets(lesson_id);

-- Cleanup (Optional: proceed with caution in production)
-- ALTER TABLE users DROP COLUMN age_band;
-- ALTER TABLE enrollments DROP COLUMN age_band;
-- ALTER TABLE courses DROP COLUMN age_group;
