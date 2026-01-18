import { supabaseAdmin } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const {
            classId,
            instructorId,
            topicsCovered,
            attendanceCount,
            studentEngagementRating, // Fixed: match frontend key
            challenges,
            recommendations,
            nextSteps,
            pdfUrl
        } = body;

        // Optional: verify instructor is assigned to class

        // Check if report already exists? 
        // Usually one report per class per instructor.
        // Let's assume frontend prevents double submission or we upsert.

        const { data, error } = await supabaseAdmin
            .from('end_of_class_reports')
            .insert({
                class_id: classId,
                instructor_id: instructorId,
                topics_covered: topicsCovered,
                attendance_count: parseInt(attendanceCount),
                student_engagement_rating: parseInt(studentEngagementRating),
                challenges,
                recommendations,
                next_steps: nextSteps,
                pdf_url: pdfUrl,
                review_status: 'pending'
            })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ success: true, report: data });
    } catch (error: any) {
        console.error('Report Submission Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
