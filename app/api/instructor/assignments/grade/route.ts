import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

export async function POST(request: Request) {
    try {
        const { submission_id, grade, feedback } = await request.json()

        if (!submission_id || grade === undefined) {
            return NextResponse.json(
                { error: 'Submission ID and score are required' },
                { status: 400 }
            )
        }

        // Parse the grade string to an integer
        const parsedGrade = parseInt(grade, 10);

        if (isNaN(parsedGrade) || parsedGrade < 0 || parsedGrade > 100) {
            return NextResponse.json(
                { error: 'Grade must be a number between 0 and 100' },
                { status: 400 }
            )
        }

        // Update the assignment submission in Supabase
        const { data: updatedSubmission, error } = await supabaseAdmin
            .from('assignment_submissions')
            .update({
                score: parsedGrade,
                feedback: feedback || null,
                graded: true,
                graded_at: new Date().toISOString(),
            })
            .eq('id', submission_id)
            .select()
            .single()

        if (error) {
            console.error('Failed to update assignment submission:', error)
            return NextResponse.json(
                { error: 'Failed to save grade to database' },
                { status: 500 }
            )
        }

        return NextResponse.json({
            success: true,
            submission: updatedSubmission,
            message: 'Assignment graded successfully'
        })

    } catch (error) {
        console.error('Error grading assignment submission:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
