'use client'

import { useRouter } from 'next/navigation'
import { ArrowLeft, Sparkles } from 'lucide-react'
import CourseWizard from '@/components/instructor/CourseWizard'

export default function NewCoursePage() {
  const router = useRouter()

  const handleSave = async (courseData: any) => {
    try {
      const instructorData = localStorage.getItem('instructorData')
      if (!instructorData) throw new Error('Authentication session expired. Please sign in.')
      const { id: instructorId } = JSON.parse(instructorData)

      const response = await fetch('/api/instructor/courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('instructorToken')}`
        },
        body: JSON.stringify({ ...courseData, instructor_id: instructorId })
      })

      const data = await response.json()
      if (data.success) {
        router.push('/instructor/courses')
      } else {
        alert(data.error || 'Failed to create course.')
      }
    } catch (err: any) {
      alert(err.message || 'An error occurred.')
    }
  }

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-48 font-plus-jakarta relative overflow-hidden bg-slate-50 dark:bg-[#0B0F1A]">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[5%] right-[5%] w-[800px] h-[800px] bg-blue-500/[0.02] rounded-full blur-[140px]"></div>
        <div className="absolute bottom-[5%] left-[5%] w-[600px] h-[600px] bg-purple-500/[0.02] rounded-full blur-[140px]"></div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto space-y-12">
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

        <CourseWizard
          onSave={handleSave}
          onCancel={() => router.push('/instructor/courses')}
        />
      </div>
    </div>
  )
}
