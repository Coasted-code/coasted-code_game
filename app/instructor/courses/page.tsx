'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { BookOpen, Plus, Users, Clock, Star, Play } from 'lucide-react'

export default function CoursesPage() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) {
        router.push('/instructor/login')
        return
      }

      const response = await fetch('/api/instructor/courses', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setCourses(data.courses || [])
      }
    } catch (error) {
      console.error('Failed to fetch courses:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-8 space-y-8 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob animation-delay-4000"></div>
      </div>

      {/* Header */}
      <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-8 border border-white/10 relative z-10 overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="flex items-center justify-between relative z-10">
          <div>
            <h1 className="text-4xl font-light tracking-tight text-white mb-2">My Courses</h1>
            <p className="text-slate-400 text-lg font-light">Manage your course content and modules</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="hidden md:block">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-900/20 ring-1 ring-white/10">
                <BookOpen className="w-8 h-8 text-white" />
              </div>
            </div>
            <a
              href="/instructor/courses/new"
              className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-500 transition-all duration-200 shadow-lg shadow-blue-900/20 font-medium border border-blue-400/20"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create Course
            </a>
          </div>
        </div>
      </div>

      {/* Courses Grid */}
      {courses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 relative z-10">
          {courses.map((course: any) => (
            <div key={course.id} className="group bg-white/5 backdrop-blur-md rounded-2xl shadow-lg border border-white/5 hover:bg-white/10 hover:-translate-y-2 transition-all duration-300 overflow-hidden">
              <div className="p-6">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex-1">
                    <h3 className="text-xl font-medium text-white mb-3 group-hover:text-blue-400 transition-colors">{course.title}</h3>
                    <p className="text-sm text-slate-400 line-clamp-2 leading-relaxed font-light">{course.description}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 bg-blue-500/10 text-blue-300 text-sm rounded-full font-medium border border-blue-500/20">
                    {course.age_group}
                  </span>
                  <div className="flex items-center text-amber-400">
                    <Star className="w-4 h-4 mr-1 fill-current" />
                    <span className="text-sm font-medium">{course.difficulty_level}/5</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="flex items-center text-sm text-slate-400">
                    <div className="p-2 bg-blue-500/10 rounded-lg mr-3 border border-blue-500/20">
                      <BookOpen className="w-4 h-4 text-blue-400" />
                    </div>
                    <div>
                      <p className="font-medium text-white">{course.course_modules?.length || 0}</p>
                      <p className="text-xs text-slate-500">modules</p>
                    </div>
                  </div>
                  <div className="flex items-center text-sm text-slate-400">
                    <div className="p-2 bg-emerald-500/10 rounded-lg mr-3 border border-emerald-500/20">
                      <Users className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div>
                      <p className="font-medium text-white">{course.category}</p>
                      <p className="text-xs text-slate-500">category</p>
                    </div>
                  </div>
                </div>

                {/* Video Links Display */}
                {course.video_links && course.video_links.length > 0 && (
                  <div className="mb-6 p-4 bg-purple-500/5 rounded-xl border border-purple-500/10">
                    <div className="flex items-center text-sm text-purple-300 mb-2">
                      <Play className="w-4 h-4 mr-2" />
                      <span className="font-medium">{course.video_links.length} video{course.video_links.length !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="space-y-1">
                      {course.video_links.slice(0, 2).map((link: string, index: number) => (
                        <div key={index} className="text-xs text-purple-400/70 truncate bg-purple-500/5 px-2 py-1 rounded">
                          {link}
                        </div>
                      ))}
                      {course.video_links.length > 2 && (
                        <div className="text-xs text-purple-400/50 font-medium">
                          +{course.video_links.length - 2} more videos
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex space-x-3">
                  <button
                    onClick={() => router.push(`/instructor/courses/${course.id}`)}
                    className="flex-1 px-4 py-3 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-500 transition-all duration-200 shadow-lg shadow-blue-900/20"
                  >
                    Manage Course
                  </button>
                  <button
                    onClick={() => router.push(`/instructor/courses/${course.id}/modules`)}
                    className="flex-1 px-4 py-3 border border-white/10 text-slate-300 text-sm font-medium rounded-xl hover:bg-white/5 transition-all duration-200"
                  >
                    View Modules
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 relative z-10">
          <div className="w-24 h-24 bg-white/5 backdrop-blur-md rounded-3xl flex items-center justify-center mx-auto mb-6 border border-white/10 shadow-xl">
            <BookOpen className="w-12 h-12 text-slate-500" />
          </div>
          <h3 className="text-2xl font-light text-white mb-3">No courses yet</h3>
          <p className="text-slate-400 mb-8 text-lg max-w-md mx-auto font-light leading-relaxed">
            Start your teaching journey by creating your first course and sharing your knowledge with students.
          </p>
          <a
            href="/instructor/courses/new"
            className="inline-flex items-center px-8 py-4 bg-blue-600 text-white rounded-2xl hover:bg-blue-500 transition-all duration-200 shadow-lg shadow-blue-900/40 text-lg font-medium border border-blue-400/20"
          >
            <Plus className="w-6 h-6 mr-3" />
            Create Your First Course
          </a>
        </div>
      )}
    </div>
  )
}
