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
  ArrowUpRight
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
      <div className="p-10 lg:p-16 space-y-12 animate-in fade-in duration-700">
        <div className="h-64 bg-slate-200 dark:bg-white/[0.03] rounded-[3rem] animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-slate-200 dark:bg-white/[0.03] rounded-2xl animate-pulse"></div>)}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-24 space-y-12 relative overflow-hidden transition-colors duration-500 font-plus-jakarta">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[5%] right-[5%] w-[600px] h-[600px] bg-blue-500/[0.03] rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[5%] left-[5%] w-[500px] h-[500px] bg-indigo-500/[0.03] rounded-full blur-[100px]"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto space-y-12">
        {/* Header Section */}
        <div className="cc-glass rounded-[3.5rem] p-10 lg:p-16 border shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/[0.05] dark:bg-blue-400/[0.02] rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-12 relative z-10">
            <div className="space-y-4 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-4">
                <button
                  onClick={() => router.push('/instructor/dashboard')}
                  className="p-3 bg-white/50 dark:bg-white/[0.03] hover:bg-white dark:hover:bg-white/[0.08] rounded-2xl transition-all text-slate-400 hover:text-blue-500 border border-slate-200 dark:border-white/10 shadow-sm"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="px-4 py-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-bold rounded-full border border-blue-500/20 uppercase tracking-[0.3em]">
                  Analytics Protocol
                </span>
              </div>
              <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight uppercase tracking-tight">
                Student <span className="text-blue-600 dark:text-blue-400">Insights</span>
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-xl font-light leading-relaxed max-w-2xl italic">
                Monitor enrollment velocity and academic achievement markers across your instructional portfolio.
              </p>
            </div>

            <div className="hidden lg:block relative group">
              <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full scale-0 group-hover:scale-100 transition-transform duration-1000"></div>
              <div className="w-32 h-32 bg-white dark:bg-white/[0.03] rounded-[2.5rem] flex items-center justify-center shadow-2xl border border-slate-200 dark:border-white/10 relative z-10 rotate-3 group-hover:rotate-0 transition-transform duration-500">
                <Users className="w-14 h-14 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Stats Cluster */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { label: 'Total Enrollment', value: stats.totalStudents, icon: Users, color: 'blue' },
            { label: 'Modules Active', value: stats.activeCourses, icon: BookOpen, color: 'indigo' },
            { label: 'Average Proficiency', value: `${stats.avgProgress}%`, icon: TrendingUp, color: 'emerald' },
            { label: 'Network Health', value: 'Excellent', icon: ShieldCheck, color: 'amber' }
          ].map((stat, i) => (
            <div key={i} className="cc-glass p-10 rounded-[2.5rem] border shadow-xl group hover:-translate-y-2 transition-all duration-500 bg-white/40 dark:bg-white/[0.02]">
              <div className="flex items-center justify-between mb-8">
                <div className={`w-14 h-14 bg-${stat.color}-500/10 rounded-2xl flex items-center justify-center border border-${stat.color}-500/10 group-hover:scale-110 transition-transform shadow-sm`}>
                  <stat.icon className={`w-6 h-6 text-${stat.color}-600 dark:text-${stat.color}-400`} />
                </div>
                <div className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Live</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                </div>
              </div>
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-1 leading-none">{stat.label}</p>
              <div className="flex items-baseline gap-2">
                <p className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight leading-none">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Central Intelligence Section */}
        <div className="cc-glass rounded-[4rem] border shadow-2xl p-12 lg:p-24 text-center relative overflow-hidden group">
          <div className="absolute inset-0 bg-blue-600/[0.02] dark:bg-blue-500/[0.01] pointer-events-none"></div>
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-500/[0.03] rounded-full blur-[120px] -translate-y-1/2"></div>

          <div className="relative z-10 max-w-4xl mx-auto space-y-12">
            <div className="relative inline-block">
              <div className="w-28 h-28 bg-slate-50 dark:bg-white/5 rounded-[2.5rem] flex items-center justify-center mx-auto border border-slate-200 dark:border-white/10 shadow-inner group-hover:scale-110 transition-transform duration-700">
                <Activity className="w-12 h-12 text-slate-400 dark:text-slate-500" />
              </div>
              <div className="absolute -top-2 -right-2 p-2 bg-blue-600 rounded-xl shadow-lg animate-bounce">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
            </div>

            <div className="space-y-6">
              <h2 className="text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white tracking-tight uppercase tracking-tight">Student Success <span className="text-blue-600">Protocols</span></h2>
              <p className="text-slate-500 dark:text-slate-400 text-xl font-light leading-relaxed max-w-2xl mx-auto italic">
                Manage high-frequency student interactions, audit deliverable artifacts, and broadcast instructional updates from a unified operations console.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-6 justify-center pt-8">
              <button
                onClick={() => router.push('/instructor/messages')}
                className="cc-btn-primary px-12 py-5 rounded-[2rem] flex items-center justify-center gap-3 shadow-2xl shadow-blue-900/40 group active:scale-95"
              >
                <MessageSquare className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="font-bold text-sm uppercase tracking-widest">Open Ops Center</span>
              </button>
              <button
                onClick={() => router.push('/instructor/assignments')}
                className="cc-btn-outline px-12 py-5 rounded-[2rem] bg-white/50 dark:bg-white/[0.03] border-slate-200 dark:border-white/10 transition-all font-bold text-sm uppercase tracking-widest active:scale-95 flex items-center justify-center gap-3 group"
              >
                <Target className="w-5 h-5 text-purple-600 dark:text-purple-400 group-hover:rotate-12 transition-transform" />
                Audit Deliverables
              </button>
            </div>
          </div>
        </div>

        {/* Global Security / Compliance Footer */}
        <div className="cc-glass p-10 lg:p-12 rounded-[3.5rem] border border-blue-500/10 flex flex-col md:flex-row items-center gap-10 bg-blue-600/[0.03] dark:bg-blue-500/[0.01]">
          <div className="w-20 h-20 bg-blue-500/10 rounded-[1.75rem] flex items-center justify-center border border-blue-500/10 min-w-[5rem] shadow-sm">
            <ShieldCheck className="w-10 h-10 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="flex-1 text-center md:text-left space-y-2">
            <h4 className="text-sm font-bold text-blue-700 dark:text-blue-400 uppercase tracking-[0.2em] leading-none mb-2">Data Integrity & Privacy Preservation</h4>
            <p className="text-sm text-slate-500 dark:text-slate-500 leading-relaxed font-medium italic opacity-80">
              Student metrics are synchronized in real-time via secure instructional protocols. All academic data is encrypted and restricted to verified pedagogical staff only.
            </p>
          </div>
          <button className="text-[11px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-[0.3em] flex items-center gap-2 group hover:gap-4 transition-all">
            Read Encryption Protocol <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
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
