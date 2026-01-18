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
      .not('instructor_id', 'is', null)
      .order('start_time', { ascending: true })

    if (error) {
      console.error('Failed to fetch schedule:', error)
      return NextResponse.json({ error: 'Failed to fetch schedule' }, { status: 500 })
    }

    // Fetch assigned meetings from Lead Instructor
    const { data: meetingInvites, error: meetingError } = await supabaseAdmin
      .from('meeting_participants')
      .select(`
        meeting_id,
        status,
        meetings (
            id,
            title,
            agenda,
            start_time,
            end_time,
            meeting_link,
            created_by
        )
      `)
      .eq('instructor_id', instructor.instructorId)

    // Transform meetings to match schedule event structure
    const joinedMeetings = meetingInvites?.map((invite: any) => ({
      id: invite.meetings?.id,
      title: `[MEETING] ${invite.meetings?.title}`,
      description: invite.meetings?.agenda,
      start_time: invite.meetings?.start_time,
      end_time: invite.meetings?.end_time,
      event_type: 'meeting',
      meeting_link: invite.meetings?.meeting_link,
      is_recurring: false,
      age_group: null,
      max_students: null
    })) || []

    const combinedSchedule = [...(schedule || []), ...joinedMeetings].sort((a, b) =>
      new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
    )

    console.log(`Loaded ${schedule?.length || 0} events and ${joinedMeetings.length} meetings`)

    return NextResponse.json({ success: true, schedule: combinedSchedule })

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

    // Convert datetime-local format (YYYY-MM-DDTHH:mm) to ISO string
    // datetime-local doesn't include timezone, so we treat it as local time
    let startTimeISO: string
    let endTimeISO: string

    try {
      // If it's already in ISO format with timezone, use it directly
      if (start_time.includes('Z') || start_time.includes('+') || start_time.includes('-', 10)) {
        startTimeISO = new Date(start_time).toISOString()
      } else {
        // datetime-local format: treat as local time
        const startDate = new Date(start_time)
        if (isNaN(startDate.getTime())) {
          return NextResponse.json({ error: 'Invalid start time format' }, { status: 400 })
        }
        startTimeISO = startDate.toISOString()
      }

      if (end_time.includes('Z') || end_time.includes('+') || end_time.includes('-', 10)) {
        endTimeISO = new Date(end_time).toISOString()
      } else {
        const endDate = new Date(end_time)
        if (isNaN(endDate.getTime())) {
          return NextResponse.json({ error: 'Invalid end time format' }, { status: 400 })
        }
        endTimeISO = endDate.toISOString()
      }
    } catch (error) {
      console.error('Date conversion error:', error)
      return NextResponse.json({ error: 'Invalid date format' }, { status: 400 })
    }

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

export async function PUT(request: NextRequest) {
  try {
    const instructor = await verifyInstructorToken(request)
    if (!instructor) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const scheduleData = await request.json()
    const {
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
      recurrence_pattern
    } = scheduleData

    if (!id) {
      return NextResponse.json({ error: 'Event ID is required' }, { status: 400 })
    }

    // Convert datetime-local format to ISO string (same logic as POST)
    let startTimeISO: string
    let endTimeISO: string

    try {
      if (start_time.includes('Z') || start_time.includes('+') || start_time.includes('-', 10)) {
        startTimeISO = new Date(start_time).toISOString()
      } else {
        const startDate = new Date(start_time)
        if (isNaN(startDate.getTime())) throw new Error('Invalid start time')
        startTimeISO = startDate.toISOString()
      }

      if (end_time.includes('Z') || end_time.includes('+') || end_time.includes('-', 10)) {
        endTimeISO = new Date(end_time).toISOString()
      } else {
        const endDate = new Date(end_time)
        if (isNaN(endDate.getTime())) throw new Error('Invalid end time')
        endTimeISO = endDate.toISOString()
      }
    } catch (error) {
      return NextResponse.json({ error: 'Invalid date format' }, { status: 400 })
    }

    // Verify ownership and update
    const { data: updatedEvent, error } = await supabaseAdmin
      .from('instructor_schedule')
      .update({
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
      .eq('id', id)
      .eq('instructor_id', instructor.instructorId)
      .select()
      .single()

    if (error) {
      console.error('Failed to update schedule:', error)
      return NextResponse.json({ error: 'Failed to update schedule' }, { status: 500 })
    }

    return NextResponse.json({ success: true, event: updatedEvent })

  } catch (error) {
    console.error('Schedule update error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const instructor = await verifyInstructorToken(request)
    if (!instructor) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Event ID is required' }, { status: 400 })
    }

    const { error } = await supabaseAdmin
      .from('instructor_schedule')
      .delete()
      .eq('id', id)
      .eq('instructor_id', instructor.instructorId)

    if (error) {
      console.error('Failed to delete schedule event:', error)
      return NextResponse.json({ error: 'Failed to delete event' }, { status: 500 })
    }

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('Schedule deletion error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
