'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, BookOpen, Save, Loader2, Sparkles, Layout } from 'lucide-react'
import { AgeGroup, AgeGroupLabels, CourseCategory, CourseStatus } from '@/lib/types/course'
import FileUploadZone from '@/components/instructor/FileUploadZone'

export default function NewCoursePage() {
  const router = useRouter()
  const [isSaving, setIsSaving] = useState(false)
  
  // Initialize state with guaranteed defaults needed for student portal visibility
  const [courseData, setCourseData] = useState({
    title: '',
    description: '',
    category: CourseCategory.CODING,
    age_groups: [] as AgeGroup[], 
    difficulty_level: 1,
    status: CourseStatus.PUBLISHED, // CRITCAL: Default to PUBLISHED
    duration_weeks: 4,
    course_image: ''
  })

  const [errorMsg, setErrorMsg] = useState('')

  const handleToggleAgeGroup = (group: AgeGroup) => {
    const current = courseData.age_groups
    if (current.includes(group)) {
      setCourseData({ ...courseData, age_groups: current.filter(g => g !== group) })
    } else {
      setCourseData({ ...courseData, age_groups: [...current, group] })
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    
    // Validation
    if (!courseData.title.trim()) {
      setErrorMsg('Course title is required.')
      return
    }
    if (courseData.age_groups.length === 0) {
      setErrorMsg('Please select at least one target age group.')
      return
    }

    setIsSaving(true)
    try {
      const instructorData = localStorage.getItem('instructorData')
      if (!instructorData) throw new Error('Authentication session expired. Please sign in.')
      const { id: instructorId } = JSON.parse(instructorData)

      const payload = { 
        ...courseData, 
        instructor_id: instructorId,
        // Ensure status mapping correctly applies to legacy and new backend logic
        is_published: courseData.status === CourseStatus.PUBLISHED
      }

      console.log('Publishing course payload:', payload)

      const response = await fetch('/api/instructor/courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('instructorToken')}`
        },
        body: JSON.stringify(payload)
      })

      const data = await response.json()
      if (data.success) {
        router.push('/instructor/courses')
      } else {
        setErrorMsg(data.error || data.details || 'Failed to create course.')
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-48 font-plus-jakarta relative overflow-hidden bg-slate-50 dark:bg-[#0B0F1A]">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[5%] right-[5%] w-[800px] h-[800px] bg-blue-500/[0.02] rounded-full blur-[140px]"></div>
        <div className="absolute bottom-[5%] left-[5%] w-[600px] h-[600px] bg-purple-500/[0.02] rounded-full blur-[140px]"></div>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto space-y-12">
        <header className="flex items-center justify-between mb-8">
          <button
            onClick={() => router.push('/instructor/courses')}
            className="p-4 bg-white dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-white/10 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all shadow-sm group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          </button>

          <div className="text-right">
            <div className="flex items-center gap-2 justify-end text-blue-600 mb-1">
              <Sparkles className="w-4 h-4 animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Course Architect</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Design New Course</h1>
          </div>
        </header>

        <form onSubmit={handleSave} className="cc-glass rounded-[4rem] p-12 lg:p-16 border-none shadow-2xl bg-white/40 dark:bg-white/[0.01] space-y-16">
            
            {errorMsg && (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm font-semibold rounded-2xl border border-red-100 dark:border-red-900/50 flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                {errorMsg}
              </div>
            )}

            {/* Course Details */}
            <div className="space-y-12">
                <div className="space-y-4">
                    <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-4">
                      <BookOpen className="w-8 h-8 text-blue-600" />
                      Course <span className="text-blue-600">Details</span>
                    </h2>
                    <p className="text-slate-500 font-light italic opacity-80">Define the core identity of this course.</p>
                </div>

                <div className="space-y-8">
                    <div className="space-y-4">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] px-2">Course Title <span className="text-red-500">*</span></label>
                        <input
                            type="text"
                            value={courseData.title}
                            onChange={(e) => setCourseData({ ...courseData, title: e.target.value })}
                            placeholder="e.g., Creative Coding with Python"
                            className="w-full px-8 py-5 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-lg font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] px-2">Category</label>
                            <select
                                value={courseData.category}
                                onChange={(e) => setCourseData({ ...courseData, category: e.target.value as CourseCategory })}
                                className="w-full px-8 py-5 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all appearance-none cursor-pointer shadow-inner"
                            >
                                <option value={CourseCategory.CODING}>Coding & Dev</option>
                                <option value={CourseCategory.AI}>Artificial Intelligence</option>
                                <option value={CourseCategory.ROBOTICS}>Robotics</option>
                                <option value={CourseCategory.GENERAL}>General Tech</option>
                            </select>
                        </div>
                        <div className="space-y-4">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] px-2">Initial Status</label>
                            <div className="flex items-center gap-3 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2.5rem] p-2 h-[64px]">
                                {[CourseStatus.DRAFT, CourseStatus.PUBLISHED].map(s => (
                                    <button
                                        key={s}
                                        type="button"
                                        onClick={() => setCourseData({ ...courseData, status: s })}
                                        className={`flex-1 h-full rounded-[2rem] text-[10px] font-bold uppercase tracking-widest transition-all ${courseData.status === s ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' : 'text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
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
                            rows={4}
                            value={courseData.description}
                            onChange={(e) => setCourseData({ ...courseData, description: e.target.value })}
                            placeholder="Provide a compelling overview..."
                            className="w-full px-8 py-6 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-sm font-light leading-relaxed outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner resize-none"
                        />
                    </div>
                </div>
            </div>

            <hr className="border-slate-100 dark:border-white/5" />

            {/* Targeting & Settings */}
            <div className="space-y-12">
                <div className="space-y-4">
                    <h3 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-4">
                      <Layout className="w-8 h-8 text-blue-600" />
                      Targeting & <span className="text-blue-600">Settings</span>
                    </h3>
                </div>

                <div className="space-y-6">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] px-2 flex items-center justify-between">
                      <span>Age Groups (Multi-select) <span className="text-red-500">*</span></span>
                      <span className="text-[9px] text-blue-500 normal-case tracking-normal font-medium bg-blue-50 dark:bg-blue-900/20 px-3 py-1 rounded-full">Required for student visiblity</span>
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {Object.values(AgeGroup).map(group => (
                            <button
                                key={group}
                                type="button"
                                onClick={() => handleToggleAgeGroup(group)}
                                className={`p-5 rounded-[2rem] border-2 transition-all flex flex-col items-center justify-center gap-3 text-center ${courseData.age_groups?.includes(group) ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/20' : 'bg-white dark:bg-white/[0.02] border-slate-100 dark:border-white/5 text-slate-400 hover:border-blue-500/40'}`}
                            >
                                <Sparkles className={`w-5 h-5 ${courseData.age_groups?.includes(group) ? 'text-white' : 'text-slate-300'}`} />
                                <span className="text-xs font-bold leading-tight">{AgeGroupLabels[group]}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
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
                            className="w-full px-8 py-5 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-lg font-bold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner"
                        />
                    </div>
                </div>

                <div className="space-y-4 pt-6">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] px-2">Course Cover Image</label>
                    <FileUploadZone
                        label="Upload Cover Image"
                        onUpload={(url) => setCourseData({ ...courseData, course_image: url })}
                        folder="courses/previews"
                    />
                    {courseData.course_image && (
                      <div className="h-48 w-full rounded-[2rem] overflow-hidden mt-4 border border-slate-100 dark:border-white/5 relative">
                        <img src={courseData.course_image} alt="Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                        <span className="absolute bottom-4 left-4 text-white text-xs font-bold bg-black/50 px-3 py-1 rounded-lg backdrop-blur-sm">Image Preview</span>
                      </div>
                    )}
                </div>
            </div>

            <div className="pt-10 flex items-center justify-end gap-6 border-t border-slate-100 dark:border-white/5">
                <button
                    type="button"
                    onClick={() => router.push('/instructor/courses')}
                    className="px-8 py-4 text-slate-500 hover:bg-slate-50 dark:hover:bg-white/5 rounded-[1.5rem] font-bold text-xs uppercase tracking-widest transition-all"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={isSaving}
                    className="px-10 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[1.5rem] font-bold text-xs uppercase tracking-widest flex items-center gap-3 hover:scale-[1.02] transition-all shadow-xl active:scale-95 disabled:opacity-50"
                >
                    {isSaving ? 'Creating Course...' : 'Create & Publish'}
                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                </button>
            </div>
        </form>
      </div>
    </div>
  )
}
