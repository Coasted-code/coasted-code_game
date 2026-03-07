import { NextRequest, NextResponse } from 'next/server'
import { verifyInstructorToken } from '@/lib/instructor-auth'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

// GET - Fetch submissions for instructor's assignments
export async function GET(request: NextRequest) {
  try {
    const instructor = await verifyInstructorToken(request)
    if (!instructor) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const assignmentId = searchParams.get('assignment_id')

    // First, get all assignments created by this instructor
    let assignmentsQuery = supabaseAdmin
      .from('assignments')
      .select('id')
      .eq('created_by', instructor.instructorId)

    if (assignmentId) {
      assignmentsQuery = assignmentsQuery.eq('id', assignmentId)
    }

    const { data: assignments, error: assignmentsError } = await assignmentsQuery

    if (assignmentsError) {
      console.error('Failed to fetch assignments:', assignmentsError)
      return NextResponse.json({ error: 'Failed to fetch assignments' }, { status: 500 })
    }

    if (!assignments || assignments.length === 0) {
      return NextResponse.json({ success: true, submissions: [] })
    }

    const assignmentIds = assignments.map(a => a.id)

    // Fetch all submissions for these assignments
    const { data: submissions, error: submissionsError } = await supabaseAdmin
      .from('assignment_submissions')
      .select(`
        *,
        assignments(
          id,
          title,
          description,
          instructions,
          max_score,
          due_date
        )
      `)
      .in('assignment_id', assignmentIds)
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

    // Format submissions with assignment details
    const formattedSubmissions = submissions?.map((submission: any) => {
      const assignment = Array.isArray(submission.assignments)
        ? submission.assignments[0]
        : submission.assignments

      const studentName = studentMap.get(submission.student_email) || 'Unknown Student'

      return {
        id: submission.id,
        assignment_id: submission.assignment_id,
        student_name: studentName,
        student_email: submission.student_email,
        submission_data: submission.submission_data,
        attachments: submission.attachments || [],
        submitted_at: submission.submitted_at,
        score: submission.score,
        feedback: submission.feedback,
        graded: submission.graded,
        graded_at: submission.graded_at,
        assignment: assignment ? {
          id: assignment.id,
          title: assignment.title,
          description: assignment.description,
          instructions: assignment.instructions,
          max_score: assignment.max_score,
          due_date: assignment.due_date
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

    // Verify the submission belongs to an assignment created by this instructor
    const { data: submission, error: submissionError } = await supabaseAdmin
      .from('assignment_submissions')
      .select(`
        id,
        assignment_id,
        assignments!inner(created_by)
      `)
      .eq('id', submission_id)
      .single()

    if (submissionError || !submission) {
      return NextResponse.json({ error: 'Submission not found' }, { status: 404 })
    }

    const assignment = Array.isArray(submission.assignments)
      ? submission.assignments[0]
      : submission.assignments

    if (assignment.created_by !== instructor.instructorId) {
      return NextResponse.json({ error: 'Unauthorized to grade this submission' }, { status: 403 })
    }

    // Update submission with grade
    const { data: updatedSubmission, error: updateError } = await supabaseAdmin
      .from('assignment_submissions')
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

