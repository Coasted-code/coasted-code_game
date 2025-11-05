import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

// GET - Fetch scheduled Google Meet links for student based on age group
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const studentEmail = searchParams.get('student_email')

    if (!studentEmail) {
      return NextResponse.json({ error: 'Student email is required' }, { status: 400 })
    }

    // Get student's age group
    let studentAgeGroup = null
    
    const { data: enrollment, error: enrollmentError } = await supabaseAdmin
      .from('enrollments')
      .select('age_band')
      .or(`email.eq.${studentEmail},parent_email.eq.${studentEmail}`)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (enrollment && !enrollmentError) {
      studentAgeGroup = enrollment.age_band
    } else {
      const { data: userData, error: userError } = await supabaseAdmin
        .from('users')
        .select('age_band')
        .eq('email', studentEmail)
        .maybeSingle()

      if (userData && !userError) {
        studentAgeGroup = userData.age_band
      }
    }

    if (!studentAgeGroup) {
      return NextResponse.json({ success: true, schedules: [] })
    }

    // Fetch upcoming scheduled meetings for this age group
    const { data: schedules, error } = await supabaseAdmin
      .from('instructor_schedule')
      .select(`
        *,
        instructors(
          id,
          name,
          email
        )
      `)
      .eq('age_group', studentAgeGroup)
      .not('meeting_link', 'is', null)
      .gte('start_time', new Date().toISOString())
      .order('start_time', { ascending: true })

    if (error) {
      console.error('Failed to fetch meet schedules:', error)
      return NextResponse.json({ error: 'Failed to fetch schedules' }, { status: 500 })
    }

    const formattedSchedules = schedules?.map(schedule => ({
      id: schedule.id,
      title: schedule.title,
      description: schedule.description,
      startTime: schedule.start_time,
      endTime: schedule.end_time,
      meetingLink: schedule.meeting_link,
      instructor: schedule.instructors ? {
        name: schedule.instructors.name,
        email: schedule.instructors.email
      } : null
    })) || []

    return NextResponse.json({
      success: true,
      schedules: formattedSchedules,
      studentAgeGroup
    })

  } catch (error) {
    console.error('Meet schedule fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

