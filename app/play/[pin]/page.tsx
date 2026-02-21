'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/browser-client'
import { Loader2, Check, X } from 'lucide-react'

export default function PlayGamePage() {
    const params = useParams()
    const router = useRouter()
    const supabase = createClient()
    const pin = params.pin as string

    const [nickname, setNickname] = useState('')
    const [joined, setJoined] = useState(false)
    const [loading, setLoading] = useState(false)
    const [session, setSession] = useState<any>(null)
    const [player, setPlayer] = useState<any>(null)

    // Game State (controlled by realtime updates from DB)
    const [gameState, setGameState] = useState<'lobby' | 'question' | 'result' | 'finished'>('lobby')
    const [currentQIndex, setCurrentQIndex] = useState(-1)

    // Gameplay
    const [hasAnswered, setHasAnswered] = useState(false)
    const [lastResult, setLastResult] = useState<{ isCorrect: boolean, points: number } | null>(null)
    const [timeLeft, setTimeLeft] = useState(0) // Local countdown

    useEffect(() => {
        // Polling loop to check session status (Simpler/More robust than raw RT for MVP state sync)
        if (!joined || !session) return

        const interval = setInterval(async () => {
            const { data } = await supabase.from('game_sessions').select('*').eq('id', session.id).single()

            if (data) {
                if (data.status === 'finished') {
                    setGameState('finished')
                } else if (data.current_question_index !== session.current_question_index) {
                    // New Question Started!
                    if (data.current_question_index > -1) {
                        setGameState('question')
                        setHasAnswered(false)
                        setLastResult(null)
                        setCurrentQIndex(data.current_question_index)
                    }
                    // Update local ref
                    setSession(data)
                } else if (data.status !== session.status) {
                    // Status changed (e.g. to 'finished' or 'results' - though results is usually implicit in waiting)
                }
            }
        }, 1000)

        return () => clearInterval(interval)
    }, [joined, session])

    const handleJoin = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!nickname) return
        setLoading(true)

        try {
            const res = await fetch('/api/quiz/session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'join', pin, nickname })
            })
            const data = await res.json()
            if (data.success) {
                setSession(data.session)
                setPlayer(data.player)
                setJoined(true)
                if (data.session.current_question_index > -1) {
                    // Game already in progress? 
                    setGameState('question') // Or waiting
                }
            } else {
                alert(data.error)
            }
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    const submitAnswer = async (optionId: number) => {
        if (hasAnswered) return

        try {
            // Find current question ID
            const { data: questions, error: qError } = await supabase
                .from('quiz_questions')
                .select('id')
                .eq('quiz_id', session.quiz_id)
                .order('order')
                .range(currentQIndex, currentQIndex)
                .single()

            if (qError || !questions) {
                console.error('Failed to fetch question:', qError)
                alert('Connection error. Please try again or wait for the next question.')
                return
            }

            setHasAnswered(true)

            const res = await fetch('/api/quiz/session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'submit_answer',
                    sessionId: session.id,
                    playerId: player.id,
                    questionId: questions.id,
                    answerValue: optionId,
                    timeLeft: 30 // Simplify for MVP
                })
            })
            const result = await res.json()
            if (result.success) {
                setGameState('result')
                setLastResult({ isCorrect: result.isCorrect, points: result.points })
                // Update player local points
                setPlayer((prev: any) => ({ ...prev, score: prev.score + result.points }))
            } else {
                alert(result.error || 'Failed to submit answer')
                setHasAnswered(false)
            }
        } catch (e) {
            console.error(e)
            setHasAnswered(false)
        }
    }

    if (!joined) {
        return (
            <div className="h-screen bg-slate-900 font-plus-jakarta flex items-center justify-center p-8">
                <form onSubmit={handleJoin} className="bg-white p-8 rounded-3xl w-full max-w-sm space-y-4">
                    <h2 className="text-2xl font-bold text-center">Join Game</h2>
                    <input
                        type="text"
                        value={nickname}
                        onChange={e => setNickname(e.target.value)}
                        placeholder="Enter Nickname"
                        className="w-full p-4 bg-slate-100 rounded-xl font-bold text-center text-xl outline-none"
                        maxLength={12}
                    />
                    <button
                        type="submit"
                        disabled={loading || !nickname}
                        className="w-full py-4 bg-slate-900 text-white font-bold rounded-xl disabled:opacity-50"
                    >
                        {loading ? 'Joining...' : 'Ready to Go!'}
                    </button>
                </form>
            </div>
        )
    }

    if (gameState === 'lobby') {
        return (
            <div className="h-screen bg-green-500 font-plus-jakarta flex flex-col items-center justify-center text-white p-8 text-center animate-in fade-in">
                <h1 className="text-4xl font-black mb-4">You're in!</h1>
                <p className="text-xl font-medium opacity-90">See your name on screen?</p>
                <div className="mt-8 px-6 py-3 bg-white/20 rounded-full font-bold">{nickname}</div>
                <div className="mt-12">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto" />
                    <p className="mt-2 text-sm">Waiting for host...</p>
                </div>
            </div>
        )
    }

    if (gameState === 'question') {
        return (
            <div className="h-screen bg-slate-100 font-plus-jakarta p-4 flex flex-col">
                <div className="flex-1 grid grid-cols-2 gap-4">
                    <button onClick={() => submitAnswer(1)} className="bg-red-500 rounded-xl shadow-lg active:scale-95 transition"></button>
                    <button onClick={() => submitAnswer(2)} className="bg-blue-500 rounded-xl shadow-lg active:scale-95 transition"></button>
                    <button onClick={() => submitAnswer(3)} className="bg-yellow-500 rounded-xl shadow-lg active:scale-95 transition"></button>
                    <button onClick={() => submitAnswer(4)} className="bg-green-500 rounded-xl shadow-lg active:scale-95 transition"></button>
                </div>
            </div>
        )
    }

    if (gameState === 'result') {
        return (
            <div className={`h-screen font-plus-jakarta flex flex-col items-center justify-center text-white p-8 text-center ${lastResult?.isCorrect ? 'bg-green-500' : 'bg-red-500'}`}>
                {lastResult?.isCorrect ? (
                    <>
                        <Check className="w-24 h-24 mb-4 bg-white/20 rounded-full p-4" />
                        <h1 className="text-4xl font-black">Correct!</h1>
                        <p className="text-2xl mt-2">+{lastResult.points} points</p>
                    </>
                ) : (
                    <>
                        <X className="w-24 h-24 mb-4 bg-white/20 rounded-full p-4" />
                        <h1 className="text-4xl font-black">Wrong!</h1>
                        <p className="text-xl mt-2 opacity-80">Don't give up!</p>
                    </>
                )}
                <div className="mt-12 px-6 py-2 bg-black/20 rounded-full font-bold">
                    Total: {player?.score || 0}
                </div>
                <p className="mt-8 text-sm opacity-70">Waiting for next question...</p>
            </div>
        )
    }

    if (gameState === 'finished') {
        return (
            <div className="h-screen bg-slate-900 font-plus-jakarta flex flex-col items-center justify-center text-white p-8 text-center">
                <h1 className="text-4xl font-black mb-4">Game Over</h1>
                <p className="text-xl mb-2 opacity-80">Your Final Score:</p>
                <div className="text-6xl font-black text-blue-400 mb-8">{player?.score || 0}</div>
                <p className="opacity-70">Check the podium on the host screen!</p>
                <button onClick={() => router.push('/student/games')} className="mt-8 px-6 py-3 bg-white text-slate-900 font-bold rounded-xl active:scale-95 transition">Leave Room</button>
            </div>
        )
    }

    return null
}
