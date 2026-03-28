'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  BookOpen, Plus, Users, Clock, Search,
  ArrowRight, ArrowLeft, Target, ChevronDown
} from 'lucide-react'

export default function MyCoursesPage() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [ageFilter, setAgeFilter] = useState('ALL')
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) { router.push('/instructor/login'); return }

      const res = await fetch('/api/instructor/courses', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setCourses(data.courses || [])
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  if (!mounted) return null

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6 lg:p-10">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="h-16 bg-white dark:bg-slate-900 rounded-2xl animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-72 bg-white dark:bg-slate-900 rounded-2xl animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  const filtered = courses.filter((c: any) => {
    const matchSearch =
      c.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.category?.toLowerCase().includes(searchQuery.toLowerCase())

    if (ageFilter === 'ALL') return matchSearch

    const isPublished = c.status === 'PUBLISHED' || c.is_published === true
    const matchAge = Array.isArray(c.age_groups)
      ? c.age_groups.includes(ageFilter)
      : c.age_group === ageFilter

    return matchSearch && isPublished && matchAge
  })

  const DIFF_LABEL: Record<number, string> = {
    1: 'Beginner', 2: 'Elementary', 3: 'Intermediate', 4: 'Advanced', 5: 'Expert'
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-8">

        {/* Back */}
        <button
          onClick={() => router.push('/instructor/dashboard')}
          className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">My Courses</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
              {courses.length} course{courses.length !== 1 ? 's' : ''} created
            </p>
          </div>
          <button
            onClick={() => router.push('/instructor/courses/new')}
            className="flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-all shadow-md shadow-blue-500/20 active:scale-95 w-full sm:w-auto justify-center"
          >
            <Plus className="w-4 h-4" />
            New Course
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search courses..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
            />
          </div>

          <div className="relative">
            <select
              value={ageFilter}
              onChange={e => setAgeFilter(e.target.value)}
              className="appearance-none pl-4 pr-10 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 cursor-pointer transition-all"
            >
              <option value="ALL">All Ages</option>
              <option value="AGE_6_9">Ages 6–9</option>
              <option value="AGE_10_13">Ages 10–13</option>
              <option value="AGE_14_17">Ages 14–17</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Course Grid */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((course: any) => {
              const isLive = course.status === 'PUBLISHED' || course.is_published
              const ageLabel = Array.isArray(course.age_groups) && course.age_groups.length > 0
                ? course.age_groups.map((g: string) => g.replace('AGE_', '').replace('_', '–')).join(', ')
                : course.age_group || 'All ages'

              return (
                <div
                  key={course.id}
                  onClick={() => router.push(`/instructor/courses/${course.id}`)}
                  className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden cursor-pointer hover:shadow-lg hover:border-blue-200 dark:hover:border-blue-800 transition-all duration-200"
                >
                  {/* Thumbnail */}
                  <div className="relative h-44 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <img
                      src={course.course_image || 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=800'}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      alt=""
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

                    {/* Status badge */}
                    <div className="absolute top-3 right-3">
                      {isLive ? (
                        <span className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500 text-white text-[10px] font-bold rounded-lg uppercase tracking-wider">
                          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                          Live
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 bg-slate-700/80 backdrop-blur text-slate-200 text-[10px] font-bold rounded-lg uppercase tracking-wider">
                          Draft
                        </span>
                      )}
                    </div>

                    {/* Category */}
                    <div className="absolute bottom-3 left-3">
                      <span className="px-2.5 py-1 bg-blue-600 text-white text-[10px] font-bold rounded-lg uppercase tracking-wider">
                        {course.category}
                      </span>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-5">
                    <h3 className="font-bold text-slate-900 dark:text-white text-base leading-snug line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors mb-3">
                      {course.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <Target className="w-3 h-3" />
                        {DIFF_LABEL[course.difficulty_level] || 'Beginner'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {course.duration_weeks || 4} weeks
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        Ages {ageLabel}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                      <span className="text-xs text-slate-400 font-medium">
                        {course._count?.student_enrollments || 0} enrolled
                      </span>
                      <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center group-hover:bg-blue-600 transition-colors">
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-24 bg-white dark:bg-slate-900 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 text-center">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-5">
              <BookOpen className="w-8 h-8 text-slate-400" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              {searchQuery ? 'No courses found' : 'No courses yet'}
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 max-w-xs">
              {searchQuery
                ? 'Try a different search term or clear the filter.'
                : 'Create your first course so students can start learning.'}
            </p>
            {!searchQuery && (
              <button
                onClick={() => router.push('/instructor/courses/new')}
                className="flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-all"
              >
                <Plus className="w-4 h-4" />
                Create First Course
              </button>
            )}
          </div>
        )}

      </div>
    </div>
  )
}
