import { supabaseAdmin } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const limit = searchParams.get('limit');

        let query = supabaseAdmin
            .from('announcements')
            .select('*')
            .order('created_at', { ascending: false });

        if (limit) {
            query = query.limit(parseInt(limit));
        }

        const { data, error } = await query;

        if (error) throw error;

        return NextResponse.json({ announcements: data });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { title, content, authorId, targetAudience, isPinned } = body;

        const { data, error } = await supabaseAdmin
            .from('announcements')
            .insert({
                title,
                content,
                author_id: authorId,
                target_audience: targetAudience || 'all',
                is_pinned: isPinned || false
            })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ success: true, announcement: data });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
