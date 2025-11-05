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

export async function POST(request: NextRequest) {
  const auth = verifyAdmin(request)
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: 401 })

  try {
    console.log('🚀 Starting force clear of all enrollment data...')
    
    // Get count before deletion
    const { count: beforeCount } = await supabaseAdmin
      .from('enrollments')
      .select('*', { count: 'exact', head: true })
    
    console.log(`📊 Found ${beforeCount || 0} enrollment records to delete`)
    
    // Force delete all enrollments using raw SQL if possible
    const { error: sqlError } = await supabaseAdmin.rpc('delete_all_enrollments')
    
    if (sqlError) {
      console.log('SQL method failed, trying standard deletion...')
      
      // Fallback to standard deletion
      const { error: deleteError } = await supabaseAdmin
        .from('enrollments')
        .delete()
        .gte('created_at', '1900-01-01')
      
      if (deleteError) {
        console.error('Standard deletion also failed:', deleteError)
        return NextResponse.json({ 
          error: 'Failed to clear enrollments', 
          details: deleteError.message 
        }, { status: 500 })
      }
    }
    
    // Clear related tables
    await supabaseAdmin
      .from('student_progress')
      .delete()
      .gte('created_at', '1900-01-01')
    
    await supabaseAdmin
      .from('course_enrollments')
      .delete()
      .gte('created_at', '1900-01-01')
    
    // Verify deletion
    const { count: afterCount } = await supabaseAdmin
      .from('enrollments')
      .select('*', { count: 'exact', head: true })
    
    console.log(`✅ Force clear completed. Remaining records: ${afterCount || 0}`)
    
    return NextResponse.json({ 
      success: true, 
      message: `Force cleared ${beforeCount || 0} enrollment records`,
      beforeCount: beforeCount || 0,
      afterCount: afterCount || 0
    })

  } catch (error) {
    console.error('Force clear error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
