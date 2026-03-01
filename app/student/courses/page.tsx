'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/supabase/auth'
import { Search, Filter, BookOpen, Clock, Users, Star, ArrowLeft, Gamepad2, ChevronRight, Zap } from 'lucide-react'
import Link from 'next/link'

export default function ExploreCoursesPage() {
    const { user } = useAuth()
    const router = useRouter()
    const [courses, setCourses] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')
    const [studentAgeGroup, setStudentAgeGroup] = useState<string>('')

    // First fetch student age group, then fetch courses
    useEffect(() => {
        const initData = async () => {
            if (!user?.email) return

            try {
                setLoading(true)

                // 1. Get Age Group
                const ageResponse = await fetch(`/api/student/meet-link?student_email=${encodeURIComponent(user.email)}`)
                const ageData = await ageResponse.json()
                let ageGroup = ''

                if (ageData.success && ageData.ageGroup) {
                    ageGroup = ageData.ageGroup
                    setStudentAgeGroup(ageData.ageGroup)
                }

                // 2. Get Courses
                const coursesResponse = await fetch(`/api/student/courses?student_email=${encodeURIComponent(user.email)}&age_group=${encodeURIComponent(ageGroup)}`)
                const coursesData = await coursesResponse.json()

                if (coursesData.success) {
                    setCourses(coursesData.courses || [])
                }
            } catch (err) {
                console.error('Error fetching courses:', err)
            } finally {
                setLoading(false)
            }
        }

        initData()
    }, [user?.email])

    const filteredCourses = courses.filter((c: any) =>
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.category && c.category.toLowerCase().includes(searchQuery.toLowerCase()))
    )

    if (loading) {
        return (
            <div className="p-10 lg:p-16 space-y-16 animate-in fade-in duration-1000">
                <div className="h-64 bg-slate-50/50 dark:bg-white/[0.01] rounded-[3.5rem] animate-pulse border border-slate-100 dark:border-white/5 shadow-inner"></div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="h-[400px] bg-slate-50/50 dark:bg-white/[0.01] rounded-[3rem] animate-pulse border border-slate-100 dark:border-white/5 shadow-inner"></div>
                    ))}
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen pb-32 space-y-12 relative overflow-hidden transition-colors duration-700 font-plus-jakarta max-w-7xl mx-auto">
            {/* Background Decor */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[5%] right-[5%] w-[800px] h-[800px] bg-blue-500/[0.02] rounded-full blur-[140px]"></div>
                <div className="absolute bottom-[20%] left-[5%] w-[600px] h-[600px] bg-purple-500/[0.02] rounded-full blur-[140px]"></div>
            </div>

            <div className="relative z-10 space-y-12">
                {/* Navigation Breadcrumb */}
                <button
                    onClick={() => router.push('/student')}
                    className="group flex items-center gap-3 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all font-bold text-[10px] uppercase tracking-[0.3em]"
                >
                    <div className="p-3 bg-white dark:bg-white/5 rounded-xl border border-slate-200 dark:border-white/10 group-hover:scale-95 transition-transform shadow-sm">
                        <ArrowLeft strokeWidth={2.5} className="w-4 h-4" />
                    </div>
                    Back to Dashboard
                </button>

                {/* Header Section */}
                <div className="bg-white dark:bg-slate-800 rounded-[3rem] p-10 lg:p-16 shadow-xl border border-slate-100 dark:border-slate-700 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/[0.04] dark:bg-blue-400/[0.02] rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 transition-transform duration-[10s] group-hover:scale-110"></div>
                    <div className="flex flex-col md:flex-row items-center justify-between gap-12 relative z-10">
                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.6)] animate-pulse"></div>
                                <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-[0.4em] leading-none">Course Library</span>
                            </div>
                            <h1 className="text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white leading-none">
                                Explore All Courses
                            </h1>
                            <p className="text-slate-500 dark:text-slate-400 text-xl font-light leading-relaxed max-w-2xl italic">
                                Discover new adventures and build your coding skills.
                            </p>
                            {studentAgeGroup && (
                                <div className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-xl text-xs font-bold uppercase tracking-widest border border-blue-100 dark:border-blue-800">
                                    <Zap className="w-4 h-4" />
                                    Tailored for Ages {studentAgeGroup.replace('AGE_', '').replace('_', '-')}
                                </div>
                            )}
                        </div>

                        <div className="relative group/search w-full md:w-[350px]">
                            <Search strokeWidth={1.5} className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within/search:text-blue-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search courses..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-16 pr-6 py-5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-600 rounded-[2rem] outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-base shadow-inner dark:text-white"
                            />
                        </div>
                    </div>
                </div>

                {/* Courses Matrix */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredCourses.length > 0 ? (
                        filteredCourses.map((course: any, index) => (
                            <Link
                                href={`/student/courses/${course.id}`}
                                key={course.id}
                                className="group relative flex flex-col bg-white dark:bg-slate-800 border-none rounded-[2.5rem] transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl overflow-hidden shadow-lg animate-in fade-in slide-in-from-bottom-8"
                                style={{ animationDelay: `${index * 100}ms` }}
                            >
                                <div className="relative h-56 overflow-hidden bg-slate-100 dark:bg-slate-900">
                                    {course.course_image ? (
                                        <img
                                            src={course.course_image}
                                            className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-105"
                                            alt={course.title}
                                        />
                                    ) : (
                                        <div className="absolute inset-0 flex items-center justify-center text-slate-300">
                                            <Gamepad2 className="w-20 h-20 opacity-20" />
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent"></div>

                                    <div className="absolute top-6 left-6 flex flex-wrap gap-2">
                                        <span className="px-4 py-1.5 bg-blue-600/90 backdrop-blur-md text-white text-[10px] font-black rounded-lg uppercase tracking-widest shadow-md">
                                            {course.category || 'General'}
                                        </span>
                                    </div>

                                    <div className="absolute bottom-6 left-6 text-white">
                                        <div className="flex items-center gap-1.5">
                                            <Clock className="w-3.5 h-3.5 text-blue-400" />
                                            <span className="text-[10px] font-bold uppercase tracking-widest">
                                                {course.estimated_duration || course.duration_weeks + ' Weeks'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-8 flex-1 flex flex-col space-y-6">
                                    <div className="space-y-3">
                                        <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                                            {course.title}
                                        </h3>
                                        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium line-clamp-3 leading-relaxed">
                                            {course.description || 'No description available for this course.'}
                                        </p>
                                    </div>

                                    <div className="pt-6 border-t border-slate-100 dark:border-slate-700 mt-auto flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
                                                <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                            </div>
                                            <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                                                {course.age_groups?.[0]?.replace('AGE_', '').replace('_', '-') || 'All Ages'}
                                            </span>
                                        </div>
                                        <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-700 flex items-center justify-center text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                            <ChevronRight strokeWidth={2.5} className="w-5 h-5" />
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))
                    ) : (
                        <div className="col-span-full py-32 text-center space-y-8 bg-white dark:bg-slate-800 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-700">
                            <div className="w-24 h-24 bg-slate-50 dark:bg-slate-900 rounded-[2rem] flex items-center justify-center mx-auto text-slate-300">
                                <BookOpen strokeWidth={1} className="w-12 h-12" />
                            </div>
                            <div className="space-y-3">
                                <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">No Courses Found</h2>
                                <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mx-auto leading-relaxed">
                                    We couldn't find any courses matching your search or age group right now.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
