'use client'

import { useState, useEffect, useMemo } from 'react'
import { useAuth } from '@/lib/supabase/auth'
import {
  Search, BookOpen, Clock, Users, Play,
  ChevronRight, Zap, Star, Filter, X
} from 'lucide-react'
import Link from 'next/link'

const CATEGORY_LABELS: Record<string, string> = {
  coding: 'Coding & Dev',
  ai: 'AI',
  robotics: 'Robotics',
  general: 'General Tech',
}

const CATEGORY_COLORS: Record<string, string> = {
  coding: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  ai: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
  robotics: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
  general: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
}

const DIFFICULTY_LABELS: Record<number, string> = {
  1: 'Beginner', 2: 'Elementary', 3: 'Intermediate', 4: 'Advanced', 5: 'Expert',
}
const DIFFICULTY_COLORS: Record<number, string> = {
  1: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 dark:text-emerald-400',
  2: 'text-teal-600 bg-teal-50 dark:bg-teal-900/20 dark:text-teal-400',
  3: 'text-amber-600 bg-amber-50 dark:bg-amber-900/20 dark:text-amber-400',
  4: 'text-orange-600 bg-orange-50 dark:bg-orange-900/20 dark:text-orange-400',
  5: 'text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400',
}

function formatAgeGroup(raw: string) {
  return raw?.replace('AGE_', '').replace(/_/g, '-') || 'All Ages'
}

function CourseCardSkeleton() {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 overflow-hidden animate-pulse">
      <div className="h-48 bg-slate-200 dark:bg-slate-700" />
      <div className="p-5 space-y-3">
        <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/3" />
        <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
        <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-full" />
        <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-2/3" />
        <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded-xl mt-4" />
      </div>
    </div>
  )
}

