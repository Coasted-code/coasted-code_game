'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { BookOpen, Plus, Users, Clock, Star, Play, ChevronRight, Sparkles } from 'lucide-react'

export default function CoursesPage() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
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
        headers: { 'Authorization': `Bearer ${token}` }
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

  if (!mounted) return null

  if (loading) {
    return (
      <div className="p-8 lg:p-12 space-y-8 animate-pulse">
        <div className="h-48 bg-gray-200 dark:bg-white/5 rounded-3xl"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[1, 2, 3].map(i => <div key={i} className="h-64 bg-gray-200 dark:bg-white/5 rounded-2xl"></div>)}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-8 lg:p-12 space-y-12 relative overflow-hidden transition-colors duration-500">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/10 dark:bg-blue-500/20 rounded-full blur-3xl animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500/10 dark:bg-purple-500/20 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
      </div>

      {/* Header */}
      <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-10 border border-gray-200 dark:border-white/10 relative z-10 overflow-hidden shadow-2xl transition-all duration-500">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
          <div>
            <h1 className="text-4xl lg:text-5xl font-light tracking-tight text-gray-900 dark:text-white mb-2">Inventory Registry Slip</h1>
            <p className="text-gray-500 dark:text-slate-400 text-lg font-light uppercase tracking-widest text-[10px]">Active Pedagogical Modules</p>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden md:block">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-900/20 ring-1 ring-white/10">
                <BookOpen className="w-8 h-8 text-white" />
              </div>
            </div>
            <button
              onClick={() => router.push('/instructor/courses/new')}
              className="px-8 py-4 bg-blue-600 text-white rounded-2xl hover:bg-blue-500 transition-all duration-300 shadow-xl shadow-blue-900/40 font-medium border border-blue-400/20 active:scale-95 flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Initialize New Module
            </button>
          </div>
        </div>
      </div>

      {/* Grid */}
      {courses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 relative z-10">
          {courses.map((course: any) => (
            <div
              key={course.id}
              onClick={() => router.push(`/instructor/courses/${course.id}`)}
              className="group bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-3xl border border-gray-200 dark:border-white/5 hover:border-blue-500/30 hover:shadow-[0_20px_40px_rgba(0,0,0,0.1)] dark:hover:shadow-[0_20px_40px_rgba(0,0,0,0.3)] transition-all duration-500 overflow-hidden cursor-pointer"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={course.course_image || "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=400"}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  alt=""
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity"></div>
                <div className="absolute bottom-4 left-6 flex items-center gap-2">
                  <span className="px-2 py-1 bg-blue-600 text-white text-[8px] font-bold rounded-md uppercase tracking-widest shadow-lg">
                    {course.category}
                  </span>
                </div>
              </div>

              <div className="p-8 space-y-4">
                <div className="space-y-2">
                  <h3 className="text-xl font-light text-gray-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {course.title}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-slate-500 line-clamp-2 leading-relaxed font-light italic">
                    {course.description || 'No descriptive metadata provided...'}
                  </p>
                </div>

                <div className="pt-4 border-t border-gray-100 dark:border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 dark:text-slate-600 uppercase tracking-widest">
                      <Clock className="w-3 h-3" />
                      {course.duration_weeks} Weeks
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 dark:text-slate-600 uppercase tracking-widest">
                      <Users className="w-3 h-3" />
                      {course._count?.student_enrollments || 0}
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-blue-500/10 dark:bg-white/5 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all text-blue-500 dark:text-slate-600">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="relative z-10 bg-white/50 dark:bg-white/5 backdrop-blur-xl rounded-[2.5rem] border border-gray-200 dark:border-white/10 p-20 text-center shadow-2xl">
          <div className="w-24 h-24 bg-gray-100 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center mx-auto mb-8 border border-gray-200 dark:border-white/5 shadow-inner">
            <BookOpen className="w-12 h-12 text-gray-300 dark:text-slate-700" />
          </div>
          <h2 className="text-2xl font-light text-gray-900 dark:text-white mb-4 italic">The registry is currently vacant.</h2>
          <p className="text-gray-500 dark:text-slate-500 font-light max-w-sm mx-auto mb-10 leading-relaxed">Initialize your first curriculum module to populate the instructional array.</p>
          <button
            onClick={() => router.push('/instructor/courses/new')}
            className="px-10 py-5 bg-blue-600 text-white rounded-2xl hover:bg-blue-500 transition-all font-medium shadow-xl shadow-blue-900/40"
          >
            Initialize Primary Module
          </button>
        </div>
      )}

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
