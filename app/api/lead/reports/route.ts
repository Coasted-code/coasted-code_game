import { supabaseAdmin } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const instructorId = searchParams.get('instructorId');
        const status = searchParams.get('status');
        const dateFrom = searchParams.get('dateFrom');
        const dateTo = searchParams.get('dateTo');

        let query = supabaseAdmin
            .from('end_of_class_reports')
            .select(`
        *,
        instructor:instructors(id, name, email),
        class:courses(id, title, age_group)
      `)
            .order('submitted_at', { ascending: false });

        if (instructorId) query = query.eq('instructor_id', instructorId);
        if (status) query = query.eq('review_status', status);
        if (dateFrom) query = query.gte('submitted_at', dateFrom);
        if (dateTo) query = query.lte('submitted_at', dateTo);

        const { data: reports, error } = await query;

        if (error) throw error;

        return NextResponse.json({ reports });
    } catch (error: any) {
        console.error('Reports API Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
