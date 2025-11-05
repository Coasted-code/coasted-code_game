import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

// GET - Fetch published courses for students filtered by age group
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const studentEmail = searchParams.get('student_email')
    const ageGroup = searchParams.get('age_group')

    // Get student's age group from enrollment data or users table
    let studentAgeGroup = ageGroup || null
    if (!studentAgeGroup && studentEmail) {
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
      } else {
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

    // Build query for published courses
    let query = supabaseAdmin
      .from('courses')
      .select(`
        id,
        title,
        description,
        age_group,
        difficulty_level,
        category,
        learning_objectives,
        video_links,
        prerequisites,
        duration_weeks,
        course_image,
        tags,
        is_published,
        created_at,
        instructor_id,
        instructors(
          id,
          name,
          bio,
          specialization
        )
      `)
      .eq('is_published', true) // Only show published courses
      .order('created_at', { ascending: false })

    // Filter by student's age group if available
    if (studentAgeGroup) {
      query = query.eq('age_group', studentAgeGroup)
    }

    const { data: courses, error } = await query

    if (error) {
      console.error('Failed to fetch courses:', error)
      return NextResponse.json({ error: 'Failed to fetch courses' }, { status: 500 })
    }

    // Format courses with instructor info
    const formattedCourses = courses?.map(course => {
      // Handle instructors - it could be an array or a single object
      let instructor = null;
      if (course.instructors) {
        if (Array.isArray(course.instructors) && course.instructors.length > 0) {
          const instructorData = course.instructors[0];
          instructor = {
            id: instructorData.id,
            name: instructorData.name,
            bio: instructorData.bio,
            specialization: instructorData.specialization
          };
        } else if (typeof course.instructors === 'object' && course.instructors.id) {
          instructor = {
            id: course.instructors.id,
            name: course.instructors.name,
            bio: course.instructors.bio,
            specialization: course.instructors.specialization
          };
        }
      }

      return {
        id: course.id,
        title: course.title,
        description: course.description,
        ageGroup: course.age_group,
        difficultyLevel: course.difficulty_level,
        category: course.category,
        learningObjectives: course.learning_objectives || [],
        videoLinks: course.video_links || [],
        prerequisites: course.prerequisites || [],
        durationWeeks: course.duration_weeks,
        courseImage: course.course_image,
        tags: course.tags || [],
        createdAt: course.created_at,
        instructor
      };
    }) || []

    return NextResponse.json({
      success: true,
      courses: formattedCourses,
      studentAgeGroup: studentAgeGroup,
      message: studentAgeGroup 
        ? `Showing courses for age group: ${studentAgeGroup}`
        : 'Showing all published courses'
    })

  } catch (error) {
    console.error('Courses fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

