'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { FileText, ArrowLeft, Save, Sparkles, Layout, Info, Clock, Target, Calendar } from 'lucide-react'

export default function NewAssignmentPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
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
  }, [])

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
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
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
        setError(data.error || 'Failed to create assignment')
      }
    } catch (error) {
      console.error('Failed to create assignment:', error)
      setError('Network error. Please verify parameters.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-gray-900 dark:text-slate-100 p-8 lg:p-12 space-y-12 relative overflow-hidden transition-colors duration-500">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 dark:bg-blue-500/20 rounded-full blur-3xl animate-blob"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/10 dark:bg-purple-500/20 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto space-y-12">
        {/* Header */}
        <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-10 border border-gray-200 dark:border-white/10 relative overflow-hidden shadow-2xl transition-all">
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
            <button
              onClick={() => router.push('/instructor/assignments')}
              className="p-3 hover:bg-gray-100 dark:hover:bg-white/10 rounded-2xl transition-all text-gray-500 dark:text-slate-400 group border border-gray-200 dark:border-white/5"
            >
              <ArrowLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
            </button>
            <div>
              <h1 className="text-4xl lg:text-5xl font-light tracking-tight text-gray-900 dark:text-white">Initialize Deliverable Task</h1>
              <p className="text-gray-500 dark:text-slate-400 text-lg font-light mt-1">Configure assessment parameters for student evaluation.</p>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-200 px-6 py-4 rounded-[1.5rem] backdrop-blur-sm flex items-center gap-3">
            <Info className="w-5 h-5" />
            <p className="font-medium">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-12 pb-24">
          <div className="bg-white/80 dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] p-10 lg:p-12 border border-gray-200 dark:border-white/10 shadow-xl space-y-12">
            <div className="space-y-10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-amber-600 dark:bg-amber-500 text-white rounded-[1.25rem] flex items-center justify-center font-bold shadow-lg shadow-amber-900/20">1</div>
                <h2 className="text-2xl font-light text-gray-900 dark:text-white">Deliverable Identity</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="md:col-span-2 space-y-3">
                  <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Assignment Identifier</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-6 py-5 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 transition-all font-light"
                    placeholder="e.g., Orbital Mechanics Simulation"
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Demographic Focus</label>
                  <select
                    value={formData.age_group}
                    onChange={(e) => setFormData({ ...formData, age_group: e.target.value })}
                    className="w-full px-6 py-5 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer font-light appearance-none text-gray-900 dark:text-white"
                  >
                    <option value="6-9">Ages 6-9</option>
                    <option value="10-13">Ages 10-13</option>
                    <option value="14-17">Ages 14-17</option>
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Complexity Gradient</label>
                  <select
                    value={formData.difficulty_level}
                    onChange={(e) => setFormData({ ...formData, difficulty_level: parseInt(e.target.value) })}
                    className="w-full px-6 py-5 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer font-light appearance-none text-gray-900 dark:text-white"
                  >
                    {[1, 2, 3, 4, 5].map(lv => <option key={lv} value={lv}>Level {lv}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Executive Summary</label>
                <textarea
                  required
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-6 py-5 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 transition-all resize-none font-light leading-relaxed"
                  placeholder="Provide a high-level overview of the assessment objective..."
                />
              </div>
            </div>

            <div className="space-y-10 pt-10 border-t border-gray-100 dark:border-white/5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-600 dark:bg-blue-500 text-white rounded-[1.25rem] flex items-center justify-center font-bold shadow-lg shadow-blue-900/20">2</div>
                <h2 className="text-2xl font-light text-gray-900 dark:text-white">Execution Parameters</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Temporal Deadline</label>
                  <input
                    type="date"
                    required
                    value={formData.due_date}
                    onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                    className="w-full px-6 py-5 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all font-light text-gray-900 dark:text-white"
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Estimated Duration (Mins)</label>
                  <input
                    type="number"
                    value={formData.estimated_time}
                    onChange={(e) => setFormData({ ...formData, estimated_time: e.target.value })}
                    className="w-full px-6 py-5 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all font-light text-gray-900 dark:text-white"
                    placeholder="e.g., 45"
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Success Point Ceiling</label>
                  <input
                    type="number"
                    value={formData.max_score}
                    onChange={(e) => setFormData({ ...formData, max_score: parseInt(e.target.value) || 100 })}
                    className="w-full px-6 py-5 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all font-light text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Detailed Instructional Array</label>
                <textarea
                  required
                  rows={6}
                  value={formData.instructions}
                  onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                  className="w-full px-6 py-5 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 transition-all resize-none font-light leading-relaxed"
                  placeholder="Declare step-by-step execution requirements for the student..."
                />
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex flex-col sm:flex-row justify-end gap-6 pt-12 border-t border-gray-200 dark:border-white/10">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-10 py-5 bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-500 dark:text-slate-300 rounded-[1.5rem] hover:bg-gray-50 dark:hover:bg-white/10 transition-all font-medium"
            >
              Abort Initialize
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-12 py-5 bg-blue-600 text-white rounded-[1.5rem] hover:bg-blue-500 shadow-2xl shadow-blue-900/40 disabled:opacity-50 transition-all font-medium flex items-center gap-3 active:scale-95 border border-blue-400/20"
            >
              {isSubmitting ? 'Synchronizing...' : 'Commit Deliverable to Registry'}
              <Save className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob { animation: blob 20s infinite; }
        .animation-delay-2000 { animation-delay: 4s; }
      `}</style>
    </div>
  )
}
