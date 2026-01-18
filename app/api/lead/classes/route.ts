import { supabaseAdmin } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const ageBand = searchParams.get('ageBand');
        const status = searchParams.get('status');

        let query = supabaseAdmin
            .from('courses')
            .select(`
        *,
        assignments:instructor_class_assignments(
          id,
          role_in_class,
          instructor:instructors(id, name, email, profile_image)
        )
      `);

        if (ageBand) {
            query = query.eq('age_group', ageBand);
        }

        // Status filtering might need to rely on start/end dates if 'status' column doesn't exist on courses
        // or if we use the 'status' from assignments (which is per instructor).
        // Assuming 'status' is on courses is risky if I didn't see it created.
        // 'enhance-courses-table.sql' didn't show it.
        // 'lead-instructor-schema.sql' linked to courses(id).
        // Let's assume we filter by what we have. If status is passed, maybe check is_published?
        if (status === 'published') {
            query = query.eq('is_published', true);
        } else if (status === 'draft') {
            query = query.eq('is_published', false);
        }

        const { data: classes, error } = await query;

        if (error) throw error;

        return NextResponse.json({ classes });
    } catch (error: any) {
        console.error('Classes API Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
