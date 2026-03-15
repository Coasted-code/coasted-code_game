import { NextRequest, NextResponse } from 'next/server'
import { verifyInstructorToken } from '@/lib/instructor-auth'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  try {
    const instructor = await verifyInstructorToken(request)
    if (!instructor) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: courses, error } = await supabaseAdmin
      .from('courses')
      .select(`
        *,
        course_modules(
          id,
          title,
          order_index
        )
      `)
      .eq('instructor_id', instructor.instructorId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Failed to fetch courses:', error)
      return NextResponse.json({ error: 'Failed to fetch courses' }, { status: 500 })
    }

    return NextResponse.json({ success: true, courses })

  } catch (error) {
    console.error('Course fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const instructor = await verifyInstructorToken(request)
    if (!instructor) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const courseData = await request.json()
    const {
      title,
      description,
      age_group, // Backward compatibility or single choice
      age_groups, // New multi-select array
      difficulty_level,
      category,
      learning_objectives,
      learning_outcomes,
      video_links,
      prerequisites,
      duration_weeks,
      max_students,
      is_published,
      status, // New course status
      course_image,
      tags
    } = courseData

    // Normalize age groups to array and proper enum format
    const rawAgeGroups = age_groups || (age_group ? [age_group] : [])
    const normalizedAgeGroups = rawAgeGroups.map((ag: string) => {
      const g = ag.toString().toUpperCase()
      if (g.includes('6') || g.includes('9')) return 'AGE_6_9'
      if (g.includes('10') || g.includes('13')) return 'AGE_10_13'
      if (g.includes('14') || g.includes('17')) return 'AGE_14_17'
      return ag
    }).filter(Boolean)

    // Backward compatibility for legacy string column
    let legacyAgeGroup = age_group || '6-9'
    if (normalizedAgeGroups.length > 0) {
      if (normalizedAgeGroups[0] === 'AGE_6_9') legacyAgeGroup = '6-9'
      else if (normalizedAgeGroups[0] === 'AGE_10_13') legacyAgeGroup = '10-13'
      else if (normalizedAgeGroups[0] === 'AGE_14_17') legacyAgeGroup = '14-17'
    }

    const courseStatus = status || (is_published ? 'PUBLISHED' : 'DRAFT')

    const publishedStatus = is_published !== undefined ? is_published : true
    console.log('Creating course:', {
      title,
      instructorId: instructor.instructorId,
      age_group,
      is_published: publishedStatus,
      difficulty_level,
      category
    })

    const insertData = {
      title,
      description,
      instructor_id: instructor.instructorId,
      age_groups: normalizedAgeGroups,
      age_group: legacyAgeGroup,
      status: courseStatus,
      difficulty_level: difficulty_level || 1,
      category,
      learning_objectives: learning_objectives || [],
      learning_outcomes: learning_outcomes || learning_objectives || [],
      video_links: video_links || [],
      prerequisites: prerequisites || [],
      duration_weeks: duration_weeks || 4,
      max_students: max_students || 20,
      is_published: is_published !== undefined ? is_published : true,
      course_image: course_image || '',
      tags: tags || [],
      level: difficulty_level === 1 ? 'beginner' : difficulty_level === 2 ? 'intermediate' : 'advanced'
    }

    console.log('Inserting course with data:', {
      ...insertData,
      video_links: insertData.video_links?.length || 0,
      learning_objectives: insertData.learning_objectives?.length || 0
    })

    const { data: course, error } = await supabaseAdmin
      .from('courses')
      .insert(insertData)
      .select()
      .single()

    if (error) {
      console.error('Failed to create course:', error)
      return NextResponse.json({ error: 'Failed to create course', details: error.message }, { status: 500 })
    }

    // Process Curriculum if present
    if (course && courseData.modules && Array.isArray(courseData.modules)) {
      for (let i = 0; i < courseData.modules.length; i++) {
        const mod = courseData.modules[i]
        const { data: newMod, error: modError } = await supabaseAdmin
          .from('modules')
          .insert({
            course_id: course.id,
            title: mod.title,
            description: mod.description || '',
            order_index: i
          })
          .select('id')
          .single()

        if (!modError && newMod && mod.lessons && Array.isArray(mod.lessons)) {
          for (let j = 0; j < mod.lessons.length; j++) {
            const lesson = mod.lessons[j]
            const { data: newL } = await supabaseAdmin
              .from('lessons')
              .insert({
                module_id: newMod.id,
                title: lesson.title,
                description: lesson.description || '',
                video_url: lesson.video_url || '',
                order_index: j
              })
              .select('id')
              .single()

            if (newL && lesson.slide_url) {
              await supabaseAdmin.from('course_resources').insert({
                course_id: course.id,
                title: `${lesson.title} - Asset`,
                url: lesson.slide_url,
                resource_type: 'document',
                description: `Attached document for lesson: ${lesson.title}`
              })
            }
          }
        }
      }
    }

    // Verify the course was created with correct is_published status
    console.log('Course created successfully:', {
      id: course.id,
      title: course.title,
      age_group: course.age_group,
      is_published: course.is_published,
      instructor_id: course.instructor_id
    })

    // Double-check by querying the course back
    const { data: verifyCourse, error: verifyError } = await supabaseAdmin
      .from('courses')
      .select('id, title, is_published, age_group')
      .eq('id', course.id)
      .single()

    if (verifyCourse) {
      console.log('Verified course in database:', {
        id: verifyCourse.id,
        title: verifyCourse.title,
        is_published: verifyCourse.is_published,
        age_group: verifyCourse.age_group
      })
    } else {
      console.warn('Could not verify course after creation:', verifyError)
    }

    return NextResponse.json({ success: true, course })

  } catch (error) {
    console.error('Course creation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
