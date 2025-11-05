import { NextRequest, NextResponse } from 'next/server'
import { verifyInstructorToken } from '@/lib/instructor-auth'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

// GET - Fetch Google Meet links for instructor's scheduled classes
export async function GET(request: NextRequest) {
  try {
    const instructor = await verifyInstructorToken(request)
    if (!instructor) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: schedules, error } = await supabaseAdmin
      .from('instructor_schedule')
      .select('*')
      .eq('instructor_id', instructor.instructorId)
      .not('meeting_link', 'is', null)
      .gte('start_time', new Date().toISOString())
      .order('start_time', { ascending: true })

    if (error) {
      console.error('Failed to fetch meet links:', error)
      return NextResponse.json({ error: 'Failed to fetch meet links' }, { status: 500 })
    }

    return NextResponse.json({ success: true, schedules })

  } catch (error) {
    console.error('Meet links fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST - Add or update Google Meet link for a scheduled class
export async function POST(request: NextRequest) {
  try {
    const instructor = await verifyInstructorToken(request)
    if (!instructor) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { schedule_id, meeting_link, age_group } = await request.json()

    if (!meeting_link) {
      return NextResponse.json({ error: 'Meeting link is required' }, { status: 400 })
    }

    if (schedule_id) {
      // Update existing schedule
      const { data: updated, error } = await supabaseAdmin
        .from('instructor_schedule')
        .update({ meeting_link })
        .eq('id', schedule_id)
        .eq('instructor_id', instructor.instructorId)
        .select()
        .single()

      if (error) {
        console.error('Failed to update meet link:', error)
        return NextResponse.json({ error: 'Failed to update meet link' }, { status: 500 })
      }

      return NextResponse.json({ success: true, schedule: updated })
    } else {
      // Create new schedule entry with meet link
      if (!age_group) {
        return NextResponse.json({ error: 'Age group is required for new schedule' }, { status: 400 })
      }

      const { data: newSchedule, error } = await supabaseAdmin
        .from('instructor_schedule')
        .insert({
          instructor_id: instructor.instructorId,
          title: 'Google Meet Session',
          description: 'Scheduled meeting',
          start_time: new Date().toISOString(),
          end_time: new Date(Date.now() + 60 * 60 * 1000).toISOString(), // 1 hour default
          event_type: 'class',
          age_group,
          meeting_link
        })
        .select()
        .single()

      if (error) {
        console.error('Failed to create schedule with meet link:', error)
        return NextResponse.json({ error: 'Failed to create schedule' }, { status: 500 })
      }

      return NextResponse.json({ success: true, schedule: newSchedule })
    }

  } catch (error) {
    console.error('Meet link creation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

