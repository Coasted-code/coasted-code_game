'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Play, BookOpen, Clock, ChevronRight, Loader2, Brain, Code2, Cpu } from 'lucide-react'

const DIFFICULTY_LABELS: Record<number, string> = {
  1: 'Beginner', 2: 'Elementary', 3: 'Intermediate', 4: 'Advanced', 5: 'Expert',
}
const DIFFICULTY_COLORS: Record<number, string> = {
  1: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  2: 'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300',
  3: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  4: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
  5: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
}

const DOMAINS = [
  {
    id: 'ai',
    label: 'AI',
    description: 'Machine learning, intelligent systems, and real-world AI applications.',
    icon: Brain,
    accent: 'from-violet-500 to-purple-600',
    iconBg: 'bg-violet-50 dark:bg-violet-900/30',
    iconColor: 'text-violet-600 dark:text-violet-400',
    border: 'border-violet-200 dark:border-violet-800',
    badge: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
    categories: ['ai'],
  },
  {
    id: 'programming',
    label: 'Programming',
    description: 'Python, JavaScript, web development, logic, and software fundamentals.',
    icon: Code2,
    accent: 'from-blue-500 to-blue-600',
    iconBg: 'bg-blue-50 dark:bg-blue-900/30',
    iconColor: 'text-blue-600 dark:text-blue-400',
    border: 'border-blue-200 dark:border-blue-800',
    badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    categories: ['coding', 'general'],
  },
  {
    id: 'robotics',
    label: 'Robotics',
    description: 'Sensors, motors, automation, and building real-world robotic systems.',
    icon: Cpu,
    accent: 'from-orange-500 to-amber-500',
    iconBg: 'bg-orange-50 dark:bg-orange-900/30',
    iconColor: 'text-orange-600 dark:text-orange-400',
    border: 'border-orange-200 dark:border-orange-800',
    badge: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
    categories: ['robotics'],
  },
]

export default function DynamicAllCourses() {
  const [courses, setCourses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await fetch('/api/student/courses')
        const data = await res.json()
        if (data.success) setCourses(data.courses || [])
      } catch {
        // fail silently
      } finally {
        setLoading(false)
      }
    }
    fetchCourses()
  }, [])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <p className="text-sm font-medium">Loading courses…</p>
      </div>
    )
  }

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      {DOMAINS.map(domain => {
        const Icon = domain.icon
        const domainCourses = courses.filter(c => domain.categories.includes(c.category))

        return (
          <div
            key={domain.id}
            className={`flex flex-col bg-white dark:bg-slate-900 rounded-2xl border ${domain.border} overflow-hidden shadow-sm`}
          >
            {/* Domain header */}
            <div className={`bg-gradient-to-br ${domain.accent} p-6`}>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-xl font-extrabold text-white">{domain.label}</h3>
              </div>
              <p className="text-white/80 text-sm leading-relaxed">{domain.description}</p>
              <div className="mt-3 inline-flex items-center gap-1.5 bg-white/20 px-2.5 py-1 rounded-full text-white text-[11px] font-bold">
                {domainCourses.length} course{domainCourses.length !== 1 ? 's' : ''}
              </div>
            </div>

            {/* Courses list */}
            <div className="flex flex-col flex-1 p-4 gap-3">
              {domainCourses.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 gap-2 text-center">
                  <div className={`w-10 h-10 rounded-xl ${domain.iconBg} flex items-center justify-center`}>
                    <Icon className={`w-5 h-5 ${domain.iconColor}`} />
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Coming soon</p>
                  <p className="text-slate-400 dark:text-slate-500 text-xs">Instructors are building content for this domain.</p>
                </div>
              ) : (
                domainCourses.map(course => {
                  const videoCount = course.video_links?.length || 0
                  const diffLabel = DIFFICULTY_LABELS[course.difficulty_level] || 'Beginner'
                  const diffColor = DIFFICULTY_COLORS[course.difficulty_level] || DIFFICULTY_COLORS[1]

                  return (
                    <Link
                      key={course.id}
                      href={`/student/courses/${course.id}`}
                      className="group flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-xl transition-all"
                    >
                      {/* Thumbnail */}
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-200 dark:bg-slate-700 flex-shrink-0">
                        {course.course_image ? (
                          <img src={course.course_image} alt={course.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <BookOpen className="w-5 h-5 text-slate-400" />
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {course.title}
                        </h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`px-1.5 py-0.5 text-[10px] font-bold rounded ${diffColor}`}>
                            {diffLabel}
                          </span>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center gap-1">
                            {course.duration_weeks && (
                              <><Clock className="w-2.5 h-2.5" />{course.duration_weeks}w</>
                            )}
                            {videoCount > 0 && (
                              <><Play className="w-2.5 h-2.5 ml-1" />{videoCount}</>
                            )}
                          </span>
                        </div>
                      </div>

                      <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-blue-500 transition-all flex-shrink-0" />
                    </Link>
                  )
                })
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
