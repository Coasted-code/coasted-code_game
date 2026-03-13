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
        .select('age_group_v2, age_band')
        .or(`email.eq.${studentEmail},parent_email.eq.${studentEmail}`)
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (enrollment && !enrollmentError) {
        studentAgeGroup = enrollment.age_group_v2 || enrollment.age_band
      } else {
        // Fallback to users table
        const { data: userData, error: userError } = await supabaseAdmin
          .from('users')
          .select('age_group_v2, age_band')
          .eq('email', studentEmail)
          .maybeSingle()

        if (userData && !userError) {
          studentAgeGroup = userData.age_group_v2 || userData.age_band
        }
      }
    }

    // Standardize the age group to our ENUM
    let standardizedAgeGroup = null;
    if (studentAgeGroup) {
      const g = studentAgeGroup.toString().toUpperCase();
      if (g.includes('6') || g.includes('9')) standardizedAgeGroup = 'AGE_6_9';
      else if (g.includes('10') || g.includes('13')) standardizedAgeGroup = 'AGE_10_13';
      else if (g.includes('14') || g.includes('17')) standardizedAgeGroup = 'AGE_14_17';
    }

    console.log('Fetching published courses...', { studentAgeGroup, standardizedAgeGroup, studentEmail })

    let query = supabaseAdmin
      .from('courses')
      .select(`
        *,
        instructors(
          *
        )
      `)
      .eq('status', 'PUBLISHED')

    if (standardizedAgeGroup) {
      let legacyAgeGroup = standardizedAgeGroup;
      if (standardizedAgeGroup === 'AGE_6_9') legacyAgeGroup = '6-9';
      if (standardizedAgeGroup === 'AGE_10_13') legacyAgeGroup = '10-13';
      if (standardizedAgeGroup === 'AGE_14_17') legacyAgeGroup = '14-17';

      // Check if it's in the new age_groups array OR matches the legacy age_group string
      query = query.or(`age_groups.cs.{${standardizedAgeGroup}},age_group.eq.${legacyAgeGroup}`)
    }

    const { data: courses, error } = await query.order('created_at', { ascending: false })

    if (error) {
      console.error('Failed to fetch courses:', error)
      return NextResponse.json({ error: 'Failed to fetch courses', details: error.message }, { status: 500 })
    }

    // Format courses with instructor info
    const formattedCourses = courses?.map((course: any) => {
      let instructor = null;
      if (course.instructors) {
        const instructorsArray = Array.isArray(course.instructors) ? course.instructors : [course.instructors];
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
        ...course,
        ageGroups: course.age_groups,
        instructor
      };
    }) || []

    return NextResponse.json({
      success: true,
      courses: formattedCourses,
      studentAgeGroup: standardizedAgeGroup || studentAgeGroup,
      message: `Showing ${formattedCourses.length} published course${formattedCourses.length !== 1 ? 's' : ''}`
    })

  } catch (error) {
    console.error('Courses fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

