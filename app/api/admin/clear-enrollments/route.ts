import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

function verifyAdmin(request: NextRequest): { ok: boolean; error?: string } {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return { ok: false, error: 'No token provided' }
    }
    const token = authHeader.substring(7)
    const jwt = require('jsonwebtoken')
    const JWT_SECRET = process.env.JWT_SECRET || 'coasted-code-admin-secret-key-2024'
    const decoded = jwt.verify(token, JWT_SECRET) as any
    if (decoded.role !== 'admin') return { ok: false, error: 'Invalid token' }
    return { ok: true }
  } catch (e) {
    return { ok: false, error: 'Token verification failed' }
  }
}

export async function DELETE(request: NextRequest) {
  const auth = verifyAdmin(request)
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: 401 })

  try {
    // Get count of enrollments before deletion for logging
    const { count: enrollmentCount } = await supabaseAdmin
      .from('enrollments')
      .select('*', { count: 'exact', head: true })

    // Delete all enrollments - use multiple approaches to ensure complete deletion
    let enrollmentError = null
    
    // Try different deletion methods
    try {
      // Method 1: Delete all records
      const { error: error1 } = await supabaseAdmin
        .from('enrollments')
        .delete()
        .gte('created_at', '1900-01-01')
      enrollmentError = error1
    } catch (e) {
      console.log('Method 1 failed, trying method 2')
    }
    
    // Method 2: If first method fails, try deleting by status
    if (enrollmentError) {
      try {
        const { error: error2 } = await supabaseAdmin
          .from('enrollments')
          .delete()
          .in('status', ['completed', 'pending', 'cancelled'])
        enrollmentError = error2
      } catch (e) {
        console.log('Method 2 failed, trying method 3')
      }
    }
    
    // Method 3: If still failing, try to delete all records without conditions
    if (enrollmentError) {
      try {
        const { error: error3 } = await supabaseAdmin
          .from('enrollments')
          .delete()
          .neq('id', '00000000-0000-0000-0000-000000000000')
        enrollmentError = error3
      } catch (e) {
        console.log('Method 3 failed')
      }
    }

    if (enrollmentError) {
      console.error('Error clearing enrollments:', enrollmentError)
      return NextResponse.json({ error: 'Failed to clear enrollments' }, { status: 500 })
    }

    // Also clear any student progress or related data that might affect analytics
    // Clear student progress data
    const { error: progressError } = await supabaseAdmin
      .from('student_progress')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000')

    if (progressError) {
      console.error('Error clearing student progress:', progressError)
      // Don't fail the request if progress clearing fails
    }

    // Clear any course enrollment tracking
    const { error: courseEnrollmentError } = await supabaseAdmin
      .from('course_enrollments')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000')

    if (courseEnrollmentError) {
      console.error('Error clearing course enrollments:', courseEnrollmentError)
      // Don't fail the request if course enrollment clearing fails
    }

    // Also clear any related student data if needed
    // Note: This will only clear students who have no other data
    // You might want to keep student accounts but just clear enrollment history
    
    // Optional: Clear all student users (uncomment if you want to start completely fresh)
    /*
    const { error: studentError } = await supabaseAdmin
      .from('users')
      .delete()
      .eq('role', 'student')

    if (studentError) {
      console.error('Error clearing students:', studentError)
      // Don't fail the request if student clearing fails
    }
    */

    return NextResponse.json({ 
      success: true, 
      message: `Successfully cleared ${enrollmentCount || 0} enrollment records`,
      clearedEnrollments: enrollmentCount || 0
    })

  } catch (error) {
    console.error('Clear enrollments unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
