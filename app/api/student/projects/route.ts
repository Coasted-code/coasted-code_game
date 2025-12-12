import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

// GET - Fetch projects for student based on age group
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
      return NextResponse.json({ success: true, projects: [] })
    }

    // Fetch projects for this age group
    const { data: projects, error } = await supabaseAdmin
      .from('projects')
      .select(`
        *,
        instructors(
          id,
          name,
          email
        )
      `)
      .eq('age_group', studentAgeGroup)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Failed to fetch projects:', error)
      return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 })
    }

    // Fetch student submissions if any
    const { data: submissions } = await supabaseAdmin
      .from('project_submissions')
      .select('*')
      .eq('student_email', studentEmail)

    // Combine projects with submission status
    const projectsWithStatus = projects?.map(project => {
      const submission = submissions?.find(s => s.project_id === project.id)
      const dueDate = project.due_date ? new Date(project.due_date) : null
      const isOverdue = dueDate && dueDate < new Date() && !submission
      
      return {
        id: project.id,
        title: project.title,
        description: project.description,
        instructions: project.instructions,
        dueDate: project.due_date,
        points: project.max_score,
        status: submission 
          ? (submission.graded ? 'graded' : 'submitted')
          : (isOverdue ? 'overdue' : 'pending'),
        earnedPoints: submission?.score,
        submittedDate: submission?.submitted_at,
        feedback: submission?.feedback,
        attachments: submission?.attachments || [],
        submissionData: submission?.submission_data || {},
        instructor: project.instructors ? {
          name: project.instructors.name,
          email: project.instructors.email
        } : null
      }
    }) || []

    return NextResponse.json({
      success: true,
      projects: projectsWithStatus,
      studentAgeGroup
    })

  } catch (error) {
    console.error('Projects fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

