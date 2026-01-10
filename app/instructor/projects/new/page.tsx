'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Code,
  ChevronLeft,
  Save,
  Sparkles,
  Layout,
  Target,
  Clock,
  BarChart3,
  Info,
  Calendar,
  Zap,
  ShieldCheck,
  BrainCircuit,
  Settings,
  ArrowRight
} from 'lucide-react'

export default function NewProjectPage() {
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
        setError(data.error || 'Failed to create project registry.')
      }
    } catch (error) {
      console.error('Failed to create project:', error)
      setError('Connection protocol error. Please re-validate.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!mounted) return null

  const Label = ({ children }: { children: React.ReactNode }) => (
    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] ml-1 mb-2 block">
      {children}
    </label>
  )

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-32 space-y-12 relative overflow-hidden transition-colors duration-500 font-plus-jakarta">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[5%] right-[5%] w-[600px] h-[600px] bg-blue-500/[0.03] rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[5%] left-[5%] w-[500px] h-[500px] bg-indigo-500/[0.03] rounded-full blur-[100px]"></div>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto space-y-12">
        {/* Header Section */}
        <div className="cc-glass rounded-[3rem] p-10 lg:p-16 border shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/[0.05] dark:bg-blue-400/[0.02] rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-10 relative z-10">
            <div className="flex items-center gap-8">
              <button
                onClick={() => router.push('/instructor/projects')}
                className="p-4 bg-white/50 dark:bg-white/[0.03] hover:bg-white dark:hover:bg-white/[0.08] rounded-[1.5rem] transition-all text-slate-400 hover:text-blue-500 border border-slate-200 dark:border-white/10 shadow-sm"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em]">Module Initialization</span>
                </div>
                <h1 className="text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white uppercase tracking-tight">Create <span className="text-blue-600">Project</span></h1>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="cc-glass bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 p-8 rounded-[2.5rem] flex items-center gap-4 animate-in slide-in-from-top-4 duration-500">
            <Info className="w-6 h-6" />
            <p className="font-bold uppercase tracking-widest text-[11px]">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Form Body */}
          <div className="lg:col-span-8 space-y-12">
            {/* Section 1: Spec Data */}
            <div className="cc-glass rounded-[3.5rem] p-12 lg:p-16 border shadow-2xl space-y-16">
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 bg-blue-600 text-white rounded-[1.5rem] flex items-center justify-center shadow-lg shadow-blue-900/20">
                  <BrainCircuit className="w-7 h-7" />
                </div>
                <h3 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight uppercase tracking-tight">Technical Specs</h3>
              </div>

              <div className="space-y-10">
                <div className="space-y-3">
                  <Label>Project Identifier</Label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="cc-input w-full px-8 py-5 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl text-lg font-bold"
                    placeholder="e.g. Neural Network Foundation..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-3">
                    <Label>Target Demographic</Label>
                    <select
                      value={formData.age_group}
                      onChange={(e) => setFormData({ ...formData, age_group: e.target.value })}
                      className="cc-input w-full px-8 py-5 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl text-lg font-bold cursor-pointer appearance-none"
                    >
                      <option value="6-9">Ages 6-9</option>
                      <option value="10-13">Ages 10-13</option>
                      <option value="14-17">Ages 14-17</option>
                    </select>
                  </div>
                  <div className="space-y-3">
                    <Label>Difficulty Gradient</Label>
                    <select
                      value={formData.difficulty_level}
                      onChange={(e) => setFormData({ ...formData, difficulty_level: parseInt(e.target.value) })}
                      className="cc-input w-full px-8 py-5 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl text-lg font-bold cursor-pointer appearance-none"
                    >
                      {[1, 2, 3, 4, 5].map(lv => <option key={lv} value={lv}>Level {lv}</option>)}
                    </select>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label>Technical Abstract</Label>
                  <textarea
                    required
                    rows={5}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="cc-input w-full px-8 py-6 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-[2.5rem] text-lg font-light leading-relaxed resize-none italic"
                    placeholder="Provide a high-level operational summary of the project engineering goals..."
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Instructions */}
            <div className="cc-glass rounded-[3.5rem] p-12 lg:p-16 border shadow-2xl space-y-12">
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 bg-slate-50 dark:bg-white/[0.03] rounded-[1.5rem] flex items-center justify-center border border-slate-200 dark:border-white/10">
                  <Zap className="w-7 h-7 text-blue-500" />
                </div>
                <h3 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight uppercase tracking-tight">Implementation Protocol</h3>
              </div>
              <div className="space-y-3">
                <Label>Step-by-Step Directives</Label>
                <textarea
                  required
                  rows={10}
                  value={formData.instructions}
                  onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                  className="cc-input w-full px-8 py-6 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-[3rem] text-lg font-light leading-relaxed resize-none"
                  placeholder="Document the specific technical requirements students must fulfill for successful registry..."
                />
              </div>
            </div>
          </div>

          {/* Sidebar: Logistics */}
          <div className="lg:col-span-4 space-y-12">
            <div className="cc-glass rounded-[3rem] p-10 border shadow-2xl space-y-12 h-fit sticky top-12">
              <div className="flex items-center gap-5">
                <div className="w-12 h-12 bg-indigo-500/10 rounded-2xl flex items-center justify-center border border-indigo-500/10">
                  <Settings className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white uppercase tracking-tight leading-none">Logistics</h3>
              </div>

              <div className="space-y-8">
                <div className="space-y-3">
                  <Label>Audit Deadline</Label>
                  <div className="relative">
                    <Calendar className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="date"
                      required
                      value={formData.due_date}
                      onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                      className="cc-input w-full pl-14 pr-8 py-5 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label>Execution Window (Mins)</Label>
                  <div className="relative">
                    <Clock className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="number"
                      value={formData.estimated_time}
                      onChange={(e) => setFormData({ ...formData, estimated_time: e.target.value })}
                      className="cc-input w-full pl-14 pr-8 py-5 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl font-bold"
                      placeholder="120"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label>Maximum Yield (XP)</Label>
                  <div className="relative">
                    <Target className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="number"
                      value={formData.max_score}
                      onChange={(e) => setFormData({ ...formData, max_score: parseInt(e.target.value) || 100 })}
                      className="cc-input w-full pl-14 pr-8 py-5 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl font-bold"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-8 space-y-4">
                <div className="cc-glass p-8 rounded-3xl border border-blue-500/10 bg-blue-500/[0.03] space-y-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-blue-500" />
                    <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Integrity Check</span>
                  </div>
                  <p className="text-[10px] font-medium text-slate-400 italic">Project will be deployed to the distributed student matrix upon registry commit.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Footer */}
          <div className="fixed bottom-0 left-0 right-0 p-8 lg:px-12 bg-white/80 dark:bg-[#0B0F1A]/80 backdrop-blur-2xl border-t border-slate-200 dark:border-white/[0.05] z-[90]">
            <div className="max-w-6xl mx-auto flex items-center justify-between">
              <div className="hidden md:flex items-center gap-4">
                <div className="w-10 h-10 bg-slate-100 dark:bg-white/[0.05] rounded-xl flex items-center justify-center">
                  <Layout className="w-5 h-5 text-slate-400" />
                </div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest leading-none">Staging Environment Ready</p>
              </div>
              <div className="flex items-center gap-6 w-full md:w-auto">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="flex-1 md:flex-none px-10 py-5 bg-white/50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 text-slate-400 hover:text-red-500 rounded-2xl transition-all font-bold text-[11px] uppercase tracking-widest active:scale-95"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 md:flex-none px-12 py-5 cc-btn-primary rounded-2xl shadow-2xl shadow-blue-900/30 disabled:opacity-50 transition-all font-bold text-[11px] uppercase tracking-widest active:scale-95 flex items-center justify-center gap-3 group"
                >
                  <span>{isSubmitting ? 'Syncing...' : 'Commit Registry'}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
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
      `}</style>
    </div>
  )
}
