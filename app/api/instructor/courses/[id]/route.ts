import { NextRequest, NextResponse } from 'next/server'
import { verifyInstructorToken } from '@/lib/instructor-auth'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

// GET - Fetch individual course details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const instructor = await verifyInstructorToken(request)
    if (!instructor) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id: courseId } = await params

    // Fetch course details with modules and lessons
    const { data: course, error: courseError } = await supabaseAdmin
      .from('courses')
      .select(`
        *,
        modules (
          id,
          title,
          order_index,
          lessons (
            id,
            title,
            description,
            video_url,
            order_index,
            lesson_assets (*)
          )
        )
      `)
      .eq('id', courseId)
      .eq('instructor_id', instructor.instructorId)
      .single()

    if (courseError) {
      console.error('Error fetching course:', courseError)
      return NextResponse.json({ error: 'Course not found' }, { status: 404 })
    }

    // Map to a friendlier structure if needed
    const mappedCourse = {
      ...course,
      modules: course.modules?.sort((a: any, b: any) => a.order_index - b.order_index).map((m: any) => ({
        ...m,
        lessons: m.lessons?.sort((a: any, b: any) => a.order_index - b.order_index)
      }))
    }

    return NextResponse.json({ success: true, course: mappedCourse })

  } catch (error) {
    console.error('Course fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT - Update course
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const instructor = await verifyInstructorToken(request)
    if (!instructor) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id: courseId } = await params
    const updateData = await request.json()

    // Validate required fields
    if (!updateData.title || !updateData.description) {
      return NextResponse.json({ error: 'Title and description are required' }, { status: 400 })
    }

    // Update course
    const { data: course, error: updateError } = await supabaseAdmin
      .from('courses')
      .update({
        title: updateData.title,
        description: updateData.description,
        age_groups: updateData.age_groups || (updateData.age_group ? [updateData.age_group] : []),
        status: updateData.status || (updateData.is_published ? 'PUBLISHED' : 'DRAFT'),
        difficulty_level: updateData.difficulty_level,
        difficulty_level_v2: updateData.difficulty_level === 1 ? 'Beginner' : updateData.difficulty_level === 2 ? 'Intermediate' : 'Advanced',
        category: updateData.category,
        course_image: updateData.course_image,
        duration_weeks: updateData.duration_weeks,
        estimated_duration: `${updateData.duration_weeks} Weeks`,
        max_students: updateData.max_students,
        is_published: updateData.status === 'PUBLISHED',
        learning_objectives: updateData.learning_objectives?.filter((obj: string) => obj && obj.trim()) || [],
        learning_outcomes: updateData.learning_outcomes?.filter((obj: string) => obj && obj.trim()) || updateData.learning_objectives?.filter((obj: string) => obj && obj.trim()) || [],
        video_links: updateData.video_links?.filter((link: string) => link && link.trim()) || [],
        prerequisites: updateData.prerequisites?.filter((pre: string) => pre && pre.trim()) || [],
        tags: updateData.tags?.filter((tag: string) => tag && tag.trim()) || [],
        updated_at: new Date().toISOString()
      })
      .eq('id', courseId)
      .eq('instructor_id', instructor.instructorId)
      .select()
      .single()

    if (updateError) {
      console.error('Error updating course:', updateError)
      return NextResponse.json({ error: 'Failed to update course' }, { status: 500 })
    }

    // Process Curriculum (Modules & Lessons) if present
    if (updateData.modules && Array.isArray(updateData.modules)) {
      // 1. Get existing modules to know what to delete
      const { data: existingModules } = await supabaseAdmin
        .from('modules')
        .select('id')
        .eq('course_id', courseId)

      const incomingModuleIds = updateData.modules.filter((m: any) => m.id && !m.id.includes('-')).map((m: any) => m.id)
      const modulesToDelete = existingModules?.filter(m => !incomingModuleIds.includes(m.id)).map(m => m.id) || []

      if (modulesToDelete.length > 0) {
        await supabaseAdmin.from('modules').delete().in('id', modulesToDelete)
      }

      // 2. Upsert Modules and Lessons
      for (let i = 0; i < updateData.modules.length; i++) {
        const mod = updateData.modules[i]
        const isNewModule = !mod.id || mod.id.includes('-') // Simple check for UUID vs temporary ID

        let moduleId = mod.id

        const modulePayload = {
          course_id: courseId,
          title: mod.title,
          description: mod.description || '',
          order_index: i,
          updated_at: new Date().toISOString()
        }

        if (isNewModule) {
          const { data: newMod, error: modError } = await supabaseAdmin
            .from('modules')
            .insert({ ...modulePayload })
            .select('id')
            .single()
          if (!modError && newMod) moduleId = newMod.id
        } else {
          await supabaseAdmin.from('modules').update(modulePayload).eq('id', moduleId)
        }

        // Handle Lessons for this module
        if (moduleId && mod.lessons && Array.isArray(mod.lessons)) {
          const { data: existingLessons } = await supabaseAdmin
            .from('lessons')
            .select('id')
            .eq('module_id', moduleId)

          const incomingLessonIds = mod.lessons.filter((l: any) => l.id && !l.id.includes('-')).map((l: any) => l.id)
          const lessonsToDelete = existingLessons?.filter(l => !incomingLessonIds.includes(l.id)).map(l => l.id) || []

          if (lessonsToDelete.length > 0) {
            await supabaseAdmin.from('lessons').delete().in('id', lessonsToDelete)
          }

          for (let j = 0; j < mod.lessons.length; j++) {
            const lesson = mod.lessons[j]
            const isNewLesson = !lesson.id || lesson.id.includes('-')

            const lessonPayload = {
              module_id: moduleId,
              title: lesson.title,
              description: lesson.description || '',
              video_url: lesson.video_url || '',
              order_index: j,
              updated_at: new Date().toISOString()
            }

            if (isNewLesson) {
              const { data: newL } = await supabaseAdmin
                .from('lessons')
                .insert(lessonPayload)
                .select('id')
                .single()

              if (newL && lesson.slide_url) {
                await supabaseAdmin.from('lesson_assets').insert({
                  lesson_id: newL.id,
                  asset_type: 'SLIDES',
                  url: lesson.slide_url
                })
              }
            } else {
              await supabaseAdmin.from('lessons').update(lessonPayload).eq('id', lesson.id)
              if (lesson.slide_url) {
                // Upsert asset
                const { data: existingAsset } = await supabaseAdmin
                  .from('lesson_assets')
                  .select('id')
                  .eq('lesson_id', lesson.id)
                  .eq('asset_type', 'SLIDES')
                  .single()

                if (existingAsset) {
                  await supabaseAdmin.from('lesson_assets').update({ url: lesson.slide_url }).eq('id', existingAsset.id)
                } else {
                  await supabaseAdmin.from('lesson_assets').insert({
                    lesson_id: lesson.id,
                    asset_type: 'SLIDES',
                    url: lesson.slide_url
                  })
                }
              }
            }
          }
        }
      }
    }

    return NextResponse.json({ success: true, course })

  } catch (error) {
    console.error('Course update error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE - Delete course
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const instructor = await verifyInstructorToken(request)
    if (!instructor) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id: courseId } = await params

    // Delete course
    const { error: deleteError } = await supabaseAdmin
      .from('courses')
      .delete()
      .eq('id', courseId)
      .eq('instructor_id', instructor.instructorId)

    if (deleteError) {
      console.error('Error deleting course:', deleteError)
      return NextResponse.json({ error: 'Failed to delete course' }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: 'Course deleted successfully' })

  } catch (error) {
    console.error('Course delete error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
