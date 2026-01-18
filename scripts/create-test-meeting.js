const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

// Initialize Supabase admin client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase URL or Service Key');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function createTestMeeting() {
    try {
        console.log('Fetching an instructor...');
        // Get the first available instructor
        const { data: instructors, error: instError } = await supabase
            .from('instructors')
            .select('id, name')
            .limit(1);

        if (instError) throw instError;
        if (!instructors || instructors.length === 0) {
            console.error('No instructors found to invite.');
            return;
        }

        const instructor = instructors[0];
        console.log(`Selected instructor: ${instructor.name} (${instructor.id})`);

        console.log('Creating a test meeting...');
        const { data: meeting, error: meetError } = await supabase
            .from('meetings')
            .insert({
                title: 'Quarterly Curriculum Review',
                agenda: 'Reviewing the new Python module and student feedback.',
                start_time: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
                end_time: new Date(Date.now() + 90000000).toISOString(), // Tomorrow + 1 hr
                created_by: instructor.id, // Using same instructor as creator for simplicity, ideally separate lead
                status: 'scheduled'
            })
            .select()
            .single();

        if (meetError) throw meetError;
        console.log('Meeting created:', meeting.id);

        console.log('Inviting instructor to meeting...');
        const { data: invite, error: inviteError } = await supabase
            .from('meeting_participants')
            .insert({
                meeting_id: meeting.id,
                instructor_id: instructor.id,
                status: 'invited'
            })
            .select()
            .single();

        if (inviteError) throw inviteError;
        console.log('Instructor invited successfully!');
        console.log('Run the app and check the dashboard for "Quarterly Curriculum Review".');

    } catch (error) {
        console.error('Error:', error);
    }
}

createTestMeeting();
