import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { verifyInstructorToken } from '@/lib/instructor-auth'

export const runtime = 'nodejs'

// GET - Fetch curriculum (modules and lessons) for a course
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: courseId } = await params
        const instructor = await verifyInstructorToken(request)
        if (!instructor) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { data: modules, error } = await supabaseAdmin
            .from('modules')
            .select(`
        *,
        lessons(*)
      `)
            .eq('course_id', courseId)
            .order('order_index')

        if (error) {
            console.error('Failed to fetch curriculum:', error)
            return NextResponse.json({ error: 'Failed to fetch curriculum' }, { status: 500 })
        }

        return NextResponse.json({ success: true, modules })
    } catch (error) {
        console.error('Curriculum GET error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}

// POST - Create a new module
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: courseId } = await params
        const instructor = await verifyInstructorToken(request)

        if (!instructor) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const { title, description, age_group, order_index } = body

        const { data: module, error } = await supabaseAdmin
            .from('modules')
            .insert({
                course_id: courseId,
                title,
                description,
                order_index: order_index || 0,
                is_published: true
            })
            .select()
            .single()

        if (error) {
            console.error('Failed to create module:', error)
            return NextResponse.json({ error: 'Failed to create module' }, { status: 500 })
        }

        return NextResponse.json({ success: true, module })
    } catch (error) {
        console.error('Curriculum POST error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}

// PUT - Update a module
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: courseId } = await params
        const instructor = await verifyInstructorToken(request)
        if (!instructor) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

        const body = await request.json()
        const { id, title, description, order_index, is_published } = body

        const { data: module, error } = await supabaseAdmin
            .from('modules')
            .update({ title, description, order_index, is_published })
            .eq('id', id)
            .select()
            .single()

        if (error) return NextResponse.json({ error: error.message }, { status: 500 })
        return NextResponse.json({ success: true, module })
    } catch (error) {
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}

// PATCH - Add/Delete/Update content in a module
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: courseId } = await params
        const instructor = await verifyInstructorToken(request)
        if (!instructor) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

        const body = await request.json()
        const { action, moduleId, contentId, ...data } = body

        if (action === 'add_content') {
            const { data: lesson, error } = await supabaseAdmin
                .from('lessons')
                .insert({
                    module_id: moduleId,
                    title: data.title,
                    description: data.description || '',
                    video_url: data.content_url || '',
                    order_index: data.order_index || 0,
                    is_published: true
                })
                .select()
                .single()

            if (error) {
                console.error('Failed to add lesson:', error)
                return NextResponse.json({ error: error.message }, { status: 500 })
            }
            return NextResponse.json({ success: true, content: lesson })
        }

        if (action === 'delete_module') {
            // Cascade delete is handled by DB for lessons, but let's be safe
            await supabaseAdmin.from('lessons').delete().eq('module_id', moduleId)

            const { error } = await supabaseAdmin
                .from('modules')
                .delete()
                .eq('id', moduleId)

            if (error) return NextResponse.json({ error: error.message }, { status: 500 })
            return NextResponse.json({ success: true })
        }

        if (action === 'delete_content') {
            const { error } = await supabaseAdmin
                .from('lessons')
                .delete()
                .eq('id', contentId)

            if (error) return NextResponse.json({ error: error.message }, { status: 500 })
            return NextResponse.json({ success: true })
        }

        return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    } catch (error) {
        console.error('Curriculum PATCH error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
