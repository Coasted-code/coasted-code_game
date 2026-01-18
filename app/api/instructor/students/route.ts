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

        // Fetch students enrolled in classes taught by this instructor
        // Simple approach: Get instructor's classes -> Get enrollments -> Get students
        const { data: assignments, error } = await supabaseAdmin
            .from('class_assignments') // Or 'instructor_class_assignments' if we renamed it
            .select(`
            class:classes (
                id,
                title,
                student_enrollments (
                    student:students (
                        id,
                        name,
                        email,
                        age_group
                    )
                )
            )
        `)
            .eq('instructor_id', instructor.instructorId)

        if (error) throw error

        // Flatten and Deduplicate students
        const studentsMap = new Map()

        assignments?.forEach((assignment: any) => {
            assignment.class?.student_enrollments?.forEach((enrollment: any) => {
                const s = enrollment.student
                if (s && !studentsMap.has(s.id)) {
                    studentsMap.set(s.id, {
                        ...s,
                        attendanceRate: '92%', // Mock calc for now
                        joinedAt: new Date().toISOString()
                    })
                }
            })
        })

        const students = Array.from(studentsMap.values())

        return NextResponse.json({ success: true, students })

    } catch (error: any) {
        console.error('Students fetch error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
