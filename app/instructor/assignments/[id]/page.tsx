'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import {
    FileText,
    ArrowLeft,
    Save,
    Layout,
    Info,
    Clock,
    Target,
    Calendar,
    Zap,
    ShieldCheck,
    Activity,
    CheckCircle2,
    Loader2
} from 'lucide-react'

export default function EditAssignmentPage() {
    const router = useRouter()
    const params = useParams()
    const assignmentId = params.id as string

    const [isSubmitting, setIsSubmitting] = useState(false)
    const [fetching, setFetching] = useState(true)
    const [error, setError] = useState('')
    const [mounted, setMounted] = useState(false)
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        instructions: '',
        age_group: '6-9',
        difficulty_level: 1,
        estimated_time: '',
        submission_type: 'document',
        due_date: '',
        max_score: 100,
        rubric: ''
    })

    useEffect(() => {
        setMounted(true)
        fetchAssignmentDetails()
    }, [])

    const fetchAssignmentDetails = async () => {
        try {
            const token = localStorage.getItem('instructorToken')
            if (!token) {
                router.push('/instructor/login')
                return
            }

            // We can reuse the GET endpoint if it supports filtering or just filter client side for now since the list endpoint checks instructor
            // A better way is to fetch all and find, or assume the GET endpoint we have returns all for this instructor
            const response = await fetch('/api/instructor/assignments', {
                headers: { 'Authorization': `Bearer ${token}` }
            })

            if (response.ok) {
                const data = await response.json()
                const assignment = data.assignments?.find((a: any) => a.id === assignmentId)

                if (assignment) {
                    setFormData({
                        title: assignment.title,
                        description: assignment.description || '',
                        instructions: assignment.instructions || '',
                        age_group: assignment.age_group,
                        difficulty_level: assignment.difficulty_level,
                        estimated_time: assignment.estimated_time?.toString() || '',
                        submission_type: assignment.submission_type,
                        due_date: assignment.due_date ? new Date(assignment.due_date).toISOString().split('T')[0] : '',
                        max_score: assignment.max_score,
                        rubric: assignment.rubric ? JSON.stringify(assignment.rubric) : ''
                    })
                } else {
                    setError('Assignment not found')
                }
            } else {
                setError('Failed to fetch assignment details')
            }
        } catch (err) {
            console.error(err)
            setError('Error loading assignment')
        } finally {
            setFetching(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)
        setError('')

        try {
            const token = localStorage.getItem('instructorToken')
            if (!token) {
                router.push('/instructor/login')
                return
            }

            const dueDateISO = formData.due_date ? new Date(formData.due_date).toISOString() : null

            const response = await fetch('/api/instructor/assignments', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    id: assignmentId,
                    ...formData,
                    estimated_time: formData.estimated_time ? parseInt(formData.estimated_time) : null,
                    difficulty_level: parseInt(formData.difficulty_level.toString()),
                    max_score: parseInt(formData.max_score.toString()),
                    due_date: dueDateISO,
                    rubric: formData.rubric ? JSON.parse(formData.rubric) : null
                })
            })

            const data = await response.json()
            if (response.ok && data.success) {
                router.push('/instructor/assignments')
            } else {
                setError(data.error || 'Failed to update assignment')
            }
        } catch (error) {
            console.error('Failed to update assignment:', error)
            setError('Network error. Please verify parameters.')
        } finally {
            setIsSubmitting(false)
        }
    }

    if (!mounted) return null

    const InputLabel = ({ label, tip }: { label: string, tip?: string }) => (
        <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300">{label}</label>
            {tip && <span className="text-xs text-slate-400 font-medium">{tip}</span>}
        </div>
    )

    if (fetching) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0B0F1A]">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F1A] font-plus-jakarta pb-32 transition-colors duration-300">

            {/* Top Navigation */}
            <div className="sticky top-0 z-30 bg-white/80 dark:bg-[#0B0F1A]/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800">
                <div className="max-w-5xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => router.back()}
                            className="p-2 hover:bg-slate-100 dark:hover:bg-white/5 rounded-full transition-colors text-slate-500"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                        <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                            Edit Assignment
                        </h1>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-amber-500/10 text-amber-600 rounded-full text-xs font-bold">
                            <Activity className="w-3.5 h-3.5" />
                            <span>Editing Mode</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-5xl mx-auto px-6 py-10">

                {error && (
                    <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-600">
                        <Info className="w-5 h-5" />
                        <p className="text-sm font-medium">{error}</p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-8">

                        {/* General Info Card */}
                        <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-2xl p-6 lg:p-8 shadow-sm">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="p-2.5 bg-blue-600/10 text-blue-600 rounded-xl">
                                    <FileText className="w-5 h-5" />
                                </div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Assignment Details</h3>
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <InputLabel label="Title" tip="Required" />
                                    <input
                                        type="text"
                                        required
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-lg font-semibold placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                                        placeholder="e.g. Introduction to Variables"
                                    />
                                </div>

                                <div>
                                    <InputLabel label="Description" tip="Brief summary" />
                                    <textarea
                                        required
                                        rows={3}
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-base placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all resize-none"
                                        placeholder="Briefly describe what students will learn..."
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <InputLabel label="Target Audience" />
                                        <select
                                            value={formData.age_group}
                                            onChange={(e) => setFormData({ ...formData, age_group: e.target.value })}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl font-medium focus:ring-2 focus:ring-blue-500/20 outline-none cursor-pointer"
                                        >
                                            <option value="6-9">Ages 6 - 9</option>
                                            <option value="10-13">Ages 10 - 13</option>
                                            <option value="14-17">Ages 14 - 17</option>
                                        </select>
                                    </div>
                                    <div>
                                        <InputLabel label="Difficulty" />
                                        <select
                                            value={formData.difficulty_level}
                                            onChange={(e) => setFormData({ ...formData, difficulty_level: parseInt(e.target.value) })}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl font-medium focus:ring-2 focus:ring-blue-500/20 outline-none cursor-pointer"
                                        >
                                            {[1, 2, 3, 4, 5].map(lv => <option key={lv} value={lv}>Level {lv}</option>)}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Instructions Card */}
                        <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-2xl p-6 lg:p-8 shadow-sm">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="p-2.5 bg-emerald-600/10 text-emerald-600 rounded-xl">
                                    <Layout className="w-5 h-5" />
                                </div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Instructions</h3>
                            </div>

                            <div>
                                <InputLabel label="Detailed Steps" tip="Markdown supported" />
                                <textarea
                                    required
                                    rows={12}
                                    value={formData.instructions}
                                    onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-base font-mono text-sm leading-relaxed placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all resize-y"
                                    placeholder="# Step 1..."
                                />
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">

                        {/* Configuration Card */}
                        <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-2xl p-6 shadow-sm sticky top-24">
                            <div className="flex items-center gap-3 mb-6">
                                <Target className="w-5 h-5 text-slate-400" />
                                <h4 className="font-bold text-slate-900 dark:text-white">Settings</h4>
                            </div>

                            <div className="space-y-5">
                                <div>
                                    <InputLabel label="Due Date" />
                                    <div className="relative">
                                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input
                                            type="date"
                                            required
                                            value={formData.due_date}
                                            onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500/20 outline-none"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <InputLabel label="Estimated Time (Mins)" />
                                    <div className="relative">
                                        <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input
                                            type="number"
                                            value={formData.estimated_time}
                                            onChange={(e) => setFormData({ ...formData, estimated_time: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500/20 outline-none"
                                            placeholder="45"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <InputLabel label="Max Points" />
                                    <div className="relative">
                                        <Zap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input
                                            type="number"
                                            value={formData.max_score}
                                            onChange={(e) => setFormData({ ...formData, max_score: parseInt(e.target.value) || 100 })}
                                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500/20 outline-none"
                                        />
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-100 dark:border-white/5">
                                    <div className="flex gap-3 items-start p-3 bg-blue-50 dark:bg-blue-900/10 rounded-xl text-blue-700 dark:text-blue-400">
                                        <ShieldCheck className="w-5 h-5 shrink-0" />
                                        <p className="text-xs leading-relaxed font-medium">Updates will be visible to students immediately.</p>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 space-y-3">
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold text-sm shadow-xl shadow-slate-900/10 hover:shadow-slate-900/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {isSubmitting ? (
                                        'Saving...'
                                    ) : (
                                        <>
                                            <Save className="w-4 h-4" />
                                            <span>Update Assignment</span>
                                        </>
                                    )}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => router.back()}
                                    className="w-full py-3 bg-white dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 rounded-xl font-bold text-sm hover:bg-slate-50 dark:hover:bg-white/10 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>

                        </div>
                    </div>

                </form>
            </div>
        </div>
    )
}
