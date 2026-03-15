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
  const [previewAgeGroup, setPreviewAgeGroup] = useState('ALL')
  const router = useRouter()
  // Modal logic removed, routing to course wizard instead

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
    
    // Check if the exact enum matches the array of age groups
    const matchesAgeGroup = Array.isArray(c.age_groups) 
        ? c.age_groups.includes(previewAgeGroup)
        : c.age_group === previewAgeGroup || c.age_groups === previewAgeGroup

    return matchesSearch && isPublished && matchesAgeGroup
  })

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F1A] pb-40 relative overflow-hidden transition-colors duration-700 font-plus-jakarta">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[1000px] h-[1000px] bg-blue-500/[0.03] rounded-full blur-[150px]"></div>
        <div className="absolute bottom-[20%] left-[-5%] w-[800px] h-[800px] bg-indigo-500/[0.02] rounded-full blur-[150px]"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 pt-12 space-y-12">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-8 animate-in fade-in duration-500">
          <div className="flex items-center gap-6">
            <button
              onClick={() => router.push('/instructor/dashboard')}
              className="group flex items-center gap-3 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all font-bold text-[10px] uppercase tracking-[0.3em]"
            >
              <div className="p-3 bg-white dark:bg-white/5 rounded-xl border border-slate-200 dark:border-white/10 group-hover:scale-95 transition-transform shadow-sm">
                <ArrowLeft strokeWidth={2.5} className="w-4 h-4" />
              </div>
              Back to Dashboard
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-end justify-between gap-8 mb-4">
            <div>
              <h1 className="text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
                Course Directory
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-xl font-light mt-2 max-w-2xl">
                Manage your curriculum and track course progression.
              </p>
            </div>

            <button
              onClick={() => router.push('/instructor/courses/new')}
              className="flex items-center gap-3 px-8 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[1.5rem] font-bold text-[10px] uppercase tracking-widest shadow-xl active:scale-95 hover:scale-105 transition-all w-full md:w-auto justify-center"
            >
              <Sparkles strokeWidth={2.5} className="w-4 h-4" />
              Create Core Instruction
            </button>
        </div>

        {/* Filters Bar */}
        <div className="flex flex-col sm:flex-row items-center gap-4 bg-white/60 dark:bg-white/[0.02] p-4 rounded-[2rem] border border-slate-100 dark:border-white/5 shadow-sm backdrop-blur-xl">
            <div className="relative w-full sm:w-[400px]">
              <Search strokeWidth={2.5} className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search repository..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-14 pr-6 py-4 bg-slate-50 dark:bg-white/[0.02] border-none rounded-[1.5rem] outline-none focus:ring-2 focus:ring-blue-500/20 text-sm font-bold shadow-inner transition-all text-slate-900 dark:text-white placeholder:text-slate-400 uppercase tracking-wider"
              />
            </div>

            <div className="relative w-full sm:w-[250px]">
              <Filter strokeWidth={2.5} className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <select
                value={previewAgeGroup}
                onChange={(e) => setPreviewAgeGroup(e.target.value)}
                className="w-full pl-14 pr-10 py-4 bg-slate-50 dark:bg-white/[0.02] border-none rounded-[1.5rem] outline-none focus:ring-2 focus:ring-blue-500/20 text-sm font-bold shadow-inner transition-all appearance-none cursor-pointer text-slate-700 dark:text-slate-300 uppercase tracking-wider"
              >
                <option value="ALL">All Demographics</option>
                <option value="AGE_6_9">Ages 6 - 9</option>
                <option value="AGE_10_13">Ages 10 - 13</option>
                <option value="AGE_14_17">Ages 14 - 17</option>
              </select>
            </div>
        </div>

        {/* Courses Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCourses.length > 0 ? (
            filteredCourses.map((course: any, index) => (
              <div
                key={course.id}
                onClick={() => router.push(`/instructor/courses/${course.id}`)}
                className="group relative flex flex-col bg-white/80 dark:bg-white/[0.02] backdrop-blur-2xl border border-slate-100 dark:border-white/5 rounded-[2.5rem] transition-all duration-500 hover:shadow-[0_40px_80px_-20px_rgba(59,130,246,0.15)] hover:border-blue-500/30 dark:hover:border-blue-500/20 cursor-pointer overflow-hidden transform hover:-translate-y-2"
              >
                <div className="relative h-56 overflow-hidden bg-slate-100 dark:bg-slate-900 rounded-[2rem] m-2">
                  <img
                    src={course.course_image || "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=800"}
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                    alt=""
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent mix-blend-multiply opacity-80 group-hover:opacity-100 transition-opacity"></div>

                  <div className="absolute top-5 left-5 right-5 flex justify-between items-start">
                    <div className="flex flex-col gap-2">
                      <span className="self-start px-4 py-1.5 bg-blue-500/20 backdrop-blur-xl text-white text-[9px] font-black rounded-xl uppercase tracking-[0.2em] border border-white/20 shadow-xl">
                        {course.category}
                      </span>
                      <span className="self-start px-4 py-1.5 bg-black/40 backdrop-blur-xl text-white text-[9px] font-black rounded-xl uppercase tracking-[0.2em] border border-white/10 shadow-xl">
                        {Array.isArray(course.age_groups) && course.age_groups.length > 0 
                          ? course.age_groups.map((g: string) => g.replace('AGE_', '').replace('_', '-')).join(', ') 
                          : (course.age_group || 'All')}
                      </span>
                    </div>

                    {course.status === 'PUBLISHED' || course.is_published ? (
                      <div className="flex items-center gap-2 bg-emerald-500/20 backdrop-blur-xl border border-emerald-500/30 text-white px-3 py-1.5 rounded-xl text-[9px] uppercase font-black tracking-widest shadow-xl">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_10px_rgba(52,211,153,0.8)]"></div> Live
                      </div>
                    ) : (
                      <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 text-slate-300 px-3 py-1.5 rounded-xl text-[9px] uppercase font-black tracking-widest shadow-xl">
                        Draft
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-8 flex-1 flex flex-col space-y-5">
                  <div>
                    <div className="flex items-center gap-3 text-[9px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4">
                      <span className="flex items-center gap-1.5">
                        <Target className="w-3 h-3 text-blue-500" />
                        Level {course.difficulty_level || 1}
                      </span>
                      <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700"></span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3 h-3 text-emerald-500" />
                        {course.duration_weeks ? `${course.duration_weeks}w` : '4w'}
                      </span>
                    </div>
                    <h3 className="text-2xl font-black text-slate-900 dark:text-white leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                       {course.title}
                    </h3>
                  </div>

                  <div className="pt-6 border-t border-slate-100 dark:border-white/5 flex items-center justify-between mt-auto">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center">
                        <Users className="w-4 h-4 text-slate-500" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Enrolled</span>
                        <span className="text-sm font-bold text-slate-900 dark:text-white leading-none">{course._count?.student_enrollments || 0}</span>
                      </div>
                    </div>
                    
                    <div className="w-10 h-10 rounded-2xl bg-slate-50 dark:bg-white/5 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white group-hover:scale-110 transition-all border border-slate-200 dark:border-white/10 text-slate-400">
                        <ArrowRight strokeWidth={2.5} className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-32 text-center space-y-8 bg-white/40 dark:bg-white/[0.01] backdrop-blur-xl rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-white/5 flex flex-col items-center justify-center">
              <div className="w-24 h-24 bg-slate-100 dark:bg-white/5 rounded-[2rem] flex items-center justify-center shadow-inner relative group cursor-pointer transition-transform hover:scale-105" onClick={() => router.push('/instructor/courses/new')}>
                <div className="absolute inset-0 bg-blue-500/20 rounded-[2rem] blur-xl group-hover:blur-2xl transition-all opacity-0 group-hover:opacity-100"></div>
                <BookOpen strokeWidth={1} className="w-10 h-10 text-slate-400 dark:text-slate-500 relative z-10" />
                <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-blue-500/40">
                    <Plus strokeWidth={3} className="w-4 h-4" />
                </div>
              </div>
              <div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight uppercase">Registry Empty</h2>
                <p className="text-slate-400 text-sm mt-3 font-medium max-w-sm mx-auto leading-relaxed">
                  You haven't added any curriculum yet. Click to construct your first digital learning module.
                </p>
              </div>
              <button
                onClick={() => router.push('/instructor/courses/new')}
                className="px-8 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-[10px] uppercase tracking-widest rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-xl"
              >
                Assemble Course
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
