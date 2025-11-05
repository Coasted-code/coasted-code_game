import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

function verifyAdmin(request: NextRequest): { ok: boolean; error?: string } {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return { ok: false, error: 'No token provided' }
    }
    const token = authHeader.substring(7)
    const jwt = require('jsonwebtoken')
    const JWT_SECRET = process.env.JWT_SECRET || 'coasted-code-admin-secret-key-2024'
    const decoded = jwt.verify(token, JWT_SECRET) as any
    if (decoded.role !== 'admin') return { ok: false, error: 'Invalid token' }
    return { ok: true }
  } catch (e) {
    return { ok: false, error: 'Token verification failed' }
  }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = verifyAdmin(request)
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: 401 })

  try {
    const { id: courseId } = await params
    if (!courseId) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

    const { data: course, error: courseErr } = await supabaseAdmin
      .from('courses')
      .select(`
        *,
        course_modules(
          id,
          title,
          description,
          order_index,
          is_published,
          course_content(
            id,
            title,
            content_type,
            is_published,
            order_index
          )
        )
      `)
      .eq('id', courseId)
      .single()

    if (courseErr || !course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: course
    })
  } catch (error) {
    console.error('Admin course detail unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = verifyAdmin(request)
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: 401 })

  try {
    const { id: courseId } = await params
    const body = await request.json()
    const {
      course_name,
      course_level,
      course_category,
      title,
      description,
      level,
      category,
      price,
      duration,
      instructor,
      is_published
    } = body || {}

    const updates: any = { updated_at: new Date().toISOString() }
    
    // Handle both naming conventions (course_name vs title, etc.)
    if (course_name !== undefined) updates.title = course_name
    if (title !== undefined) updates.title = title
    if (course_level !== undefined) updates.level = course_level
    if (level !== undefined) updates.level = level
    if (course_category !== undefined) updates.category = course_category
    if (category !== undefined) updates.category = category
    if (description !== undefined) updates.description = description
    if (price !== undefined) updates.price = price
    if (duration !== undefined) updates.duration = duration
    if (instructor !== undefined) updates.instructor = instructor
    if (is_published !== undefined) updates.is_published = is_published

    const { data: updated, error: updErr } = await supabaseAdmin
      .from('courses')
      .update(updates)
      .eq('id', courseId)
      .select()
      .single()

    if (updErr) {
      console.error('Admin update course error:', updErr)
      return NextResponse.json({ error: 'Failed to update course' }, { status: 500 })
    }

    return NextResponse.json({ success: true, data: updated })
  } catch (error) {
    console.error('Admin update course unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = verifyAdmin(request)
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: 401 })

  try {
    const { id: courseId } = await params
    if (!courseId) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

    // Get course details before deletion for logging
    const { data: course } = await supabaseAdmin
      .from('courses')
      .select('*')
      .eq('id', courseId)
      .single()

    // Delete related course content first
    await supabaseAdmin
      .from('course_content')
      .delete()
      .in('course_id', [courseId])

    // Delete related course modules
    await supabaseAdmin
      .from('course_modules')
      .delete()
      .eq('course_id', courseId)

    // Delete the course
    const { error: delErr } = await supabaseAdmin
      .from('courses')
      .delete()
      .eq('id', courseId)

    if (delErr) {
      console.error('Admin delete course error:', delErr)
      return NextResponse.json({ error: 'Failed to delete course' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Admin delete course unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
