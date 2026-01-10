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
  ArrowRight,
  Plus,
  ArrowLeft,
  Activity,
  Cpu,
  Monitor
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
        setError(data.error || 'Failed to initialize project registry.')
      }
    } catch (error) {
      console.error('Failed to create project:', error)
      setError('Connection protocol error. Please re-validate.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!mounted) return null

  const InputWrapper = ({ label, children, tip }: { label: string, children: React.ReactNode, tip?: string }) => (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-2">
        <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] leading-none">{label}</label>
        {tip && <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest opacity-40">{tip}</span>}
      </div>
      {children}
    </div>
  )

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-40 space-y-20 relative overflow-hidden transition-colors duration-700 font-plus-jakarta">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[5%] right-[5%] w-[800px] h-[800px] bg-blue-500/[0.02] rounded-full blur-[140px]"></div>
        <div className="absolute bottom-[5%] left-[5%] w-[600px] h-[600px] bg-purple-500/[0.02] rounded-full blur-[140px]"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto space-y-20">
        {/* Header Section */}
        <div className="cc-glass rounded-[4rem] p-12 lg:p-20 border-none shadow-2xl relative overflow-hidden group bg-white/40 dark:bg-white/[0.01]">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/[0.02] dark:bg-blue-400/[0.01] rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-16 relative z-10">
            <div className="flex items-center gap-12">
              <button
                onClick={() => router.push('/instructor/projects')}
                className="p-5 bg-white/60 dark:bg-white/[0.03] hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-900 rounded-[2rem] transition-all text-slate-400 border border-slate-100 dark:border-white/5 shadow-sm active:scale-90"
              >
                <ArrowLeft strokeWidth={1.5} className="w-7 h-7" />
              </button>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.6)] animate-pulse"></div>
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-[0.4em] leading-none">Initialization Sequence</span>
                </div>
                <h1 className="text-6xl lg:text-7xl font-semibold tracking-tight text-slate-900 dark:text-white leading-none uppercase tracking-tight">New Logic Node</h1>
                <p className="text-slate-500 dark:text-slate-400 text-2xl font-light leading-relaxed max-w-2xl italic opacity-80">Configure technical specifications and implementation directives for a new engineering task.</p>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="w-32 h-32 bg-slate-900 dark:bg-white rounded-[3.5rem] flex items-center justify-center border border-white/10 dark:border-black/10 shadow-2xl transition-transform hover:rotate-6 duration-1000">
                <BrainCircuit strokeWidth={1} className="w-16 h-16 text-white dark:text-slate-900" />
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="cc-glass p-8 lg:p-10 rounded-[3rem] border border-red-500/10 flex items-center gap-8 bg-red-600/[0.03] animate-in slide-in-from-top-4 duration-500">
            <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center border border-red-500/10">
              <Info strokeWidth={1.5} className="w-8 h-8 text-red-500" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-red-600 uppercase tracking-widest leading-none">Registry Error</h4>
              <p className="text-lg font-light text-slate-600 dark:text-slate-400 italic">{error}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          <div className="lg:col-span-8 space-y-16">
            {/* Section 1: Spec Data */}
            <div className="cc-glass rounded-[4rem] p-12 lg:p-20 border-none shadow-2xl space-y-16 bg-white/40 dark:bg-white/[0.01]">
              <div className="flex items-center gap-8">
                <div className="w-16 h-16 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2rem] flex items-center justify-center border border-white/10 dark:border-black/10 shadow-2xl transition-transform hover:rotate-6 duration-700">
                  <Cpu strokeWidth={1.5} className="w-8 h-8" />
                </div>
                <h3 className="text-4xl font-semibold text-slate-900 dark:text-white tracking-tight uppercase leading-none">Technical Spec</h3>
              </div>

              <div className="space-y-12">
                <InputWrapper label="Project Identifier" tip="Public Label">
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-12 py-8 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2.5rem] text-3xl font-semibold outline-none focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:opacity-20 shadow-inner"
                    placeholder="e.g. Logic Core Expansion..."
                  />
                </InputWrapper>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <InputWrapper label="Cluster Demographic" tip="Target Audience">
                    <select
                      value={formData.age_group}
                      onChange={(e) => setFormData({ ...formData, age_group: e.target.value })}
                      className="w-full px-12 py-7 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-xl font-semibold outline-none focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none cursor-pointer"
                    >
                      <option value="6-9">Ages 6 - 9</option>
                      <option value="10-13">Ages 10 - 13</option>
                      <option value="14-17">Ages 14 - 17</option>
                    </select>
                  </InputWrapper>
                  <InputWrapper label="Complexity Matrix" tip="Project Level">
                    <select
                      value={formData.difficulty_level}
                      onChange={(e) => setFormData({ ...formData, difficulty_level: parseInt(e.target.value) })}
                      className="w-full px-12 py-7 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-xl font-semibold outline-none focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none cursor-pointer"
                    >
                      {[1, 2, 3, 4, 5].map(lv => <option key={lv} value={lv}>Complexity {lv}</option>)}
                    </select>
                  </InputWrapper>
                </div>

                <InputWrapper label="Technical Abstract" tip="High-level Summary">
                  <textarea
                    required
                    rows={4}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-12 py-10 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[3.5rem] text-2xl font-light leading-relaxed outline-none focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:italic shadow-inner resize-none opacity-80"
                    placeholder="Declare primary engineering goals..."
                  />
                </InputWrapper>
              </div>
            </div>

            {/* Section 2: Instructions */}
            <div className="cc-glass rounded-[4rem] p-12 lg:p-20 border-none shadow-2xl space-y-16 bg-white/40 dark:bg-white/[0.01]">
              <div className="flex items-center gap-8">
                <div className="w-16 h-16 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2rem] flex items-center justify-center border border-white/10 dark:border-black/10 shadow-2xl transition-transform hover:rotate-6 duration-700">
                  <Layout strokeWidth={1.5} className="w-8 h-8" />
                </div>
                <h3 className="text-4xl font-semibold text-slate-900 dark:text-white tracking-tight uppercase leading-none">Engineering Directives</h3>
              </div>

              <InputWrapper label="Step-by-Step Logic" tip="Implementation Code">
                <textarea
                  required
                  rows={10}
                  value={formData.instructions}
                  onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                  className="w-full px-12 py-10 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[4rem] text-xl font-light leading-relaxed outline-none focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:italic shadow-inner resize-none opacity-80"
                  placeholder="Configure granular implementation steps for the engineering cluster..."
                />
              </InputWrapper>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-16">
            {/* Sidebar: Logistics */}
            <div className="cc-glass rounded-[4rem] p-12 border-none shadow-2xl space-y-16 h-fit sticky top-12 bg-white/40 dark:bg-white/[0.01] backdrop-blur-2xl">
              <div className="space-y-1.5 px-2">
                <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] leading-none opacity-60">Logistics Hub</p>
                <h4 className="text-xl font-semibold text-slate-900 dark:text-white uppercase tracking-tight">Node Meta</h4>
              </div>

              <div className="space-y-12">
                <InputWrapper label="Audit Deadline" tip="Target Horizon">
                  <div className="relative">
                    <Calendar strokeWidth={1.5} className="absolute left-8 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400" />
                    <input
                      type="date"
                      required
                      value={formData.due_date}
                      onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                      className="w-full pl-22 pr-10 py-7 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2.5rem] text-lg font-bold outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                    />
                  </div>
                </InputWrapper>

                <InputWrapper label="Execution Time" tip="Mins">
                  <div className="relative">
                    <Clock strokeWidth={1.5} className="absolute left-8 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400" />
                    <input
                      type="number"
                      value={formData.estimated_time}
                      onChange={(e) => setFormData({ ...formData, estimated_time: e.target.value })}
                      className="w-full pl-22 pr-10 py-7 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2.5rem] text-lg font-bold outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-mono"
                      placeholder="00"
                    />
                  </div>
                </InputWrapper>

                <InputWrapper label="Success Ceiling" tip="Max Reward">
                  <div className="relative">
                    <Zap strokeWidth={1.5} className="absolute left-8 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400" />
                    <input
                      type="number"
                      value={formData.max_score}
                      onChange={(e) => setFormData({ ...formData, max_score: parseInt(e.target.value) || 100 })}
                      className="w-full pl-22 pr-10 py-7 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2.5rem] text-lg font-bold outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-mono"
                    />
                  </div>
                </InputWrapper>
              </div>

              <div className="p-8 bg-blue-600/[0.03] dark:bg-white/[0.02] rounded-[2.5rem] border border-blue-500/10 space-y-4">
                <div className="flex items-center gap-4 text-blue-600 dark:text-blue-400">
                  <ShieldCheck strokeWidth={1.5} className="w-6 h-6" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Registry Shield</span>
                </div>
                <p className="text-[13px] text-slate-500 font-light italic leading-relaxed">
                  Project configuration is cryptographically signed before registry commitment.
                </p>
              </div>
            </div>
          </div>

          {/* Sticky Persistent Control Bar */}
          <div className="fixed bottom-10 left-0 right-0 p-8 lg:px-12 bg-white/80 dark:bg-[#0B0F1A]/80 backdrop-blur-3xl border-t border-slate-200 dark:border-white/10 z-[90]">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-12">
              <div className="hidden md:flex items-center gap-6">
                <div className="w-14 h-14 rounded-2xl bg-slate-50 dark:bg-white/[0.05] flex items-center justify-center border border-slate-200 dark:border-white/10 shadow-inner">
                  <Activity strokeWidth={1.5} className="w-7 h-7 text-slate-400" />
                </div>
                <div>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Node Status</p>
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-tight">Registry Staging</p>
                </div>
              </div>

              <div className="flex-1 md:flex-none flex items-center gap-8">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="px-10 py-6 bg-white dark:bg-white/[0.05] text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/10 rounded-[2rem] hover:bg-slate-900 hover:text-white transition-all font-bold text-[11px] uppercase tracking-[0.3em] active:scale-95 shadow-sm"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 md:flex-none px-16 py-6 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2rem] hover:scale-[1.02] shadow-2xl disabled:opacity-50 transition-all font-bold text-[11px] uppercase tracking-[0.3em] flex items-center justify-center gap-4 active:scale-95 group"
                >
                  <span>{isSubmitting ? 'Syncing...' : 'Commit Registry'}</span>
                  <Save strokeWidth={2} className="w-5 h-5 group-hover:rotate-12 transition-transform duration-500" />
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
        .animate-blob { animation: blob 15s infinite; }
      `}</style>
    </div>
  )
}
