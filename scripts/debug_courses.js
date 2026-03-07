const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkCourses() {
    console.log("Fetching courses from DB...");
    const { data, error } = await supabase.from('courses').select('id, title, status, age_groups');
    if (error) {
        console.error('Error fetching courses:', error);
    } else {
        console.log('Courses in DB:');
        console.log(JSON.stringify(data, null, 2));
    }
}

checkCourses();
