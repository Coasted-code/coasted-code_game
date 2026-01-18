'use client'

import { useState, useEffect } from 'react'
import {
  BookOpen,
  Users,
  Calendar,
  Clock,
  ArrowRight,
  Plus,
  MoreVertical,
  GraduationCap,
  MessageSquare,
  Sparkles,
  TrendingUp,
  Activity,
  Shield,
  Filter,
  FileText
} from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function InstructorDashboard() {
  const router = useRouter()
  const [instructorName, setInstructorName] = useState('')
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalStudents: 0,
    upcomingClasses: 0,
    completionRate: 0
  })

  const [allCourses, setAllCourses] = useState([]) // Store all courses
  const [allSchedule, setAllSchedule] = useState([]) // Store all schedule events

  const [recentCourses, setRecentCourses] = useState([]) // Filtered courses
  const [upcomingSchedule, setUpcomingSchedule] = useState([]) // Filtered schedule

  const [selectedAgeGroup, setSelectedAgeGroup] = useState('all') // 'all' | '6-9' | '10-13' | '14-17'

  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    // Load instructor name immediately from local storage for better UX
    const data = localStorage.getItem('instructorData')
    if (data) {
      try {
        const parsed = JSON.parse(data)
        setInstructorName(parsed.name?.split(' ')[0] || 'Instructor')
      } catch (e) {
        setInstructorName('Instructor')
      }
    }

    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('instructorToken')
        if (!token) return

        // Fetch Courses
        const coursesResponse = await fetch('/api/instructor/courses', {
          headers: { 'Authorization': `Bearer ${token}` }
        })

        if (coursesResponse.ok) {
          const coursesData = await coursesResponse.json()
          setAllCourses(coursesData.courses || [])
          setRecentCourses(coursesData.courses?.slice(0, 3) || [])
          setStats(prev => ({
            ...prev,
            totalCourses: coursesData.courses?.length || 0
          }))
        }

        // Fetch Schedule
        const scheduleResponse = await fetch('/api/instructor/schedule', {
          headers: { 'Authorization': `Bearer ${token}` }
        })

        if (scheduleResponse.ok) {
          const scheduleData = await scheduleResponse.json()
          const upcoming = scheduleData.schedule?.filter((event: any) =>
            new Date(event.start_time) > new Date()
          ) || []

          setAllSchedule(upcoming)
          setUpcomingSchedule(upcoming.slice(0, 3))
          setStats(prev => ({ ...prev, upcomingClasses: upcoming.length }))
        }

        // Placeholder for students count until API is ready
        setStats(prev => ({ ...prev, totalStudents: 124, completionRate: 85 }))
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  // Filter Logic
  useEffect(() => {
    if (selectedAgeGroup === 'all') {
      setRecentCourses(allCourses.slice(0, 3))
      setUpcomingSchedule(allSchedule.slice(0, 3))
      return
    }

    const filteredCourses = allCourses.filter((c: any) => c.age_group === selectedAgeGroup)
    const filteredSchedule = allSchedule.filter((s: any) => s.age_group === selectedAgeGroup)

    setRecentCourses(filteredCourses.slice(0, 3))
    setUpcomingSchedule(filteredSchedule.slice(0, 3))

    // Optional: Update stats based on filter? kept global for now, user might want global stats.

  }, [selectedAgeGroup, allCourses, allSchedule])

  if (!mounted) return null

  if (loading) {
    return (
      <div className="p-10 lg:p-16 space-y-16 animate-pulse">
        <div className="h-16 w-64 bg-slate-200/50 dark:bg-white/5 rounded-3xl"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-48 bg-slate-200/50 dark:bg-white/5 rounded-[2.5rem]"></div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-32 space-y-20 relative overflow-hidden transition-colors duration-700 font-plus-jakarta">
      {/* Ambient Background Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-5%] w-[1000px] h-[1000px] bg-blue-500/[0.03] dark:bg-blue-500/[0.05] rounded-full blur-[180px] animate-float-slow"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[900px] h-[900px] bg-purple-500/[0.03] dark:bg-purple-500/[0.05] rounded-full blur-[180px] animate-float-medium"></div>
        <div className="absolute top-[40%] left-[30%] w-[800px] h-[800px] bg-emerald-500/[0.02] dark:bg-emerald-500/[0.04] rounded-full blur-[180px] animate-float-fast"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto space-y-12">
        {/* Header Section */}
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-12 animate-in slide-in-from-bottom-4 duration-700">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-blue-500/[0.05] border border-blue-500/10 backdrop-blur-md">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500"></span>
              </span>
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">Instructor Portal Active</span>
            </div>
            <div>
              <h1 className="text-5xl lg:text-7xl font-bold text-slate-900 dark:text-white tracking-tight leading-[1.1]">
                Welcome back,<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400">
                  {instructorName}
                </span>
              </h1>
              <p className="text-lg lg:text-xl text-slate-500 dark:text-slate-400 mt-6 font-light max-w-2xl leading-relaxed">
                Your dashboard is ready. You have <span className="font-semibold text-slate-900 dark:text-white">{stats.upcomingClasses} classes</span> scheduled for today.
              </p>
            </div>
          </div>

          <div className="space-y-6 w-full xl:w-auto">
            {/* Age Group Selector - Glass Pill */}
            <div className="p-1.5 bg-slate-100/50 dark:bg-white/5 backdrop-blur-xl border border-white/20 dark:border-white/5 rounded-2xl flex items-center overflow-x-auto no-scrollbar">
              {['all', '6-9', '10-13', '14-17'].map((group) => (
                <button
                  key={group}
                  onClick={() => setSelectedAgeGroup(group)}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 whitespace-nowrap ${selectedAgeGroup === group
                    ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-lg shadow-slate-200/50 dark:shadow-blue-900/50 scale-[1.02]'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/5'
                    }`}
                >
                  {group === 'all' ? 'All Classes' : `${group} Years`}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={() => router.push('/instructor/schedule')}
                className="flex-1 xl:flex-none cc-btn-outline px-8 py-3.5 rounded-[1.5rem] text-xs font-bold uppercase tracking-wider backdrop-blur-md bg-white/40 dark:bg-white/5 border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 hover:bg-white/60 dark:hover:bg-white/10"
              >
                <span className="flex items-center justify-center gap-3">
                  <Calendar className="w-4 h-4" />
                  Schedule
                </span>
              </button>
              <button
                onClick={() => router.push('/instructor/courses/new')}
                className="flex-1 xl:flex-none cc-btn-primary px-10 py-3.5 rounded-[1.5rem] text-xs font-bold uppercase tracking-wider shadow-xl shadow-blue-500/20 hover:shadow-blue-500/30 hover:-translate-y-1"
              >
                <span className="flex items-center justify-center gap-3">
                  <Plus className="w-5 h-5" />
                  New Course
                </span>
              </button>
              <button
                onClick={() => router.push('/instructor/schedule')}
                className="flex-1 xl:flex-none cc-btn-primary px-10 py-3.5 rounded-[1.5rem] text-xs font-bold uppercase tracking-wider shadow-xl shadow-purple-500/20 hover:shadow-purple-500/30 hover:-translate-y-1 bg-gradient-to-r from-purple-600 to-indigo-600 border-none"
              >
                <span className="flex items-center justify-center gap-3">
                  <FileText className="w-5 h-5" />
                  Submit Report
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { label: 'Total Students', value: stats.totalStudents, icon: Users, color: 'text-blue-500', gradient: 'from-blue-500/20 to-blue-500/5' },
            { label: 'Active Courses', value: stats.totalCourses, icon: BookOpen, color: 'text-purple-500', gradient: 'from-purple-500/20 to-purple-500/5' },
            { label: 'Upcoming', value: stats.upcomingClasses, icon: Calendar, color: 'text-emerald-500', gradient: 'from-emerald-500/20 to-emerald-500/5' },
            { label: 'Performance', value: `${stats.completionRate}%`, icon: Activity, color: 'text-amber-500', gradient: 'from-amber-500/20 to-amber-500/5' }
          ].map((stat, i) => (
            <div
              key={i}
              className="group relative cc-glass p-8 rounded-[2.5rem] border-white/20 dark:border-white/5 overflow-hidden hover:scale-[1.02] transition-all duration-500 animate-in fade-in slide-in-from-bottom-8 fill-mode-backwards"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              {/* Card Gradient Background */}
              <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${stat.gradient} rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700 opacity-60`}></div>

              <div className="relative z-10">
                <div className="flex items-start justify-between mb-8">
                  <div className="p-4 rounded-2xl bg-white/50 dark:bg-white/5 backdrop-blur-xl border border-white/20 dark:border-white/5 shadow-sm group-hover:rotate-12 transition-transform duration-500">
                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                  {parseInt(stat.value.toString()) > 0 && (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-md">
                      <TrendingUp className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">+2.5%</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <h3 className="text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white tracking-tighter">
                    {stat.value}
                  </h3>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">{stat.label}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Recent Courses Section */}
          <div className="lg:col-span-2 space-y-8">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-500" />
                Active Courses
                {selectedAgeGroup !== 'all' && <span className="px-2 py-0.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] uppercase font-bold tracking-widest">{selectedAgeGroup} Yrs</span>}
              </h2>
              <button
                onClick={() => router.push('/instructor/courses')}
                className="text-xs font-bold text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 uppercase tracking-widest transition-colors flex items-center gap-2 group"
              >
                View All <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            <div className="cc-glass rounded-[3rem] p-2 border-white/20 dark:border-white/5 overflow-hidden min-h-[200px]">
              {recentCourses.length > 0 ? (
                <div className="grid gap-2">
                  {recentCourses.map((course: any, i) => (
                    <div
                      key={i}
                      onClick={() => router.push(`/instructor/courses/${course.id}`)}
                      className="group flex items-center gap-6 p-6 rounded-[2.5rem] hover:bg-white/40 dark:hover:bg-white/5 transition-all duration-300 cursor-pointer border border-transparent hover:border-white/20 dark:hover:border-white/5 animate-in fade-in slide-in-from-bottom-2"
                    >
                      <div className="w-24 h-24 rounded-[1.5rem] overflow-hidden relative shadow-lg group-hover:shadow-xl transition-shadow flex-shrink-0">
                        {course.course_image ? (
                          <img src={course.course_image} alt="" className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" />
                        ) : (
                          <div className="w-full h-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                            <BookOpen className="w-8 h-8 text-slate-300 dark:text-slate-600" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/5 dark:bg-white/5 group-hover:opacity-0 transition-opacity"></div>
                      </div>

                      <div className="flex-1 min-w-0 py-2">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-[9px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">
                            {course.category || 'Core'}
                          </span>
                          {course.age_group && (
                            <span className="px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-[9px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-widest">
                              {course.age_group} Yrs
                            </span>
                          )}
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {course.title}
                        </h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-1 truncate max-w-md opacity-80">
                          {course.description || 'No description available for this course.'}
                        </p>
                      </div>

                      <div className="w-12 h-12 rounded-full bg-white dark:bg-white/10 flex items-center justify-center text-slate-300 dark:text-slate-500 group-hover:text-blue-600 dark:group-hover:text-white group-hover:scale-110 transition-all border border-slate-100 dark:border-white/5 shadow-sm">
                        <ArrowRight className="w-5 h-5" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-24 text-center">
                  <div className="w-20 h-20 bg-slate-50 dark:bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-6 text-slate-300 dark:text-slate-600 animate-float-medium">
                    <Filter className="w-10 h-10" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No active courses</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 max-w-xs mx-auto">
                    {selectedAgeGroup !== 'all' ? `No courses found for age group ${selectedAgeGroup}.` : 'Create your first course.'}
                  </p>
                  <button
                    onClick={() => router.push('/instructor/courses/new')}
                    className="cc-btn-primary px-8 py-3 rounded-2xl text-xs font-bold uppercase tracking-widest"
                  >
                    Create Course
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Schedule & Ops */}
          <div className="space-y-10">
            {/* Schedule Card */}
            <div className="space-y-6">
              <div className="flex items-center justify-between px-2">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                  <Clock className="w-5 h-5 text-purple-500" />
                  Upcoming Classes
                </h2>
                <button onClick={() => router.push('/instructor/schedule')} className="text-slate-300 hover:text-purple-500 transition-colors">
                  <MoreVertical className="w-5 h-5" />
                </button>
              </div>

              <div className="cc-glass rounded-[3rem] p-8 border-white/20 dark:border-white/5 min-h-[400px] relative overflow-hidden">
                {upcomingSchedule.length > 0 ? (
                  <div className="space-y-8 relative z-10">
                    {upcomingSchedule.map((event: any, i) => (
                      <div key={i} className="flex gap-6 items-start group animate-in fade-in slide-in-from-right-4">
                        <div className="flex flex-col items-center">
                          <div className={`w-3 h-3 rounded-full ${event.event_type === 'meeting' ? 'bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)]' : 'bg-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.5)]'} group-hover:scale-125 transition-transform`}></div>
                          {i !== upcomingSchedule.length - 1 && <div className={`w-0.5 h-16 bg-gradient-to-b ${event.event_type === 'meeting' ? 'from-blue-500/50' : 'from-purple-500/50'} to-transparent my-2 rounded-full`}></div>}
                        </div>
                        <div className="flex-1 pb-2">
                          <div className="flex items-center gap-2 mb-2">
                            <span className={`inline-block px-2 py-1 rounded-lg ${event.event_type === 'meeting' ? 'bg-blue-500/10 border-blue-500/10 text-blue-600 dark:text-blue-400' : 'bg-white/50 dark:bg-white/5 border-purple-500/10 text-purple-600 dark:text-purple-400'} border text-[10px] font-bold font-mono`}>
                              {new Date(event.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            {event.event_type === 'meeting' ? (
                              <span className="inline-block px-2 py-1 rounded-lg bg-blue-500/10 border border-blue-500/10 text-[9px] font-bold text-blue-600 dark:text-blue-400 uppercase">
                                Meeting
                              </span>
                            ) : event.age_group && (
                              <span className="inline-block px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/10 text-[9px] font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                                {event.age_group}
                              </span>
                            )}
                          </div>

                          <h4 className={`text-lg font-bold ${event.event_type === 'meeting' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-900 dark:text-white'} leading-tight group-hover:text-purple-500 transition-colors`}>
                            {event.title.replace('[MEETING] ', '')}
                          </h4>
                          <p className="text-xs font-medium text-slate-400 mt-1 uppercase tracking-wide">
                            {event.event_type === 'meeting' ? 'Online Conference' : 'Lecture Hall A'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 z-10">
                    <div className="w-16 h-16 rounded-2xl bg-slate-50 dark:bg-white/5 flex items-center justify-center mb-4">
                      <Clock className="w-8 h-8 text-slate-300 dark:text-slate-600" />
                    </div>
                    <p className="font-bold text-slate-900 dark:text-white">No Upcoming Classes</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {selectedAgeGroup !== 'all' ? `No classes for ${selectedAgeGroup} group.` : 'No pending lectures.'}
                    </p>
                  </div>
                )}

                {/* Decorative fade for timeline */}
                <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-white/80 dark:from-[#0B0F1A]/80 to-transparent pointer-events-none z-0"></div>

                <div className="absolute bottom-6 left-6 right-6 z-20">
                  <button
                    onClick={() => router.push('/instructor/schedule')}
                    className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs uppercase tracking-widest rounded-2xl hover:scale-[1.02] shadow-xl transition-all active:scale-95"
                  >
                    Full Calendar
                  </button>
                </div>
              </div>
            </div>

            {/* Inbox Promo */}
            <div className="cc-glass rounded-[3rem] p-10 border-white/20 dark:border-white/5 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-purple-600 opacity-90 transition-opacity duration-500 group-hover:opacity-100"></div>
              <div className="absolute top-[-50%] right-[-50%] w-64 h-64 bg-white/20 rounded-full blur-3xl animate-pulse"></div>

              <div className="relative z-10 text-center">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6 backdrop-blur-md border border-white/20 shadow-inner group-hover:rotate-12 transition-transform duration-700">
                  <MessageSquare className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">Messages</h3>
                <p className="text-blue-100 text-sm mb-8 leading-relaxed font-medium">
                  Direct communication channels with students and guardians.
                </p>
                <button
                  onClick={() => router.push('/instructor/messages')}
                  className="w-full py-4 bg-white text-blue-600 font-bold text-xs uppercase tracking-widest rounded-2xl hover:bg-white/90 shadow-2xl transition-colors active:scale-95"
                >
                  View Messages
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div >
  )
}
