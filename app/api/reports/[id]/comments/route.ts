import { supabaseAdmin } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: reportId } = await params;
        const { data: comments, error } = await supabaseAdmin
            .from('report_comments')
            .select(`
                *,
                author_instructor:instructors!author_id(id, name, profile_image)
            `)
            .eq('report_id', reportId)
            .order('created_at', { ascending: true });

        // Note: author_instructor relationship might need a foreign key alias if not auto-detected, 
        // or we might need to join users if leads are in a different table.
        // For now assuming all authors are in 'instructors' OR we might need to handle Lead Instructor fetching differently 
        // if they are not in the instructors table (but Linda is).

        if (error) throw error;

        return NextResponse.json({ comments });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: reportId } = await params;
        const body = await request.json();
        const { authorId, role, content } = body;

        const { data: comment, error } = await supabaseAdmin
            .from('report_comments')
            .insert({
                report_id: reportId,
                author_id: authorId,
                role,
                content
            })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ success: true, comment });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
