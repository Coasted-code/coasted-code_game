import { supabaseAdmin } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');

        let query = supabaseAdmin
            .from('meetings')
            .select(`
        *,
        participants:meeting_participants(
          instructor:instructors(id, name, email, profile_image),
          status
        )
      `)
            .order('start_time', { ascending: true });

        if (status) {
            query = query.eq('status', status);
        }

        const { data: meetings, error } = await query;

        if (error) throw error;

        return NextResponse.json({ meetings });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { title, agenda, startTime, endTime, meetingLink, participantIds, createdBy } = body;

        // 1. Create Meeting
        const { data: meeting, error: meetingError } = await supabaseAdmin
            .from('meetings')
            .insert({
                title,
                agenda,
                start_time: startTime,
                end_time: endTime,
                meeting_link: meetingLink,
                created_by: createdBy, // In real app, from auth
                status: 'scheduled'
            })
            .select()
            .single();

        if (meetingError) throw meetingError;

        // 2. Add Participants
        if (participantIds && participantIds.length > 0) {
            const participantsData = participantIds.map((pid: string) => ({
                meeting_id: meeting.id,
                instructor_id: pid,
                status: 'invited'
            }));

            const { error: partError } = await supabaseAdmin
                .from('meeting_participants')
                .insert(participantsData);

            if (partError) {
                console.error('Error adding participants:', partError);
                // Non-fatal, return meeting but warn?
            }
        }

        return NextResponse.json({ success: true, meeting });
    } catch (error: any) {
        console.error('Meetings API Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
