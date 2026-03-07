import { NextRequest, NextResponse } from 'next/server'
import { verifyInstructorToken } from '@/lib/instructor-auth'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

// GET - Fetch submissions for instructor's projects
export async function GET(request: NextRequest) {
  try {
    const instructor = await verifyInstructorToken(request)
    if (!instructor) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get('project_id')

    // First, get all projects created by this instructor
    let projectsQuery = supabaseAdmin
      .from('projects')
      .select('id')
      .eq('created_by', instructor.instructorId)

    if (projectId) {
      projectsQuery = projectsQuery.eq('id', projectId)
    }

    const { data: projects, error: projectsError } = await projectsQuery

    if (projectsError) {
      console.error('Failed to fetch projects:', projectsError)
      return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 })
    }

    if (!projects || projects.length === 0) {
      return NextResponse.json({ success: true, submissions: [] })
    }

    const projectIds = projects.map(p => p.id)

    // Fetch all submissions for these projects
    const { data: submissions, error: submissionsError } = await supabaseAdmin
      .from('project_submissions')
      .select(`
        *,
        projects(
          id,
          title,
          description,
          instructions,
          max_score,
          due_date
        )
      `)
      .in('project_id', projectIds)
      .order('submitted_at', { ascending: false })

    if (submissionsError) {
      console.error('Failed to fetch submissions:', submissionsError)
      return NextResponse.json({ error: 'Failed to fetch submissions' }, { status: 500 })
    }

    // Fetch student details
    const studentEmails = submissions?.map(s => s.student_email) || []
    let studentMap = new Map()

    if (studentEmails.length > 0) {
      const { data: students } = await supabaseAdmin
        .from('users')
        .select('email, display_name')
        .in('email', studentEmails)

      students?.forEach(student => {
        studentMap.set(student.email, student.display_name)
      })
    }

    // Format submissions with project details
    const formattedSubmissions = submissions?.map((submission: any) => {
      const project = Array.isArray(submission.projects)
        ? submission.projects[0]
        : submission.projects

      const studentName = studentMap.get(submission.student_email) || 'Unknown Student'

      return {
        id: submission.id,
        project_id: submission.project_id,
        student_name: studentName,
        student_email: submission.student_email,
        repo_url: submission.submission_data?.repo_url || submission.submission_data?.text || '#',
        live_url: submission.submission_data?.live_url || null,
        submission_data: submission.submission_data,
        attachments: submission.attachments || [],
        submitted_at: submission.submitted_at,
        score: submission.score,
        feedback: submission.feedback,
        graded: submission.graded,
        graded_at: submission.graded_at,
        project: project ? {
          id: project.id,
          title: project.title,
          description: project.description,
          instructions: project.instructions,
          max_score: project.max_score,
          due_date: project.due_date
        } : null
      }
    }) || []

    return NextResponse.json({
      success: true,
      submissions: formattedSubmissions
    })

  } catch (error) {
    console.error('Submissions fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT - Grade a submission
export async function PUT(request: NextRequest) {
  try {
    const instructor = await verifyInstructorToken(request)
    if (!instructor) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const gradingData = await request.json()
    const {
      submission_id,
      score,
      feedback
    } = gradingData

    if (!submission_id || score === undefined) {
      return NextResponse.json({ error: 'Submission ID and score are required' }, { status: 400 })
    }

    // Verify the submission belongs to a project created by this instructor
    const { data: submission, error: submissionError } = await supabaseAdmin
      .from('project_submissions')
      .select(`
        id,
        project_id,
        projects!inner(created_by)
      `)
      .eq('id', submission_id)
      .single()

    if (submissionError || !submission) {
      return NextResponse.json({ error: 'Submission not found' }, { status: 404 })
    }

    const project = Array.isArray(submission.projects)
      ? submission.projects[0]
      : submission.projects

    if (project.created_by !== instructor.instructorId) {
      return NextResponse.json({ error: 'Unauthorized to grade this submission' }, { status: 403 })
    }

    // Update submission with grade
    const { data: updatedSubmission, error: updateError } = await supabaseAdmin
      .from('project_submissions')
      .update({
        score: score,
        feedback: feedback || null,
        graded: true,
        graded_at: new Date().toISOString(),
        graded_by: instructor.instructorId
      })
      .eq('id', submission_id)
      .select()
      .single()

    if (updateError) {
      console.error('Failed to grade submission:', updateError)
      return NextResponse.json({ error: 'Failed to grade submission' }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      submission: updatedSubmission,
      message: 'Submission graded successfully'
    })

  } catch (error) {
    console.error('Grading error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

