
import { supabaseAdmin } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    try {
        // Fetch all users with role 'student'
        const { data: students, error } = await supabaseAdmin
            .from('users')
            .select('id, display_name, email, age_band, enrollment_date, status')
            .eq('role', 'student')
            .order('enrollment_date', { ascending: false });

        if (error) {
            throw error;
        }

        return NextResponse.json(students);

    } catch (error: any) {
        console.error('Students API Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
