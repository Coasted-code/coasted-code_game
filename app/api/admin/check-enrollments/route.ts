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

export async function GET(request: NextRequest) {
  const auth = verifyAdmin(request)
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: 401 })

  try {
    // Check total count of enrollments
    const { count: totalCount } = await supabaseAdmin
      .from('enrollments')
      .select('*', { count: 'exact', head: true })

    // Check completed enrollments
    const { count: completedCount } = await supabaseAdmin
      .from('enrollments')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'completed')

    // Get sample of recent enrollments
    const { data: recentEnrollments } = await supabaseAdmin
      .from('enrollments')
      .select('id, status, amount, enrollment_date, student_name')
      .order('enrollment_date', { ascending: false })
      .limit(5)

    return NextResponse.json({
      success: true,
      data: {
        totalEnrollments: totalCount || 0,
        completedEnrollments: completedCount || 0,
        recentEnrollments: recentEnrollments || []
      }
    })

  } catch (error) {
    console.error('Check enrollments error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
