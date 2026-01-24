import { NextRequest, NextResponse } from 'next/server'
import { verifyInstructorToken } from '@/lib/instructor-auth'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

// GET - Fetch assignments
export async function GET(request: NextRequest) {
  try {
    const instructor = await verifyInstructorToken(request)
    if (!instructor) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')


    if (id) {
      const { data, error } = await supabaseAdmin
        .from('assignments')
        .select('*')
        .eq('id', id)
        .single()

      if (error) {
        console.error('Failed to fetch assignment:', error)
        return NextResponse.json({ error: 'Failed to fetch assignment' }, { status: 500 })
      }

      return NextResponse.json({ success: true, assignment: data })
    } else {
      const { data, error } = await supabaseAdmin
        .from('assignments')
        .select('*')
        .eq('created_by', instructor.instructorId)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Failed to fetch assignments:', error)
        return NextResponse.json({ error: 'Failed to fetch assignments' }, { status: 500 })
      }

      return NextResponse.json({ success: true, assignments: data })
    }

  } catch (error) {
    console.error('Assignments fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST - Create new assignment
export async function POST(request: NextRequest) {
  try {
    const instructor = await verifyInstructorToken(request)
    if (!instructor) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const assignmentData = await request.json()
    const {
      title,
      description,
      instructions,
      age_group,
      difficulty_level,
      estimated_time,
      submission_type,
      due_date,
      max_score,
      rubric,
      course_id
    } = assignmentData

    if (!title || !age_group) {
      return NextResponse.json({ error: 'Title and age group are required' }, { status: 400 })
    }

    const { data: assignment, error } = await supabaseAdmin
      .from('assignments')
      .insert({
        title,
        description: description || null,
        instructions: instructions || null,
        age_group,
        difficulty_level: difficulty_level || 1,
        estimated_time: estimated_time || null,
        submission_type: submission_type || 'document',
        due_date: due_date || null,
        max_score: max_score || 100,
        rubric: rubric || null,
        created_by: instructor.instructorId
      })
      .select()
      .single()

    if (error) {
      console.error('Failed to create assignment:', error)
      return NextResponse.json({ error: 'Failed to create assignment' }, { status: 500 })
    }

    return NextResponse.json({ success: true, assignment })
  } catch (error) {
    console.error('Assignment creation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT - Update existing assignment
export async function PUT(request: NextRequest) {
  try {
    const instructor = await verifyInstructorToken(request)
    if (!instructor) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const assignmentData = await request.json()
    const {
      id,
      title,
      description,
      instructions,
      age_group,
      difficulty_level,
      estimated_time,
      submission_type,
      due_date,
      max_score,
      rubric,
      course_id
    } = assignmentData

    if (!id || !title || !age_group) {
      return NextResponse.json({ error: 'ID, Title and age group are required' }, { status: 400 })
    }

    const { data: assignment, error } = await supabaseAdmin
      .from('assignments')
      .update({
        title,
        description: description || null,
        instructions: instructions || null,
        age_group,
        difficulty_level: difficulty_level || 1,
        estimated_time: estimated_time || null,
        submission_type: submission_type || 'document',
        due_date: due_date || null,
        max_score: max_score || 100,
        rubric: rubric || null,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      // Removed .eq('created_by', instructor.instructorId) to allow editing shared assignments
      .select()
      .single()

    if (error) {
      console.error('Failed to update assignment:', error)
      return NextResponse.json({ error: `Failed to update assignment: ${error.message}` }, { status: 500 })
    }

    return NextResponse.json({ success: true, assignment })

  } catch (error) {
    console.error('Assignment update error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

