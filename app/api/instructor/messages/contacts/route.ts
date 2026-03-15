import { NextRequest, NextResponse } from 'next/server'
import { verifyInstructorToken } from '@/lib/instructor-auth'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  try {
    const instructor = await verifyInstructorToken(request)
    if (!instructor) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch all instructors (excluding the current one)
    const { data: instructors, error: instError } = await supabaseAdmin
      .from('instructors')
      .select('id, name, email')
      .neq('id', instructor.instructorId)
      
    // Fetch all students
    const { data: students, error: studError } = await supabaseAdmin
      .from('students')
      .select('id, name, email, age_group')

    if (instError || studError) {
      console.error('Database fetch error:', instError || studError)
      return NextResponse.json({ error: 'Failed to fetch contacts' }, { status: 500 })
    }

    const contacts = [
      ...(instructors || []).map(i => ({ ...i, type: 'instructor' })),
      ...(students || []).map(s => ({ ...s, type: 'student' }))
    ]

    return NextResponse.json({ success: true, contacts })

  } catch (error: any) {
    console.error('Contacts fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
