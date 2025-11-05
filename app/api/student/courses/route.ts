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
    // Note: We'll show courses even if age_group doesn't match, to ensure students see all published courses
    // The age_group filter is more of a recommendation than a strict requirement
    if (studentAgeGroup) {
      console.log('Filtering courses by age group:', studentAgeGroup)
      // Try to match, but don't fail if no matches
      query = query.eq('age_group', studentAgeGroup)
    } else {
      console.log('No student age group found, showing all published courses')
    }

    const { data: courses, error } = await query

    console.log(`Found ${courses?.length || 0} published courses`, {
      studentAgeGroup,
      coursesCount: courses?.length || 0,
      courses: courses?.map((c: any) => ({ id: c.id, title: c.title, age_group: c.age_group, is_published: c.is_published }))
    })

    if (error) {
      console.error('Failed to fetch courses:', error)
      return NextResponse.json({ error: 'Failed to fetch courses' }, { status: 500 })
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

    // If no courses found and we filtered by age group, try showing all courses
    if (formattedCourses.length === 0 && studentAgeGroup) {
      console.log('No courses found for age group, showing all published courses')
      const { data: allCourses, error: allError } = await supabaseAdmin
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
        .eq('is_published', true)
        .order('created_at', { ascending: false })

      if (!allError && allCourses) {
        const allFormatted = allCourses.map((course: any) => {
          let instructor = null;
          if (course.instructors) {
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
        })

        return NextResponse.json({
          success: true,
          courses: allFormatted,
          studentAgeGroup: studentAgeGroup,
          message: `Showing all published courses (${allFormatted.length} total)`
        })
      }
    }

    return NextResponse.json({
      success: true,
      courses: formattedCourses,
      studentAgeGroup: studentAgeGroup,
      message: studentAgeGroup 
        ? `Showing ${formattedCourses.length} course${formattedCourses.length !== 1 ? 's' : ''} for age group: ${studentAgeGroup}`
        : `Showing all ${formattedCourses.length} published course${formattedCourses.length !== 1 ? 's' : ''}`
    })

  } catch (error) {
    console.error('Courses fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

