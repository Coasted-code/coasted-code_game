import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

// GET - Fetch Google Meet link for student based on their age group
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const studentEmail = searchParams.get('student_email')

    if (!studentEmail) {
      return NextResponse.json({ error: 'Student email is required' }, { status: 400 })
    }

    // Get student's age group from enrollment data or users table
    let studentAgeGroup = null

    // First try enrollments table
    const { data: enrollment, error: enrollmentError } = await supabaseAdmin
      .from('enrollments')
      .select('age_group_v2, age_band, child_name')
      .or(`email.eq.${studentEmail},parent_email.eq.${studentEmail}`)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (enrollment && !enrollmentError) {
      studentAgeGroup = enrollment.age_group_v2 || enrollment.age_band
    } else {
      // Fallback to users table
      const { data: userData, error: userError } = await supabaseAdmin
        .from('users')
        .select('age_group_v2, age_band, display_name')
        .eq('email', studentEmail)
        .maybeSingle()

      if (userData && !userError) {
        studentAgeGroup = userData.age_group_v2 || userData.age_band
      }
    }

    if (!studentAgeGroup) {
      // Return success with null values so frontend can handle gracefully
      return NextResponse.json({
        success: true,
        ageGroup: null,
        meetLink: null,
        hasMeetLink: false
      })
    }

    // Get the latest meeting link from the instructor schedule for this age group
    // This makes the link persistent regardless of the class time
    const { data: scheduleData, error: scheduleError } = await supabaseAdmin
      .from('instructor_schedule')
      .select('meeting_link')
      .eq('age_group', studentAgeGroup)
      .not('meeting_link', 'is', null)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    const meetLink = scheduleData?.meeting_link || null

    console.log(`Fetched persistent link for age group ${studentAgeGroup}:`, meetLink ? 'Found' : 'Not found')

    return NextResponse.json({
      success: true,
      ageGroup: studentAgeGroup,
      meetLink: meetLink,
      hasMeetLink: !!meetLink
    })

  } catch (error: any) {
    console.error('Meet link fetch error:', error)
    return NextResponse.json({
      error: 'Internal server error: ' + error.message
    }, { status: 500 })
  }
}
