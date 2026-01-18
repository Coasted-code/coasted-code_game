import { supabaseAdmin } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: classId } = await params;
        const { instructorId, roleInClass, assignedBy } = await request.json();

        if (!instructorId) {
            return NextResponse.json({ error: 'Instructor ID is required' }, { status: 400 });
        }

        // Check if assignment already exists
        const { data: existing, error: checkError } = await supabaseAdmin
            .from('instructor_class_assignments')
            .select('id')
            .eq('class_id', classId)
            .eq('instructor_id', instructorId)
            .single();

        if (existing) {
            return NextResponse.json({ error: 'Instructor is already assigned to this class' }, { status: 409 });
        }

        const { data, error } = await supabaseAdmin
            .from('instructor_class_assignments')
            .insert({
                class_id: classId,
                instructor_id: instructorId,
                role_in_class: roleInClass || 'main',
                assigned_by: assignedBy, // In real app, get from auth session
                status: 'active'
            })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ success: true, assignment: data });
    } catch (error: any) {
        console.error('Assignment API Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
