import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

// POST - Submit an assignment
export async function POST(request: NextRequest) {
  try {
    const submissionData = await request.json()
    const {
      assignment_id,
      student_email,
      submission_text,
      attachments = [],
      submission_data = {}
    } = submissionData

    if (!assignment_id || !student_email) {
      return NextResponse.json({ error: 'Assignment ID and student email are required' }, { status: 400 })
    }

    // Check if assignment exists
    const { data: assignment, error: assignmentError } = await supabaseAdmin
      .from('assignments')
      .select('id, title, created_by, due_date')
      .eq('id', assignment_id)
      .single()

    if (assignmentError || !assignment) {
      return NextResponse.json({ error: 'Assignment not found' }, { status: 404 })
    }

    // Check if student already submitted
    const { data: existingSubmission } = await supabaseAdmin
      .from('assignment_submissions')
      .select('id')
      .eq('assignment_id', assignment_id)
      .eq('student_email', student_email)
      .maybeSingle()

    if (existingSubmission) {
      // Update existing submission
      const { data: updatedSubmission, error: updateError } = await supabaseAdmin
        .from('assignment_submissions')
        .update({
          submission_data: submission_data || { text: submission_text },
          attachments: attachments,
          submitted_at: new Date().toISOString(),
          graded: false, // Reset graded status if resubmitting
          score: null,
          feedback: null,
          graded_at: null,
          graded_by: null
        })
        .eq('id', existingSubmission.id)
        .select()
        .single()

      if (updateError) {
        console.error('Failed to update submission:', updateError)
        return NextResponse.json({ error: 'Failed to update submission' }, { status: 500 })
      }

      return NextResponse.json({
        success: true,
        submission: updatedSubmission,
        message: 'Assignment resubmitted successfully'
      })
    }

    // Create new submission
    const { data: submission, error: submitError } = await supabaseAdmin
      .from('assignment_submissions')
      .insert({
        assignment_id,
        student_email,
        submission_data: submission_data || { text: submission_text },
        attachments: attachments,
        submitted_at: new Date().toISOString()
      })
      .select()
      .single()

    if (submitError) {
      console.error('Failed to submit assignment:', submitError)
      return NextResponse.json({ error: 'Failed to submit assignment', details: submitError.message }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      submission,
      message: 'Assignment submitted successfully'
    })

  } catch (error) {
    console.error('Submission error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

