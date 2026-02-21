'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/browser-client'
import { Users, Play, ArrowRight, Award, Trophy, Timer } from 'lucide-react'

export default function HostGamePage() {
    const params = useParams()
    const router = useRouter()
    const supabase = createClient()
    const quizId = params.id as string

    const [loading, setLoading] = useState(true)
    const [session, setSession] = useState<any>(null)
    const [quiz, setQuiz] = useState<any>(null)
    const [players, setPlayers] = useState<any[]>([])
    const [gameState, setGameState] = useState<'lobby' | 'countdown' | 'question' | 'results' | 'finished'>('lobby')
    const [currentQIndex, setCurrentQIndex] = useState(-1)
    const [timer, setTimer] = useState(0)
    const [answersCount, setAnswersCount] = useState(0)
    const [leaderboard, setLeaderboard] = useState<any[]>([])

    // Audio refs
    const musicRef = useRef<HTMLAudioElement | null>(null)

    useEffect(() => {
        initializeSession()
        return () => {
            // Cleanup channel
            if (session?.pin) {
                supabase.getChannels().forEach(c => c.unsubscribe())
            }
        }
    }, [])

    const initializeSession = async () => {
        try {
            // 1. Fetch Quiz Details
            const token = localStorage.getItem('instructorToken')
            const qRes = await fetch(`/api/instructor/quizzes?id=${quizId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            })
            const qData = await qRes.json()
            setQuiz(qData.quiz)

            // 2. Create Session
            const sRes = await fetch('/api/quiz/session', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ action: 'create', quizId })
            })
            const sData = await sRes.json()
            setSession(sData.session)

            if (sData.success) {
                subscribeToEvents(sData.session.pin)
            }

            setLoading(false)
        } catch (e) {
            console.error('Init failed', e)
        }
    }

    const subscribeToEvents = (pin: string) => {
        const channel = supabase.channel(`game_${pin}`)

        channel
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'session_players',
                    filter: `session_id=eq.${pin}` // Using session_id filter on DB row if feasible, but usually ID. Here filtering by join relation is hard in realtime direct. 
                    // Better approach: filter by 'session_id' matching our session.id
                },
                (payload) => {
                    // Logic handled better by 'presence' or just general filter. 
                    // For MVP simplicity, let's just refetch players or optimize:
                    // Actually, let's fetch session players on insert event row matching our session ID
                }
            )
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'session_answers'
                },
                (payload) => {
                    if (payload.new.session_id === session?.id) {
                        setAnswersCount(prev => prev + 1)
                    }
                }
            )
            .subscribe()

        // Better: Poll/Subscribe strictly to this session ID
        const playerChannel = supabase.channel(`players:${session?.id || pin}`)
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'session_players', filter: `session_id=eq.${session?.id || 'pending'}` }, (payload) => {
                setPlayers(prev => [...prev, payload.new])
            })
            .subscribe()
    }

    // Since session.id isn't available immediately in the first render for subscription closure, we might need to rely on refetching or refined logic. 
    // Updated Logic: polling for players in lobby every 3s is safer for MVP than debugging precise RT filters
    useEffect(() => {
        if (gameState !== 'lobby' || !session) return
        const interval = setInterval(async () => {
            const { data } = await supabase.from('session_players').select('*').eq('session_id', session.id)
            if (data) setPlayers(data)
        }, 3000)
        return () => clearInterval(interval)
    }, [session, gameState])

    // Timer Logic
    useEffect(() => {
        if (gameState === 'question' && timer > 0) {
            const t = setTimeout(() => setTimer(prev => prev - 1), 1000)
            return () => clearTimeout(t)
        } else if (gameState === 'question' && timer === 0) {
            // Time up!
            setGameState('results')
            fetchLeaderboard()
        }
    }, [timer, gameState])

    const updateState = async (status: string, index: number) => {
        const token = localStorage.getItem('instructorToken')
        await fetch('/api/quiz/session', {
            method: 'POST',
            body: JSON.stringify({
                action: 'update_state',
                sessionId: session.id,
                status,
                questionIndex: index
            }),
            headers: { 'Authorization': `Bearer ${token}` }
        })

        // Broadcast via Realtime? Frontend listeners will need to poll or sync. 
        // For strictly MVP, clients poll 'game_sessions' table or listen to UPDATE on it.
        // We assume clients listen to: supabase.channel('...').on('postgres_changes', filter: id=eq.sessionId)
    }

    const startGame = () => {
        setGameState('countdown')
        // 3s countdown then question 0
        let count = 3
        const interval = setInterval(() => {
            count--
            if (count === 0) {
                clearInterval(interval)
                startQuestion(0)
            }
        }, 1000)
    }

    const startQuestion = (index: number) => {
        setCurrentQIndex(index)
        setGameState('question')
        setTimer(quiz.quiz_questions[index].time_limit)
        setAnswersCount(0)
        updateState('active', index)
    }

    const nextQuestion = () => {
        if (currentQIndex < quiz.quiz_questions.length - 1) {
            startQuestion(currentQIndex + 1)
        } else {
            setGameState('finished')
            updateState('finished', currentQIndex)
            fetchLeaderboard()
        }
    }

    if (loading) return <div className="h-screen flex items-center justify-center bg-slate-900 text-white">Loading Game Room...</div>

    // LOBBY
    if (gameState === 'lobby') {
        return (
            <div className="h-screen bg-slate-900 font-plus-jakarta flex flex-col items-center justify-center p-8 relative overflow-hidden">
                {/* Background Animation */}
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>

                <div className="relative z-10 text-center space-y-8 w-full max-w-4xl">
                    <h1 className="text-4xl font-bold text-white mb-2">Join at <span className="text-blue-400">coasted.code/play</span></h1>

                    <div className="bg-white p-8 rounded-3xl inline-block shadow-2xl transform scale-110">
                        <p className="text-slate-500 font-bold uppercase tracking-widest text-sm mb-2">Game PIN</p>
                        <p className="text-8xl font-black text-slate-900 tracking-tighter">{session.pin}</p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12">
                        {players.map(p => (
                            <div key={p.id} className="bg-slate-800 p-4 rounded-xl animate-in fade-in zoom-in border border-slate-700 flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-600 flex items-center justify-center font-bold text-white text-xs">
                                    {p.nickname.charAt(0)}
                                </div>
                                <span className="text-white font-bold">{p.nickname}</span>
                            </div>
                        ))}
                    </div>

                    <div className="fixed bottom-0 left-0 right-0 p-6 bg-slate-900/80 backdrop-blur-md border-t border-slate-800 flex items-center justify-between">
                        <div className="flex items-center gap-4 text-white">
                            <Users />
                            <span className="text-2xl font-bold">{players.length}</span>
                            <span>Players Joined</span>
                        </div>
                        <button
                            onClick={startGame}
                            disabled={players.length === 0}
                            className="px-8 py-4 bg-blue-600 text-white text-xl font-bold rounded-2xl hover:bg-blue-500 hover:scale-105 transition disabled:opacity-50 disabled:hover:scale-100 flex items-center gap-3"
                        >
                            Start Game <Play fill="currentColor" />
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    const currentQ = quiz.quiz_questions[currentQIndex]

    // GAMEPLAY
    if (gameState === 'question') {
        return (
            <div className="h-screen bg-slate-100 dark:bg-[#0B0F1A] font-plus-jakarta flex flex-col">
                {/* Header */}
                <div className="h-20 bg-white dark:bg-[#151b2b] px-8 flex items-center justify-between shadow-sm z-20">
                    <div className="flex items-center gap-4">
                        <span className="px-4 py-2 bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 font-bold rounded-lg">
                            {currentQIndex + 1} / {quiz.quiz_questions.length}
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="text-xl font-bold text-slate-900 dark:text-white">{answersCount} Answers</div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 flex flex-col items-center justify-center p-8 relative">
                    {/* Timer Bar */}
                    <div className="absolute top-0 left-0 h-2 bg-blue-600 transition-all duration-1000 ease-linear" style={{ width: `${(timer / currentQ.time_limit) * 100}%` }}></div>

                    <h2 className="text-4xl md:text-5xl font-bold text-center text-slate-900 dark:text-white mb-12 max-w-5xl leading-tight">
                        {currentQ.question_text}
                    </h2>

                    {currentQ.media_url && (
                        <img src={currentQ.media_url} className="h-64 rounded-2xl mb-8 shadow-lg object-cover" />
                    )}

                    <div className="flex gap-12 items-center">
                        <div className="w-32 h-32 rounded-full border-8 border-slate-200 dark:border-white/10 flex items-center justify-center text-4xl font-bold text-slate-700 dark:text-slate-300">
                            {timer}
                        </div>
                    </div>
                </div>

                {/* Footer Options (Visual only for host) */}
                <div className="h-48 grid grid-cols-2 gap-4 p-4">
                    {currentQ.options.map((opt: any, idx: number) => (
                        <div key={idx} className={`rounded-xl flex items-center p-8 text-2xl font-bold text-white
                            ${idx === 0 ? 'bg-red-500' : ''}
                            ${idx === 1 ? 'bg-blue-500' : ''}
                            ${idx === 2 ? 'bg-yellow-500' : ''}
                            ${idx === 3 ? 'bg-green-500' : ''}
                        `}>
                            {opt.text}
                        </div>
                    ))}
                </div>
            </div>
        )
    }

    const fetchLeaderboard = async () => {
        if (!session) return
        const { data } = await supabase
            .from('session_players')
            .select('*')
            .eq('session_id', session.id)
            .order('score', { ascending: false })
            .limit(10)
        if (data) setLeaderboard(data)
    }

    // RESULTS (Intermediate)
    if (gameState === 'results') {
        return (
            <div className="h-screen bg-slate-900 font-plus-jakarta flex flex-col p-8">
                <div className="flex-1 flex flex-col items-center justify-center">
                    <h2 className="text-4xl text-white font-bold mb-8">Correct Answer</h2>

                    <div className="flex gap-6 mb-12">
                        {currentQ.options.filter((o: any) => o.isCorrect).map((opt: any, idx: number) => (
                            <div key={idx} className="bg-green-500 px-8 py-6 rounded-2xl text-2xl font-bold text-white flex items-center gap-4 shadow-lg shadow-green-500/20">
                                <Award className="w-8 h-8" /> {opt.text}
                            </div>
                        ))}
                    </div>

                    {/* Mini Leaderboard */}
                    <div className="w-full max-w-2xl bg-white/5 rounded-3xl p-8 border border-white/10">
                        <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                            <Trophy className="text-yellow-400" /> Leaderboard
                        </h3>
                        <div className="space-y-4">
                            {leaderboard.length > 0 ? leaderboard.slice(0, 5).map((p, idx) => (
                                <div key={p.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl animate-in fade-in slide-in-from-right-4" style={{ animationDelay: `${idx * 100}ms` }}>
                                    <div className="flex items-center gap-4">
                                        <span className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-sm">
                                            {idx + 1}
                                        </span>
                                        <span className="text-xl font-bold text-white">{p.nickname}</span>
                                    </div>
                                    <span className="text-xl font-black text-blue-400">{p.score}</span>
                                </div>
                            )) : (
                                <p className="text-slate-500 text-center">Waiting for scores...</p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="h-24 flex items-center justify-end">
                    <button
                        onClick={nextQuestion}
                        className="px-8 py-4 bg-white text-slate-900 text-xl font-bold rounded-2xl hover:scale-105 transition flex items-center gap-3 shadow-xl"
                    >
                        Next Question <ArrowRight />
                    </button>
                </div>
            </div>
        )
    }

    // FINAL PODIUM
    if (gameState === 'finished') {
        const top3 = leaderboard.slice(0, 3)
        const others = leaderboard.slice(3)

        return (
            <div className="h-screen bg-slate-900 font-plus-jakarta flex flex-col items-center justify-center p-8 overflow-y-auto">
                <Trophy className="w-32 h-32 text-yellow-400 mb-6 animate-bounce" />
                <h1 className="text-6xl font-black text-white mb-12">Game Over!</h1>

                <div className="grid grid-cols-3 gap-8 items-end mb-12 w-full max-w-4xl">
                    {/* 2nd Place */}
                    {top3[1] && (
                        <div className="flex flex-col items-center animate-in slide-in-from-bottom-20 duration-1000 delay-300">
                            <div className="w-20 h-20 rounded-full bg-slate-400 mb-4 flex items-center justify-center font-bold text-2xl text-white">2</div>
                            <div className="text-xl font-bold text-white mb-2">{top3[1].nickname}</div>
                            <div className="h-32 w-full bg-slate-700 rounded-t-2xl flex items-center justify-center font-black text-3xl text-white/50">{top3[1].score}</div>
                        </div>
                    )}

                    {/* 1st Place */}
                    {top3[0] && (
                        <div className="flex flex-col items-center animate-in slide-in-from-bottom-20 duration-1000">
                            <Trophy className="w-12 h-12 text-yellow-400 mb-2" />
                            <div className="w-24 h-24 rounded-full bg-yellow-500 mb-4 flex items-center justify-center font-bold text-3xl text-white ring-8 ring-yellow-500/20">1</div>
                            <div className="text-2xl font-bold text-white mb-2">{top3[0].nickname}</div>
                            <div className="h-48 w-full bg-blue-600 rounded-t-2xl flex items-center justify-center font-black text-4xl text-white">{top3[0].score}</div>
                        </div>
                    )}

                    {/* 3rd Place */}
                    {top3[2] && (
                        <div className="flex flex-col items-center animate-in slide-in-from-bottom-20 duration-1000 delay-500">
                            <div className="w-16 h-16 rounded-full bg-amber-700 mb-4 flex items-center justify-center font-bold text-xl text-white">3</div>
                            <div className="text-lg font-bold text-white mb-2">{top3[2].nickname}</div>
                            <div className="h-24 w-full bg-slate-800 rounded-t-2xl flex items-center justify-center font-black text-2xl text-white/50">{top3[2].score}</div>
                        </div>
                    )}
                </div>

                <div className="w-full max-w-2xl space-y-2 mb-12">
                    {others.map((p, idx) => (
                        <div key={p.id} className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-xl">
                            <div className="flex items-center gap-4 text-white">
                                <span className="text-slate-500 font-bold">{idx + 4}th</span>
                                <span className="font-bold">{p.nickname}</span>
                            </div>
                            <span className="text-blue-400 font-bold">{p.score}</span>
                        </div>
                    ))}
                </div>

                <button
                    onClick={() => router.push('/instructor/quizzes')}
                    className="px-12 py-4 bg-blue-600 hover:bg-blue-500 text-white text-xl font-bold rounded-2xl transition shadow-xl shadow-blue-600/20 active:scale-95"
                >
                    Back to Dashboard
                </button>
            </div>
        )
    }

    return null
}
