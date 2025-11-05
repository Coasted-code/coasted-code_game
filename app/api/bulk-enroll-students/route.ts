import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const { emails, password } = await request.json()

    if (!emails || !Array.isArray(emails) || emails.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Emails array is required' },
        { status: 400 }
      )
    }

    const defaultPassword = password || 'coastedcode2024'
    const results = []
    const errors = []

    // Process each email
    for (const email of emails) {
      try {
        const normalizedEmail = email.trim().toLowerCase()
        
        if (!normalizedEmail) {
          errors.push({ email, error: 'Empty email address' })
          continue
        }

        console.log('Processing enrollment for:', normalizedEmail)

        // Check if Supabase Auth user exists
        let authUser = null
        try {
          // Use listUsers and filter instead of getUserByEmail
          const { data: usersList, error: listError } = await supabaseAdmin.auth.admin.listUsers()
          const existingAuthUser = usersList?.users?.find((user: any) => user.email === normalizedEmail)
          
          if (!existingAuthUser) {
            // Create new Supabase Auth user
            const { data: newAuthUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
              email: normalizedEmail,
              password: defaultPassword,
              user_metadata: {
                display_name: normalizedEmail.split('@')[0] // Use email prefix as display name
              },
              email_confirm: true // Set to true so they can login immediately
            })
            
            if (createError) {
              console.error('Error creating Supabase Auth user:', createError)
              errors.push({ email: normalizedEmail, error: 'Failed to create auth user: ' + createError.message })
              continue
            } else {
            authUser = newAuthUser
            console.log('Supabase Auth user created:', authUser.user.id)
          }
        } else if (listError) {
          console.error('Error checking existing Supabase Auth user:', listError)
          errors.push({ email: normalizedEmail, error: 'Error checking existing user: ' + listError.message })
          continue
        } else {
          authUser = { user: existingAuthUser }
          console.log('Supabase Auth user already exists:', authUser.user.id)
          
          // Update password to ensure it's correct
          try {
            await supabaseAdmin.auth.admin.updateUserById(authUser.user.id, {
              password: defaultPassword,
              email_confirm: true
            })
            console.log('Password updated for existing user')
          } catch (updateError) {
            console.log('Could not update password:', updateError.message)
          }
        }
        } catch (authError: any) {
          console.error('Error with Supabase Auth user creation:', authError)
          errors.push({ email: normalizedEmail, error: 'Auth error: ' + authError.message })
          continue
        }

        // Create user record in users table
        const { data: existingUser, error: userCheckError } = await supabaseAdmin
          .from('users')
          .select('id, email')
          .eq('email', normalizedEmail)
          .single()

        let userRecord = null
        if (userCheckError && userCheckError.code === 'PGRST116') {
          // User doesn't exist, create new one
          const userData = {
            id: authUser.user.id,
            email: normalizedEmail,
            display_name: normalizedEmail.split('@')[0],
            role: 'student',
            enrollment_date: new Date().toISOString(),
            course_enrolled: 'Coasted Code Course',
            status: 'active'
          }

          const { data: newUser, error: userCreationError } = await supabaseAdmin
            .from('users')
            .insert(userData)
            .select()
            .single()

          if (userCreationError) {
            console.error('Error creating user record:', userCreationError)
            errors.push({ email: normalizedEmail, error: 'Failed to create user record: ' + userCreationError.message })
            continue
          } else {
            userRecord = newUser
            console.log('User record created in users table:', userRecord.id)
          }
        } else if (userCheckError) {
          console.error('Error checking user record:', userCheckError)
          errors.push({ email: normalizedEmail, error: 'Error checking user record: ' + userCheckError.message })
          continue
        } else {
          userRecord = existingUser
          console.log('User record already exists in users table:', userRecord.id)
        }

        // Create enrollment record if it doesn't exist
        const { data: existingEnrollment, error: enrollmentCheckError } = await supabaseAdmin
          .from('enrollments')
          .select('*')
          .eq('email', normalizedEmail)
          .single()

        let enrollmentRecord = null
        if (enrollmentCheckError && enrollmentCheckError.code === 'PGRST116') {
          // Enrollment doesn't exist, create new one
          const enrollmentId = `ENR-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
          const enrollmentData = {
            email: normalizedEmail,
            child_name: normalizedEmail.split('@')[0],
            parent_email: normalizedEmail,
            course_enrolled: 'Coasted Code Course',
            payment_reference: `MANUAL-${enrollmentId}`,
            amount: 800, // Default amount
            currency: 'GHS',
            status: 'completed' // Set to completed so they can access portal
          }

          const { data: newEnrollment, error: enrollmentCreationError } = await supabaseAdmin
            .from('enrollments')
            .insert(enrollmentData)
            .select()
            .single()

          if (enrollmentCreationError) {
            console.error('Error creating enrollment record:', enrollmentCreationError)
            errors.push({ email: normalizedEmail, error: 'Failed to create enrollment record: ' + enrollmentCreationError.message })
            continue
          } else {
            enrollmentRecord = newEnrollment
            console.log('Enrollment record created:', enrollmentRecord.id)
          }
        } else if (enrollmentCheckError) {
          console.error('Error checking enrollment record:', enrollmentCheckError)
          errors.push({ email: normalizedEmail, error: 'Error checking enrollment record: ' + enrollmentCheckError.message })
          continue
        } else {
          enrollmentRecord = existingEnrollment
          console.log('Enrollment record already exists:', enrollmentRecord.id)
        }

        results.push({
          email: normalizedEmail,
          success: true,
          userId: authUser.user.id,
          userRecordId: userRecord.id,
          enrollmentId: enrollmentRecord.id,
          password: defaultPassword
        })

      } catch (error: any) {
        console.error('Error processing email:', email, error)
        errors.push({ email, error: error.message || 'Unknown error' })
      }
    }

    return NextResponse.json({
      success: true,
      message: `Processed ${emails.length} students. ${results.length} successful, ${errors.length} failed.`,
      results,
      errors: errors.length > 0 ? errors : undefined,
      totalProcessed: emails.length,
      successful: results.length,
      failed: errors.length
    })

  } catch (error: any) {
    console.error('Bulk enrollment error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error: ' + error.message },
      { status: 500 }
    )
  }
}
