'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Code, ArrowLeft, Save, Sparkles, Layout, Target, Clock, BarChart3, Info } from 'lucide-react'

export default function NewProjectPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    instructions: '',
    age_group: '6-9',
    difficulty_level: 1,
    estimated_time: '',
    due_date: '',
    max_score: 100,
    rubric: ''
  })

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

      const dueDateISO = formData.due_date
        ? new Date(formData.due_date).toISOString()
        : null

      const response = await fetch('/api/instructor/projects', {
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
        router.push('/instructor/projects')
      } else {
        setError(data.error || 'Failed to create project')
      }
    } catch (error) {
      console.error('Failed to create project:', error)
      setError('Network error. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-8 space-y-8 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob animation-delay-4000"></div>
      </div>

      {/* Header */}
      <div className="relative z-10 space-y-4">
        <button
          onClick={() => router.push('/instructor/projects')}
          className="group flex items-center text-slate-400 hover:text-white transition-colors text-sm font-light"
        >
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Projects
        </button>

        <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-8 border border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div>
              <div className="flex items-center gap-4 mb-3">
                <span className="px-3 py-1 bg-purple-500/10 text-purple-400 text-xs font-medium rounded-full border border-purple-500/20 uppercase tracking-widest">
                  New Project
                </span>
              </div>
              <h1 className="text-4xl font-light tracking-tight text-white mb-2">Create Masterpiece</h1>
              <p className="text-slate-400 text-lg font-light max-w-2xl">Design a comprehensive project to challenge and inspire your students.</p>
            </div>
            <div className="hidden md:block">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-900/20 ring-1 ring-white/10">
                <Code className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form Area */}
      <form onSubmit={handleSubmit} className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Core Details */}
          <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden shadow-xl">
            <div className="px-8 py-6 border-b border-white/5 bg-white/5 flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 rounded-lg border border-blue-500/20">
                <Layout className="w-5 h-5 text-blue-400" />
              </div>
              <h2 className="text-xl font-light text-white">Project Identity</h2>
            </div>

            <div className="p-8 space-y-6">
              {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-200 px-5 py-4 rounded-xl backdrop-blur-sm animate-shake">
                  <p className="font-medium text-red-100 flex items-center gap-2">
                    <Info className="w-4 h-4" /> Error
                  </p>
                  <p className="text-sm mt-1">{error}</p>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase tracking-widest mb-3">
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white transition-all font-light"
                  placeholder="e.g. Build a Galactic Weather Station"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase tracking-widest mb-3">
                  Abstract / Summary
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white transition-all resize-none font-light leading-relaxed"
                  placeholder="Briefly describe the project's vision and core mechanics..."
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase tracking-widest mb-3">
                  Execution Guide *
                </label>
                <textarea
                  rows={10}
                  required
                  value={formData.instructions}
                  onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                  className="w-full px-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white transition-all resize-none font-mono text-sm leading-relaxed"
                  placeholder="Provide systematic, detailed instructions for students. Master the art of clarity..."
                />
              </div>
            </div>
          </div>
        </div>

        {/* Configuration Sidebar */}
        <div className="space-y-8">
          <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-white/5 bg-white/5 flex items-center gap-3">
              <Target className="w-5 h-5 text-emerald-400" />
              <h3 className="text-lg font-light text-white">Targeting</h3>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <label className="block text-xs text-slate-500 uppercase tracking-widest mb-2">Age Bracket</label>
                <select
                  required
                  value={formData.age_group}
                  onChange={(e) => setFormData({ ...formData, age_group: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-xl text-white transition-all font-light appearance-none"
                >
                  <option value="6-9">Elementary (6-9)</option>
                  <option value="10-13">Middle (10-13)</option>
                  <option value="14-17">Senior (14-17)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-500 uppercase tracking-widest mb-2">Complexity Level</label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={formData.difficulty_level}
                    onChange={(e) => setFormData({ ...formData, difficulty_level: parseInt(e.target.value) })}
                    className="flex-1 accent-purple-500"
                  />
                  <span className="text-lg font-mono text-purple-400 w-8 text-center">{formData.difficulty_level}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-white/5 bg-white/5 flex items-center gap-3">
              <Clock className="w-5 h-5 text-amber-400" />
              <h3 className="text-lg font-light text-white">Timeline & Credit</h3>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <label className="block text-xs text-slate-500 uppercase tracking-widest mb-2">Est. Duration (Min)</label>
                <input
                  type="number"
                  min="1"
                  value={formData.estimated_time}
                  onChange={(e) => setFormData({ ...formData, estimated_time: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-xl text-white font-light"
                  placeholder="e.g. 120"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-500 uppercase tracking-widest mb-2">Deadline</label>
                <input
                  type="datetime-local"
                  value={formData.due_date}
                  onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-xl text-white font-light [color-scheme:dark]"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-500 uppercase tracking-widest mb-2">Max Credits</label>
                <input
                  type="number"
                  min="1"
                  value={formData.max_score}
                  onChange={(e) => setFormData({ ...formData, max_score: parseInt(e.target.value) || 100 })}
                  className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-xl text-white font-light"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 space-y-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-purple-600 text-white rounded-2xl hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-medium flex items-center justify-center gap-3 shadow-lg shadow-purple-900/40 border border-purple-400/20"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Propagating...</span>
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span>Launch Project</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => router.push('/instructor/projects')}
              className="w-full py-4 bg-white/5 border border-white/10 text-slate-400 rounded-2xl hover:bg-white/10 hover:text-white transition-all duration-200 font-light"
            >
              Cancel Draft
            </button>
          </div>

          <div className="p-6 bg-purple-600/5 rounded-2xl border border-purple-500/10 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-1.5 bg-purple-500/20 rounded-lg">
                <Sparkles className="w-4 h-4 text-purple-400" />
              </div>
              <h4 className="text-sm font-medium text-purple-300">Pro Tip</h4>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-light">
              Include specific boilerplate or API keys in the execution guide to help students get started faster.
            </p>
          </div>
        </div>
      </form>

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob { animation: blob 15s infinite; }
        .animation-delay-2000 { animation-delay: 3s; }
        .animation-delay-4000 { animation-delay: 6s; }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }
        .animate-shake { animation: shake 0.2s ease-in-out 0s 2; }
      `}</style>
    </div>
  )
}
