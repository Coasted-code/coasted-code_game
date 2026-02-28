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

    // Fetch courses, filtering by age group if available
    console.log('Fetching published courses...', { studentAgeGroup, studentEmail })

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

    if (studentAgeGroup) {
      // Normalize age group for better matching (remove spaces)
      const normalizedAgeGroup = studentAgeGroup.replace(/\s+/g, '');
      console.log(`Filtering courses for student age group: "${studentAgeGroup}" (normalized: "${normalizedAgeGroup}")`);

      // Use case-insensitive matching that handles potential spaces
      // This matches "6-9" against "6-9" or "6 - 9" or "Age 6-9"
      query = query.or(`age_group.ilike.%${studentAgeGroup}%,age_group.ilike.%${normalizedAgeGroup}%`)
    }

    const { data: courses, error } = await query.order('created_at', { ascending: false })

    console.log(`Found ${courses?.length || 0} published courses in database matching criteria`, {
      studentAgeGroup,
      studentEmail,
      coursesCount: courses?.length || 0
    })

    if (error) {
      console.error('Failed to fetch courses:', error)
      return NextResponse.json({ error: 'Failed to fetch courses', details: error.message }, { status: 500 })
    }

    // Format courses with instructor info
    const formattedCourses = courses?.map((course: any) => {
      // Handle instructors - Supabase returns it as an array
      let instructor = null;
      if (course.instructors) {
        // Supabase returns related data as an array
        const instructorsArray = Array.isArray(course.instructors)
          ? course.instructors
          : [course.instructors];

        if (instructorsArray.length > 0 && instructorsArray[0]) {
          const instructorData = instructorsArray[0];
          instructor = {
            id: instructorData.id,
            name: instructorData.name,
            bio: instructorData.bio,
            specialization: instructorData.specialization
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

    // If no courses found, log detailed information for debugging
    if (formattedCourses.length === 0) {
      console.log('WARNING: No courses found after formatting. Checking raw data...', {
        rawCoursesCount: courses?.length || 0,
        studentAgeGroup,
        formattedCount: formattedCourses.length
      })

      // Double-check by querying directly
      const { data: directCheck, error: directError } = await supabaseAdmin
        .from('courses')
        .select('id, title, is_published, age_group, instructor_id')
        .eq('is_published', true)

      console.log('Direct database check:', {
        directCheckCount: directCheck?.length || 0,
        directCheckCourses: directCheck,
        directError
      })
    }

    console.log('Returning courses to student:', {
      totalCourses: formattedCourses.length,
      studentAgeGroup,
      courseTitles: formattedCourses.map((c: any) => c.title)
    })

    return NextResponse.json({
      success: true,
      courses: formattedCourses,
      studentAgeGroup: studentAgeGroup,
      message: `Showing ${formattedCourses.length} published course${formattedCourses.length !== 1 ? 's' : ''}`
    })

  } catch (error) {
    console.error('Courses fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

