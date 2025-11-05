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
    const { id: enrollmentId } = await params
    if (!enrollmentId) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

    const { data: enrollment, error: enrollmentErr } = await supabaseAdmin
      .from('enrollments')
      .select('*')
      .eq('id', enrollmentId)
      .single()

    if (enrollmentErr || !enrollment) {
      return NextResponse.json({ error: 'Enrollment not found' }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: enrollment
    })
  } catch (error) {
    console.error('Admin enrollment detail unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = verifyAdmin(request)
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: 401 })

  try {
    const { id: enrollmentId } = await params
    const body = await request.json()
    const {
      name,
      email,
      amount,
      status,
      age_band,
      course_enrolled,
      parent_name,
      parent_email
    } = body || {}

    const updates: any = { updated_at: new Date().toISOString() }
    if (name !== undefined) updates.child_name = name
    if (email !== undefined) updates.email = email.toLowerCase()
    if (amount !== undefined) updates.amount = amount
    if (status !== undefined) updates.status = status
    if (age_band !== undefined) updates.age_band = age_band
    if (course_enrolled !== undefined) updates.course_enrolled = course_enrolled
    if (parent_name !== undefined) updates.parent_name = parent_name
    if (parent_email !== undefined) updates.parent_email = parent_email

    const { data: updated, error: updErr } = await supabaseAdmin
      .from('enrollments')
      .update(updates)
      .eq('id', enrollmentId)
      .select()
      .single()

    if (updErr) {
      console.error('Admin update enrollment error:', updErr)
      return NextResponse.json({ error: 'Failed to update enrollment' }, { status: 500 })
    }

    // Also update the corresponding user record if email/name changed
    if (email || name) {
      const userUpdates: any = { updated_at: new Date().toISOString() }
      if (email) userUpdates.email = email.toLowerCase()
      if (name) userUpdates.display_name = name
      if (age_band !== undefined) userUpdates.age_band = age_band
      if (course_enrolled !== undefined) userUpdates.course_enrolled = course_enrolled
      if (status !== undefined) userUpdates.status = status

      await supabaseAdmin
        .from('users')
        .update(userUpdates)
        .eq('email', updated.email)
    }

    return NextResponse.json({ success: true, data: updated })
  } catch (error) {
    console.error('Admin update enrollment unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = verifyAdmin(request)
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: 401 })

  try {
    const { id: enrollmentId } = await params
    if (!enrollmentId) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

    // Get enrollment details before deletion for logging
    const { data: enrollment } = await supabaseAdmin
      .from('enrollments')
      .select('*')
      .eq('id', enrollmentId)
      .single()

    const { error: delErr } = await supabaseAdmin
      .from('enrollments')
      .delete()
      .eq('id', enrollmentId)

    if (delErr) {
      console.error('Admin delete enrollment error:', delErr)
      return NextResponse.json({ error: 'Failed to delete enrollment' }, { status: 500 })
    }

    // Optionally, also delete the user if this was their only enrollment
    if (enrollment?.email) {
      const { data: remainingEnrollments } = await supabaseAdmin
        .from('enrollments')
        .select('id')
        .eq('email', enrollment.email)

      if (!remainingEnrollments || remainingEnrollments.length === 0) {
        await supabaseAdmin
          .from('users')
          .delete()
          .eq('email', enrollment.email)
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Admin delete enrollment unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
