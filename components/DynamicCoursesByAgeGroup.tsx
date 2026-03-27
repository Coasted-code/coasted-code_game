'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  Play, BookOpen, Clock, Users, ChevronRight,
  Loader2, Star, GraduationCap
} from 'lucide-react'

// Map the static page IDs to DB age-group values
const AGE_GROUP_MAP: Record<string, string[]> = {
  '6-9':   ['AGE_6_9',   '6-9'],
  '10-13': ['AGE_10_13', '10-13'],
  '14-17': ['AGE_14_17', '14-17'],
}

const DIFFICULTY_LABELS: Record<number, string> = {
  1: 'Beginner', 2: 'Elementary', 3: 'Intermediate', 4: 'Advanced', 5: 'Expert',
}
const DIFFICULTY_COLORS: Record<number, string> = {
  1: 'bg-emerald-100 text-emerald-700',
  2: 'bg-teal-100 text-teal-700',
  3: 'bg-amber-100 text-amber-700',
  4: 'bg-orange-100 text-orange-700',
  5: 'bg-red-100 text-red-700',
}
const CATEGORY_LABELS: Record<string, string> = {
  coding: 'Coding & Dev',
  ai: 'AI',
  robotics: 'Robotics',
  general: 'General Tech',
}

interface Props {
  /** The static page age-band ID — '6-9' | '10-13' | '14-17' */
  ageBand: string
}

export default function DynamicCoursesByAgeGroup({ ageBand }: Props) {
  const [courses, setCourses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        // Try both the enum value and legacy string
        const ageGroupParam = AGE_GROUP_MAP[ageBand]?.[0] ?? ageBand
        const res = await fetch(`/api/student/courses?age_group=${encodeURIComponent(ageGroupParam)}`)
        const data = await res.json()
        if (data.success) setCourses(data.courses || [])
      } catch {
        // fail silently — the section simply won't render
      } finally {
        setLoading(false)
      }
    }
    fetchCourses()
  }, [ageBand])

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-8 text-slate-400 text-sm">
        <Loader2 className="w-4 h-4 animate-spin" />
        Loading available courses…
      </div>
    )
  }

  if (courses.length === 0) return null   // hide section if no courses

  return (
    <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800">
      <div className="flex items-center gap-2 mb-5">
        <GraduationCap className="w-4 h-4 text-blue-600" />
        <p className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
          Available Courses for Ages {ageBand}
        </p>
        <span className="ml-1 px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-[10px] font-black rounded-full">
          {courses.length}
        </span>
      </div>

      <div className="space-y-3">
        {courses.map(course => {
          const videoCount = course.video_links?.length || 0
          const diffLabel = DIFFICULTY_LABELS[course.difficulty_level] || 'Beginner'
          const diffColor = DIFFICULTY_COLORS[course.difficulty_level] || DIFFICULTY_COLORS[1]

          return (
            <Link
              key={course.id}
              href={`/student/courses/${course.id}`}
              className="group flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50 dark:hover:bg-blue-900/20 border border-slate-100 dark:border-slate-700 hover:border-blue-200 dark:hover:border-blue-800 rounded-2xl transition-all"
            >
              {/* Thumbnail */}
              <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-700 flex-shrink-0">
                {course.course_image ? (
                  <img src={course.course_image} alt={course.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <BookOpen className="w-6 h-6 text-slate-400" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md ${diffColor}`}>
                    {diffLabel}
                  </span>
                  {course.category && (
                    <span className="text-[10px] text-slate-400 font-semibold">
                      {CATEGORY_LABELS[course.category] || course.category}
                    </span>
                  )}
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-blue-600 transition-colors">
                  {course.title}
                </h4>
                <div className="flex items-center gap-3 mt-1 text-[10px] text-slate-400">
                  {course.duration_weeks && (
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />{course.duration_weeks} weeks
                    </span>
                  )}
                  {videoCount > 0 && (
                    <span className="flex items-center gap-1">
                      <Play className="w-3 h-3" />{videoCount} video{videoCount !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>
              </div>

              {/* Arrow */}
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
            </Link>
          )
        })}
      </div>
    </div>
  )
}
