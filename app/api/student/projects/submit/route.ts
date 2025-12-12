import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

// POST - Submit a project
export async function POST(request: NextRequest) {
  try {
    const submissionData = await request.json()
    const {
      project_id,
      student_email,
      submission_text,
      attachments = [],
      submission_data = {}
    } = submissionData

    if (!project_id || !student_email) {
      return NextResponse.json({ error: 'Project ID and student email are required' }, { status: 400 })
    }

    // Check if project exists
    const { data: project, error: projectError } = await supabaseAdmin
      .from('projects')
      .select('id, title, created_by, due_date')
      .eq('id', project_id)
      .single()

    if (projectError || !project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    // Check if student already submitted
    const { data: existingSubmission } = await supabaseAdmin
      .from('project_submissions')
      .select('id')
      .eq('project_id', project_id)
      .eq('student_email', student_email)
      .maybeSingle()

    if (existingSubmission) {
      // Update existing submission
      const { data: updatedSubmission, error: updateError } = await supabaseAdmin
        .from('project_submissions')
        .update({
          submission_data: submission_data || { text: submission_text },
          attachments: attachments,
          submitted_at: new Date().toISOString(),
          graded: false,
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
        message: 'Project resubmitted successfully'
      })
    }

    // Create new submission
    const { data: submission, error: submitError } = await supabaseAdmin
      .from('project_submissions')
      .insert({
        project_id,
        student_email,
        submission_data: submission_data || { text: submission_text },
        attachments: attachments,
        submitted_at: new Date().toISOString()
      })
      .select()
      .single()

    if (submitError) {
      console.error('Failed to submit project:', submitError)
      return NextResponse.json({ error: 'Failed to submit project', details: submitError.message }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      submission,
      message: 'Project submitted successfully'
    })

  } catch (error) {
    console.error('Submission error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

