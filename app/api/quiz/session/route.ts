import { NextRequest, NextResponse } from 'next/server'
import { verifyInstructorToken } from '@/lib/instructor-auth'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

// POST - Create Session (Host) OR Join Session (Player) OR Update State (Host)
export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { action } = body

        // 1. CREATE SESSION (Host)
        if (action === 'create') {
            const instructor = await verifyInstructorToken(request)
            if (!instructor) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

            const { quizId } = body

            // Generate unique 6-digit PIN
            let pin = Math.floor(100000 + Math.random() * 900000).toString()
            // Check collision (simplified loop)
            let isUnique = false
            let attempts = 0
            while (!isUnique && attempts < 5) {
                const { data } = await supabaseAdmin.from('game_sessions').select('id').eq('pin', pin).single()
                if (!data) isUnique = true
                else {
                    pin = Math.floor(100000 + Math.random() * 900000).toString()
                    attempts++
                }
            }

            const { data: session, error } = await supabaseAdmin
                .from('game_sessions')
                .insert({
                    quiz_id: quizId,
                    host_id: instructor.instructorId,
                    pin,
                    status: 'waiting',
                    current_question_index: -1,
                    started_at: new Date().toISOString()
                })
                .select()
                .single()

            if (error) throw error
            return NextResponse.json({ success: true, session })
        }

        // 2. JOIN SESSION (Player)
        if (action === 'join') {
            const { pin, nickname, avatar } = body

            // Find active session
            const { data: session, error: sessError } = await supabaseAdmin
                .from('game_sessions')
                .select('id, status, quiz_id')
                .eq('pin', pin)
                .neq('status', 'finished')
                .single()

            if (!session || sessError) {
                return NextResponse.json({ error: 'Game not found or finished' }, { status: 404 })
            }

            // JOIN
            const { data: player, error: joinError } = await supabaseAdmin
                .from('session_players')
                .insert({
                    session_id: session.id,
                    nickname,
                    avatar_url: avatar || 'default',
                    score: 0
                })
                .select()
                .single()

            if (joinError) {
                // Handle duplicate nickname in same session
                if (joinError.code === '23505') {
                    return NextResponse.json({ error: 'Nickname taken in this game' }, { status: 409 })
                }
                throw joinError
            }

            return NextResponse.json({ success: true, player, session })
        }

        // 3. UPDATE STATE (Host)
        if (action === 'update_state') {
            const instructor = await verifyInstructorToken(request)
            if (!instructor) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

            const { sessionId, status, questionIndex } = body

            const updateData: any = {}
            if (status) updateData.status = status
            if (questionIndex !== undefined) updateData.current_question_index = questionIndex

            const { data: session, error } = await supabaseAdmin
                .from('game_sessions')
                .update(updateData)
                .eq('id', sessionId)
                .eq('host_id', instructor.instructorId)
                .select()
                .single()

            if (error) throw error
            return NextResponse.json({ success: true, session })
        }

        // 4. SUBMIT ANSWER (Player)
        if (action === 'submit_answer') {
            // No auth check for guest players, rely on RLS/validation
            const { sessionId, playerId, questionId, answerValue, timeLeft } = body

            // Verify session is active
            const { data: session } = await supabaseAdmin.from('game_sessions').select('quiz_id, current_question_index').eq('id', sessionId).single()
            if (!session) return NextResponse.json({ error: 'Invalid session' }, { status: 400 })

            // Get Correct Answer + Points
            const { data: question } = await supabaseAdmin
                .from('quiz_questions')
                .select('correct_answer, points, time_limit')
                .eq('id', questionId)
                .single()

            if (!question) return NextResponse.json({ error: 'Invalid question' }, { status: 400 })

            // Calculate Score
            const correctIds = question.correct_answer // Array of IDs
            const playerSelection = Array.isArray(answerValue) ? answerValue : [answerValue]

            // Allow multiple correct, or exact match? Assuming simple multiple choice (single select) for MVP
            // If single choice:
            const isCorrect = correctIds.includes(playerSelection[0])

            let pointsAwarded = 0
            if (isCorrect) {
                // Score = Based on time left? Simplistic: Base points
                // Advanced: Points * (TimeLeft / TimeLimit)
                const speedFactor = timeLeft && question.time_limit ? (timeLeft / question.time_limit) : 0.5
                pointsAwarded = Math.round(question.points * (0.5 + (speedFactor * 0.5)))
            } else {
                pointsAwarded = 0
            }

            // Record Answer
            const { error: ansError } = await supabaseAdmin
                .from('session_answers')
                .insert({
                    session_id: sessionId,
                    player_id: playerId,
                    question_id: questionId,
                    answer_value: answerValue,
                    is_correct: isCorrect,
                    points_awarded: pointsAwarded
                })

            if (ansError) {
                console.error('Failed to record answer:', ansError)
                throw new Error('Failed to record answer')
            }

            // Update Player Score
            if (isCorrect) {
                await supabaseAdmin.rpc('increment_player_score', {
                    row_id: playerId,
                    amount: pointsAwarded
                })
            }

            return NextResponse.json({ success: true, isCorrect, points: pointsAwarded })
        }

        return NextResponse.json({ error: 'Invalid action' }, { status: 400 })

    } catch (error: any) {
        console.error('Session API Error:', error)
        return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 })
    }
}
