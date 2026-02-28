import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

// GET - Fetch course details for students
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: courseId } = await params

    // Fetch course details with instructor information
    const { data: course, error: courseError } = await supabaseAdmin
      .from('courses')
      .select(`
        *,
        instructors (
          id,
          name,
          bio,
          specialization,
          experience
        )
      `)
      .eq('id', courseId)
      .eq('is_published', true) // Only show published courses
      .single()

    // Fetch resources (Videos, PDFs, etc.) for students
    const { data: resources, error: resourcesError } = await supabaseAdmin
      .from('course_resources')
      .select('*')
      .eq('course_id', courseId)
      .order('created_at', { ascending: false })

    // Fetch curriculum (Modules & Content)
    const { data: modules, error: modulesError } = await supabaseAdmin
      .from('course_modules')
      .select(`
        *,
        course_content(*)
      `)
      .eq('course_id', courseId)
      .eq('is_published', true)
      .order('order_index')

    if (modulesError) {
      console.warn('Error fetching course curriculum:', modulesError)
    }

    // Format the response to include instructor info, resources, and modules
    const formattedCourse = {
      ...course,
      resources: resources || [],
      modules: modules || [],
      instructor: course.instructors ? {
        name: course.instructors.name,
        bio: course.instructors.bio,
        specialization: course.instructors.specialization,
        experience: course.instructors.experience
      } : null
    }

    // Remove the instructors object from the response
    delete formattedCourse.instructors

    return NextResponse.json({ success: true, course: formattedCourse })

  } catch (error) {
    console.error('Course fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
