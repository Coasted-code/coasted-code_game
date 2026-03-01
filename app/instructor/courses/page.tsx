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
  List,
  Target,
  Zap,
  Monitor,
  Cpu,
  ArrowLeft
} from 'lucide-react'

export default function CourseDirectoryPage() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [previewAgeGroup, setPreviewAgeGroup] = useState('ALL')
  const [newCourse, setNewCourse] = useState({
    title: '',
    category: 'Computer Science',
    age_group: '6-9',
    difficulty_level: 1,
    description: ''
  })
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
    fetchCourses()
  }, [])

  const handleCreateCourse = async () => {
    if (!newCourse.title) return
    setSubmitting(true)

    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) return

      const response = await fetch('/api/instructor/courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newCourse)
      })

      if (response.ok) {
        setShowCreateModal(false)
        fetchCourses()
        setNewCourse({
          title: '',
          category: 'Computer Science',
          age_group: '6-9',
          difficulty_level: 1,
          description: ''
        })
      }
    } catch (error) {
      console.error('Failed to create course:', error)
    } finally {
      setSubmitting(false)
    }
  }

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
      <div className="p-10 lg:p-16 space-y-16 animate-in fade-in duration-1000">
        <div className="h-96 bg-slate-50/50 dark:bg-white/[0.01] rounded-[3.5rem] animate-pulse border border-slate-100 dark:border-white/5 shadow-inner"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-[450px] bg-slate-50/50 dark:bg-white/[0.01] rounded-[3rem] animate-pulse border border-slate-100 dark:border-white/5 shadow-inner"></div>
          ))}
        </div>
      </div>
    )
  }

  const filteredCourses = courses.filter((c: any) => {
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.category.toLowerCase().includes(searchQuery.toLowerCase())

    if (previewAgeGroup === 'ALL') return matchesSearch

    // Preview logic: must be published and match the selected age group
    const isPublished = c.status === 'PUBLISHED' || c.is_published === true
    const matchesAgeGroup = c.age_groups?.includes(previewAgeGroup) || c.age_group === previewAgeGroup

    return matchesSearch && isPublished && matchesAgeGroup
  })

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-32 space-y-20 relative overflow-hidden transition-colors duration-700 font-plus-jakarta">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[5%] right-[5%] w-[800px] h-[800px] bg-blue-500/[0.02] rounded-full blur-[140px]"></div>
        <div className="absolute bottom-[20%] left-[5%] w-[600px] h-[600px] bg-purple-500/[0.02] rounded-full blur-[140px]"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto space-y-20">
        {/* Header Section */}
        <div className="cc-glass rounded-[4rem] p-12 lg:p-20 border-none shadow-2xl relative overflow-hidden group bg-white/40 dark:bg-white/[0.01]">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/[0.02] dark:bg-blue-400/[0.01] rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2 transition-transform duration-[10s] group-hover:scale-110"></div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-16 relative z-10">
            <div className="flex items-center gap-10">
              <button
                onClick={() => router.push('/instructor/dashboard')}
                className="p-5 bg-white/60 dark:bg-white/[0.03] hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-900 rounded-[2rem] transition-all text-slate-400 border border-slate-100 dark:border-white/5 shadow-sm active:scale-90"
              >
                <ArrowLeft strokeWidth={1.5} className="w-7 h-7" />
              </button>
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.6)] animate-pulse"></div>
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-[0.4em] leading-none">Curriculum</span>
                </div>
                <h1 className="text-6xl lg:text-7xl font-semibold tracking-tight text-slate-900 dark:text-white leading-none uppercase tracking-tight">Courses</h1>
                <p className="text-slate-500 dark:text-slate-400 text-2xl font-light leading-relaxed max-w-2xl italic opacity-80">Manage your course offerings and student curriculum.</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-8 w-full md:w-auto">
              <div className="relative group/search w-full sm:w-[350px]">
                <Search strokeWidth={1.5} className="absolute left-8 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within/search:text-blue-500 transition-colors" />
                <input
                  type="text"
                  placeholder="Filter curriculum..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-20 pr-10 py-6 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2.5rem] outline-none transition-all placeholder:opacity-20 text-lg font-medium shadow-inner"
                />
              </div>

              <div className="relative group/filter w-full sm:w-[200px]">
                <Filter strokeWidth={1.5} className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <select
                  value={previewAgeGroup}
                  onChange={(e) => setPreviewAgeGroup(e.target.value)}
                  className="w-full pl-12 pr-10 py-6 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2.5rem] outline-none transition-all text-sm font-bold uppercase tracking-wider shadow-inner appearance-none cursor-pointer text-slate-700 dark:text-slate-300"
                >
                  <option value="ALL">All Age Groups</option>
                  <option value="AGE_6_9">Preview 6-9</option>
                  <option value="AGE_10_13">Preview 10-13</option>
                  <option value="AGE_14_17">Preview 14-17</option>
                </select>
              </div>

              <button
                onClick={() => setShowCreateModal(true)}
                className="cc-btn-primary px-12 py-6 rounded-[2.5rem] flex items-center gap-6 shadow-2xl active:scale-95 text-[11px] font-bold uppercase tracking-[0.3em] transition-all group w-full sm:w-auto"
              >
                <Plus strokeWidth={2.5} className="w-5 h-5 group-hover:rotate-90 transition-transform duration-500" />
                <span>Create Course</span>
              </button>
            </div>
          </div>
        </div>

        {/* Courses Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {filteredCourses.length > 0 ? (
            filteredCourses.map((course: any, index) => (
              <div
                key={course.id}
                onClick={() => router.push(`/instructor/courses/${course.id}`)}
                className="group relative flex flex-col bg-white/40 dark:bg-white/[0.01] border-none rounded-[4.5rem] transition-all duration-700 hover:scale-[1.01] hover:shadow-2xl cursor-pointer overflow-hidden backdrop-blur-md shadow-xl animate-in fade-in slide-in-from-bottom-8"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="relative h-96 overflow-hidden">
                  <img
                    src={course.course_image || "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=600"}
                    className="w-full h-full object-cover transition-transform duration-[4s] group-hover:scale-110"
                    alt=""
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent"></div>

                  <div className="absolute top-10 left-10 flex gap-4">
                    <span className="px-5 py-2 bg-blue-600/90 backdrop-blur-md text-white text-[9px] font-bold rounded-xl uppercase tracking-widest border border-white/20 shadow-2xl">
                      {course.category}
                    </span>
                    <span className="px-5 py-2 bg-black/40 backdrop-blur-md text-white text-[9px] font-bold rounded-xl uppercase tracking-widest border border-white/10 shadow-2xl">
                      {course.age_group} Years
                    </span>
                  </div>

                  <div className="absolute bottom-10 right-10 w-16 h-16 rounded-[1.75rem] bg-white dark:bg-slate-900 border border-white/20 flex items-center justify-center text-slate-900 dark:text-white opacity-0 group-hover:opacity-100 transition-all duration-700 translate-y-8 group-hover:translate-y-0 shadow-[0_30px_60px_rgba(0,0,0,0.4)] relative z-20">
                    <ArrowRight strokeWidth={2.5} className="w-7 h-7" />
                  </div>
                </div>

                <div className="p-12 lg:p-14 flex-1 flex flex-col space-y-12">
                  <div className="space-y-6">
                    <div className="flex items-center gap-4 text-[10px] font-bold text-slate-500 uppercase tracking-[0.4em]">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/60"></div>
                      <span>Level {course.difficulty_level || 1} • {course.duration || '8W'} Weeks</span>
                    </div>
                    <h3 className="text-4xl font-semibold text-slate-900 dark:text-white leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-700 uppercase tracking-tight">
                      {course.title}
                    </h3>
                    <p className="text-slate-500 dark:text-slate-500 text-lg font-light line-clamp-2 leading-relaxed italic opacity-80">
                      "{course.description || 'No description available for this course.'}"
                    </p>
                  </div>

                  <div className="pt-12 border-t border-slate-100 dark:border-white/[0.03] grid grid-cols-2 gap-10 mt-auto">
                    <div className="flex items-center gap-6">
                      <div className="w-14 h-14 rounded-2xl bg-white/60 dark:bg-white/[0.02] flex items-center justify-center border border-slate-100 dark:border-white/5 shadow-inner">
                        <Users strokeWidth={1.5} className="w-6 h-6 text-slate-400" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest opacity-60 leading-none">Students</p>
                        <p className="text-2xl font-semibold text-slate-800 dark:text-slate-200 tracking-tighter">{course._count?.student_enrollments || 0}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="w-14 h-14 rounded-2xl bg-white/60 dark:bg-white/[0.02] flex items-center justify-center border border-slate-100 dark:border-white/5 shadow-inner">
                        <Star strokeWidth={1.5} className="w-6 h-6 text-amber-500 opacity-60" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest opacity-60 leading-none">Rating</p>
                        <p className="text-2xl font-semibold text-slate-800 dark:text-slate-200 tracking-tighter">4.9</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-40 text-center space-y-12 cc-glass rounded-[5rem] border-none shadow-2xl overflow-hidden group bg-white/40 dark:bg-white/[0.01]">
              <div className="w-32 h-32 bg-slate-50/50 dark:bg-white/[0.02] rounded-[3rem] flex items-center justify-center mx-auto mb-12 border border-slate-100 dark:border-white/5 shadow-inner group-hover:scale-110 transition-transform duration-1000">
                <BookOpen strokeWidth={0.5} className="w-16 h-16 text-slate-200 dark:text-slate-800" />
              </div>
              <div className="space-y-6">
                <h2 className="text-4xl font-semibold text-slate-900 dark:text-white uppercase tracking-widest leading-none">No Courses</h2>
                <p className="text-slate-500 dark:text-slate-500 text-2xl font-light max-w-lg mx-auto leading-relaxed italic opacity-60">
                  No courses found. Create your first course to get started.
                </p>
              </div>
              <button
                onClick={() => setShowCreateModal(true)}
                className="cc-btn-primary px-16 py-6 rounded-[2.5rem] font-bold text-[11px] uppercase tracking-[0.4em] shadow-2xl active:scale-95 transition-all"
              >
                Create First Course
              </button>
            </div>
          )}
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

      {/* Create Course Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 lg:p-12">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-500" onClick={() => setShowCreateModal(false)}></div>
          <div className="relative w-full max-w-2xl bg-white dark:bg-[#0B0F1A] rounded-[3rem] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-500">
            <div className="p-8 border-b border-slate-100 dark:border-white/5 flex items-center justify-between bg-white/50 dark:bg-white/[0.02] backdrop-blur-xl">
              <div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Create Course</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Add details below</p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-100 dark:bg-white/5 text-slate-500 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
              >
                <List strokeWidth={2.5} className="w-5 h-5 rotate-45" />
              </button>
            </div>

            <div className="p-8 space-y-6">
              <div className="space-y-3">
                <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Course Title</label>
                <input
                  type="text"
                  value={newCourse.title}
                  onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                  className="w-full px-6 py-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl text-lg font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:text-slate-300"
                  placeholder="e.g. Introduction to Python"
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Category</label>
                  <select
                    value={newCourse.category}
                    onChange={(e) => setNewCourse({ ...newCourse, category: e.target.value })}
                    className="w-full px-6 py-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                  >
                    <option>Computer Science</option>
                    <option>Robotics</option>
                    <option>AI & Data</option>
                    <option>Design</option>
                  </select>
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Difficulty Level</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[1, 2, 3].map(level => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setNewCourse({ ...newCourse, difficulty_level: level })}
                        className={`py-3 rounded-xl font-bold text-sm transition-all ${newCourse.difficulty_level === level
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-lg'
                          : 'bg-slate-50 dark:bg-white/5 text-slate-400 hover:bg-slate-100'}`}
                      >
                        Lvl {level}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Description</label>
                <textarea
                  rows={3}
                  value={newCourse.description}
                  onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                  className="w-full px-6 py-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl font-medium outline-none focus:ring-2 focus:ring-blue-500/20 transition-all resize-none placeholder:text-slate-300"
                  placeholder="Overview of the course..."
                />
              </div>

              <button
                onClick={handleCreateCourse}
                disabled={submitting}
                className="w-full py-5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-xs uppercase tracking-widest shadow-xl active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50 mt-4"
              >
                {submitting ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Zap className="w-5 h-5" />
                    <span>Create Course</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
