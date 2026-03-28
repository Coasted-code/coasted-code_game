import { NextRequest, NextResponse } from 'next/server'
import { verifyInstructorToken } from '@/lib/instructor-auth'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

// Map enum/raw values to the legacy age_band strings stored in enrollments
function toAgeBand(raw: string | null): string | null {
  if (!raw) return null
  const g = raw.toUpperCase()
  if (g.includes('6') || g.includes('9')) return '6-9'
  if (g.includes('10') || g.includes('13')) return '10-13'
  if (g.includes('14') || g.includes('17')) return '14-17'
  return null
}

export async function GET(request: NextRequest) {
  try {
    const instructor = await verifyInstructorToken(request)
    if (!instructor) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const ageGroupParam = searchParams.get('age_group') // e.g. 'AGE_6_9' or '6-9'

    let query = supabaseAdmin
      .from('enrollments')
      .select('id, child_name, parent_name, email, parent_email, age_band, age_group_v2, course_enrolled, created_at')
      .order('created_at', { ascending: false })

    // Filter by age group if provided
    if (ageGroupParam) {
      const band = toAgeBand(ageGroupParam)
      if (band) {
        query = query.eq('age_band', band)
      }
    }

    const { data: enrollments, error } = await query

    if (error) {
      console.error('Failed to fetch students:', error)
      return NextResponse.json({ error: 'Failed to fetch students' }, { status: 500 })
    }

    // Deduplicate by email (keep most recent enrollment per student)
    const seen = new Set<string>()
    const students = (enrollments || [])
      .filter((e: any) => {
        const key = e.email || e.parent_email
        if (!key || seen.has(key)) return false
        seen.add(key)
        return true
      })
      .map((e: any) => ({
        id: e.id,
        name: e.child_name || e.parent_name || 'Student',
        email: e.email || e.parent_email,
        age_band: e.age_band || e.age_group_v2 || 'Unknown',
        course_enrolled: e.course_enrolled,
        joined_at: e.created_at,
      }))

    return NextResponse.json({ success: true, students })

  } catch (error: any) {
    console.error('Students fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
