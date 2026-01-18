import { supabaseAdmin } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: reportId } = await params;
        const { data: report, error } = await supabaseAdmin
            .from('end_of_class_reports')
            .select(`
        *,
        instructor:instructors(id, name, email),
        class:courses(id, title)
      `)
            .eq('id', reportId)
            .single();

        if (error) throw error;

        return NextResponse.json({ report });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: reportId } = await params;
        const { reviewStatus, notes } = await request.json();

        const updates: any = {};
        if (reviewStatus) updates.review_status = reviewStatus;
        if (notes !== undefined) updates.lead_instructor_notes = notes;

        const { data, error } = await supabaseAdmin
            .from('end_of_class_reports')
            .update(updates)
            .eq('id', reportId)
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ success: true, report: data });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
