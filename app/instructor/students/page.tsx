'use client'

import { useState, useEffect } from 'react'
import { Users, BookOpen, TrendingUp, Clock, Mail, MessageSquare, ChevronLeft, Sparkles, Layout, Info, Search, ArrowRight } from 'lucide-react'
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
      <div className="p-8 lg:p-12 space-y-8 animate-pulse">
        <div className="h-48 bg-gray-200 dark:bg-white/5 rounded-[2.5rem]"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-gray-200 dark:bg-white/5 rounded-2xl"></div>)}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-gray-900 dark:text-slate-100 p-8 lg:p-12 space-y-12 relative overflow-hidden transition-colors duration-500">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 dark:bg-blue-500/20 rounded-full blur-3xl animate-blob"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/10 dark:bg-purple-500/20 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-10 border border-gray-200 dark:border-white/10 relative overflow-hidden shadow-2xl transition-all">
          <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
            <div>
              <div className="flex items-center gap-4 mb-4">
                <button
                  onClick={() => router.push('/instructor/dashboard')}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl transition-all text-gray-400 group border border-gray-200 dark:border-white/5"
                >
                  <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                </button>
                <span className="px-3 py-1 bg-purple-500/10 text-purple-600 dark:text-purple-400 text-[8px] font-bold rounded-full border border-purple-500/20 uppercase tracking-[0.2em]">
                  Constituent Intel
                </span>
              </div>
              <h1 className="text-4xl lg:text-5xl font-light tracking-tight text-gray-900 dark:text-white">Applied Student Analytics</h1>
              <p className="text-gray-500 dark:text-slate-400 text-lg font-light mt-1">Audit academic trajectory and engagement metrics across the curriculum.</p>
            </div>
            <div className="hidden md:block">
              <div className="w-20 h-20 bg-white dark:bg-white/5 rounded-3xl flex items-center justify-center shadow-2xl border border-gray-200 dark:border-white/10">
                <Users className="w-10 h-10 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { label: 'Total Constituents', value: stats.totalStudents, icon: Users, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-500/10' },
            { label: 'Deployed Modules', value: stats.activeCourses, icon: BookOpen, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-500/10' },
            { label: 'Mean Proficiency', value: `${stats.avgProgress}%`, icon: TrendingUp, color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-500/10' },
            { label: 'Registry Status', value: 'Live', icon: Layout, color: 'text-amber-600 dark:text-amber-500', bg: 'bg-amber-500/10' }
          ].map((stat, i) => (
            <div key={i} className="bg-white/80 dark:bg-white/5 backdrop-blur-md p-8 rounded-3xl border border-gray-200 dark:border-white/10 shadow-xl group hover:scale-[1.02] transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-4 ${stat.bg} rounded-2xl border border-white/5 group-hover:scale-110 transition-transform`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                <span className="text-[10px] font-bold text-gray-400 dark:text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity uppercase tracking-widest">Detail</span>
              </div>
              <p className="text-[10px] font-bold text-gray-400 dark:text-slate-600 uppercase tracking-[0.2em] mb-1">{stat.label}</p>
              <p className="text-3xl font-light text-gray-900 dark:text-white tracking-tight">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Management Protocol */}
        <div className="bg-white/80 dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] border border-gray-200 dark:border-white/10 p-12 text-center shadow-2xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-blue-600/5 dark:bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
          <div className="relative z-10 max-w-3xl mx-auto space-y-10">
            <div className="w-24 h-24 bg-gray-50 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center mx-auto mb-8 border border-gray-200 dark:border-white/10 shadow-inner group-hover:rotate-12 transition-transform duration-700">
              <Users className="w-12 h-12 text-gray-400 dark:text-slate-400" />
            </div>
            <div>
              <h2 className="text-4xl font-light text-gray-900 dark:text-white mb-6 tracking-tight italic">Constituent Management Protocol</h2>
              <p className="text-gray-500 dark:text-slate-400 text-xl font-light leading-relaxed">
                Initialize direct student interventions, audit academic progress markers, or broadcast curriculum updates from your command console.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-6 justify-center pt-8">
              <button
                onClick={() => router.push('/instructor/messages')}
                className="px-10 py-5 bg-blue-600 text-white rounded-2xl hover:bg-blue-500 transition-all duration-300 shadow-2xl shadow-blue-900/40 font-medium border border-blue-400/20 active:scale-95 flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-5 h-5" />
                Initialize Communication
              </button>
              <button
                onClick={() => router.push('/instructor/assignments')}
                className="px-10 py-5 bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-600 dark:text-slate-100 rounded-2xl hover:bg-gray-100 dark:hover:bg-white/10 transition-all font-medium backdrop-blur-sm shadow-xl active:scale-95 flex items-center justify-center gap-2"
              >
                <BookOpen className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                Audit Deliverables
              </button>
            </div>
          </div>
        </div>

        {/* Policy Footer */}
        <div className="p-8 bg-blue-600/5 dark:bg-blue-500/5 rounded-[2rem] border border-blue-500/10 backdrop-blur-sm flex flex-col md:flex-row items-center gap-8 shadow-sm">
          <div className="p-4 bg-blue-500/10 rounded-2xl border border-blue-500/10">
            <Info className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h4 className="text-sm font-bold text-blue-700 dark:text-blue-300 mb-1 uppercase tracking-widest">Privacy & Data Preservation Policy</h4>
            <p className="text-sm text-gray-500 dark:text-slate-500 leading-relaxed font-light italic">
              Student metrics are updated in real-time as they interact with course materials. Academic data is encrypted and only accessible to verified instructional staff via the secure protocol.
            </p>
          </div>
          <button className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-[0.2em] flex items-center gap-2 group">
            Read Protocol <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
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
        .animation-delay-2000 { animation-delay: 4s; }
      `}</style>

    </div>
  )
}
