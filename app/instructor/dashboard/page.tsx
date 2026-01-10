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
  Award,
  ShieldCheck,
  Monitor,
  Cpu,
  ArrowLeft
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
        {/* Header Hero Section */}
        <div className="cc-glass rounded-[4rem] p-12 lg:p-24 border-none shadow-2xl relative overflow-hidden group bg-white/40 dark:bg-white/[0.01]">
          <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-blue-500/[0.02] dark:bg-blue-400/[0.01] rounded-full blur-[140px] -translate-y-1/2 translate-x-1/3 group-hover:scale-110 transition-transform duration-[5s]"></div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-16 relative z-10">
            <div className="space-y-10 max-w-3xl">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 px-4 py-1.5 bg-emerald-500/5 rounded-full border border-emerald-500/10">
                  <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest leading-none">Sync Live</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.6)]"></div>
                </div>
                <div className="w-px h-4 bg-slate-200 dark:bg-white/10"></div>
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-[0.4em] leading-none">
                  Registry Node: Prime
                </span>
              </div>

              <div className="space-y-4">
                <h1 className="text-7xl lg:text-8xl font-semibold tracking-tighter text-slate-900 dark:text-white leading-[0.9] uppercase">
                  Terminal <br />
                  <span className="text-blue-600 dark:text-blue-400">Zenith.</span>
                </h1>
                <p className="text-slate-500 dark:text-slate-400 text-3xl font-light leading-relaxed italic opacity-80 max-w-2xl">
                  Strategic pedagogical deployment active. Performance optimized by <span className="font-semibold text-blue-500 NOT-italic">12%</span> this cycle.
                </p>
              </div>

              <div className="flex items-center gap-8 pt-6">
                <button
                  onClick={() => router.push('/instructor/courses/new')}
                  className="cc-btn-primary px-16 py-7 rounded-[2.5rem] flex items-center gap-6 shadow-2xl active:scale-95 text-[11px] font-bold uppercase tracking-[0.3em] transition-all group"
                >
                  <Plus strokeWidth={2.5} className="w-6 h-6 group-hover:rotate-90 transition-transform duration-500" />
                  <span>Initialize Node</span>
                </button>
                <button
                  onClick={() => router.push('/instructor/schedule')}
                  className="px-14 py-7 rounded-[2.5rem] bg-white/60 dark:bg-white/[0.03] border border-slate-100 dark:border-white/5 text-slate-900 dark:text-white transition-all font-bold text-[11px] uppercase tracking-[0.3em] active:scale-95 hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-900 shadow-xl"
                >
                  Chrono Grid
                </button>
              </div>
            </div>

            <div className="lg:w-[450px] w-full">
              <div className="grid grid-cols-2 gap-px p-1 bg-slate-200/50 dark:bg-white/5 rounded-[4rem] overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.1)] backdrop-blur-3xl">
                {[
                  { label: 'Efficiency', value: '96', suffix: '%' },
                  { label: 'Engaged', value: '142', suffix: '' },
                  { label: 'Sessions', value: '24', suffix: '' },
                  { label: 'Rating', value: '4.9', suffix: '' }
                ].map((item, i) => (
                  <div key={i} className="p-12 text-center bg-white/30 dark:bg-slate-950/30 backdrop-blur-3xl hover:bg-white/50 dark:hover:bg-white/[0.04] transition-all duration-700 group cursor-pointer border border-transparent hover:border-blue-500/10 active:scale-95 overflow-hidden relative">
                    <div className="absolute inset-0 bg-blue-600/[0.01] translate-y-full group-hover:translate-y-0 transition-transform duration-1000"></div>
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] mb-4 relative z-10 opacity-60">{item.label}</p>
                    <p className="text-5xl font-semibold text-slate-900 dark:text-white tracking-tighter relative z-10">{item.value}<span className="text-blue-500 text-2xl font-bold opacity-60">{item.suffix}</span></p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Global Metrics Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {[
            { label: 'Modules', value: stats.totalCourses, icon: BookOpen, accent: 'blue', desc: 'Registry clusters' },
            { label: 'Chrono', value: stats.upcomingClasses, icon: Calendar, accent: 'purple', desc: 'Operational sessions' },
            { label: 'Success', value: '98%', icon: Award, accent: 'emerald', desc: 'Fidelity index' },
            { label: 'Pulse', value: 'Prime', icon: Activity, accent: 'amber', desc: 'Network integrity' }
          ].map((stat, i) => (
            <div key={i} className="cc-glass p-12 rounded-[3.5rem] border-none shadow-2xl group hover:scale-[1.02] transition-all duration-700 bg-white/40 dark:bg-white/[0.01] backdrop-blur-md animate-in fade-in slide-in-from-bottom-8" style={{ animationDelay: `${i * 100}ms` }}>
              <div className="flex items-center justify-between mb-12">
                <div className="w-16 h-16 bg-white dark:bg-white/[0.05] rounded-[1.5rem] flex items-center justify-center border border-slate-100 dark:border-white/5 shadow-inner transition-transform group-hover:rotate-6 duration-700">
                  <stat.icon strokeWidth={1.5} className="w-8 h-8 text-slate-400 group-hover:text-blue-500 transition-colors duration-500" />
                </div>
                <ArrowUpRight strokeWidth={1.5} className="w-6 h-6 text-slate-300 dark:text-slate-700 group-hover:text-blue-500 group-hover:translate-x-2 group-hover:-translate-y-2 transition-all duration-700" />
              </div>
              <div className="space-y-4">
                <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] leading-none opacity-60">{stat.label}</p>
                <p className="text-6xl font-semibold text-slate-900 dark:text-white tracking-tighter leading-none">{stat.value}</p>
                <p className="text-[11px] text-slate-500 font-medium italic opacity-60 uppercase tracking-widest">{stat.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Main Instructional Feed */}
          <div className="lg:col-span-8 space-y-16">
            <div className="cc-glass rounded-[4.5rem] p-12 lg:p-20 border-none shadow-2xl relative overflow-hidden bg-white/40 dark:bg-white/[0.01]">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-12 mb-20 animate-in slide-in-from-left-8 duration-1000">
                <div className="space-y-4">
                  <h2 className="text-5xl font-semibold text-slate-900 dark:text-white tracking-tighter uppercase leading-none">Curriculum Hub</h2>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.5em] opacity-40">Pedagogical Node Management</p>
                </div>
                <button
                  onClick={() => router.push('/instructor/courses')}
                  className="cc-btn-primary px-10 py-5 rounded-[2.5rem] text-[10px] font-bold uppercase tracking-[0.4em] flex items-center gap-4 active:scale-95 group transition-all"
                >
                  Directory <ArrowRight strokeWidth={2.5} className="w-4 h-4 group-hover:translate-x-3 transition-transform duration-700" />
                </button>
              </div>

              {recentCourses.length === 0 ? (
                <div className="py-40 text-center space-y-12">
                  <div className="w-32 h-32 bg-slate-50/50 dark:bg-white/[0.02] rounded-[3.5rem] flex items-center justify-center mx-auto border border-slate-100 dark:border-white/5 shadow-inner group-hover:scale-110 transition-transform duration-1000">
                    <BookOpen strokeWidth={0.5} className="w-16 h-16 text-slate-200 dark:text-slate-800" />
                  </div>
                  <div className="space-y-4">
                    <p className="text-2xl font-light text-slate-400 italic opacity-60">No active clusters discovered in the registry node.</p>
                    <p className="text-[10px] font-bold text-slate-800 dark:text-slate-200 uppercase tracking-[0.5em] opacity-20">Awaiting Initialization</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-10">
                  {recentCourses.map((course: any, i) => (
                    <div
                      key={i}
                      onClick={() => router.push(`/instructor/courses/${course.id}`)}
                      className="group flex flex-col md:flex-row md:items-center gap-12 p-10 bg-white/60 dark:bg-white/[0.01] border border-slate-100 dark:border-white/5 rounded-[4rem] transition-all duration-700 cursor-pointer shadow-sm hover:shadow-[0_40px_80px_rgba(0,0,0,0.1)] hover:scale-[1.01] animate-in slide-in-from-bottom-8"
                      style={{ animationDelay: `${i * 150}ms` }}
                    >
                      <div className="relative w-full md:w-48 h-48 rounded-[3rem] overflow-hidden shadow-2xl group-hover:rotate-2 transition-all duration-1000">
                        <img
                          src={course.course_image || "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=400"}
                          alt=""
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[3s]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-60"></div>
                      </div>
                      <div className="flex-1 min-w-0 space-y-8">
                        <div className="flex items-center gap-6">
                          <div className="px-5 py-2 bg-blue-600 text-white text-[9px] font-bold rounded-full uppercase tracking-widest shadow-xl">{course.category}</div>
                          <div className="w-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800"></div>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.3em] opacity-60">{course.age_group} Cluster</span>
                        </div>
                        <h4 className="text-4xl font-semibold text-slate-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-700 leading-tight uppercase tracking-tight">{course.title}</h4>
                        <div className="grid grid-cols-3 gap-12 pt-4 border-t border-slate-100 dark:border-white/5">
                          <div className="space-y-2 text-left">
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest opacity-60 leading-none">Enrollment</p>
                            <p className="text-3xl font-semibold text-slate-800 dark:text-slate-200 tracking-tighter">{course._count?.student_enrollments || 0}</p>
                          </div>
                          <div className="space-y-2 text-left">
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest opacity-60 leading-none">Complexity</p>
                            <div className="flex gap-1.5 pt-2.5">
                              {[1, 2, 3, 4, 5].map(lvl => (
                                <div key={lvl} className={`w-4 h-1 rounded-full ${lvl <= course.difficulty_level ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]' : 'bg-slate-100 dark:bg-slate-800'}`}></div>
                              ))}
                            </div>
                          </div>
                          <div className="space-y-2 text-left">
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest opacity-60 leading-none">Sequence</p>
                            <p className="text-3xl font-semibold text-slate-800 dark:text-slate-200 tracking-tighter uppercase">{course.duration || '8w'}</p>
                          </div>
                        </div>
                      </div>
                      <button className="hidden md:flex p-7 bg-white dark:bg-white/[0.05] border border-slate-100 dark:border-white/5 rounded-3xl text-slate-300 hover:text-blue-500 transition-all shadow-2xl active:scale-90 group-hover:translate-x-3">
                        <ArrowRight strokeWidth={2.5} className="w-8 h-8" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 animate-in slide-in-from-bottom-12 duration-1000">
              <div className="cc-glass p-16 rounded-[4.5rem] border-none shadow-2xl group cursor-pointer bg-white/40 dark:bg-white/[0.01] hover:scale-[1.02] transition-all duration-1000 transform active:scale-95">
                <div className="flex items-center gap-8 mb-12">
                  <div className="w-20 h-20 bg-blue-600 rounded-[2rem] flex items-center justify-center text-white shadow-2xl border border-white/10 group-hover:rotate-12 transition-transform duration-700">
                    <MessageSquare strokeWidth={1.5} className="w-10 h-10" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-semibold text-slate-900 dark:text-white tracking-tight uppercase leading-none">Transmission</h3>
                    <p className="text-[10px] text-blue-500 font-bold uppercase tracking-[0.4em] mt-3 opacity-60">Manual Broadcast</p>
                  </div>
                </div>
                <p className="text-slate-500 dark:text-slate-400 text-xl font-light leading-relaxed mb-12 italic opacity-80">Synchronize academic directives or update pedagogical benchmarks across your global student network.</p>
                <button
                  onClick={() => router.push('/instructor/messages')}
                  className="w-full py-7 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2rem] font-bold text-[11px] uppercase tracking-[0.4em] shadow-2xl active:scale-95 transition-all"
                >
                  Enter Ops Center
                </button>
              </div>

              <div className="cc-glass p-16 rounded-[4.5rem] border-none shadow-2xl group cursor-pointer bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:scale-[1.02] transition-all duration-1000 transform active:scale-95 relative overflow-hidden">
                <div className="absolute inset-0 bg-blue-600/[0.05] pointer-events-none group-hover:scale-150 transition-transform duration-[5s]"></div>
                <div className="flex items-center gap-8 mb-12 relative z-10">
                  <div className="w-20 h-20 bg-white/10 dark:bg-slate-900/10 rounded-[2rem] flex items-center justify-center border border-white/10 dark:border-slate-900/10 shadow-2xl backdrop-blur-xl group-hover:rotate-12 transition-transform duration-700">
                    <Target strokeWidth={1.5} className="w-10 h-10 text-blue-400" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-semibold tracking-tight uppercase leading-none">Telemetry</h3>
                    <p className="text-[10px] text-white/50 dark:text-slate-400 font-bold uppercase tracking-[0.4em] mt-3 opacity-60">Advanced Logic Audit</p>
                  </div>
                </div>
                <p className="text-white/70 dark:text-slate-500 text-xl font-light leading-relaxed mb-12 italic opacity-90 relative z-10">92% of constituents are meeting pedagogical objectives. Real-time network telemetry active.</p>
                <button
                  onClick={() => router.push('/instructor/students')}
                  className="w-full py-7 bg-white/10 dark:bg-slate-900/5 hover:bg-white dark:hover:bg-slate-900 text-white dark:text-slate-900 hover:text-slate-900 dark:hover:text-white rounded-[2rem] font-bold text-[11px] uppercase tracking-[0.4em] shadow-2xl transition-all border border-white/10 dark:border-white/5 active:scale-95 relative z-10"
                >
                  Analyze Network
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar Feed Matrix */}
          <div className="lg:col-span-4 space-y-16">
            <div className="cc-glass rounded-[4rem] p-12 lg:p-16 border-none shadow-2xl relative min-h-[700px] h-full flex flex-col bg-white/40 dark:bg-white/[0.01]">
              <div className="flex items-center justify-between mb-16">
                <div>
                  <h2 className="text-3xl font-semibold text-slate-900 dark:text-white tracking-tight uppercase leading-none">Chrono</h2>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.5em] mt-3 opacity-40">Temporal Ops Grid</p>
                </div>
                <button className="p-6 bg-white dark:bg-white/[0.05] border border-slate-100 dark:border-white/5 rounded-[1.75rem] text-slate-300 hover:text-blue-500 transition-all shadow-sm active:scale-90">
                  <Calendar strokeWidth={1.5} className="w-7 h-7" />
                </button>
              </div>

              {upcomingSchedule.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8 animate-in fade-in zoom-in duration-1000">
                  <div className="w-24 h-24 bg-slate-50/50 dark:bg-white/[0.02] rounded-[2rem] flex items-center justify-center shadow-inner border border-slate-100 dark:border-white/5 group">
                    <Clock strokeWidth={0.5} className="w-12 h-12 text-slate-200 dark:text-slate-800 transition-all duration-1000 group-hover:scale-110" />
                  </div>
                  <p className="text-xl font-light text-slate-400 italic opacity-60 uppercase tracking-widest leading-relaxed">No upcoming shifts <br />detected in grid.</p>
                </div>
              ) : (
                <div className="flex-1 space-y-12">
                  {upcomingSchedule.map((event: any, i) => (
                    <div key={i} className="group relative pl-12 animate-in slide-in-from-right-8" style={{ animationDelay: `${i * 100}ms` }}>
                      <div className={`absolute left-0 top-0 bottom-0 w-px bg-slate-200/50 dark:bg-white/[0.05] ${i === 0 ? 'before:content-[""] before:absolute before:top-2.5 before:-left-1.5 before:w-3.5 before:h-3.5 before:rounded-full before:bg-blue-600 before:shadow-[0_0_15px_rgba(59,130,246,0.8)] before:z-10 before:animate-pulse' : ''}`}></div>
                      <div className="space-y-4 group-hover:translate-x-3 transition-all duration-700">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-blue-600 dark:text-blue-500 uppercase tracking-[0.3em] leading-none">{new Date(event.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          <div className="w-2 h-2 rounded-full bg-slate-100 dark:bg-white/5"></div>
                        </div>
                        <h4 className="text-lg font-bold text-slate-900 dark:text-white uppercase tracking-tight leading-tight transition-colors duration-500 group-hover:text-blue-600">{event.title}</h4>
                        <p className="text-sm text-slate-400 font-light italic leading-relaxed line-clamp-2 opacity-80">"{event.description || 'Global sequence synchronization protocols active.'}"</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                onClick={() => router.push('/instructor/schedule')}
                className="mt-16 w-full py-6 bg-slate-100 dark:bg-white/[0.05] hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-900 rounded-[2rem] text-[11px] font-bold uppercase tracking-[0.4em] transition-all border border-slate-100 dark:border-white/5 active:scale-95 shadow-2xl shadow-blue-900/5"
              >
                Expand Sequence
              </button>
            </div>

            <div className="cc-glass rounded-[4rem] p-12 bg-white/40 dark:bg-[#0B0F1A]/40 border-none relative overflow-hidden group shadow-2xl">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/[0.02] rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
              <Activity strokeWidth={1} className="w-14 h-14 text-blue-600 dark:text-blue-400 mb-10 opacity-60 animate-pulse" />
              <h3 className="text-slate-900 dark:text-white text-3xl font-semibold tracking-tight uppercase leading-none mb-4">Network Velocity</h3>
              <p className="text-slate-500 dark:text-slate-400 text-lg font-light leading-relaxed mb-12 italic opacity-80">Operational metrics indicate peak constituent throughput and high engagement fidelity.</p>
              <div className="flex items-end gap-2.5 h-16">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map(i => (
                  <div key={i} className="flex-1 bg-slate-100 dark:bg-white/[0.03] rounded-full overflow-hidden relative shadow-inner" style={{ height: `${30 + Math.random() * 70}%` }}>
                    <div className="absolute inset-0 bg-gradient-to-t from-blue-600 to-indigo-400 opacity-60 group-hover:opacity-100 transition-all duration-[2s] animate-pulse" style={{ animationDelay: `${i * 100}ms` }}></div>
                  </div>
                ))}
              </div>
            </div>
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
      `}</style>
    </div>
  )
}
