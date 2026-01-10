'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  BookOpen,
  Plus,
  Users,
  Clock,
  Star,
  Play,
  ChevronRight,
  Sparkles,
  Search,
  Filter,
  MoreVertical,
  ArrowRight,
  TrendingUp,
  LayoutGrid,
  List
} from 'lucide-react'

export default function CourseDirectoryPage() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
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
      <div className="p-10 lg:p-16 space-y-12 animate-in fade-in duration-700">
        <div className="h-64 bg-slate-200 dark:bg-white/[0.03] rounded-[3rem] animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[1, 2, 3].map(i => <div key={i} className="h-[400px] bg-slate-200 dark:bg-white/[0.03] rounded-[2.5rem] animate-pulse"></div>)}
        </div>
      </div>
    )
  }

  const filteredCourses = courses.filter((c: any) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-24 space-y-12 relative overflow-hidden transition-colors duration-500 font-plus-jakarta">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[5%] right-[5%] w-[500px] h-[500px] bg-blue-500/[0.03] rounded-full blur-[100px]"></div>
        <div className="absolute bottom-[5%] left-[5%] w-[400px] h-[400px] bg-purple-500/[0.03] rounded-full blur-[100px]"></div>
      </div>

      {/* Page Header */}
      <div className="relative z-10 cc-glass rounded-[3rem] p-10 lg:p-16 border shadow-2xl overflow-hidden group">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-500/[0.05] dark:bg-blue-400/[0.02] rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2"></div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-12 relative z-10">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-900/30">
                <BookOpen className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-[0.3em]">
                Curriculum Management
              </span>
            </div>
            <h1 className="text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              Course <span className="text-blue-600 dark:text-blue-400">Directory</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-lg font-light leading-relaxed max-w-xl">
              Manage, refine, and deploy your instructional modules across the global learning network.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by title or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-6 py-4 bg-white/50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-400 text-sm font-medium"
              />
            </div>
            <button
              onClick={() => router.push('/instructor/courses/new')}
              className="cc-btn-primary w-full sm:w-auto px-10 py-4 rounded-2xl flex items-center justify-center gap-2 group shadow-xl shadow-blue-900/20"
            >
              <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
              <span>Create Course</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      {filteredCourses.length > 0 ? (
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCourses.map((course: any, i) => (
            <div
              key={course.id}
              onClick={() => router.push(`/instructor/courses/${course.id}`)}
              className="group relative flex flex-col bg-white dark:bg-white/[0.02] border border-slate-100 dark:border-white/[0.05] rounded-[2.5rem] transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15)] dark:hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.4)] cursor-pointer overflow-hidden"
            >
              {/* Image Section */}
              <div className="relative h-64 overflow-hidden">
                <img
                  src={course.course_image || "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=600"}
                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                  alt=""
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent"></div>

                <div className="absolute top-6 left-6 flex gap-2">
                  <span className="px-3 py-1 bg-blue-600 text-white text-[9px] font-bold rounded-full uppercase tracking-widest shadow-lg shadow-blue-900/20 border border-blue-400/20">
                    {course.category}
                  </span>
                  <span className="px-3 py-1 bg-white/10 backdrop-blur-md text-white text-[9px] font-bold rounded-full uppercase tracking-widest border border-white/20">
                    {course.age_group}
                  </span>
                </div>

                <button className="absolute bottom-6 right-6 w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0">
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>

              {/* Content Section */}
              <div className="p-8 flex-1 flex flex-col space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                    <TrendingUp className="w-3 h-3 text-emerald-500" />
                    <span>Lv.{course.difficulty_level || 1} • {course.duration_weeks || 8} Weeks</span>
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors uppercase tracking-tight">
                    {course.title}
                  </h3>
                  <p className="text-slate-500 dark:text-slate-500 text-sm font-light line-clamp-2 leading-relaxed italic">
                    {course.description || 'Modern curriculum module designed for high-impact technical education.'}
                  </p>
                </div>

                <div className="pt-6 border-t border-slate-50 dark:border-white/[0.05] grid grid-cols-2 gap-4 mt-auto">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-white/5 flex items-center justify-center border border-slate-100 dark:border-white/5">
                      <Users className="w-4 h-4 text-slate-400" />
                    </div>
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Students</p>
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{course._count?.student_enrollments || 0}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-white/5 flex items-center justify-center border border-slate-100 dark:border-white/5">
                      <Star className="w-4 h-4 text-amber-500" />
                    </div>
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Rating</p>
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-200">4.9</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Hover Glow */}
              <div className="absolute inset-0 border-[3px] border-blue-600/0 group-hover:border-blue-600/20 rounded-[2.5rem] transition-all duration-500 pointer-events-none"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="cc-glass rounded-[4rem] border shadow-2xl p-24 text-center space-y-8 max-w-4xl mx-auto mt-12">
          <div className="relative w-24 h-24 mx-auto">
            <div className="absolute inset-0 bg-blue-500 rounded-3xl blur-2xl opacity-20"></div>
            <div className="relative w-full h-full bg-slate-50 dark:bg-white/5 rounded-3xl flex items-center justify-center border border-slate-200 dark:border-white/10">
              <BookOpen className="w-10 h-10 text-slate-300 dark:text-slate-700" />
            </div>
          </div>
          <div className="space-y-4">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">The Directory is Empty</h2>
            <p className="text-slate-500 dark:text-slate-500 text-lg font-light max-w-md mx-auto leading-relaxed italic">
              You haven't initialized any curriculum modules yet. Launch your first course to begin teaching.
            </p>
          </div>
          <button
            onClick={() => router.push('/instructor/courses/new')}
            className="cc-btn-primary px-12 py-5 rounded-[2rem] font-bold text-sm uppercase tracking-widest shadow-2xl shadow-blue-500/40"
          >
            Initialize Primary Module
          </button>
        </div>
      )}

      {/* Grid Utility Styles */}
      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob { animation: blob 15s infinite; }
      `}</style>
    </div>
  )
}
