'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Plus, X, Play, Save, CheckCircle2, ChevronRight,
    ChevronLeft, Layout, Rocket, Target, BookOpen,
    Video, Upload, Loader2, Sparkles, Activity
} from 'lucide-react'
import { AgeGroup, AgeGroupLabels, CourseCategory, CourseStatus } from '@/lib/types/course'
import FileUploadZone from '@/components/instructor/FileUploadZone'

interface WizardProps {
    initialData?: any
    onSave: (data: any) => Promise<void>
    onCancel: () => void
}

export default function CourseWizard({ initialData, onSave, onCancel }: WizardProps) {
    const [step, setStep] = useState(1)
    const [isSaving, setIsSaving] = useState(false)
    const [courseData, setCourseData] = useState({
        title: initialData?.title || '',
        description: initialData?.description || '',
        category: initialData?.category || CourseCategory.CODING,
        age_groups: initialData?.age_groups || [],
        difficulty_level: initialData?.difficulty_level || 1,
        status: initialData?.status || CourseStatus.DRAFT,
        duration_weeks: initialData?.duration_weeks || 4,
        learning_outcomes: initialData?.learning_outcomes || [''],
        video_links: initialData?.video_links || [''],
        course_image: initialData?.course_image || '',
        modules: initialData?.modules || [],
        ...initialData
    })

    const steps = [
        { id: 1, name: 'Essentials', icon: Rocket },
        { id: 2, name: 'Targeting', icon: Target },
        { id: 3, name: 'Outcomes', icon: BookOpen },
        { id: 4, name: 'Curriculum', icon: Layout },
        { id: 5, name: 'Review', icon: CheckCircle2 }
    ]

    const nextStep = () => setStep(s => Math.min(s + 1, steps.length))
    const prevStep = () => setStep(s => Math.max(s - 1, 1))

    const handleToggleAgeGroup = (group: AgeGroup) => {
        const current = courseData.age_groups || []
        if (current.includes(group)) {
            setCourseData({ ...courseData, age_groups: current.filter(g => g !== group) })
        } else {
            setCourseData({ ...courseData, age_groups: [...current, group] })
        }
    }

    const handleOutcomeChange = (index: number, val: string) => {
        const outcomes = [...courseData.learning_outcomes]
        outcomes[index] = val
        setCourseData({ ...courseData, learning_outcomes: outcomes })
    }

    const addOutcome = () => setCourseData({ ...courseData, learning_outcomes: [...courseData.learning_outcomes, ''] })
    const removeOutcome = (index: number) => setCourseData({ ...courseData, learning_outcomes: courseData.learning_outcomes.filter((_, i) => i !== index) })

    // Curriculum Management
    const addModule = () => {
        const newModule = {
            id: crypto.randomUUID(),
            title: `Module ${courseData.modules?.length + 1 || 1}`,
            lessons: []
        }
        setCourseData({ ...courseData, modules: [...(courseData.modules || []), newModule] })
    }

    const updateModuleTitle = (moduleId: string, title: string) => {
        setCourseData({
            ...courseData,
            modules: courseData.modules.map((m: any) => m.id === moduleId ? { ...m, title } : m)
        })
    }

    const removeModule = (moduleId: string) => {
        setCourseData({ ...courseData, modules: courseData.modules.filter((m: any) => m.id !== moduleId) })
    }

    const addLesson = (moduleId: string) => {
        setCourseData({
            ...courseData,
            modules: courseData.modules.map((m: any) => {
                if (m.id === moduleId) {
                    return {
                        ...m,
                        lessons: [...(m.lessons || []), { id: crypto.randomUUID(), title: 'New Lesson', video_url: '', slide_url: '' }]
                    }
                }
                return m
            })
        })
    }

    const updateLesson = (moduleId: string, lessonId: string, updates: any) => {
        setCourseData({
            ...courseData,
            modules: courseData.modules.map((m: any) => {
                if (m.id === moduleId) {
                    return {
                        ...m,
                        lessons: m.lessons.map((l: any) => l.id === lessonId ? { ...l, ...updates } : l)
                    }
                }
                return m
            })
        })
    }

    const removeLesson = (moduleId: string, lessonId: string) => {
        setCourseData({
            ...courseData,
            modules: courseData.modules.map((m: any) => {
                if (m.id === moduleId) {
                    return {
                        ...m,
                        lessons: m.lessons.filter((l: any) => l.id !== lessonId)
                    }
                }
                return m
            })
        })
    }

    const handleSubmit = async () => {
        setIsSaving(true)
        try {
            await onSave(courseData)
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <div className="w-full max-w-5xl mx-auto space-y-12 pb-20">
            {/* Wizard Header / Tabs */}
            <div className="flex items-center justify-between px-4">
                {steps.map((s, i) => (
                    <div key={s.id} className="flex items-center flex-1 last:flex-none">
                        <button
                            onClick={() => step > s.id && setStep(s.id)}
                            disabled={step < s.id}
                            className={`flex flex-col items-center gap-3 transition-all ${step === s.id ? 'opacity-100' : 'opacity-40 hover:opacity-100'}`}
                        >
                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border-2 transition-all ${step === s.id ? 'bg-blue-600 border-blue-600 text-white shadow-xl shadow-blue-500/20 active:scale-95' : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-400'}`}>
                                <s.icon strokeWidth={1.5} className="w-6 h-6" />
                            </div>
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em]">{s.name}</span>
                        </button>
                        {i < steps.length - 1 && (
                            <div className="flex-1 mx-4 h-px bg-slate-200 dark:bg-white/10 mb-8"></div>
                        )}
                    </div>
                ))}
            </div>

            <div className="relative min-h-[600px]">
                <AnimatePresence mode="wait">
                    {step === 1 && (
                        <motion.div
                            key="step1"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="cc-glass rounded-[4rem] p-12 lg:p-16 border-none shadow-2xl bg-white/40 dark:bg-white/[0.01] space-y-12"
                        >
                            <div className="space-y-4">
                                <h2 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white">Core <span className="text-blue-600">Essentials</span></h2>
                                <p className="text-slate-500 font-light italic opacity-80">Define the identity and purpose of your course.</p>
                            </div>

                            <div className="space-y-10">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] px-2">Course Title</label>
                                    <input
                                        type="text"
                                        value={courseData.title}
                                        onChange={(e) => setCourseData({ ...courseData, title: e.target.value })}
                                        placeholder="e.g., Creative Coding with Python"
                                        className="w-full px-10 py-6 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-xl font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner"
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] px-2">Category</label>
                                        <select
                                            value={courseData.category}
                                            onChange={(e) => setCourseData({ ...courseData, category: e.target.value as CourseCategory })}
                                            className="w-full px-10 py-6 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-base font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all appearance-none cursor-pointer shadow-inner"
                                        >
                                            <option value={CourseCategory.CODING}>Coding & Dev</option>
                                            <option value={CourseCategory.AI}>Artificial Intelligence</option>
                                            <option value={CourseCategory.ROBOTICS}>Robotics</option>
                                            <option value={CourseCategory.GENERAL}>General Tech</option>
                                        </select>
                                    </div>
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] px-2">Status</label>
                                        <div className="flex items-center gap-4 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2.5rem] p-2 h-[76px]">
                                            {[CourseStatus.DRAFT, CourseStatus.PUBLISHED].map(s => (
                                                <button
                                                    key={s}
                                                    onClick={() => setCourseData({ ...courseData, status: s })}
                                                    className={`flex-1 h-full rounded-[2rem] text-[10px] font-bold uppercase tracking-widest transition-all ${courseData.status === s ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
                                                >
                                                    {s}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] px-2">Description</label>
                                    <textarea
                                        rows={6}
                                        value={courseData.description}
                                        onChange={(e) => setCourseData({ ...courseData, description: e.target.value })}
                                        placeholder="Provide a compelling overview..."
                                        className="w-full px-10 py-8 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[3rem] text-base font-light leading-relaxed outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner resize-none"
                                    />
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {step === 2 && (
                        <motion.div
                            key="step2"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="cc-glass rounded-[4rem] p-12 lg:p-16 border-none shadow-2xl bg-white/40 dark:bg-white/[0.01] space-y-12"
                        >
                            <div className="space-y-4">
                                <h2 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white">Targeting & <span className="text-blue-600">Complexity</span></h2>
                                <p className="text-slate-500 font-light italic opacity-80">Who is this for and how difficult is it?</p>
                            </div>

                            <div className="space-y-12">
                                <div className="space-y-6">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] px-2">Age Groups (Multi-select)</label>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        {Object.values(AgeGroup).map(group => (
                                            <button
                                                key={group}
                                                onClick={() => handleToggleAgeGroup(group)}
                                                className={`p-8 rounded-[2.5rem] border-2 transition-all flex flex-col items-center gap-4 text-center ${courseData.age_groups?.includes(group) ? 'bg-blue-600 border-blue-600 text-white shadow-xl shadow-blue-500/20' : 'bg-white dark:bg-white/[0.02] border-slate-100 dark:border-white/5 text-slate-400 hover:border-blue-500/40'}`}
                                            >
                                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${courseData.age_groups?.includes(group) ? 'bg-white/20' : 'bg-slate-100 dark:bg-white/5'}`}>
                                                    <Sparkles className="w-6 h-6" />
                                                </div>
                                                <span className="text-xs font-bold leading-tight">{AgeGroupLabels[group]}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-8 border-t border-slate-100 dark:border-white/5">
                                    <div className="space-y-8">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] px-2">Difficulty Level: L{courseData.difficulty_level}</label>
                                        <div className="flex items-center gap-6 px-4">
                                            <span className="text-xs font-bold text-slate-400">1</span>
                                            <input
                                                type="range"
                                                min="1" max="5" step="1"
                                                value={courseData.difficulty_level}
                                                onChange={(e) => setCourseData({ ...courseData, difficulty_level: parseInt(e.target.value) })}
                                                className="flex-1 h-2 bg-slate-100 dark:bg-white/10 rounded-full appearance-none cursor-pointer accent-blue-600"
                                            />
                                            <span className="text-xs font-bold text-blue-600">5</span>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] px-2">Duration (Weeks)</label>
                                        <input
                                            type="number"
                                            min="1"
                                            value={courseData.duration_weeks}
                                            onChange={(e) => setCourseData({ ...courseData, duration_weeks: parseInt(e.target.value) || 1 })}
                                            className="w-full px-10 py-6 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-xl font-bold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner"
                                        />
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {step === 3 && (
                        <motion.div
                            key="step3"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="cc-glass rounded-[4rem] p-12 lg:p-16 border-none shadow-2xl bg-white/40 dark:bg-white/[0.01] space-y-12"
                        >
                            <div className="flex items-center justify-between">
                                <div className="space-y-4">
                                    <h2 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white">Learning <span className="text-blue-600">Outcomes</span></h2>
                                    <p className="text-slate-500 font-light italic opacity-80">What will students achieve by the end?</p>
                                </div>
                                <button
                                    onClick={addOutcome}
                                    className="p-5 bg-blue-600 text-white rounded-2xl shadow-xl shadow-blue-500/20 active:scale-95 transition-all"
                                >
                                    <Plus strokeWidth={2.5} className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="space-y-6 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
                                {courseData.learning_outcomes.map((outcome: string, idx: number) => (
                                    <div key={idx} className="flex items-center gap-4 group">
                                        <div className="w-10 h-10 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl flex items-center justify-center font-bold text-xs shrink-0">
                                            {idx + 1}
                                        </div>
                                        <input
                                            type="text"
                                            value={outcome}
                                            onChange={(e) => handleOutcomeChange(idx, e.target.value)}
                                            placeholder="e.g., Master conditional logic"
                                            className="flex-1 px-8 py-5 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[1.5rem] text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner"
                                        />
                                        {courseData.learning_outcomes.length > 1 && (
                                            <button
                                                onClick={() => removeOutcome(idx)}
                                                className="p-3 text-slate-300 hover:text-red-500 transition-colors"
                                            >
                                                <X className="w-6 h-6" />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {step === 4 && (
                        <motion.div
                            key="step4"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="cc-glass rounded-[4rem] p-12 lg:p-16 border-none shadow-2xl bg-white/40 dark:bg-white/[0.01] space-y-12"
                        >
                            <div className="flex items-center justify-between">
                                <div className="space-y-4">
                                    <h2 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white">Curriculum <span className="text-blue-600">Architect</span></h2>
                                    <p className="text-slate-500 font-light italic opacity-80">Build your learning path: Modules & Lessons.</p>
                                </div>
                                <button
                                    onClick={addModule}
                                    className="px-8 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-bold text-[10px] uppercase tracking-widest shadow-xl transition-all active:scale-95"
                                >
                                    Add Module
                                </button>
                            </div>

                            <div className="space-y-8 max-h-[600px] overflow-y-auto pr-6 custom-scrollbar">
                                {courseData.modules?.map((mod: any, mIdx: number) => (
                                    <div key={mod.id} className="p-8 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-3xl space-y-8 relative group">
                                        <button
                                            onClick={() => removeModule(mod.id)}
                                            className="absolute top-6 right-6 p-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                                        >
                                            <X className="w-5 h-5" />
                                        </button>

                                        <div className="flex items-center gap-6">
                                            <div className="w-12 h-12 bg-slate-100 dark:bg-white/10 rounded-xl flex items-center justify-center font-black text-slate-400">
                                                {mIdx + 1}
                                            </div>
                                            <input
                                                type="text"
                                                value={mod.title}
                                                onChange={(e) => updateModuleTitle(mod.id, e.target.value)}
                                                className="flex-1 bg-transparent border-none text-xl font-bold text-slate-900 dark:text-white outline-none focus:ring-0"
                                            />
                                        </div>

                                        <div className="space-y-4 pl-12 border-l-2 border-slate-50 dark:border-white/5">
                                            {mod.lessons?.map((lesson: any, lIdx: number) => (
                                                <div key={lesson.id} className="p-6 bg-white dark:bg-white/[0.01] rounded-2xl border border-slate-100 dark:border-white/5 space-y-6">
                                                    <div className="flex items-center justify-between">
                                                        <input
                                                            type="text"
                                                            value={lesson.title}
                                                            onChange={(e) => updateLesson(mod.id, lesson.id, { title: e.target.value })}
                                                            className="bg-transparent border-none font-bold text-slate-700 dark:text-slate-200 outline-none"
                                                        />
                                                        <button
                                                            onClick={() => removeLesson(mod.id, lesson.id)}
                                                            className="p-1.5 text-slate-300 hover:text-red-500"
                                                        >
                                                            <X className="w-4 h-4" />
                                                        </button>
                                                    </div>

                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        <div className="relative">
                                                            <Video className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                                                            <input
                                                                type="url"
                                                                value={lesson.video_url}
                                                                onChange={(e) => updateLesson(mod.id, lesson.id, { video_url: e.target.value })}
                                                                placeholder="Video URL"
                                                                className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-black/20 rounded-xl text-xs outline-none"
                                                            />
                                                        </div>
                                                        <FileUploadZone
                                                            compact
                                                            label="Slides/Asset"
                                                            onUpload={(url) => updateLesson(mod.id, lesson.id, { slide_url: url })}
                                                            folder={`courses/${courseData.title}/lessons`}
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                            <button
                                                onClick={() => addLesson(mod.id)}
                                                className="w-full py-4 border-2 border-dashed border-slate-100 dark:border-white/5 rounded-2xl text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:border-blue-500/20 hover:text-blue-500 transition-all"
                                            >
                                                + Add Lesson
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {step === 5 && (
                        <motion.div
                            key="step5"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="cc-glass rounded-[4rem] p-12 lg:p-16 border-none shadow-2xl bg-white/40 dark:bg-white/[0.01] space-y-12"
                        >
                            <div className="space-y-4 text-center">
                                <h2 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white">Ready for <span className="text-blue-600">Launch?</span></h2>
                                <p className="text-slate-500 font-light italic opacity-80">Review your masterpiece before publishing.</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
                                <div className="md:col-span- product-card p-10 bg-slate-50/50 dark:bg-white/[0.01] rounded-[3.5rem] border border-slate-100 dark:border-white/5 h-full">
                                    <div className="aspect-video rounded-3xl overflow-hidden bg-slate-900 mb-8 shadow-2xl">
                                        {courseData.course_image ? (
                                            <img src={courseData.course_image} className="w-full h-full object-cover" alt="Preview" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-slate-400 bg-slate-800">
                                                <Upload className="w-12 h-12 opacity-20" />
                                            </div>
                                        )}
                                    </div>
                                    <h3 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">{courseData.title || 'Untitled Journey'}</h3>
                                    <div className="flex flex-wrap gap-2 mb-6">
                                        {courseData.age_groups?.map((g: AgeGroup) => (
                                            <span key={g} className="px-3 py-1 bg-blue-500/10 text-blue-600 text-[10px] font-bold rounded-lg uppercase tracking-widest">
                                                {AgeGroupLabels[g]}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div className="md:col-span-5 space-y-8">
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="p-6 bg-white dark:bg-white/5 rounded-[2rem] border border-slate-100 dark:border-white/5 text-center">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Modules</p>
                                            <p className="text-2xl font-bold">{courseData.modules?.length || 0}</p>
                                        </div>
                                        <div className="p-6 bg-white dark:bg-white/5 rounded-[2rem] border border-slate-100 dark:border-white/5 text-center">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Difficulty</p>
                                            <p className="text-2xl font-bold">L{courseData.difficulty_level}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between p-6 bg-emerald-500/5 rounded-3xl border border-emerald-500/10">
                                        <div>
                                            <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-1">Status</p>
                                            <p className="font-bold uppercase tracking-widest text-emerald-500">{courseData.status}</p>
                                        </div>
                                        <Activity className="w-6 h-6 text-emerald-500" />
                                    </div>

                                    <FileUploadZone
                                        label="Cover Image"
                                        onUpload={(url) => setCourseData({ ...courseData, course_image: url })}
                                        folder="courses/previews"
                                    />
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Footer Navigation */}
            <div className="cc-glass rounded-[3.5rem] p-8 lg:p-12 flex items-center justify-between gap-8 sticky bottom-10 z-[70] bg-white/80 dark:bg-slate-900/80 backdrop-blur-3xl shadow-2xl border border-white/10">
                <button
                    onClick={step === 1 ? onCancel : prevStep}
                    className="px-10 py-5 text-slate-500 hover:bg-slate-50 dark:hover:bg-white/5 rounded-[2rem] font-bold text-[11px] uppercase tracking-[0.3em] transition-all"
                >
                    {step === 1 ? 'Discard' : 'Back'}
                </button>

                <div className="flex items-center gap-6">
                    {step < steps.length ? (
                        <button
                            onClick={nextStep}
                            className="px-12 py-5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2rem] font-bold text-[11px] uppercase tracking-[0.3em] flex items-center gap-4 hover:scale-[1.02] transition-all shadow-xl active:scale-95 group"
                        >
                            Continue
                            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </button>
                    ) : (
                        <button
                            onClick={handleSubmit}
                            disabled={isSaving}
                            className="px-14 py-5 bg-blue-600 text-white rounded-[2rem] font-bold text-[11px] uppercase tracking-[0.3em] flex items-center gap-4 hover:scale-[1.02] transition-all shadow-xl shadow-blue-500/20 active:scale-95 disabled:opacity-50 group"
                        >
                            {isSaving ? 'Saving Masterpiece...' : 'Launch Course'}
                            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Rocket className="w-4 h-4 group-hover:-translate-y-1 transition-transform" />}
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}
