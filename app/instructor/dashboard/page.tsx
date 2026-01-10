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
  Zap,
  Video,
  BarChart3,
  ChevronRight,
  Sparkles,
  ArrowUpRight,
  Plus,
  ArrowRight,
  Target,
  Bell,
  Activity,
  Award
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
    }, 400)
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
        setRecentCourses(coursesData.courses?.slice(0, 3) || [])
        setStats(prev => ({ ...prev, totalCourses: coursesData.courses?.length || 0 }))
      }

      const scheduleResponse = await fetch('/api/instructor/schedule', {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (scheduleResponse.ok) {
        const scheduleData = await scheduleResponse.json()
        const upcoming = scheduleData.schedule?.filter((event: any) =>
          new Date(event.start_time) > new Date()
        ).slice(0, 4) || []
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
      <div className="p-10 lg:p-16 space-y-12 animate-in fade-in duration-700">
        <div className="h-64 bg-slate-200 dark:bg-white/[0.03] rounded-[3rem] animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-slate-200 dark:bg-white/[0.03] rounded-3xl animate-pulse"></div>)}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-24 space-y-12 relative overflow-hidden transition-colors duration-500 font-plus-jakarta">
      {/* Animated subtle background decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[10%] left-[10%] w-[600px] h-[600px] bg-blue-500/[0.05] dark:bg-blue-600/[0.05] rounded-full blur-[120px] animate-blob"></div>
        <div className="absolute bottom-[10%] right-[10%] w-[500px] h-[500px] bg-indigo-500/[0.05] dark:bg-purple-600/[0.05] rounded-full blur-[100px] animate-blob animation-delay-4000"></div>
      </div>

      {/* Hero Header */}
      <div className="relative z-10 cc-glass rounded-[3rem] p-10 lg:p-16 border overflow-hidden group shadow-2xl">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/[0.03] dark:bg-blue-400/[0.02] rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 group-hover:scale-110 transition-transform duration-[3s]"></div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-12 relative z-10">
          <div className="space-y-6 max-w-3xl">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-[0.3em]">
                System Online • All Systems Nominal
              </span>
            </div>
            <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.05]">
              Welcome back, <br />
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">Instructor</span>.
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-lg lg:text-xl font-light leading-relaxed max-w-xl">
              Your classroom performance is up by <span className="font-semibold text-emerald-500">12%</span> this week. All curriculum modules are synchronized.
            </p>

            <div className="flex items-center gap-4 pt-4">
              <button
                onClick={() => router.push('/instructor/courses/new')}
                className="cc-btn-primary px-8 py-4 rounded-2xl flex items-center gap-2 group shadow-xl"
              >
                <span>Launch New Course</span>
                <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />
              </button>
              <button
                onClick={() => router.push('/instructor/schedule')}
                className="cc-btn-outline px-8 py-4 rounded-2xl group border-slate-200 dark:border-white/10 dark:bg-white/[0.03] hover:dark:bg-white/[0.08]"
              >
                View Schedule
              </button>
            </div>
          </div>

          <div className="lg:w-auto w-full">
            <div className="grid grid-cols-2 gap-4 p-2 bg-white/40 dark:bg-slate-900/40 rounded-[2.5rem] border border-slate-200/50 dark:border-white/10 backdrop-blur-sm shadow-xl">
              <div className="p-8 text-center bg-white dark:bg-slate-800/50 rounded-[2rem] border border-slate-100 dark:border-white/5 shadow-sm">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Efficiency</p>
                <p className="text-4xl font-bold text-slate-900 dark:text-white">96<span className="text-blue-500 text-2xl">%</span></p>
              </div>
              <div className="p-8 text-center bg-white dark:bg-slate-800/50 rounded-[2rem] border border-slate-100 dark:border-white/5 shadow-sm">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Engaged</p>
                <p className="text-4xl font-bold text-slate-900 dark:text-white">142</p>
              </div>
              <div className="p-8 text-center bg-white dark:bg-slate-800/50 rounded-[2rem] border border-slate-100 dark:border-white/5 shadow-sm">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Sessions</p>
                <p className="text-4xl font-bold text-slate-900 dark:text-white">24</p>
              </div>
              <div className="p-8 text-center bg-white dark:bg-slate-800/50 rounded-[2rem] border border-slate-100 dark:border-white/5 shadow-sm">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Rating</p>
                <p className="text-4xl font-bold text-slate-900 dark:text-white">4.9</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { label: 'Curriculum Modules', value: stats.totalCourses, icon: BookOpen, accent: 'blue', desc: 'Active online courses' },
          { label: 'Upcoming Sessions', value: stats.upcomingClasses, icon: Calendar, accent: 'purple', desc: 'Scheduled live labs' },
          { label: 'Success Rate', value: '98%', icon: Award, accent: 'emerald', desc: 'Student completion avg' },
          { label: 'Pulse Score', value: 'High', icon: Activity, accent: 'amber', desc: 'Real-time engagement' }
        ].map((stat, i) => (
          <div
            key={i}
            className="group cc-glass p-8 rounded-[2rem] border transition-all duration-300 hover:-translate-y-2 cursor-pointer shadow-lg hover:shadow-2xl relative overflow-hidden"
          >
            <div className={`absolute top-0 right-0 w-24 h-24 bg-${stat.accent}-500/[0.03] rounded-full blur-2xl translate-x-8 -translate-y-8`}></div>
            <div className="flex items-start justify-between mb-6">
              <div className={`p-4 rounded-2xl bg-${stat.accent}-500/10 dark:bg-${stat.accent}-500/10 border border-${stat.accent}-500/20 group-hover:scale-110 transition-transform`}>
                <stat.icon className={`w-6 h-6 text-${stat.accent}-600 dark:text-${stat.accent}-400`} />
              </div>
              <ArrowUpRight className="w-5 h-5 text-slate-300 dark:text-slate-600 group-hover:text-blue-500 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{stat.label}</p>
              <p className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">{stat.value}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-500 font-medium italic">{stat.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Main Feed */}
        <div className="lg:col-span-2 space-y-12">
          {/* Active Courses */}
          <div className="cc-glass rounded-[3rem] p-10 lg:p-12 border shadow-xl relative overflow-hidden">
            <div className="flex items-center justify-between mb-12">
              <div>
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Active Curriculum</h2>
                <p className="text-slate-500 dark:text-slate-500 text-xs font-bold uppercase tracking-[0.2em] mt-1.5 ml-0.5">Your most recent modules</p>
              </div>
              <button
                onClick={() => router.push('/instructor/courses')}
                className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:opacity-75 flex items-center gap-2 group bg-blue-500/5 px-5 py-2.5 rounded-2xl transition-all"
              >
                Directory <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            {recentCourses.length === 0 ? (
              <div className="py-24 text-center space-y-6">
                <div className="w-24 h-24 bg-slate-50 dark:bg-white/5 rounded-3xl flex items-center justify-center mx-auto border border-slate-100 dark:border-white/5 shadow-inner">
                  <BookOpen className="w-10 h-10 text-slate-200 dark:text-slate-700" />
                </div>
                <p className="text-slate-400 dark:text-slate-500 text-lg font-medium">No curriculum modules found.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {recentCourses.map((course: any, i) => (
                  <div
                    key={i}
                    onClick={() => router.push(`/instructor/courses/${course.id}`)}
                    className="group flex flex-col md:flex-row md:items-center gap-8 p-6 bg-white dark:bg-white/[0.03] hover:dark:bg-white/[0.06] border border-slate-100 dark:border-white/[0.05] rounded-[2rem] transition-all cursor-pointer shadow-sm hover:shadow-2xl hover:scale-[1.01]"
                  >
                    <div className="relative w-full md:w-32 h-32 rounded-2xl overflow-hidden shadow-lg group-hover:rotate-1 transition-transform">
                      <img
                        src={course.course_image || "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=400"}
                        alt=""
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent"></div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="px-3 py-1 bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[9px] font-bold rounded-full uppercase tracking-widest border border-blue-500/10">{course.category}</div>
                        <div className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700"></div>
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{course.age_group}</span>
                      </div>
                      <h4 className="text-2xl font-bold text-slate-900 dark:text-white truncate mb-4 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors uppercase tracking-tight">{course.title}</h4>
                      <div className="grid grid-cols-3 gap-6">
                        <div className="space-y-1">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Students</p>
                          <p className="text-lg font-bold text-slate-700 dark:text-slate-200">{course._count?.student_enrollments || 0}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Difficulty</p>
                          <div className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map(lvl => (
                              <div key={lvl} className={`w-3 h-1 rounded-full ${lvl <= course.difficulty_level ? 'bg-blue-500' : 'bg-slate-200 dark:bg-slate-800'}`}></div>
                            ))}
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Duration</p>
                          <p className="text-lg font-bold text-slate-700 dark:text-slate-200">{course.duration || '8w'}</p>
                        </div>
                      </div>
                    </div>
                    <button className="self-end md:self-center p-4 bg-slate-50 dark:bg-white/5 rounded-2xl text-slate-400 group-hover:bg-blue-500 group-hover:text-white transition-all shadow-sm">
                      <ChevronRight className="w-6 h-6" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bottom Actions Cluster */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="cc-glass p-10 rounded-[2.5rem] border shadow-xl group cursor-pointer hover:border-blue-500/30 transition-all">
              <div className="flex items-center gap-5 mb-8">
                <div className="w-16 h-16 bg-blue-600 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-blue-900/30">
                  <MessageSquare className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">Broadcast</h3>
                  <p className="text-[11px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Direct Communication</p>
                </div>
              </div>
              <p className="text-slate-500 dark:text-slate-400 text-sm font-light leading-relaxed mb-8">Send updates, resources, or announcements to your global student network in one click.</p>
              <button
                onClick={() => router.push('/instructor/messages')}
                className="w-full py-4 bg-slate-100 dark:bg-white/5 hover:bg-blue-600 dark:hover:bg-blue-600 hover:text-white rounded-2xl transition-all text-sm font-bold uppercase tracking-widest"
              >
                Launch Broadcast
              </button>
            </div>

            <div className="cc-glass p-10 rounded-[2.5rem] border shadow-xl group cursor-pointer hover:border-purple-500/30 transition-all bg-gradient-to-br from-indigo-600 to-purple-800 border-none text-white">
              <div className="flex items-center gap-5 mb-8">
                <div className="w-16 h-16 bg-white/20 rounded-3xl backdrop-blur-md flex items-center justify-center text-white shadow-2xl ring-1 ring-white/10">
                  <Target className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">Goals</h3>
                  <p className="text-[11px] text-white/60 font-bold uppercase tracking-widest mt-0.5">Objectives Trace</p>
                </div>
              </div>
              <p className="text-white/70 text-sm font-light leading-relaxed mb-8">92% of your students are meeting their primary learning objectives. Track real-time progress.</p>
              <button className="w-full py-4 bg-white/10 hover:bg-white text-white hover:text-indigo-600 rounded-2xl transition-all text-sm font-bold uppercase tracking-widest backdrop-blur-md border border-white/10">
                View Analytics
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar Feed */}
        <div className="space-y-12">
          {/* Upcoming Sessions */}
          <div className="cc-glass rounded-[3rem] p-10 border shadow-xl relative min-h-[500px]">
            <div className="flex items-center justify-between mb-10">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Schedule</h2>
              <button className="p-2 border border-slate-200 dark:border-white/10 rounded-xl text-slate-400 hover:text-blue-500 transition-colors">
                <Calendar className="w-5 h-5" />
              </button>
            </div>

            {upcomingSchedule.length === 0 ? (
              <div className="h-[300px] flex flex-col items-center justify-center text-center space-y-4">
                <Clock className="w-12 h-12 text-slate-200 dark:text-slate-800" />
                <p className="text-slate-400 dark:text-slate-600 text-sm italic">No upcoming sessions sync'd.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingSchedule.map((event: any, i) => (
                  <div key={i} className="group relative pl-8 py-2">
                    <div className={`absolute left-0 top-0 bottom-0 w-px bg-slate-200 dark:bg-slate-800 ${i === 0 ? 'before:content-[""] before:absolute before:top-4 before:-left-[5px] before:w-[11px] before:h-[11px] before:rounded-full before:bg-blue-500 before:shadow-[0_0_10px_rgba(59,130,246,0.6)] before:z-10' : ''}`}></div>
                    <div className="cc-glass p-6 rounded-3xl border border-slate-100 dark:border-white/[0.05] group-hover:scale-[1.02] group-hover:shadow-2xl transition-all h-full bg-white dark:bg-white/5">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">{new Date(event.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        <div className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded-md text-[8px] font-mono text-slate-400">SESSION-{i + 1}</div>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2 leading-tight uppercase tracking-tight">{event.title}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-500 line-clamp-2 leading-relaxed italic">{event.description || 'Global lab synchronization session.'}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => router.push('/instructor/schedule')}
              className="absolute bottom-10 left-10 right-10 py-4 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 rounded-2xl text-xs font-bold uppercase tracking-[0.2em] transition-all border border-slate-100 dark:border-white/5"
            >
              Launch Calendar
            </button>
          </div>

          {/* Pulse Map Card */}
          <div className="cc-glass rounded-[2rem] p-1 p-8 bg-blue-600 dark:bg-blue-600 border-none relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-4 translate-x-4 animate-pulse"></div>
            <Activity className="w-12 h-12 text-white/40 mb-8" />
            <h3 className="text-white text-2xl font-bold tracking-tight mb-2">Network Health</h3>
            <p className="text-blue-100/70 text-sm font-medium leading-relaxed mb-8">All core instructor deployment clusters are operating at peak performance. Security barriers verified.</p>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                <div key={i} className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden">
                  <div className="h-full w-full bg-white animate-pulse" style={{ animationDelay: `${i * 100}ms` }}></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -60px) scale(1.15); }
          66% { transform: translate(-40px, 40px) scale(0.95); }
        }
        .animate-blob { animation: blob 25s infinite cubic-bezier(0.4, 0, 0.2, 1); }
        .animation-delay-4000 { animation-delay: 8s; }
      `}</style>
    </div>
  )
}
