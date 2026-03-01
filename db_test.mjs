import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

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

    const { data: users, error: err2 } = await supabase.from('users').select('email, age_group_v2, age_band').limit(5);
    if (!err2) {
        console.log("Users:", JSON.stringify(users, null, 2));
    }
}

checkCourses();
