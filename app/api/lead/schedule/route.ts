import { supabaseAdmin } from '@/lib/supabase'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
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
        instructor_id,
        instructors (
          id,
          name,
          email,
          profile_image
        )
      `)
      .gte('start_time', new Date().toISOString())
      .order('start_time', { ascending: true })

    if (error) throw error

    return NextResponse.json({ schedule: data || [] })
  } catch (error: any) {
    console.error('Lead schedule API error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
