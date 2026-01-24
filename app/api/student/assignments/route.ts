import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

// GET - Fetch assignments for student based on age group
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

    // ALWAYS fetch all assignments, regardless of age group
    // This ensures students can see all available assignments
    console.log('Fetching all assignments...', { studentAgeGroup, studentEmail })

    const { data: assignments, error } = await supabaseAdmin
      .from('assignments')
      .select(`
        *,
        instructors(
          id,
          name,
          email
        )
      `)
      .order('created_at', { ascending: false })

    console.log(`Found ${assignments?.length || 0} assignments in database`, {
      studentAgeGroup,
      studentEmail,
      assignmentsCount: assignments?.length || 0,
      assignments: assignments?.map((a: any) => ({
        id: a.id,
        title: a.title,
        age_group: a.age_group
      }))
    })

    if (error) {
      console.error('Failed to fetch assignments:', {
        error,
        details: error.details,
        hint: error.hint,
        message: error.message
      })
      return NextResponse.json({
        error: 'Failed to fetch assignments',
        details: error.message
      }, { status: 500 })
    }

    // Fetch student submissions if any
    const { data: submissions } = await supabaseAdmin
      .from('assignment_submissions')
      .select('*')
      .eq('student_email', studentEmail)

    // Combine assignments with submission status and filter overdue > 1 day
    const assignmentsWithStatus = assignments?.map(assignment => {
      const submission = submissions?.find(s => s.assignment_id === assignment.id)
      const dueDate = assignment.due_date ? new Date(assignment.due_date) : null
      const isOverdue = dueDate && dueDate < new Date() && !submission

      // Filter out if overdue by more than 1 day (24 hours) and not submitted
      if (isOverdue) {
        const oneDayPastDue = new Date(dueDate.getTime() + 24 * 60 * 60 * 1000);
        if (new Date() > oneDayPastDue) {
          return null; // Hide this assignment
        }
      }

      return {
        id: assignment.id,
        title: assignment.title,
        description: assignment.description,
        instructions: assignment.instructions || '',
        module: assignment.course_id || 'General',
        dueDate: assignment.due_date,
        points: assignment.max_score,
        status: submission
          ? (submission.graded ? 'graded' : 'submitted')
          : (isOverdue ? 'overdue' : 'pending'),
        earnedPoints: submission?.score,
        submittedDate: submission?.submitted_at,
        feedback: submission?.feedback,
        attachments: submission?.attachments || [],
        submissionData: submission?.submission_data || {},
        instructor: assignment.instructors ? {
          name: assignment.instructors.name,
          email: assignment.instructors.email
        } : null
      }
    }).filter(Boolean) || []

    console.log('Returning assignments to student:', {
      totalAssignments: assignmentsWithStatus.length,
      studentAgeGroup,
      assignmentTitles: assignmentsWithStatus.map((a: any) => a.title)
    })

    return NextResponse.json({
      success: true,
      assignments: assignmentsWithStatus,
      studentAgeGroup,
      message: `Showing ${assignmentsWithStatus.length} assignment${assignmentsWithStatus.length !== 1 ? 's' : ''}`
    })

  } catch (error) {
    console.error('Assignments fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

