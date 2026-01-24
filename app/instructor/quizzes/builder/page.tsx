'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Plus, Save, ArrowLeft, Trash2, Image as ImageIcon, ChevronRight, Check } from 'lucide-react'

export default function QuizBuilder() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const quizId = searchParams.get('id')

    const [loading, setLoading] = useState(!!quizId)
    const [saving, setSaving] = useState(false)
    const [activeQuestion, setActiveQuestion] = useState(0)

    const [quiz, setQuiz] = useState({
        title: '',
        description: '',
        age_group: '10-13',
        description_public: false,
        questions: [
            {
                question_text: '',
                time_limit: 30,
                points: 1000,
                options: [
                    { id: 1, text: '', isCorrect: false },
                    { id: 2, text: '', isCorrect: false },
                    { id: 3, text: '', isCorrect: false },
                    { id: 4, text: '', isCorrect: false }
                ],
                correct_answer: [] as number[] // Store IDs of correct answers
            }
        ]
    })

    useEffect(() => {
        if (quizId) fetchQuiz()
    }, [quizId])

    const fetchQuiz = async () => {
        try {
            const token = localStorage.getItem('instructorToken')
            const res = await fetch(`/api/instructor/quizzes?id=${quizId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            })
            if (res.ok) {
                const data = await res.json()
                // Transform data back to UI format
                const q = data.quiz
                setQuiz({
                    title: q.title,
                    description: q.description || '',
                    age_group: q.age_group,
                    description_public: q.is_public,
                    questions: q.quiz_questions?.map((qu: any) => ({
                        question_text: qu.question_text,
                        time_limit: qu.time_limit,
                        points: qu.points,
                        options: qu.options.map((opt: any) => ({
                            ...opt,
                            isCorrect: qu.correct_answer.includes(opt.id)
                        })),
                        correct_answer: qu.correct_answer
                    })) || []
                })
            }
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    const handleAddQuestion = () => {
        setQuiz(prev => ({
            ...prev,
            questions: [
                ...prev.questions,
                {
                    question_text: '',
                    time_limit: 30,
                    points: 1000,
                    options: [
                        { id: 1, text: '', isCorrect: false },
                        { id: 2, text: '', isCorrect: false },
                        { id: 3, text: '', isCorrect: false },
                        { id: 4, text: '', isCorrect: false }
                    ],
                    correct_answer: []
                }
            ]
        }))
        setActiveQuestion(quiz.questions.length)
    }

    const updateQuestion = (field: string, value: any) => {
        const newQuestions = [...quiz.questions]
        newQuestions[activeQuestion] = { ...newQuestions[activeQuestion], [field]: value }
        setQuiz({ ...quiz, questions: newQuestions })
    }

    const updateOption = (optIdx: number, text: string) => {
        const newQuestions = [...quiz.questions]
        const options = [...newQuestions[activeQuestion].options]
        options[optIdx] = { ...options[optIdx], text }
        newQuestions[activeQuestion].options = options
        setQuiz({ ...quiz, questions: newQuestions })
    }

    const toggleCorrect = (optIdx: number) => {
        const newQuestions = [...quiz.questions]
        const options = [...newQuestions[activeQuestion].options]
        // Toggle
        options[optIdx].isCorrect = !options[optIdx].isCorrect

        // Update correct_answer array
        const correctIds = options.filter(o => o.isCorrect).map(o => o.id)

        newQuestions[activeQuestion].options = options
        newQuestions[activeQuestion].correct_answer = correctIds
        setQuiz({ ...quiz, questions: newQuestions })
    }

    const handleSave = async () => {
        if (!quiz.title) return alert('Please enter a quiz title')
        setSaving(true)
        try {
            const token = localStorage.getItem('instructorToken')
            const res = await fetch('/api/instructor/quizzes', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    id: quizId,
                    ...quiz
                })
            })
            if (res.ok) {
                router.push('/instructor/quizzes')
            } else {
                alert('Failed to save quiz')
            }
        } catch (e) {
            console.error(e)
            alert('Error saving quiz')
        } finally {
            setSaving(false)
        }
    }

    if (loading) return <div className="p-20 text-center">Loading builder...</div>

    const currentQ = quiz.questions[activeQuestion]

    return (
        <div className="h-screen flex flex-col bg-slate-100 dark:bg-[#0B0F1A] font-plus-jakarta overflow-hidden">
            {/* Header */}
            <header className="h-16 px-6 bg-white dark:bg-[#151b2b] border-b border-slate-200 dark:border-white/5 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                    <button onClick={() => router.back()} className="p-2 hover:bg-slate-100 dark:hover:bg-white/5 rounded-lg text-slate-500">
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <input
                        type="text"
                        value={quiz.title}
                        onChange={e => setQuiz({ ...quiz, title: e.target.value })}
                        placeholder="Enter Quiz Title..."
                        className="text-lg font-bold bg-transparent border-none outline-none placeholder:text-slate-400 w-64 md:w-96 text-slate-900 dark:text-white"
                    />
                </div>
                <div className="flex items-center gap-3">
                    <select
                        value={quiz.age_group}
                        onChange={e => setQuiz({ ...quiz, age_group: e.target.value })}
                        className="px-3 py-2 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-sm font-semibold"
                    >
                        <option value="6-9">Ages 6 - 9</option>
                        <option value="10-13">Ages 10 - 13</option>
                        <option value="14-17">Ages 14 - 17</option>
                    </select>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition flex items-center gap-2"
                    >
                        {saving ? 'Saving...' : <><Save className="w-4 h-4" /> Save</>}
                    </button>
                </div>
            </header>

            <div className="flex-1 flex overflow-hidden">
                {/* Sidebar - Questions List */}
                <div className="w-64 bg-white dark:bg-[#151b2b] border-r border-slate-200 dark:border-white/5 flex flex-col overflow-y-auto">
                    <div className="p-4 space-y-3">
                        {quiz.questions.map((q, idx) => (
                            <div
                                key={idx}
                                onClick={() => setActiveQuestion(idx)}
                                className={`p-4 rounded-xl cursor-pointer border-2 transition-all ${idx === activeQuestion ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/10' : 'border-slate-100 dark:border-white/5 hover:border-blue-200'}`}
                            >
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-xs font-bold text-slate-400">Question {idx + 1}</span>
                                    <Trash2
                                        className="w-4 h-4 text-slate-300 hover:text-red-500"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            const qs = quiz.questions.filter((_, i) => i !== idx);
                                            setQuiz({ ...quiz, questions: qs.length ? qs : [currentQ] });
                                            setActiveQuestion(Math.max(0, idx - 1));
                                        }}
                                    />
                                </div>
                                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 line-clamp-2">
                                    {q.question_text || 'Empty Question'}
                                </p>
                            </div>
                        ))}
                    </div>
                    <div className="p-4 mt-auto border-t border-slate-100 dark:border-white/5">
                        <button
                            onClick={handleAddQuestion}
                            className="w-full py-3 bg-blue-600/10 text-blue-600 hover:bg-blue-600 hover:text-white rounded-xl font-bold transition flex items-center justify-center gap-2"
                        >
                            <Plus className="w-4 h-4" /> Add Question
                        </button>
                    </div>
                </div>

                {/* Main Editor */}
                <div className="flex-1 overflow-y-auto bg-slate-100 dark:bg-[#0B0F1A] p-8">
                    <div className="max-w-4xl mx-auto space-y-6">
                        {/* Question Input */}
                        <div className="bg-white dark:bg-[#151b2b] p-6 rounded-2xl shadow-sm">
                            <input
                                type="text"
                                value={currentQ.question_text}
                                onChange={e => updateQuestion('question_text', e.target.value)}
                                placeholder="Start typing your question here..."
                                className="w-full text-2xl font-bold bg-transparent border-none outline-none placeholder:text-slate-300 text-center"
                            />
                        </div>

                        {/* Media Placeholder */}
                        <div className="aspect-video bg-slate-200 dark:bg-white/5 rounded-2xl flex items-center justify-center border-2 border-dashed border-slate-300 dark:border-white/10 text-slate-400 cursor-pointer hover:bg-slate-300 dark:hover:bg-white/10 transition">
                            <div className="text-center">
                                <ImageIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                <span className="font-bold text-sm">Add Image (Optional)</span>
                            </div>
                        </div>

                        {/* Options Grid */}
                        <div className="grid grid-cols-2 gap-4">
                            {currentQ.options.map((opt, idx) => (
                                <div key={opt.id} className="relative group">
                                    <div className={`
                                        h-32 rounded-2xl p-4 flex items-center justify-center text-center transition-all border-b-4 active:border-b-0 active:translate-y-1
                                        ${idx === 0 ? 'bg-red-500 border-red-700' : ''}
                                        ${idx === 1 ? 'bg-blue-500 border-blue-700' : ''}
                                        ${idx === 2 ? 'bg-yellow-500 border-yellow-700' : ''}
                                        ${idx === 3 ? 'bg-green-500 border-green-700' : ''}
                                    `}>
                                        <textarea
                                            value={opt.text}
                                            onChange={e => updateOption(idx, e.target.value)}
                                            placeholder={`Option ${idx + 1}`}
                                            className="w-full h-full bg-transparent border-none outline-none text-white font-bold text-xl placeholder:text-white/60 resize-none text-center pt-8"
                                        />
                                    </div>
                                    <button
                                        onClick={() => toggleCorrect(idx)}
                                        className={`absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center transition-all ${opt.isCorrect ? 'bg-white text-green-600 ring-4 ring-green-600/30 scale-110' : 'bg-black/20 text-white hover:bg-black/40'}`}
                                    >
                                        <Check className="w-5 h-5" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Settings Panel */}
                <div className="w-72 bg-white dark:bg-[#151b2b] border-l border-slate-200 dark:border-white/5 p-6 space-y-6">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Time Limit</label>
                        <select
                            value={currentQ.time_limit}
                            onChange={e => updateQuestion('time_limit', parseInt(e.target.value))}
                            className="w-full p-3 bg-slate-50 dark:bg-white/5 rounded-xl font-bold text-sm outline-none"
                        >
                            <option value="10">10 Seconds</option>
                            <option value="20">20 Seconds</option>
                            <option value="30">30 Seconds</option>
                            <option value="60">60 Seconds</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Points</label>
                        <select
                            value={currentQ.points}
                            onChange={e => updateQuestion('points', parseInt(e.target.value))}
                            className="w-full p-3 bg-slate-50 dark:bg-white/5 rounded-xl font-bold text-sm outline-none"
                        >
                            <option value="0">No Points</option>
                            <option value="1000">Standard (1000)</option>
                            <option value="2000">Double (2000)</option>
                        </select>
                    </div>
                </div>
            </div>
        </div>
    )
}
