import { NextRequest, NextResponse } from 'next/server'
import { verifyInstructorToken } from '@/lib/instructor-auth'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

// GET - Fetch projects created by instructor
export async function GET(request: NextRequest) {
  try {
    const instructor = await verifyInstructorToken(request)
    if (!instructor) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: projects, error } = await supabaseAdmin
      .from('projects')
      .select('*')
      .eq('created_by', instructor.instructorId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Failed to fetch projects:', error)
      return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 })
    }

    return NextResponse.json({ success: true, projects })

  } catch (error) {
    console.error('Projects fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST - Create new project
export async function POST(request: NextRequest) {
  try {
    const instructor = await verifyInstructorToken(request)
    if (!instructor) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const projectData = await request.json()
    const {
      title,
      description,
      instructions,
      age_group,
      difficulty_level,
      estimated_time,
      due_date,
      max_score,
      rubric
    } = projectData

    if (!title || !age_group || !instructions) {
      return NextResponse.json({ error: 'Title, age group, and instructions are required' }, { status: 400 })
    }

    const { data: project, error } = await supabaseAdmin
      .from('projects')
      .insert({
        title,
        description: description || null,
        instructions: instructions || null,
        age_group,
        difficulty_level: difficulty_level || 1,
        estimated_time: estimated_time || null,
        due_date: due_date || null,
        max_score: max_score || 100,
        rubric: rubric || null,
        created_by: instructor.instructorId
      })
      .select()
      .single()

    if (error) {
      console.error('Failed to create project:', error)
      return NextResponse.json({ error: 'Failed to create project', details: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, project })

  } catch (error) {
    console.error('Project creation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

