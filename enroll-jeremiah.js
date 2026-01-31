// Standalone script to enroll Jeremiah directly using Supabase Admin
// Run with: node enroll-jeremiah.js

const { createClient } = require('@supabase/supabase-js');

const student = {
    email: 'jeremiah9@coastedcode.com',
    password: 'coastedcode2025',
    age: 9,
    ageBand: '6-9',
    name: 'Jeremiah'
};

// Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://aotcrxiqwdmndiarpjko.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFvdGNyeGlxd2RtbmRpYXJwamtvIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NzEwNDM5OSwiZXhwIjoyMDcyNjgwMzk5fQ.joUIlVY0GkYGhc9ARL3cfAjQM0JKUlpQBBZ5C-7cRuM';

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});

async function enrollStudent(studentData) {
    const normalizedEmail = studentData.email.trim().toLowerCase();
    const ageBand = studentData.ageBand || '';
    const studentName = studentData.name || normalizedEmail.split('@')[0];
    const studentPassword = studentData.password;

    const result = {
        email: normalizedEmail,
        success: false,
        errors: []
    };

    try {
        console.log(`\nProcessing: ${normalizedEmail}`);

        // Step 1: Create or get Supabase Auth user
        let authUser = null;
        try {
            const { data: usersList, error: listError } = await supabaseAdmin.auth.admin.listUsers();
            const existingAuthUser = usersList?.users?.find(user => user.email === normalizedEmail);

            if (!existingAuthUser) {
                // Create new Supabase Auth user
                const { data: newAuthUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
                    email: normalizedEmail,
                    password: studentPassword,
                    user_metadata: {
                        display_name: studentName,
                        age_band: ageBand
                    },
                    email_confirm: true
                });

                if (createError) {
                    result.errors.push('Failed to create auth user: ' + createError.message);
                    return result;
                }

                authUser = newAuthUser;
                console.log(`  ✅ Auth user created: ${authUser?.user?.id || authUser?.id}`);
            } else if (listError) {
                result.errors.push('Error checking existing user: ' + listError.message);
                return result;
            } else {
                authUser = { user: existingAuthUser };
                console.log(`  ℹ️  Auth user already exists: ${authUser.user.id}`);

                // Update password to ensure it matches the requested one
                try {
                    await supabaseAdmin.auth.admin.updateUserById(authUser.user.id, {
                        password: studentPassword,
                        email_confirm: true
                    });
                    console.log(`  ✅ Password updated for existing user`);
                } catch (updateError) {
                    console.log(`  ⚠️  Could not update password: ${updateError.message}`);
                }
            }
        } catch (authError) {
            result.errors.push('Auth error: ' + authError.message);
            return result;
        }

        // Step 2: Create user record in users table
        const { data: existingUser, error: userCheckError } = await supabaseAdmin
            .from('users')
            .select('id, email')
            .eq('email', normalizedEmail)
            .single();

        let userRecord = null;
        if (userCheckError && userCheckError.code === 'PGRST116') {
            // User doesn't exist, create new one
            const userData = {
                id: authUser.user.id,
                email: normalizedEmail,
                display_name: studentName,
                age_band: ageBand,
                role: 'student',
                enrollment_date: new Date().toISOString(), // This will be 2026, so Cohort 2
                course_enrolled: 'Coasted Code Course',
                status: 'active'
            };

            const { data: newUser, error: userCreationError } = await supabaseAdmin
                .from('users')
                .insert(userData)
                .select()
                .single();

            if (userCreationError) {
                result.errors.push('Failed to create user record: ' + userCreationError.message);
                return result;
            }

            userRecord = newUser;
            console.log(`  ✅ User record created: ${userRecord.id}`);
        } else if (userCheckError) {
            result.errors.push('Error checking user record: ' + userCheckError.message);
            return result;
        } else {
            userRecord = existingUser;
            console.log(`  ℹ️  User record already exists: ${userRecord.id}`);
        }

        // Step 3: Create enrollment record
        const { data: existingEnrollment, error: enrollmentCheckError } = await supabaseAdmin
            .from('enrollments')
            .select('*')
            .eq('email', normalizedEmail)
            .single();

        let enrollmentRecord = null;
        if (enrollmentCheckError && enrollmentCheckError.code === 'PGRST116') {
            // Enrollment doesn't exist, create new one
            const enrollmentId = `ENR-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            const enrollmentData = {
                email: normalizedEmail,
                child_name: studentName,
                parent_email: normalizedEmail,
                age_band: ageBand,
                course_enrolled: 'Coasted Code Course',
                payment_reference: `MANUAL-${enrollmentId}`,
                amount: 800,
                currency: 'GHS',
                status: 'completed'
            };

            const { data: newEnrollment, error: enrollmentCreationError } = await supabaseAdmin
                .from('enrollments')
                .insert(enrollmentData)
                .select()
                .single();

            if (enrollmentCreationError) {
                result.errors.push('Failed to create enrollment record: ' + enrollmentCreationError.message);
                return result;
            }

            enrollmentRecord = newEnrollment;
            console.log(`  ✅ Enrollment record created: ${enrollmentRecord.id}`);
        } else if (enrollmentCheckError) {
            result.errors.push('Error checking enrollment record: ' + enrollmentCheckError.message);
            return result;
        } else {
            enrollmentRecord = existingEnrollment;
            console.log(`  ℹ️  Enrollment record already exists: ${enrollmentRecord.id}`);
        }

        result.success = true;
        result.userId = authUser.user.id;
        return result;
    } catch (error) {
        result.errors.push('Unexpected error: ' + error.message);
        return result;
    }
}

async function runEnrollment() {
    console.log('🚀 Starting enrollment for Jeremiah...');
    const result = await enrollStudent(student);

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    if (result.success) {
        console.log('✅ Enrollment SUCCESSFUL');
        console.log(`   Email: ${result.email}`);
        console.log(`   User ID: ${result.userId}`);
    } else {
        console.log('❌ Enrollment FAILED');
        result.errors.forEach(e => console.log(`   - ${e}`));
    }
}

runEnrollment();
