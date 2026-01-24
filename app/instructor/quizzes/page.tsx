'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Search, BrainCircuit, Play, Edit, Trash2, Loader2, Users } from 'lucide-react'

export default function QuizzesPage() {
    const router = useRouter()
    const [quizzes, setQuizzes] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchQuizzes()
    }, [])

    const fetchQuizzes = async () => {
        try {
            const token = localStorage.getItem('instructorToken')
            if (!token) return router.push('/instructor/login')

            const res = await fetch('/api/instructor/quizzes', {
                headers: { 'Authorization': `Bearer ${token}` }
            })
            if (res.ok) {
                const data = await res.json()
                setQuizzes(data.quizzes || [])
            }
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F1A] font-plus-jakarta p-8">
            <div className="max-w-6xl mx-auto space-y-8">

                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Coasted Quizzes</h1>
                        <p className="text-slate-500 mt-1">Create engaging games for your classroom</p>
                    </div>
                    <button
                        onClick={() => router.push('/instructor/quizzes/builder')}
                        className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-600/20 flex items-center gap-2"
                    >
                        <Plus className="w-5 h-5" />
                        <span>Create Quiz</span>
                    </button>
                </div>

                {loading ? (
                    <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>
                ) : quizzes.length === 0 ? (
                    <div className="text-center py-20 bg-white dark:bg-white/5 rounded-3xl border border-dashed border-slate-200 dark:border-white/10">
                        <BrainCircuit className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white">No Quizzes Yet</h3>
                        <p className="text-slate-500 mt-2 mb-6">Start building your first interactive game!</p>
                        <button onClick={() => router.push('/instructor/quizzes/builder')} className="text-blue-600 font-bold hover:underline">
                            Open Builder
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {quizzes.map(quiz => (
                            <div key={quiz.id} className="group bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="p-3 bg-purple-500/10 text-purple-600 rounded-xl">
                                        <BrainCircuit className="w-6 h-6" />
                                    </div>
                                    <span className="px-3 py-1 bg-slate-100 dark:bg-white/10 rounded-full text-xs font-bold text-slate-500 uppercase">
                                        {quiz.age_group} Years
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{quiz.title}</h3>
                                <p className="text-slate-500 text-sm line-clamp-2 mb-6">{quiz.description || 'No description provided.'}</p>

                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={() => router.push(`/instructor/quizzes/host/${quiz.id}`)}
                                        className="py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-lg font-bold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition"
                                    >
                                        <Play className="w-4 h-4" /> Host
                                    </button>
                                    <button
                                        onClick={() => router.push(`/instructor/quizzes/builder?id=${quiz.id}`)}
                                        className="py-2.5 bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 rounded-lg font-bold text-sm flex items-center justify-center gap-2 hover:bg-slate-200 dark:hover:bg-white/10 transition"
                                    >
                                        <Edit className="w-4 h-4" /> Edit
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