export default function ExploreCoursesPage() {
  const { user } = useAuth()
  const [courses, setCourses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [studentAgeGroup, setStudentAgeGroup] = useState<string>('')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [error, setError] = useState('')

  useEffect(() => {
    const initData = async () => {
      if (!user?.email) return
      try {
        setLoading(true)

        // Try to detect age group (optional — for display only)
        const ageRes = await fetch(`/api/student/meet-link?student_email=${encodeURIComponent(user.email)}`)
        const ageData = await ageRes.json()
        const detectedAgeGroup = ageData.success && ageData.ageGroup ? ageData.ageGroup : null
        if (detectedAgeGroup) setStudentAgeGroup(detectedAgeGroup)

        // Always fetch all published courses regardless of age group
        const url = detectedAgeGroup
          ? `/api/student/courses?age_group=${encodeURIComponent(detectedAgeGroup)}`
          : '/api/student/courses'
        const res = await fetch(url)
        const data = await res.json()

        if (data.success) {
          setCourses(data.courses || [])
        } else {
          setError('Could not load courses. Please refresh.')
        }
      } catch {
        setError('Could not load courses. Please refresh.')
      } finally {
        setLoading(false)
      }
    }
    initData()
  }, [user?.email])

  // Collect unique categories from real courses
  const availableCategories = useMemo(() => {
    const cats = new Set(courses.map(c => c.category).filter(Boolean))
    return ['all', ...Array.from(cats)] as string[]
  }, [courses])

  const filtered = useMemo(() => {
    return courses.filter(c => {
      const matchSearch =
        c.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.category?.toLowerCase().includes(searchQuery.toLowerCase())
      const matchCat = activeCategory === 'all' || c.category === activeCategory
      return matchSearch && matchCat
    })
  }, [courses, searchQuery, activeCategory])

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-16">

      {/* ── Hero Banner ── */}
      <div className="bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 px-6 py-12 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
        </div>
        <div className="relative max-w-5xl mx-auto">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-yellow-300" />
            <span className="text-xs font-bold text-blue-200 uppercase tracking-widest">
              {studentAgeGroup
                ? `Courses for Ages ${formatAgeGroup(studentAgeGroup)}`
                : 'All Available Courses'}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-2 tracking-tight">
            Explore Courses
          </h1>
          <p className="text-blue-100 mb-8 max-w-lg">
            Browse instructor-created courses, watch lessons, and start building real skills today.
          </p>

          {/* Search bar */}
          <div className="relative max-w-xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by title, category, or keyword..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-10 py-3.5 rounded-2xl bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder-slate-400 outline-none shadow-lg focus:ring-2 focus:ring-white/30 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">

        {/* ── Category Filters ── */}
        {!loading && availableCategories.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
            {availableCategories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`flex-shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                  activeCategory === cat
                    ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                }`}
              >
                {cat === 'all' ? 'All Courses' : CATEGORY_LABELS[cat] || cat}
                {cat !== 'all' && (
                  <span className="ml-1.5 opacity-60">
                    ({courses.filter(c => c.category === cat).length})
                  </span>
                )}
              </button>
            ))}
          </div>
        )}

        {/* ── Error ── */}
        {error && (
          <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl text-sm text-red-700 dark:text-red-400">
            {error}
          </div>
        )}

        {/* ── Results count ── */}
        {!loading && !error && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {filtered.length === 0
                ? 'No courses found'
                : `${filtered.length} course${filtered.length !== 1 ? 's' : ''} available`}
            </p>
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline">
                Clear search
              </button>
            )}
          </div>
        )}

        {/* ── Course Grid ── */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => <CourseCardSkeleton key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800">
            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-3xl flex items-center justify-center mb-6">
              <BookOpen className="w-9 h-9 text-slate-300 dark:text-slate-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              {courses.length === 0 ? 'No courses yet' : 'No results found'}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">
              {courses.length === 0
                ? 'Your instructor has not published any courses yet. Check back soon!'
                : `No courses match "${searchQuery}". Try a different search or clear the filter.`}
            </p>
            {searchQuery && (
              <button
                onClick={() => { setSearchQuery(''); setActiveCategory('all') }}
                className="mt-6 px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((course, idx) => (
              <CourseCard key={course.id} course={course} index={idx} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Course Card ──────────────────────────────────────────────────────────────
function CourseCard({ course, index }: { course: any; index: number }) {
  const categoryColor = CATEGORY_COLORS[course.category] || CATEGORY_COLORS.general
  const difficultyLabel = DIFFICULTY_LABELS[course.difficulty_level] || 'Beginner'
  const difficultyColor = DIFFICULTY_COLORS[course.difficulty_level] || DIFFICULTY_COLORS[1]
  const videoCount = course.video_links?.length || 0
  const ageGroups: string[] = Array.isArray(course.age_groups)
    ? course.age_groups
    : course.age_group ? [course.age_group] : []

  return (
    <div
      className="group flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Thumbnail */}
      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 flex-shrink-0">
        {course.course_image ? (
          <img
            src={course.course_image}
            alt={course.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <BookOpen className="w-16 h-16 text-slate-300 dark:text-slate-600" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

        {/* Category badge */}
        <div className="absolute top-3 left-3">
          <span className={`px-2.5 py-1 text-[10px] font-black rounded-lg uppercase tracking-widest ${categoryColor}`}>
            {CATEGORY_LABELS[course.category] || course.category || 'General'}
          </span>
        </div>

        {/* Video count badge */}
        {videoCount > 0 && (
          <div className="absolute bottom-3 right-3 flex items-center gap-1 px-2.5 py-1 bg-black/60 backdrop-blur-sm rounded-lg">
            <Play className="w-3 h-3 text-white fill-white" />
            <span className="text-[10px] font-bold text-white">{videoCount} video{videoCount !== 1 ? 's' : ''}</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col">
        {/* Difficulty + Age */}
        <div className="flex items-center gap-2 mb-3">
          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md ${difficultyColor}`}>
            {difficultyLabel}
          </span>
          {ageGroups.length > 0 && (
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">
              Ages {formatAgeGroup(ageGroups[0])}
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug mb-2 line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
          {course.title}
        </h3>

        {/* Description */}
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2 mb-4">
          {course.description || 'No description available for this course.'}
        </p>

        {/* Meta row */}
        <div className="flex items-center gap-4 text-xs text-slate-400 dark:text-slate-500 mb-5">
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>{course.duration_weeks ? `${course.duration_weeks}w` : 'Self-paced'}</span>
          </div>
          {course.max_students && (
            <div className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5" />
              <span>Up to {course.max_students}</span>
            </div>
          )}
          {course.instructor?.name && (
            <div className="flex items-center gap-1 ml-auto truncate">
              <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
              <span className="truncate">{course.instructor.name}</span>
            </div>
          )}
        </div>

        {/* CTA */}
        <Link
          href={`/student/courses/${course.id}`}
          className="mt-auto flex items-center justify-center gap-2 w-full py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl transition-colors group/btn"
        >
          {videoCount > 0 ? (
            <><Play className="w-4 h-4 fill-white" /> Start Watching</>
          ) : (
            <><BookOpen className="w-4 h-4" /> View Course</>
          )}
          <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  )
}
