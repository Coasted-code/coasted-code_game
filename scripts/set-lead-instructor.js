const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Error: Missing Supabase environment variables.');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function setLeadInstructor(email) {
    if (!email) {
        console.error('Please provide an email address.');
        console.log('Usage: node scripts/set-lead-instructor.js <email>');
        process.exit(1);
    }

    console.log(`Promoting ${email} to Lead Instructor...`);

    const { data, error } = await supabase
        .from('instructors')
        .update({ role: 'lead_instructor' })
        .eq('email', email)
        .select();

    if (error) {
        console.error('Error updating role:', error.message);
        process.exit(1);
    }

    if (data.length === 0) {
        console.error('No instructor found with that email.');
        process.exit(1);
    }

    console.log('Success! User updated:', data[0]);
}

const email = process.argv[2];
setLeadInstructor(email);
