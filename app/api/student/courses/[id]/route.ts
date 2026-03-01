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
      .eq('status', 'PUBLISHED')
      .single()

    if (courseError) {
      console.error('Course not found or not published:', courseError)
      return NextResponse.json({ error: 'Course not found' }, { status: 404 })
    }

    // Fetch curriculum (Modules & Lessons)
    // Using simple query for now, joining lessons in JS if needed or using Supabase join
    const { data: modules, error: modulesError } = await supabaseAdmin
      .from('modules')
      .select(`
        *,
        lessons(*)
      `)
      .eq('course_id', courseId)
      .order('order_index')

    if (modulesError) {
      console.warn('Error fetching course curriculum:', modulesError)
    }

    // Fetch resources
    const { data: resources } = await supabaseAdmin
      .from('course_resources')
      .select('*')
      .eq('course_id', courseId)
      .order('created_at', { ascending: false })

    // Format the response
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
