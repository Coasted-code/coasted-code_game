-- Clean up dummy schedule data from instructor_schedule table
-- Run this in your Supabase SQL editor if you see dummy data

-- Option 1: Delete all events with empty/null instructor_id (if any)
DELETE FROM instructor_schedule 
WHERE instructor_id IS NULL OR instructor_id = '';

-- Option 2: Delete specific dummy events by title (if you know the exact titles)
-- Uncomment and modify as needed:
-- DELETE FROM instructor_schedule 
-- WHERE title IN ('Python Basics - Class 1', 'Python Basics - Class 2', 'AI for kids')
--   AND (instructor_id IS NULL OR instructor_id = '');

-- Option 3: Delete all events older than a certain date (if dummy data is old)
-- Uncomment and modify as needed:
-- DELETE FROM instructor_schedule 
-- WHERE created_at < '2025-01-01'::timestamp
--   AND (instructor_id IS NULL OR instructor_id = '');

-- Option 4: View all events to see what's in the database
-- SELECT id, instructor_id, title, start_time, end_time, created_at 
-- FROM instructor_schedule 
-- ORDER BY created_at DESC;

