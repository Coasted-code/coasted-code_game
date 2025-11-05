import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

// GET - Fetch scheduled programs for students from database
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const studentEmail = searchParams.get('student_email')
    const startDate = searchParams.get('start_date')
    const endDate = searchParams.get('end_date')

    // Get student's age group from enrollment data or users table
    let studentAgeGroup = null
    if (studentEmail) {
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
    }

    // Build query to fetch events from database
    let query = supabaseAdmin
      .from('instructor_schedule')
      .select(`
        id,
        title,
        description,
        start_time,
        end_time,
        event_type,
        age_group,
        max_students,
        meeting_link,
        is_recurring,
        recurrence_pattern,
        instructor_id,
        instructors(
          id,
          name,
          bio,
          specialization
        )
      `)
      .gte('start_time', new Date().toISOString()) // Only future events

    // Filter by age group if available
    if (studentAgeGroup) {
      query = query.eq('age_group', studentAgeGroup)
    }

    // Filter by date range if specified
    if (startDate) {
      query = query.gte('start_time', startDate)
    }
    if (endDate) {
      query = query.lte('start_time', endDate)
    }

    // Order by start time
    query = query.order('start_time', { ascending: true })

    const { data: events, error } = await query

    if (error) {
      console.error('Failed to fetch schedule from database:', error)
      return NextResponse.json({ error: 'Failed to fetch schedule' }, { status: 500 })
    }

    // Format the response
    const formattedSchedule = (events || []).map((event: any) => {
      const instructor = event.instructors ? {
        name: event.instructors.name,
        bio: event.instructors.bio,
        specialization: event.instructors.specialization
      } : null

      return {
        id: event.id,
        title: event.title,
        description: event.description,
        startTime: event.start_time,
        endTime: event.end_time,
        eventType: event.event_type,
        ageGroup: event.age_group,
        maxStudents: event.max_students,
        meetingLink: event.meeting_link,
        isRecurring: event.is_recurring,
        instructor
      }
    })

    return NextResponse.json({ success: true, schedule: formattedSchedule })

  } catch (error) {
    console.error('Schedule fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
