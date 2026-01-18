import { supabaseAdmin } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
    try {
        const { id: courseId } = await context.params;
        const body = await request.json();
        const { title, url, resourceType, description } = body;

        const { data, error } = await supabaseAdmin
            .from('course_resources')
            .insert({
                course_id: courseId,
                title,
                url,
                resource_type: resourceType || 'link',
                description
            })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ success: true, resource: data });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
    try {
        const { id: courseId } = await context.params;

        const { data, error } = await supabaseAdmin
            .from('course_resources')
            .select('*')
            .eq('course_id', courseId)
            .order('created_at', { ascending: false });

        if (error) throw error;

        return NextResponse.json({ resources: data });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
