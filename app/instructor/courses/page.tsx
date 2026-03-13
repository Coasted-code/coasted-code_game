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
    <div className="min-h-screen bg-[#F7F9FC] dark:bg-[#0B0F1A] p-6 lg:p-10 pb-32 space-y-12 transition-colors duration-700 font-plus-jakarta">
      <div className="max-w-[1400px] mx-auto space-y-10">
        {/* Professional Header Section */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-8 animate-in fade-in duration-500 pt-4">
          <div className="flex items-center gap-6">
            <button
              onClick={() => router.push('/instructor/dashboard')}
              className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/80 rounded-xl transition-colors shadow-sm text-slate-500 dark:text-slate-400"
            >
              <ArrowLeft strokeWidth={2} className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
                Course Directory
              </h1>
              <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">
                Manage your curriculum and curriculum offerings.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
            <div className="relative w-full sm:w-[300px]">
              <Search strokeWidth={2} className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search courses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20 text-sm font-medium shadow-sm transition-all text-slate-900 dark:text-white placeholder:text-slate-400"
              />
            </div>

            <div className="relative w-full sm:w-[180px]">
              <Filter strokeWidth={2} className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <select
                value={previewAgeGroup}
                onChange={(e) => setPreviewAgeGroup(e.target.value)}
                className="w-full pl-11 pr-8 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20 text-sm font-medium shadow-sm transition-all appearance-none cursor-pointer text-slate-700 dark:text-slate-300"
              >
                <option value="ALL">All Categories</option>
                <option value="AGE_6_9">Ages 6-9</option>
                <option value="AGE_10_13">Ages 10-13</option>
                <option value="AGE_14_17">Ages 14-17</option>
              </select>
            </div>

            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center justify-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-lg transition-colors shadow-sm whitespace-nowrap w-full sm:w-auto"
            >
              <Plus strokeWidth={2.5} className="w-4 h-4" />
              Create Course
            </button>
          </div>
        </div>

        {/* Courses Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {filteredCourses.length > 0 ? (
            filteredCourses.map((course: any, index) => (
              <div
                key={course.id}
                onClick={() => router.push(`/instructor/courses/${course.id}`)}
                className="group relative flex flex-col bg-white dark:bg-[#151B2B] border border-slate-200 dark:border-slate-800 rounded-2xl transition-all duration-300 hover:shadow-xl cursor-pointer overflow-hidden animate-in fade-in"
              >
                <div className="relative h-48 overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img
                    src={course.course_image || "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=600"}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    alt=""
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>

                  <div className="absolute top-4 left-4 flex gap-2">
                    <span className="px-3 py-1 bg-white/90 backdrop-blur-md text-slate-900 text-[10px] font-bold rounded uppercase tracking-wider shadow-sm">
                      {course.category}
                    </span>
                    <span className="px-3 py-1 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold rounded uppercase tracking-wider shadow-sm">
                      {course.age_group} Years
                    </span>
                  </div>

                  {course.status === 'PUBLISHED' || course.is_published ? (
                    <div className="absolute bottom-4 left-4 flex items-center gap-1.5 bg-emerald-500/90 text-white px-2 py-1 rounded text-[10px] uppercase font-bold tracking-wider backdrop-blur-md">
                      <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></div> Live
                    </div>
                  ) : (
                    <div className="absolute bottom-4 left-4 bg-slate-800/90 text-white px-2 py-1 rounded text-[10px] uppercase font-bold tracking-wider backdrop-blur-md">
                      Draft
                    </div>
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col space-y-4">
                  <div>
                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">
                      <span>Lvl {course.difficulty_level || 1} • {course.duration || '8W'} Weeks</span>
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-2 line-clamp-2 leading-relaxed">
                      {course.description || 'No description available for this course.'}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between mt-auto">
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-slate-400" />
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{course._count?.student_enrollments || 0}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Star className="w-4 h-4 text-amber-500" />
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">4.9</span>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-24 text-center space-y-6 bg-white dark:bg-[#151B2B] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center">
              <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center shadow-inner">
                <BookOpen className="w-8 h-8 text-slate-300 dark:text-slate-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">No Courses Available</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 max-w-md mx-auto">
                  Get started by building your first curriculum offering. Active courses will appear here.
                </p>
              </div>
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-6 py-2.5 bg-blue-600 text-white font-bold text-sm rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
              >
                Assemble First Course
              </button>
            </div>
          )}
        </div>
      </div>


      {/* Create Course Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setShowCreateModal(false)}></div>
          <div className="relative w-full max-w-lg bg-white dark:bg-[#151B2B] rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Create Course</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Configure your new curriculum offering.</p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 transition-colors"
              >
                <Plus className="w-5 h-5 rotate-45" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Course Title</label>
                <input
                  type="text"
                  value={newCourse.title}
                  onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                  className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:text-slate-400"
                  placeholder="e.g. Introduction to Python"
                />
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Category</label>
                  <select
                    value={newCourse.category}
                    onChange={(e) => setNewCourse({ ...newCourse, category: e.target.value })}
                    className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                  >
                    <option>Computer Science</option>
                    <option>Robotics</option>
                    <option>AI & Data</option>
                    <option>Design</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Target Age</label>
                  <select
                    value={newCourse.age_group}
                    onChange={(e) => setNewCourse({ ...newCourse, age_group: e.target.value, age_groups: [e.target.value] })}
                    className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                  >
                    <option value="6-9">6-9 Years</option>
                    <option value="10-13">10-13 Years</option>
                    <option value="14-17">14-17 Years</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Description</label>
                <textarea
                  rows={3}
                  value={newCourse.description}
                  onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                  className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500/20 transition-all resize-none placeholder:text-slate-400"
                  placeholder="Overview of the course content..."
                />
              </div>

              <div className="pt-2">
                <button
                  onClick={handleCreateCourse}
                  disabled={submitting || !newCourse.title}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-sm shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>Create & Publish</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
