import { supabaseAdmin } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
    try {
        const { id: studentId } = await context.params;

        // Fetch student profile
        const { data: student, error: studentError } = await supabaseAdmin
            .from('students')
            .select('*')
            .eq('id', studentId)
            .single();

        if (studentError) {
            if (studentError.code === 'PGRST116') {
                return NextResponse.json({ error: 'Student not found' }, { status: 404 });
            }
            throw studentError;
        }

        // Fetch attendance history
        const { data: attendance, error: attendanceError } = await supabaseAdmin
            .from('student_attendance')
            .select('*, courses(title)')
            .eq('student_id', studentId)
            .order('date', { ascending: false });

        // Calculate attendance rate (mock logic for now if not enough data)
        let attendanceRate = 'N/A';
        if (attendance && attendance.length > 0) {
            const presentCount = attendance.filter((a: any) => a.status === 'present').length;
            attendanceRate = `${Math.round((presentCount / attendance.length) * 100)}%`;
        }

        return NextResponse.json({
            student: {
                ...student,
                attendance_rate: attendanceRate
            },
            attendance: attendance || []
        });

    } catch (error: any) {
        console.error('Student fetch error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
