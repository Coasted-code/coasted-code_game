import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

// GET - Fetch published course modules for students
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const courseId = searchParams.get('course_id')
    const studentEmail = searchParams.get('student_email')

    // Get student's age group from enrollment data or users table
    let studentAgeGroup = null
    if (studentEmail) {
      // First try enrollments table
      const { data: enrollment, error: enrollmentError } = await supabaseAdmin
        .from('enrollments')
        .select('age_band')
        .or(`email.eq.${studentEmail},parent_email.eq.${studentEmail}`)
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (enrollment && !enrollmentError) {
        studentAgeGroup = enrollment.age_band
        // Fallback to users table
        const { data: userData, error: userError } = await supabaseAdmin
          .from('users')
          .select('age_band')
          .eq('email', studentEmail)
          .maybeSingle()

        if (userData && !userError) {
          studentAgeGroup = userData.age_band
        }
      }
    }

    let query = supabaseAdmin
      .from('course_modules')
      .select(`
        *,
        course_content(
          id,
          title,
          description,
          content_type,
          content_url,
          duration_minutes,
          is_published,
          order_index
        ),
        courses(
          id,
          title,
          description,
          instructor
        )
      `)
      .eq('is_published', true) // Only show published modules
      .order('order_index')

    // Filter by course if specified
    if (courseId) {
      query = query.eq('course_id', courseId)
    }

    // Filter by student's age group if available
    if (studentAgeGroup) {
      // Normalize to match ENUM format (e.g. "6-9")
      const normalized = studentAgeGroup.replace(/\s+/g, '')
      query = query.eq('age_group', normalized)
    }

    const { data: modules, error } = await query

    if (error) {
      console.error('Failed to fetch modules:', error)
      // If table doesn't exist or any error, return empty array with success
      // This prevents errors from breaking the student portal
      return NextResponse.json({ success: true, modules: [] })
    }

    // Filter out unpublished content
    const filteredModules = modules?.map(module => ({
      ...module,
      course_content: module.course_content?.filter(content => content.is_published)
    })) || []

    return NextResponse.json({ success: true, modules: filteredModules })

  } catch (error) {
    console.error('Module fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
