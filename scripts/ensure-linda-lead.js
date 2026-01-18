const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Error: Missing Supabase environment variables.');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function ensureLinda() {
    const email = 'linda@coastedcode.com';
    const password = 'coastedcode2025';
    const hashedPassword = await bcrypt.hash(password, 10);

    console.log(`Checking for instructor: ${email}`);

    // Check if user exists
    const { data: existingUser, error: fetchError } = await supabase
        .from('instructors')
        .select('*')
        .eq('email', email)
        .single();

    if (fetchError && fetchError.code !== 'PGRST116') { // PGRST116 is "Row not found" (JSON) or similar
        // It might return null data and no error if single() is not used, or error if single() is used and no row.
        // Let's handle it safely.
        console.error('Error fetching user:', fetchError.message);
    }

    if (existingUser) {
        console.log('User exists. Updating role to lead_instructor...');
        const { error: updateError } = await supabase
            .from('instructors')
            .update({ role: 'lead_instructor', password_hash: hashedPassword }) // updating password too just in case
            .eq('id', existingUser.id);

        if (updateError) {
            console.error('Error updating user:', updateError.message);
            if (updateError.message.includes('column "role" does not exist')) {
                console.error('\nCRITICAL: The "role" column does not exist in the instructors table.');
                console.error('Please run the migration script "supabase/lead-instructor-schema.sql" in your Supabase SQL Editor first!');
            }
        } else {
            console.log('Successfully updated Linda to Lead Instructor.');
        }
    } else {
        console.log('User does not exist. Creating new Lead Instructor...');
        const { error: insertError } = await supabase
            .from('instructors')
            .insert([
                {
                    email: email,
                    name: 'Linda (Lead)',
                    password_hash: hashedPassword,
                    role: 'lead_instructor',
                    status: 'active',
                    specialization: ['Leadership', 'Management'],
                    bio: 'Lead Instructor at Coasted Code'
                }
            ]);

        if (insertError) {
            console.error('Error creating user:', insertError.message);
            if (insertError.message.includes('column "role" does not exist')) {
                console.error('\nCRITICAL: The "role" column does not exist in the instructors table.');
                console.error('Please run the migration script "supabase/lead-instructor-schema.sql" in your Supabase SQL Editor first!');
            }
        } else {
            console.log('Successfully created Linda as Lead Instructor.');
        }
    }
}

ensureLinda();
