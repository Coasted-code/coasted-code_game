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
  MessageSquare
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
  const [recentCourses, setRecentCourses] = useState([])
  const [upcomingSchedule, setUpcomingSchedule] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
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
          ).slice(0, 3) || []

          setUpcomingSchedule(upcoming)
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

  if (loading) {
    return (
      <div className="p-8 space-y-8 animate-pulse">
        <div className="h-12 w-48 bg-slate-200 rounded-lg"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-32 bg-slate-200 rounded-2xl"></div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-10 max-w-7xl mx-auto pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            Welcome back, {instructorName}
          </h1>
          <p className="text-slate-500 mt-2">
            Here's what's happening with your courses today.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push('/instructor/schedule')}
            className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold text-sm rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
          >
            View Schedule
          </button>
          <button
            onClick={() => router.push('/instructor/courses/new')}
            className="px-5 py-2.5 bg-blue-600 text-white font-bold text-sm rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create Course
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Students', value: stats.totalStudents, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Active Courses', value: stats.totalCourses, icon: BookOpen, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Upcoming Classes', value: stats.upcomingClasses, icon: Calendar, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Completion Rate', value: `${stats.completionRate}%`, icon: GraduationCap, color: 'text-amber-600', bg: 'bg-amber-50' }
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <span className={`text-xs font-bold px-2 py-1 rounded-full ${parseInt(stat.value.toString()) > 0 ? 'bg-green-50 text-green-600' : 'bg-slate-50 text-slate-500'}`}>
                {parseInt(stat.value.toString()) > 0 ? '+2.5%' : '0%'}
              </span>
            </div>
            <div>
              <p className="text-3xl font-bold text-slate-900 tracking-tight">{stat.value}</p>
              <p className="text-sm text-slate-500 font-medium mt-1">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Courses */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">Recent Courses</h2>
            <button
              onClick={() => router.push('/instructor/courses')}
              className="text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              View All <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-white rounded-[1.5rem] border border-slate-100 shadow-sm overflow-hidden">
            {recentCourses.length > 0 ? (
              <div className="divide-y divide-slate-50">
                {recentCourses.map((course: any, i) => (
                  <div key={i} className="p-6 flex items-center gap-6 hover:bg-slate-50/50 transition-colors group cursor-pointer" onClick={() => router.push(`/instructor/courses/${course.id}`)}>
                    <div className="w-24 h-16 rounded-lg bg-slate-100 overflow-hidden flex-shrink-0 relative">
                      {course.course_image ? (
                        <img src={course.course_image} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-300">
                          <BookOpen className="w-6 h-6" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold uppercase tracking-wide">
                          {course.category || 'General'}
                        </span>
                        <span className="text-xs text-slate-400 font-medium">• {course._count?.student_enrollments || 0} Students</span>
                      </div>
                      <h3 className="font-bold text-slate-900 text-lg truncate group-hover:text-blue-600 transition-colors">
                        {course.title}
                      </h3>
                    </div>
                    <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all">
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                  <BookOpen className="w-8 h-8" />
                </div>
                <h3 className="text-slate-900 font-bold mb-1">No courses found</h3>
                <p className="text-slate-500 text-sm mb-6">Get started by creating your first course.</p>
                <button
                  onClick={() => router.push('/instructor/courses/new')}
                  className="px-6 py-2.5 bg-blue-50 text-blue-600 font-bold text-sm rounded-xl hover:bg-blue-100 transition-colors"
                >
                  Create Course
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Schedule & Quick Actions */}
        <div className="space-y-8">
          {/* Schedule */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Today's Schedule</h2>
              <button onClick={() => router.push('/instructor/schedule')} className="text-slate-400 hover:text-slate-600">
                <MoreVertical className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-white rounded-[1.5rem] border border-slate-100 shadow-sm p-6 space-y-6">
              {upcomingSchedule.length > 0 ? (
                upcomingSchedule.map((event: any, i) => (
                  <div key={i} className="flex gap-4 items-start relative pb-6 last:pb-0 last:mb-0">
                    <div className="flex flex-col items-center">
                      <div className="w-2 h-2 rounded-full bg-blue-600 ring-4 ring-blue-50"></div>
                      {i !== upcomingSchedule.length - 1 && <div className="w-px h-full bg-slate-100 my-1 absolute top-3 bottom-0 left-[3px]"></div>}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 mb-0.5">
                        {new Date(event.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      <p className="text-sm text-slate-600 line-clamp-1">{event.title}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <Clock className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                  <p className="text-sm text-slate-500 font-medium">No classes scheduled today</p>
                </div>
              )}

              <button
                onClick={() => router.push('/instructor/schedule')}
                className="w-full py-3 bg-slate-50 text-slate-600 font-bold text-sm rounded-xl hover:bg-slate-100 transition-colors flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                View Full Calendar
              </button>
            </div>
          </div>

          {/* Messages Promo */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-[1.5rem] p-6 text-white text-center">
            <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/10">
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-bold text-lg mb-2">Message Center</h3>
            <p className="text-slate-300 text-sm mb-6 leading-relaxed">
              Check messages from your students and coordinate with parents.
            </p>
            <button
              onClick={() => router.push('/instructor/messages')}
              className="w-full py-3 bg-white text-slate-900 font-bold text-sm rounded-xl hover:bg-slate-50 transition-colors"
            >
              Open Inbox
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
