import { supabaseAdmin } from '@/lib/supabase';
import { verifyInstructorToken } from '@/lib/instructor-auth';
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string; resourceId: string }> }
) {
    try {
        const instructor = await verifyInstructorToken(request);
        if (!instructor) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: courseId, resourceId } = await params;

        // Verify ownership indirectly by checking if course belongs to instructor
        const { data: course, error: courseError } = await supabaseAdmin
            .from('courses')
            .select('id')
            .eq('id', courseId)
            .eq('instructor_id', instructor.instructorId)
            .single();

        if (courseError || !course) {
            return NextResponse.json({ error: 'Course not found or unauthorized' }, { status: 404 });
        }

        // Delete the resource
        const { error: deleteError } = await supabaseAdmin
            .from('course_resources')
            .delete()
            .eq('id', resourceId)
            .eq('course_id', courseId);

        if (deleteError) {
            console.error('Error deleting resource:', deleteError);
            return NextResponse.json({ error: 'Failed to delete resource' }, { status: 500 });
        }

        return NextResponse.json({ success: true, message: 'Resource deleted' });

    } catch (error) {
        console.error('Resource delete error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
