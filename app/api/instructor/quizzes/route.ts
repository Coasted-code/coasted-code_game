import { NextRequest, NextResponse } from 'next/server'
import { verifyInstructorToken } from '@/lib/instructor-auth'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

// GET - Fetch quizzes for instructor
export async function GET(request: NextRequest) {
    try {
        const instructor = await verifyInstructorToken(request)
        if (!instructor) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { searchParams } = new URL(request.url)
        const id = searchParams.get('id')

        if (id) {
            // Fetch single quiz with questions
            const { data: quiz, error } = await supabaseAdmin
                .from('quizzes')
                .select(`
                *,
                quiz_questions (*)
            `)
                .eq('id', id)
                .single()

            if (error) {
                return NextResponse.json({ error: 'Quiz not found' }, { status: 404 })
            }

            // Sort questions by order
            if (quiz.quiz_questions) {
                quiz.quiz_questions.sort((a: any, b: any) => a.order - b.order)
            }

            return NextResponse.json({ success: true, quiz })
        } else {
            // Fetch list
            const { data: quizzes, error } = await supabaseAdmin
                .from('quizzes')
                .select('*')
                .eq('created_by', instructor.instructorId)
                .order('created_at', { ascending: false })

            if (error) {
                console.error('Failed to fetch quizzes:', error)
                return NextResponse.json({ error: 'Failed to fetch quizzes' }, { status: 500 })
            }

            return NextResponse.json({ success: true, quizzes })
        }

    } catch (error) {
        console.error('Quizzes fetch error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}

// POST - Create or Update Quiz
export async function POST(request: NextRequest) {
    try {
        const instructor = await verifyInstructorToken(request)
        if (!instructor) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const data = await request.json()
        const {
            id,
            title,
            description,
            age_group,
            is_public,
            questions
        } = data

        if (!title) {
            return NextResponse.json({ error: 'Title is required' }, { status: 400 })
        }

        let quizId = id

        if (quizId) {
            // Update existing
            const { error: updateError } = await supabaseAdmin
                .from('quizzes')
                .update({
                    title,
                    description,
                    age_group,
                    is_public,
                    updated_at: new Date().toISOString()
                })
                .eq('id', quizId)
                .eq('created_by', instructor.instructorId)

            if (updateError) throw updateError
        } else {
            // Create new
            const { data: newQuiz, error: createError } = await supabaseAdmin
                .from('quizzes')
                .insert({
                    title,
                    description,
                    age_group,
                    is_public: is_public || false,
                    created_by: instructor.instructorId
                })
                .select()
                .single()

            if (createError) throw createError
            quizId = newQuiz.id
        }

        // Handle Questions (Full replacement strategy for simplicity in MVP)
        if (questions && Array.isArray(questions)) {
            // 1. Delete existing questions
            await supabaseAdmin
                .from('quiz_questions')
                .delete()
                .eq('quiz_id', quizId)

            // 2. Insert new ones
            if (questions.length > 0) {
                const questionsToInsert = questions.map((q: any, index: number) => ({
                    quiz_id: quizId,
                    question_text: q.question_text,
                    question_type: q.question_type || 'multiple_choice',
                    options: q.options,
                    correct_answer: q.correct_answer,
                    time_limit: q.time_limit || 30,
                    points: q.points || 1000,
                    order: index,
                    media_url: q.media_url
                }))

                const { error: questionsError } = await supabaseAdmin
                    .from('quiz_questions')
                    .insert(questionsToInsert)

                if (questionsError) throw questionsError
            }
        }

        return NextResponse.json({ success: true, quizId })

    } catch (error) {
        console.error('Quiz save error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
