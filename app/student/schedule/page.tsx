'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/supabase/auth'
import {
    Calendar,
    Clock,
    Video,
    ExternalLink,
    RefreshCw,
    Users,
    GraduationCap,
    BookOpen
} from 'lucide-react'

interface ScheduledClass {
    id: string
    title: string
    description: string | null
    startTime: string
    endTime: string
    eventType: string
    ageGroup: string | null
    maxStudents: number | null
    meetingLink: string | null
    isRecurring: boolean
    instructor: {
        name: string
        bio: string | null
        specialization: string[] | null
    } | null
}

export default function StudentSchedulePage() {
    const { user } = useAuth()
    const [schedule, setSchedule] = useState<ScheduledClass[]>([])
    const [loading, setLoading] = useState(true)
    const [filterType, setFilterType] = useState<'all' | 'today' | 'week'>('all')

    useEffect(() => {
        if (!user?.email) return

        const fetchSchedule = async () => {
            try {
                const res = await fetch(
                    `/api/student/schedule?student_email=${encodeURIComponent(user.email!)}`
                )
                if (res.ok) {
                    const data = await res.json()
                    setSchedule(data.schedule || [])
                }
            } catch (err) {
                console.error('Failed to fetch schedule:', err)
            } finally {
                setLoading(false)
            }
        }

        fetchSchedule()
    }, [user?.email])

    const now = new Date()
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const endOfToday   = new Date(startOfToday.getTime() + 86400000)
    const endOfWeek    = new Date(startOfToday.getTime() + 7 * 86400000)

    const isToday = (iso: string) => {
        const d = new Date(iso)
        return d >= startOfToday && d < endOfToday
    }

    const filtered = schedule.filter(cls => {
        const t = new Date(cls.startTime)
        if (filterType === 'today') return t >= startOfToday && t < endOfToday
        if (filterType === 'week')  return t >= startOfToday && t < endOfWeek
        return true
    })

    const formatDate = (iso: string) =>
        new Date(iso).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

    const formatTime = (iso: string) =>
        new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

    const formatDuration = (start: string, end: string) => {
        const mins = Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000)
        return mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60 > 0 ? `${mins % 60}m` : ''}`.trim() : `${mins}m`
    }

    const ageBadgeColor = (age: string | null) => {
        if (age === '6-9')   return 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400'
        if (age === '10-13') return 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400'
        if (age === '14-17') return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
        return 'bg-slate-100 text-slate-600'
    }

    if (loading) {
        return (
            <div className="space-y-4 p-4">
                {[1, 2, 3].map(i => (
                    <div key={i} className="h-40 bg-slate-100 dark:bg-slate-800 rounded-2xl animate-pulse" />
                ))}
            </div>
        )
    }

    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                    Upcoming Classes
                </h1>
                <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
                    Your scheduled sessions — click the join link when it's time to attend.
                </p>
            </div>

            {/* Filter tabs */}
            <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit">
                {([['all', 'All Upcoming'], ['today', 'Today'], ['week', 'This Week']] as const).map(([val, label]) => (
                    <button
                        key={val}
                        onClick={() => setFilterType(val)}
                        className={`px-5 py-2 rounded-lg text-xs font-bold transition-all ${
                            filterType === val
                                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                        }`}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {/* Classes */}
            {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center bg-white dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700">
                    <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center mb-4">
                        <Calendar className="w-7 h-7 text-slate-400" />
                    </div>
                    <p className="font-semibold text-slate-700 dark:text-slate-300">No classes scheduled</p>
                    <p className="text-sm text-slate-400 mt-1">
                        {filterType !== 'all' ? 'Try switching to "All Upcoming".' : 'Check back soon for new sessions.'}
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filtered.map(cls => (
                        <div
                            key={cls.id}
                            className={`bg-white dark:bg-slate-800/60 rounded-2xl border overflow-hidden shadow-sm transition-all hover:shadow-md ${
                                isToday(cls.startTime)
                                    ? 'border-blue-300 dark:border-blue-500/40'
                                    : 'border-slate-200 dark:border-slate-700'
                            }`}
                        >
                            {/* Top accent */}
                            <div className={`h-1 w-full ${
                                isToday(cls.startTime)
                                    ? 'bg-gradient-to-r from-blue-500 to-indigo-500'
                                    : 'bg-gradient-to-r from-slate-200 to-slate-300 dark:from-slate-600 dark:to-slate-700'
                            }`} />

                            <div className="p-5 flex flex-col sm:flex-row sm:items-start gap-4">
                                {/* Date block */}
                                <div className={`flex-shrink-0 w-16 text-center rounded-xl p-2 ${
                                    isToday(cls.startTime)
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                                }`}>
                                    <p className="text-[10px] font-bold uppercase tracking-widest opacity-70">
                                        {new Date(cls.startTime).toLocaleDateString('en-GB', { month: 'short' })}
                                    </p>
                                    <p className="text-2xl font-bold leading-none">
                                        {new Date(cls.startTime).getDate()}
                                    </p>
                                    <p className="text-[10px] font-bold uppercase opacity-70 mt-0.5">
                                        {new Date(cls.startTime).toLocaleDateString('en-GB', { weekday: 'short' })}
                                    </p>
                                </div>

                                {/* Main content */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                                        {isToday(cls.startTime) && (
                                            <span className="px-2 py-0.5 bg-blue-600 text-white text-[10px] font-bold rounded-full">TODAY</span>
                                        )}
                                        {cls.isRecurring && (
                                            <span className="px-2 py-0.5 bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400 text-[10px] font-bold rounded-full flex items-center gap-1">
                                                <RefreshCw className="w-2.5 h-2.5" /> Recurring
                                            </span>
                                        )}
                                        {cls.ageGroup && (
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${ageBadgeColor(cls.ageGroup)}`}>
                                                Ages {cls.ageGroup}
                                            </span>
                                        )}
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize ${
                                            cls.eventType === 'class'
                                                ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-400'
                                                : 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'
                                        }`}>
                                            {cls.eventType.replace('_', ' ')}
                                        </span>
                                    </div>

                                    <h3 className="font-bold text-slate-900 dark:text-white text-base leading-snug">
                                        {cls.title}
                                    </h3>

                                    {cls.description && (
                                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                                            {cls.description}
                                        </p>
                                    )}

                                    <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-slate-500 dark:text-slate-400">
                                        <span className="flex items-center gap-1.5">
                                            <Clock className="w-3.5 h-3.5" />
                                            {formatTime(cls.startTime)} – {formatTime(cls.endTime)}
                                            <span className="text-slate-400">({formatDuration(cls.startTime, cls.endTime)})</span>
                                        </span>
                                        {cls.maxStudents && (
                                            <span className="flex items-center gap-1.5">
                                                <Users className="w-3.5 h-3.5" />
                                                {cls.maxStudents} students max
                                            </span>
                                        )}
                                        {cls.instructor && (
                                            <span className="flex items-center gap-1.5">
                                                <GraduationCap className="w-3.5 h-3.5" />
                                                {cls.instructor.name}
                                            </span>
                                        )}
                                    </div>

                                    {/* Specializations */}
                                    {cls.instructor?.specialization && cls.instructor.specialization.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5 mt-2">
                                            {cls.instructor.specialization.slice(0, 3).map((s, i) => (
                                                <span key={i} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 text-[10px] rounded">
                                                    {s}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Join link — prominent CTA */}
                                <div className="flex-shrink-0 self-center sm:self-start mt-2 sm:mt-1">
                                    {cls.meetingLink ? (
                                        <a
                                            href={cls.meetingLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-sm ${
                                                isToday(cls.startTime)
                                                    ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20 hover:shadow-blue-500/30 hover:shadow-md'
                                                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200'
                                            }`}
                                        >
                                            <Video className="w-4 h-4" />
                                            Join Class
                                            <ExternalLink className="w-3 h-3 opacity-60" />
                                        </a>
                                    ) : (
                                        <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700 cursor-not-allowed">
                                            <Video className="w-4 h-4" />
                                            Link pending
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
