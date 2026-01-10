'use client'

import { useState, useEffect } from 'react'
import { Users, BookOpen, TrendingUp, Clock, Mail, MessageSquare, ChevronLeft, Sparkles, Layout, Info, Search } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function StudentsPage() {
  const router = useRouter()
  const [stats, setStats] = useState({
    totalStudents: 0,
    activeCourses: 0,
    avgProgress: 0,
    hoursTaught: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStudentData()
  }, [])

  const fetchStudentData = async () => {
    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) {
        router.push('/instructor/login')
        return
      }

      // Fetch courses to get student count
      const coursesResponse = await fetch('/api/instructor/courses', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-slate-400 font-light">Loading student base...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-8 space-y-8 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
      </div>

      {/* Header */}
      <div className="relative z-10 space-y-4">
        <button
          onClick={() => router.push('/instructor/dashboard')}
          className="group flex items-center text-slate-400 hover:text-white transition-colors text-sm font-light"
        >
          <ChevronLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Dashboard / Students
        </button>

        <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-8 border border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div>
              <div className="flex items-center gap-4 mb-3">
                <span className="px-3 py-1 bg-purple-500/10 text-purple-400 text-[10px] font-bold rounded-full border border-purple-500/20 uppercase tracking-widest">
                  Constituent Base
                </span>
              </div>
              <h1 className="text-4xl font-light tracking-tight text-white mb-2">Student Intelligence</h1>
              <p className="text-slate-400 text-lg font-light max-w-2xl">Monitor academic trajectory and engagement metrics across your curriculum.</p>
            </div>
            <div className="hidden md:block">
              <div className="w-20 h-20 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-xl shadow-purple-900/40 ring-1 ring-white/10">
                <Users className="w-10 h-10 text-white" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Students', value: stats.totalStudents, icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
          { label: 'Active Courses', value: stats.activeCourses, icon: BookOpen, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
          { label: 'Avg. Progress', value: `${stats.avgProgress}%`, icon: TrendingUp, color: 'text-purple-400', bg: 'bg-purple-500/10' },
          { label: 'Sync Status', value: 'Live', icon: Layout, color: 'text-amber-400', bg: 'bg-amber-500/10' }
        ].map((stat, i) => (
          <div key={i} className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 shadow-xl group hover:bg-white/10 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{stat.label}</p>
                <p className="text-3xl font-light text-white">{stat.value}</p>
              </div>
              <div className={`p-4 ${stat.bg} rounded-xl border border-white/5 group-hover:scale-110 transition-transform`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Management Area */}
      <div className="relative z-10 bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 p-12 text-center shadow-2xl overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px] -translate-y-1/2"></div>

        <div className="relative z-10">
          <div className="w-24 h-24 bg-gradient-to-br from-slate-700 to-slate-800 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-white/10 shadow-2xl">
            <Users className="w-12 h-12 text-slate-400" />
          </div>
          <h2 className="text-3xl font-light text-white mb-4">Constituent Management Protocol</h2>
          <p className="text-slate-400 text-lg font-light mb-12 max-w-2xl mx-auto leading-relaxed">
            Initialize direct student interventions, audit academic progress, or broadcast curriculum updates from your command center.
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <button
              onClick={() => router.push('/instructor/messages')}
              className="flex items-center justify-center px-10 py-5 bg-blue-600 text-white rounded-2xl hover:bg-blue-500 transition-all duration-300 shadow-lg shadow-blue-900/40 font-medium border border-blue-400/20"
            >
              <MessageSquare className="w-5 h-5 mr-3" />
              Initialize Communications
            </button>
            <button
              onClick={() => router.push('/instructor/assignments')}
              className="flex items-center justify-center px-10 py-5 bg-white/5 border border-white/10 text-white rounded-2xl hover:bg-white/10 transition-all font-medium backdrop-blur-sm"
            >
              <BookOpen className="w-5 h-5 mr-3 text-purple-400" />
              Manage Deliverables
            </button>
          </div>
        </div>
      </div>

      <div className="relative z-10 p-6 bg-blue-600/5 rounded-2xl border border-blue-500/10 backdrop-blur-sm flex items-start gap-4">
        <div className="p-2 bg-blue-500/20 rounded-lg shrink-0">
          <Info className="w-5 h-5 text-blue-400" />
        </div>
        <div>
          <h4 className="text-sm font-medium text-blue-300 mb-1">Privacy & Data Policy</h4>
          <p className="text-xs text-slate-500 leading-relaxed font-light">
            Student metrics are updated in real-time as they interact with course materials. Academic data is encrypted and only accessible to verified instructional staff.
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob { animation: blob 15s infinite; }
        .animation-delay-2000 { animation-delay: 3s; }
      `}</style>
    </div>
  )
}
