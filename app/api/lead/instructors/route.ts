import { supabaseAdmin } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    try {
        const { data: instructors, error } = await supabaseAdmin
            .from('instructors')
            .select('id, name, email, specialization, profile_image')
            .eq('status', 'active')
            .order('name');

        if (error) throw error;

        return NextResponse.json(instructors);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
