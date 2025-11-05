import { NextRequest, NextResponse } from 'next/server'
import { verifyInstructorToken } from '@/lib/instructor-auth'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  try {
    console.log('Schedule API: Verifying instructor token...')
    const instructor = await verifyInstructorToken(request)
    console.log('Schedule API: Instructor verification result:', instructor ? 'Success' : 'Failed')
    
    if (!instructor) {
      console.log('Schedule API: No valid instructor token found')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get events for this instructor from database
    const { data: schedule, error } = await supabaseAdmin
      .from('instructor_schedule')
      .select('*')
      .eq('instructor_id', instructor.instructorId)
      .order('start_time', { ascending: true })

    if (error) {
      console.error('Failed to fetch schedule:', error)
      return NextResponse.json({ error: 'Failed to fetch schedule' }, { status: 500 })
    }

    console.log(`Loaded ${schedule?.length || 0} events for instructor ${instructor.instructorId}`)

    return NextResponse.json({ success: true, schedule: schedule || [] })

  } catch (error) {
    console.error('Schedule fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const instructor = await verifyInstructorToken(request)
    if (!instructor) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const scheduleData = await request.json()
    const {
      title,
      description,
      start_time,
      end_time,
      event_type,
      age_group,
      max_students,
      meeting_link,
      is_recurring,
      recurrence_pattern
    } = scheduleData

    if (!title || !start_time || !end_time) {
      return NextResponse.json({ error: 'Title, start time, and end time are required' }, { status: 400 })
    }

    // Convert datetime-local format to ISO string if needed
    const startTimeISO = start_time.includes('T') ? new Date(start_time).toISOString() : start_time
    const endTimeISO = end_time.includes('T') ? new Date(end_time).toISOString() : end_time

    // Save to database
    const { data: newEvent, error } = await supabaseAdmin
      .from('instructor_schedule')
      .insert({
        instructor_id: instructor.instructorId,
        title,
        description: description || null,
        start_time: startTimeISO,
        end_time: endTimeISO,
        event_type: event_type || 'class',
        age_group: age_group && age_group !== 'all' ? age_group : null,
        max_students: max_students || null,
        meeting_link: meeting_link || null,
        is_recurring: is_recurring || false,
        recurrence_pattern: is_recurring && recurrence_pattern ? { pattern: recurrence_pattern } : null
      })
      .select()
      .single()

    if (error) {
      console.error('Failed to create schedule:', error)
      return NextResponse.json({ error: 'Failed to create schedule: ' + error.message }, { status: 500 })
    }

    console.log('Event created and saved to database:', newEvent)

    return NextResponse.json({ success: true, event: newEvent })

  } catch (error) {
    console.error('Schedule creation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
