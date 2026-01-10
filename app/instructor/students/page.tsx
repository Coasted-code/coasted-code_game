'use client'

import { useState, useEffect } from 'react'
import {
  Users,
  BookOpen,
  TrendingUp,
  Clock,
  Mail,
  MessageSquare,
  ChevronLeft,
  Sparkles,
  Layout,
  Info,
  Search,
  ArrowRight,
  Target,
  ShieldCheck,
  Activity,
  ArrowUpRight,
  ArrowLeft,
  Zap
} from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function StudentsPage() {
  const router = useRouter()
  const [stats, setStats] = useState({
    totalStudents: 124,
    activeCourses: 0,
    avgProgress: 84,
    hoursTaught: 0
  })
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    fetchStudentData()
  }, [])

  const fetchStudentData = async () => {
    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) {
        router.push('/instructor/login')
        return
      }

      const coursesResponse = await fetch('/api/instructor/courses', {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (coursesResponse.ok) {
        const coursesData = await coursesResponse.json()
        setStats(prev => ({
          ...prev,
          activeCourses: coursesData.courses?.length || 0
        }))
      }
    } catch (error) {
      console.error('Failed to fetch student data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!mounted) return null

  if (loading) {
    return (
      <div className="p-10 lg:p-16 space-y-16 animate-in fade-in duration-1000">
        <div className="h-96 bg-slate-50/50 dark:bg-white/[0.01] rounded-[3.5rem] animate-pulse border border-slate-100 dark:border-white/5 shadow-inner"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-40 bg-slate-50/50 dark:bg-white/[0.01] rounded-[2rem] animate-pulse border border-slate-100 dark:border-white/5 shadow-inner"></div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-32 space-y-20 relative overflow-hidden transition-colors duration-700 font-plus-jakarta">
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
                onClick={() => router.push('/instructor/dashboard')}
                className="p-5 bg-white/60 dark:bg-white/[0.03] hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-900 rounded-[2rem] transition-all text-slate-400 border border-slate-100 dark:border-white/5 shadow-sm active:scale-90"
              >
                <ArrowLeft strokeWidth={1.5} className="w-7 h-7" />
              </button>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.6)] animate-pulse"></div>
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-[0.4em] leading-none">Constituent Analytics</span>
                </div>
                <h1 className="text-6xl lg:text-7xl font-semibold tracking-tight text-slate-900 dark:text-white leading-none uppercase tracking-tight">Telemetry</h1>
                <p className="text-slate-500 dark:text-slate-400 text-2xl font-light leading-relaxed max-w-2xl italic opacity-80">Synchronize academic achievement markers and monitor real-time constituent velocity.</p>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="w-32 h-32 bg-slate-900 dark:bg-white rounded-[3.5rem] flex items-center justify-center border border-white/10 dark:border-black/10 shadow-2xl transition-transform hover:rotate-6 duration-1000">
                <Users strokeWidth={1} className="w-16 h-16 text-white dark:text-slate-900" />
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Stats Cluster */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {[
            { label: 'Total Enrollment', value: stats.totalStudents, icon: Users, color: 'blue' },
            { label: 'Active Clusters', value: stats.activeCourses, icon: BookOpen, color: 'purple' },
            { label: 'Avg Proficiency', value: `${stats.avgProgress}%`, icon: TrendingUp, color: 'emerald' },
            { label: 'Network Shield', value: 'Prime', icon: ShieldCheck, color: 'amber' }
          ].map((stat, i) => (
            <div key={i} className="cc-glass p-12 rounded-[3.5rem] border-none shadow-2xl group hover:scale-[1.02] transition-all duration-700 bg-white/40 dark:bg-white/[0.01] backdrop-blur-md animate-in fade-in slide-in-from-bottom-8" style={{ animationDelay: `${i * 100}ms` }}>
              <div className="flex items-center justify-between mb-12">
                <div className="w-16 h-16 bg-white dark:bg-white/[0.05] rounded-[1.5rem] flex items-center justify-center border border-slate-100 dark:border-white/5 shadow-inner transition-transform group-hover:rotate-6 duration-700">
                  <stat.icon strokeWidth={1.5} className="w-8 h-8 text-slate-400 group-hover:text-blue-500 transition-colors duration-500" />
                </div>
                <div className="flex items-center gap-3 px-4 py-1.5 bg-emerald-500/5 rounded-full border border-emerald-500/10">
                  <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest leading-none">Live</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.6)]"></div>
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] leading-none opacity-60">{stat.label}</p>
                <div className="flex items-baseline gap-2">
                  <p className="text-6xl font-semibold text-slate-900 dark:text-white tracking-tighter leading-none">{stat.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tactical Intelligence Section */}
        <div className="cc-glass rounded-[5rem] border-none shadow-2xl p-16 lg:p-32 text-center relative overflow-hidden group bg-white/40 dark:bg-white/[0.01]">
          <div className="absolute inset-0 bg-blue-600/[0.01] pointer-events-none"></div>
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-blue-500/[0.02] rounded-full blur-[140px] -translate-y-1/2"></div>

          <div className="relative z-10 max-w-5xl mx-auto space-y-16">
            <div className="relative inline-block">
              <div className="w-32 h-32 bg-slate-50/50 dark:bg-white/[0.02] rounded-[3.5rem] flex items-center justify-center mx-auto border border-slate-100 dark:border-white/5 shadow-inner group-hover:scale-110 transition-transform duration-1000">
                <Activity strokeWidth={1} className="w-16 h-16 text-slate-200 dark:text-slate-800" />
              </div>
              <div className="absolute -top-4 -right-4 p-4 bg-blue-600 rounded-[1.5rem] shadow-[0_20px_50px_rgba(37,99,235,0.4)] animate-bounce">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
            </div>

            <div className="space-y-8">
              <h2 className="text-6xl lg:text-8xl font-semibold text-slate-900 dark:text-white tracking-tighter uppercase leading-none">Pedagogical <span className="text-blue-600">Sync</span></h2>
              <p className="text-slate-500 dark:text-slate-400 text-3xl font-light leading-relaxed max-w-4xl mx-auto italic opacity-80 px-4">
                High-frequency constituent tracking, pedagogical artifact auditing, and synchronized update broadcasting via a unified command terminal.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-10 justify-center pt-8">
              <button
                onClick={() => router.push('/instructor/messages')}
                className="cc-btn-primary px-16 py-7 rounded-[2.5rem] flex items-center justify-center gap-6 shadow-2xl active:scale-95 transition-all text-[11px] font-bold uppercase tracking-[0.4em]"
              >
                <MessageSquare strokeWidth={2.5} className="w-6 h-6" />
                Initialize Ops Center
              </button>
              <button
                onClick={() => router.push('/instructor/assignments')}
                className="px-16 py-7 rounded-[2.5rem] bg-white/60 dark:bg-white/[0.03] border border-slate-100 dark:border-white/5 text-slate-900 dark:text-white transition-all font-bold text-[11px] uppercase tracking-[0.4em] active:scale-95 flex items-center justify-center gap-6 group hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-900 shadow-xl"
              >
                <Target strokeWidth={2.5} className="w-6 h-6 text-blue-500 group-hover:text-white dark:group-hover:text-slate-900 transition-colors" />
                Audit Deliverables
              </button>
            </div>
          </div>
        </div>

        {/* Global Security / Compliance Footer */}
        <div className="cc-glass p-12 lg:p-20 rounded-[4.5rem] border-none shadow-2xl flex flex-col xl:flex-row items-center gap-16 bg-blue-600/[0.03] dark:bg-white/[0.01] backdrop-blur-3xl">
          <div className="w-24 h-24 bg-slate-900 dark:bg-white rounded-[2.5rem] flex items-center justify-center border border-white/10 dark:border-black/10 min-w-[7rem] shadow-[0_30px_60px_rgba(0,0,0,0.3)] transition-transform hover:rotate-12 duration-700">
            <ShieldCheck strokeWidth={1.5} className="w-12 h-12 text-white dark:text-slate-900" />
          </div>
          <div className="flex-1 text-center xl:text-left space-y-5">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-[0.5em] leading-none mb-4 opacity-60">Integrity Architecture</h4>
            <p className="text-xl text-slate-500 dark:text-slate-400 leading-relaxed font-light italic opacity-80">
              Academic achievement markers are synchronized in real-time via secure pedagogical protocols. All constituent telemetry is encrypted and restricted to verified instructional nodes only.
            </p>
          </div>
          <button className="text-[11px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-[0.4em] flex items-center gap-6 group hover:gap-10 transition-all font-plus-jakarta">
            Registry Policy <ArrowRight strokeWidth={2.5} className="w-6 h-6 group-hover:translate-x-4 transition-transform duration-700" />
          </button>
        </div>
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
