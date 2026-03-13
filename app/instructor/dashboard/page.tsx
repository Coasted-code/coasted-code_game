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
  FileText,
  ChevronRight,
  AlertCircle,
  Folder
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
    <div className="min-h-screen bg-[#F7F9FC] dark:bg-[#0B0F1A] p-6 lg:p-10 pb-32 space-y-12 transition-colors duration-700 font-plus-jakarta">
      <div className="max-w-[1400px] mx-auto space-y-10">
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 animate-in fade-in duration-500">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
              Good morning, {instructorName}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">
              You have <span className="font-bold text-slate-700 dark:text-slate-300">{stats.upcomingClasses} classes</span> today and <span className="text-amber-600 dark:text-amber-500 font-bold hidden sm:inline">3 items needing attention</span>.
            </p>
          </div>

          <div className="flex items-center gap-3 w-full lg:w-auto">
            <button
              onClick={() => router.push('/instructor/courses/new')}
              className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-lg transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Create Course
            </button>
            <button
              onClick={() => router.push('/instructor/schedule')}
              className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 font-bold text-sm rounded-lg transition-colors shadow-sm"
            >
              <Calendar className="w-4 h-4" />
              View Schedule
            </button>
          </div>
        </div>

        {/* Professional Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Total Enrolled Students', value: stats.totalStudents, icon: Users, color: 'text-blue-600', trend: '+12% this month' },
            { label: 'Active Course Offerings', value: stats.totalCourses, icon: BookOpen, color: 'text-purple-600', trend: '+2 new' },
            { label: 'Upcoming Live Classes', value: stats.upcomingClasses, icon: Calendar, color: 'text-emerald-600', trend: 'Next: 2:00 PM' },
            { label: 'Avg. Completion Rate', value: `${stats.completionRate}%`, icon: TrendingUp, color: 'text-amber-600', trend: '+4% vs last week' }
          ].map((stat, i) => (
            <div
              key={i}
              className="bg-white dark:bg-[#151B2B] p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-1">{stat.label}</p>
                  <h3 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">{stat.value}</h3>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{stat.trend}</p>
                </div>
                <div className={`p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 ${stat.color}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Needs Attention Alert (Coursera Style) */}
        <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-500/20 flex items-center justify-center p-0 shrink-0">
               <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="font-bold text-amber-900 dark:text-amber-100 text-sm">Needs Attention</p>
              <p className="text-amber-700 dark:text-amber-300 text-xs mt-0.5">3 submitted assignments await your review in "Intro to AI".</p>
            </div>
          </div>
          <button className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-lg transition-colors whitespace-nowrap">
            Review Assignments
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Column: Active Courses */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-[#151B2B] rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-[#1A2235]/50">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Recent Courses</h2>
                <button
                  onClick={() => router.push('/instructor/courses')}
                  className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                >
                  View All Directory <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {recentCourses.length > 0 ? (
                <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {recentCourses.map((course: any, i) => (
                    <div
                      key={i}
                      className="p-5 flex flex-col sm:flex-row gap-5 hover:bg-slate-50 dark:hover:bg-[#1A2235]/30 transition-colors"
                    >
                      <div className="w-full sm:w-40 h-24 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0 relative overflow-hidden border border-slate-200/50 dark:border-slate-700/50">
                        {course.course_image ? (
                           <img src={course.course_image} alt="" className="w-full h-full object-cover" />
                        ) : (
                           <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                             <BookOpen className="w-6 h-6 mb-1 opacity-50" />
                             <span className="text-[10px] font-medium uppercase tracking-wider">No Image</span>
                           </div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <div className="flex items-center gap-2 mb-1.5">
                           <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                             {course.category || 'Core'}
                           </span>
                           {course.age_group && (
                             <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                               • {course.age_group.replace('_', '-')} Yrs
                             </span>
                           )}
                        </div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1 truncate">{course.title}</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-1 mb-3">{course.description || 'Provide a brief description.'}</p>
                        
                        <div className="flex items-center gap-4 mt-auto">
                          <button onClick={() => router.push(`/instructor/courses/${course.id}`)} className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline">Edit Content</button>
                          <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700"></span>
                          <button className="text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">Course Analytics</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center flex flex-col items-center justify-center">
                   <Folder className="w-10 h-10 text-slate-300 dark:text-slate-600 mb-3" />
                   <p className="text-slate-900 dark:text-white font-bold mb-1">No active courses found</p>
                   <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">You haven't added any courses to the directory yet.</p>
                   <button onClick={() => router.push('/instructor/courses/new')} className="px-5 py-2 bg-blue-600 text-white font-bold text-sm rounded-lg hover:bg-blue-700 transition-colors">
                     Create Your First Course
                   </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Mini Agenda & Comms */}
          <div className="space-y-6">
            
            {/* Daily Agenda */}
            <div className="bg-white dark:bg-[#151B2B] rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col h-[380px]">
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-[#1A2235]/50 shrink-0">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-500" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Daily Agenda</h3>
                </div>
                <button onClick={() => router.push('/instructor/schedule')} className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">Full Calendar</button>
              </div>
              
              <div className="p-4 flex-1 overflow-y-auto">
                {upcomingSchedule.length > 0 ? (
                  <div className="space-y-4">
                    {upcomingSchedule.map((event: any, i) => (
                      <div key={i} className="flex gap-4">
                        <div className="w-12 text-right shrink-0">
                          <p className="text-xs font-bold text-slate-900 dark:text-white">
                            {new Date(event.start_time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true }).split(' ')[0]}
                          </p>
                          <p className="text-[10px] font-semibold text-slate-500 uppercase">{new Date(event.start_time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true }).split(' ')[1]}</p>
                        </div>
                        <div className="relative pb-4">
                          <div className="absolute top-1.5 left-0 w-2 h-2 rounded-full bg-blue-500 border-2 border-white dark:border-[#151B2B] z-10"></div>
                          <div className="absolute top-2 left-[3px] w-0.5 h-full bg-slate-200 dark:bg-slate-700"></div>
                        </div>
                        <div className="flex-1 pb-4">
                          <div className="bg-slate-50 dark:bg-[#1A2235] rounded-md p-3 border border-slate-100 dark:border-slate-700/50">
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">{event.title.replace('[MEETING] ', '')}</h4>
                            <div className="flex items-center justify-between mt-1">
                              <p className="text-[10px] font-medium text-slate-500">{event.event_type === 'meeting' ? 'Online Live' : 'On-Site'}</p>
                              {event.age_group && <span className="text-[9px] uppercase font-bold text-slate-400 bg-slate-200/50 dark:bg-slate-800 px-1 py-0.5 rounded">{event.age_group}</span>}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center px-4">
                    <Calendar className="w-8 h-8 text-slate-300 dark:text-slate-600 mb-2" />
                    <p className="text-sm font-bold text-slate-900 dark:text-white mb-1">Schedule Clear</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">You have no upcoming meetings or classes scheduled.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Support / Help Desk Card */}
            <div className="bg-white dark:bg-[#151B2B] rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-5">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center shrink-0">
                  <MessageSquare className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">Instructor Help Desk</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 leading-relaxed">Need assistance with grading rubrics or curriculum updates? Our admin team is here to help.</p>
                  <button className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline">Contact Support &rarr;</button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div >
  )
}
