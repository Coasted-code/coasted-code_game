'use client'

import { useState, useEffect } from 'react'
import {
  BookOpen,
  Users,
  Calendar,
  TrendingUp,
  Clock,
  Star,
  FileText,
  MessageSquare,
  Zap as Lightning,
  Video,
  BarChart3,
  ChevronRight,
  Sparkles,
  ArrowUpRight
} from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function InstructorDashboard() {
  const router = useRouter()
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalStudents: 0,
    upcomingClasses: 0,
    completionRate: 0
  })
  const [recentCourses, setRecentCourses] = useState([])
  const [upcomingSchedule, setUpcomingSchedule] = useState([])
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const timer = setTimeout(() => {
      fetchDashboardData()
    }, 300)
    return () => clearTimeout(timer)
  }, [])

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) return

      const coursesResponse = await fetch('/api/instructor/courses', {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (coursesResponse.ok) {
        const coursesData = await coursesResponse.json()
        setRecentCourses(coursesData.courses?.slice(0, 5) || [])
        setStats(prev => ({ ...prev, totalCourses: coursesData.courses?.length || 0 }))
      }

      const scheduleResponse = await fetch('/api/instructor/schedule', {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (scheduleResponse.ok) {
        const scheduleData = await scheduleResponse.json()
        const upcoming = scheduleData.schedule?.filter((event: any) =>
          new Date(event.start_time) > new Date()
        ).slice(0, 5) || []
        setUpcomingSchedule(upcoming)
        setStats(prev => ({ ...prev, upcomingClasses: upcoming.length }))
      }

      setStats(prev => ({ ...prev, totalStudents: 0, completionRate: 0 }))
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!mounted) return null

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse p-8">
        <div className="h-48 bg-gray-200 dark:bg-white/5 rounded-3xl"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-gray-200 dark:bg-white/5 rounded-2xl"></div>)}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-8 lg:p-12 space-y-12 relative overflow-hidden transition-colors duration-500">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-blue-500/10 dark:bg-blue-500/20 rounded-full blur-[120px] animate-blob transition-colors duration-700"></div>
        <div className="absolute bottom-0 left-1/4 w-[500px] h-[500px] bg-purple-500/10 dark:bg-purple-500/20 rounded-full blur-[120px] animate-blob animation-delay-2000 transition-colors duration-700"></div>
      </div>

      {/* Hero Header */}
      <div className="relative z-10 bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-10 lg:p-16 border border-gray-200 dark:border-white/10 shadow-2xl transition-all duration-500 overflow-hidden group">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:scale-110 transition-transform duration-1000"></div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-12 relative z-10">
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <span className="px-4 py-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-bold rounded-full border border-blue-500/20 uppercase tracking-[0.2em] shadow-sm">
                Operational Command
              </span>
            </div>
            <h1 className="text-5xl lg:text-7xl font-light tracking-tight text-gray-900 dark:text-white leading-[1.1]">
              Morning, <span className="font-medium text-blue-600 dark:text-blue-400 italic">Instructor</span>.
            </h1>
            <p className="text-gray-500 dark:text-slate-400 text-lg lg:text-xl font-light max-w-2xl leading-relaxed">
              Global synchronization status: <span className="text-emerald-600 dark:text-emerald-400 font-medium">Optimal</span>. All instructional arrays are performing within expected parameters.
            </p>
          </div>
          <div className="bg-white dark:bg-slate-800/40 p-1 rounded-3xl border border-gray-100 dark:border-white/5 shadow-2xl flex items-center lg:self-center">
            <div className="px-8 py-6 text-center border-r border-gray-100 dark:border-white/5">
              <p className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest mb-1">Efficiency</p>
              <p className="text-3xl font-light text-gray-900 dark:text-white">94<span className="text-blue-600 dark:text-blue-500">%</span></p>
            </div>
            <div className="px-8 py-6 text-center">
              <p className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest mb-1">Students</p>
              <p className="text-3xl font-light text-gray-900 dark:text-white">{stats.totalStudents}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Metric Grid */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { label: 'Active Courses', value: stats.totalCourses, icon: BookOpen, color: 'text-blue-500 dark:text-blue-400', bg: 'bg-blue-500/10', href: '/instructor/courses' },
          { label: 'Upcoming', value: stats.upcomingClasses, icon: Calendar, color: 'text-purple-500 dark:text-purple-400', bg: 'bg-purple-500/10', href: '/instructor/schedule' },
          { label: 'Success Rate', value: `${stats.completionRate}%`, icon: TrendingUp, color: 'text-emerald-500 dark:text-emerald-400', bg: 'bg-emerald-500/10', href: '/instructor/dashboard' },
          { label: 'Network', value: 'Live', icon: Lightning, color: 'text-amber-500 dark:text-amber-400', bg: 'bg-amber-500/10', href: '/instructor/messages' }
        ].map((stat, i) => (
          <div
            key={i}
            onClick={() => router.push(stat.href)}
            className="group bg-white/80 dark:bg-white/5 backdrop-blur-xl p-8 rounded-3xl border border-gray-200 dark:border-white/10 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 cursor-pointer flex items-center justify-between"
          >
            <div>
              <p className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-2">{stat.label}</p>
              <p className="text-4xl font-light text-gray-900 dark:text-white tracking-tighter">{stat.value}</p>
            </div>
            <div className={`p-5 ${stat.bg} rounded-2xl border border-white/5 group-hover:scale-110 transition-transform`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
          </div>
        ))}
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Rapid Actions */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-[2rem] p-8 border border-gray-200 dark:border-white/10 shadow-xl">
            <h2 className="text-xl font-light text-gray-900 dark:text-white mb-8 flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-blue-500 dark:text-blue-400" />
              Rapid Commands
            </h2>
            <div className="space-y-4">
              {[
                { label: 'New Syllabus', icon: PlusCircle, href: '/instructor/courses/new', color: 'bg-blue-600 dark:bg-blue-500' },
                { label: 'Publish Assignment', icon: FileText, href: '/instructor/assignments/new', color: 'bg-purple-600 dark:bg-purple-500' },
                { label: 'Message Broadcast', icon: MessageSquare, href: '/instructor/messages', color: 'bg-emerald-600 dark:bg-emerald-500' }
              ].map((action, i) => (
                <button
                  key={i}
                  onClick={() => router.push(action.href)}
                  className="w-full group flex items-center justify-between p-4 bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 border border-gray-100 dark:border-white/5 rounded-2xl transition-all active:scale-95"
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-3 ${action.color} text-white rounded-xl shadow-lg ring-1 ring-white/20`}>
                      <action.icon className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-medium text-gray-700 dark:text-slate-200">{action.label}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 dark:text-slate-600 group-hover:translate-x-1 transition-transform" />
                </button>
              ))}
            </div>
          </div>

          {/* System Integrity */}
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2rem] p-8 text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-1000"></div>
            <div className="relative z-10 space-y-6">
              <div className="flex items-center justify-between">
                <BarChart3 className="w-10 h-10 text-blue-200" />
                <span className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-bold uppercase tracking-widest border border-white/20">System 01</span>
              </div>
              <div>
                <h3 className="text-2xl font-light mb-2">Network Health</h3>
                <p className="text-blue-100/70 text-sm font-light leading-relaxed">Latency is currently <span className="text-white font-medium">12ms</span>. Security protocols are fully instantiated.</p>
              </div>
              <button className="w-full py-4 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-xl border border-white/20 transition-all text-sm font-medium">
                View Server Metrics
              </button>
            </div>
          </div>
        </div>

        {/* Primary Stream */}
        <div className="lg:col-span-2 space-y-12">
          {/* Active Curriculum */}
          <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-10 border border-gray-200 dark:border-white/10 shadow-xl overflow-hidden relative">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-2xl font-light text-gray-900 dark:text-white tracking-tight">Active Curriculum</h2>
                <p className="text-gray-500 dark:text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Live Subsidies</p>
              </div>
              <button onClick={() => router.push('/instructor/courses')} className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:opacity-70 flex items-center gap-2 group">
                View Universal Registry <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>
            </div>

            {recentCourses.length === 0 ? (
              <div className="py-20 text-center space-y-6">
                <div className="w-20 h-20 bg-gray-50 dark:bg-white/5 rounded-3xl flex items-center justify-center mx-auto border border-gray-100 dark:border-white/5 shadow-xl">
                  <BookOpen className="w-10 h-10 text-gray-300 dark:text-slate-700" />
                </div>
                <p className="text-gray-400 dark:text-slate-500 font-light text-lg italic">No active curriculum modules detected...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentCourses.map((course: any, i) => (
                  <div
                    key={i}
                    onClick={() => router.push(`/instructor/courses/${course.id}`)}
                    className="group flex items-center gap-6 p-6 bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 border border-gray-100 dark:border-white/5 rounded-[1.5rem] transition-all cursor-pointer shadow-sm hover:shadow-md"
                  >
                    <img
                      src={course.course_image || "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=200"}
                      alt=""
                      className="w-20 h-20 rounded-2xl object-cover ring-1 ring-gray-200 dark:ring-white/10"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[8px] font-bold rounded-full uppercase tracking-widest">{course.category}</span>
                      </div>
                      <h4 className="text-lg font-light text-gray-900 dark:text-white truncate mb-1">{course.title}</h4>
                      <div className="flex items-center gap-4 text-xs text-gray-400 dark:text-slate-500">
                        <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {course._count?.student_enrollments || 0}</span>
                        <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" /> Lv.{course.difficulty_level}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-300 dark:text-slate-700 group-hover:text-blue-500 transition-colors" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-10 border border-gray-200 dark:border-white/10 shadow-xl">
            <h2 className="text-2xl font-light text-gray-900 dark:text-white mb-10 tracking-tight">Deployment Schedule</h2>
            {upcomingSchedule.length === 0 ? (
              <div className="py-12 text-center text-gray-400 dark:text-slate-500 italic font-light">No imminent deployments synchronized.</div>
            ) : (
              <div className="space-y-6">
                {upcomingSchedule.map((event: any, i) => (
                  <div key={i} className="flex items-start gap-6 relative group">
                    <div className="flex flex-col items-center">
                      <div className={`w-3 h-3 rounded-full ${i === 0 ? 'bg-blue-500' : 'bg-gray-300 dark:bg-slate-700'} ring-4 ring-blue-500/10 dark:ring-blue-500/5`}></div>
                      {i !== upcomingSchedule.length - 1 && <div className="w-px h-20 bg-gray-100 dark:bg-white/5 mt-2"></div>}
                    </div>
                    <div className="flex-1 bg-gray-50 dark:bg-white/5 p-6 rounded-3xl border border-gray-100 dark:border-white/5 group-hover:border-blue-500/20 group-hover:bg-gray-100 dark:group-hover:bg-white/10 transition-all">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">{new Date(event.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        <span className="text-[10px] text-gray-400 dark:text-slate-600 font-mono">ID-{event.id.slice(0, 4)}</span>
                      </div>
                      <h4 className="text-gray-900 dark:text-white font-medium text-sm mb-1">{event.title}</h4>
                      <p className="text-gray-500 dark:text-slate-500 text-xs font-light">{event.description || 'No additional metadata provided.'}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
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

function PlusCircle(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M8 12h8" />
      <path d="M12 8v8" />
    </svg>
  )
}
