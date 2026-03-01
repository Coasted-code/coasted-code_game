import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
    const { data: courses, error } = await supabase.from('courses').select('id, title, status, age_groups');
    console.log("Error:", error);
    console.log("Courses:");
    console.log(JSON.stringify(courses, null, 2));

    // Test the exact containing logic
    const { data: coursesFiltered, error: e2 } = await supabase.from('courses').select('id, title, status, age_groups').contains('age_groups', ['AGE_10_13']);
    console.log("Filtered 10-13:");
    console.log(JSON.stringify(coursesFiltered, null, 2));
}

run();
