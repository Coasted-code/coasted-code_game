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
  BarChart3
} from 'lucide-react'

export default function InstructorDashboard() {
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
    // Small delay to ensure localStorage is available after signup redirect
    const timer = setTimeout(() => {
      fetchDashboardData()
    }, 300)
    return () => clearTimeout(timer)
  }, [])

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) return

      // Fetch courses
      const coursesResponse = await fetch('/api/instructor/courses', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (coursesResponse.ok) {
        const coursesData = await coursesResponse.json()
        setRecentCourses(coursesData.courses?.slice(0, 5) || [])
        setStats(prev => ({ ...prev, totalCourses: coursesData.courses?.length || 0 }))
      }

      // Fetch schedule
      const scheduleResponse = await fetch('/api/instructor/schedule', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (scheduleResponse.ok) {
        const scheduleData = await scheduleResponse.json()
        const upcoming = scheduleData.schedule?.filter((event: any) =>
          new Date(event.start_time) > new Date()
        ).slice(0, 5) || []
        setUpcomingSchedule(upcoming)
        setStats(prev => ({ ...prev, upcomingClasses: upcoming.length }))
      }

      // Set default values for stats that don't have API endpoints yet
      setStats(prev => ({
        ...prev,
        totalStudents: 0,
        completionRate: 0
      }))

    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="space-y-8">
        {/* Header Skeleton */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2">Welcome back!</h1>
              <p className="text-blue-100 text-lg">Loading your dashboard...</p>
            </div>
          </div>
        </div>
        {/* Loading skeleton */}
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-slate-600">Fetching your data...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-8 space-y-8 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob animation-delay-4000"></div>
      </div>

      {/* Header */}
      <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-8 border border-white/10 relative z-10 overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="flex items-center justify-between relative z-10">
          <div>
            <h1 className="text-4xl font-light tracking-tight text-white mb-2">
              Welcome back
            </h1>
            <p className="text-slate-400 text-lg font-light">
              Here is what's happening with your courses today.
            </p>
          </div>
          <div className="hidden md:block">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-900/20 ring-1 ring-white/10">
              <BarChart3 className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
        <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/5 hover:bg-white/10 transition-all duration-300 hover:-translate-y-1 group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-400 mb-1">Total Courses</p>
              <p className="text-3xl font-light text-white">{stats.totalCourses}</p>
            </div>
            <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400 group-hover:scale-110 transition-transform ring-1 ring-blue-500/20">
              <BookOpen className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/5 hover:bg-white/10 transition-all duration-300 hover:-translate-y-1 group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-400 mb-1">Total Students</p>
              <p className="text-3xl font-light text-white">{stats.totalStudents}</p>
            </div>
            <div className="p-3 bg-cyan-500/10 rounded-xl text-cyan-400 group-hover:scale-110 transition-transform ring-1 ring-cyan-500/20">
              <Users className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/5 hover:bg-white/10 transition-all duration-300 hover:-translate-y-1 group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-400 mb-1">Upcoming Classes</p>
              <p className="text-3xl font-light text-white">{stats.upcomingClasses}</p>
            </div>
            <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400 group-hover:scale-110 transition-transform ring-1 ring-indigo-500/20">
              <Calendar className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/5 hover:bg-white/10 transition-all duration-300 hover:-translate-y-1 group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-400 mb-1">Completion Rate</p>
              <p className="text-3xl font-light text-white">{stats.completionRate}%</p>
            </div>
            <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400 group-hover:scale-110 transition-transform ring-1 ring-emerald-500/20">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">
        {/* Recent Courses */}
        <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden">
          <div className="p-6 border-b border-white/5 bg-white/5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-medium text-white">Recent Courses</h2>
              <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400 ring-1 ring-blue-500/20">
                <BookOpen className="w-5 h-5" />
              </div>
            </div>
          </div>
          <div className="p-6">
            {recentCourses.length > 0 ? (
              <div className="space-y-4">
                {recentCourses.map((course: any) => (
                  <div key={course.id} className="group p-4 bg-slate-800/50 rounded-xl border border-white/5 hover:border-blue-500/50 hover:bg-slate-800 transition-all duration-200">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-medium text-slate-200 group-hover:text-blue-400 transition-colors">{course.title}</h3>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="px-2 py-0.5 bg-blue-500/10 text-blue-300 text-xs rounded-full border border-blue-500/20">
                            {course.age_group}
                          </span>
                          <span className="text-sm text-slate-600">•</span>
                          <span className="text-sm text-slate-400">{course.category}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 mt-3">
                      <div className="flex items-center text-sm text-slate-400">
                        <Star className="w-4 h-4 mr-1 text-amber-500 fill-amber-500" />
                        {course.difficulty_level}/5
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-500/20">
                  <BookOpen className="w-8 h-8 text-blue-400" />
                </div>
                <h3 className="text-lg font-medium text-white mb-2">No courses yet</h3>
                <p className="text-slate-400 mb-6 font-light">Start your teaching journey by creating your first course</p>
                <a
                  href="/instructor/courses/new"
                  className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-500 transition-all duration-200 shadow-lg shadow-blue-900/20 font-medium border border-blue-400/20"
                >
                  <BookOpen className="w-5 h-5 mr-2" />
                  Create Your First Course
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Schedule */}
        <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden">
          <div className="p-6 border-b border-white/5 bg-white/5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-medium text-white">Upcoming Schedule</h2>
              <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400 ring-1 ring-indigo-500/20">
                <Calendar className="w-5 h-5" />
              </div>
            </div>
          </div>
          <div className="p-6">
            {upcomingSchedule.length > 0 ? (
              <div className="space-y-4">
                {upcomingSchedule.map((event: any) => (
                  <div key={event.id} className="group p-4 bg-slate-800/50 rounded-xl border border-white/5 hover:border-indigo-500/50 hover:bg-slate-800 transition-all duration-200">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-medium text-slate-200 group-hover:text-indigo-400 transition-colors">{event.title}</h3>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="text-sm text-slate-400">
                            {new Date(event.start_time).toLocaleDateString('en-US', {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </span>
                          <span className="text-sm text-slate-600">at</span>
                          <span className="text-sm font-medium text-slate-300">
                            {new Date(event.start_time).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center text-xs text-indigo-300 bg-indigo-500/10 px-2 py-1 rounded border border-indigo-500/20">
                          <Video className="w-3 h-3 mr-1" />
                          {event.event_type?.replace('_', ' ')}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-indigo-500/20">
                  <Calendar className="w-8 h-8 text-indigo-400" />
                </div>
                <h3 className="text-lg font-medium text-white mb-2">No upcoming classes</h3>
                <p className="text-slate-400 mb-6 font-light">Schedule your first class to start teaching</p>
                <a
                  href="/instructor/schedule"
                  className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-all duration-200 shadow-lg shadow-indigo-900/20 font-medium border border-indigo-400/20"
                >
                  <Calendar className="w-5 h-5 mr-2" />
                  Schedule a Class
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-8 relative z-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-light text-white">Quick Actions</h2>
          <div className="p-2 bg-amber-500/10 rounded-lg text-amber-400 ring-1 ring-amber-500/20">
            <Lightning className="w-6 h-6 fill-current" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <a
            href="/instructor/courses/new"
            className="group p-6 bg-slate-800/50 rounded-xl border border-white/5 hover:border-blue-500/50 hover:bg-slate-800 hover:-translate-y-1 transition-all duration-300"
          >
            <div className="flex items-center mb-4">
              <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400 group-hover:scale-110 transition-transform ring-1 ring-blue-500/20">
                <BookOpen className="w-6 h-6" />
              </div>
              <div className="ml-4">
                <h3 className="font-medium text-white group-hover:text-blue-400 transition-colors">Create Course</h3>
                <p className="text-xs text-slate-400">Start new topic</p>
              </div>
            </div>
          </a>

          <a
            href="/instructor/schedule"
            className="group p-6 bg-slate-800/50 rounded-xl border border-white/5 hover:border-indigo-500/50 hover:bg-slate-800 hover:-translate-y-1 transition-all duration-300"
          >
            <div className="flex items-center mb-4">
              <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400 group-hover:scale-110 transition-transform ring-1 ring-indigo-500/20">
                <Calendar className="w-6 h-6" />
              </div>
              <div className="ml-4">
                <h3 className="font-medium text-white group-hover:text-indigo-400 transition-colors">Schedule Class</h3>
                <p className="text-xs text-slate-400">Plan session</p>
              </div>
            </div>
          </a>

          <a
            href="/instructor/assignments"
            className="group p-6 bg-slate-800/50 rounded-xl border border-white/5 hover:border-cyan-500/50 hover:bg-slate-800 hover:-translate-y-1 transition-all duration-300"
          >
            <div className="flex items-center mb-4">
              <div className="p-3 bg-cyan-500/10 rounded-xl text-cyan-400 group-hover:scale-110 transition-transform ring-1 ring-cyan-500/20">
                <FileText className="w-6 h-6" />
              </div>
              <div className="ml-4">
                <h3 className="font-medium text-white group-hover:text-cyan-400 transition-colors">Assignments</h3>
                <p className="text-xs text-slate-400">Manage tasks</p>
              </div>
            </div>
          </a>

          <a
            href="/instructor/projects"
            className="group p-6 bg-slate-800/50 rounded-xl border border-white/5 hover:border-purple-500/50 hover:bg-slate-800 hover:-translate-y-1 transition-all duration-300"
          >
            <div className="flex items-center mb-4">
              <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400 group-hover:scale-110 transition-transform ring-1 ring-purple-500/20">
                <FileText className="w-6 h-6" />
              </div>
              <div className="ml-4">
                <h3 className="font-medium text-white group-hover:text-purple-400 transition-colors">Projects</h3>
                <p className="text-xs text-slate-400">Big projects</p>
              </div>
            </div>
          </a>
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob { animation: blob 10s infinite; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-4000 { animation-delay: 4s; }
      `}</style>
    </div>
  )
}

