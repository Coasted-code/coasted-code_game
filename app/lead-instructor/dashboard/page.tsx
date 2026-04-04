'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
    Users, Calendar, FileText, Activity, ArrowRight,
    UserCheck, Briefcase, Clock, Video, RefreshCw,
    GraduationCap, TrendingUp, Sparkles, ChevronRight,
    BookOpen, Shield, Star, Zap
} from 'lucide-react'

interface Student {
    id: string
    display_name: string
    email: string
    age_band: string
    enrollment_date: string
    status: string
}

interface ScheduledClass {
    id: string
    title: string
    description: string | null
    start_time: string
    end_time: string
    event_type: string
    age_group: string | null
    max_students: number | null
    meeting_link: string | null
    is_recurring: boolean
    instructor_id: string
    instructors: { id: string; name: string; email: string; profile_image: string | null } | null
}

const getCohort = (dateString: string) =>
    new Date(dateString).getFullYear() >= 2026 ? 'Cohort 2' : 'Cohort 1'

const ageBadge = (age: string | null) => {
    if (age === '6-9')   return { label: '6–9 yrs',   cls: 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-400' }
    if (age === '10-13') return { label: '10–13 yrs', cls: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400' }
    if (age === '14-17') return { label: '14–17 yrs', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400' }
    return { label: age ?? 'All ages', cls: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400' }
}

export default function LeadInstructorDashboard() {
    const router = useRouter()
    const [stats, setStats] = useState({
        instructorsTotal: 0,
        studentsTotal: 0,
        studentsByAgeBand: { '6-9': 0, '10-13': 0, '14-17': 0 }
    })
    const [students, setStudents]           = useState<Student[]>([])
    const [upcomingClasses, setUpcomingClasses] = useState<ScheduledClass[]>([])
    const [loading, setLoading]             = useState(true)
    const [filterAge, setFilterAge]         = useState('all')
    const [filterCohort, setFilterCohort]   = useState('all')
    const [classFilter, setClassFilter]     = useState<'all' | 'today' | 'week'>('all')
    const [instructorName, setInstructorName] = useState('')

    useEffect(() => {
        const raw = localStorage.getItem('instructorData')
        if (raw) {
            try { setInstructorName(JSON.parse(raw).name?.split(' ')[0] || '') } catch {}
        }

        const token = localStorage.getItem('instructorToken')
        if (!token) return

        Promise.all([
            fetch('/api/lead/metrics',  { headers: { Authorization: `Bearer ${token}` } }),
            fetch('/api/lead/students', { headers: { Authorization: `Bearer ${token}` } }),
            fetch('/api/lead/schedule'),
        ]).then(async ([m, s, c]) => {
            if (m.ok) setStats(await m.json())
            if (s.ok) setStudents(await s.json())
            if (c.ok) { const d = await c.json(); setUpcomingClasses(d.schedule || []) }
        }).catch(console.error)
         .finally(() => setLoading(false))
    }, [])

    // ── Derived ────────────────────────────────────────────────────────────
    const now          = new Date()
    const todayStart   = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const todayEnd     = new Date(todayStart.getTime() + 86400000)
    const weekEnd      = new Date(todayStart.getTime() + 7 * 86400000)
    const isToday      = (iso: string) => { const d = new Date(iso); return d >= todayStart && d < todayEnd }
    const todayCount   = upcomingClasses.filter(c => isToday(c.start_time)).length

    const filteredClasses = upcomingClasses.filter(c => {
        const t = new Date(c.start_time)
        if (classFilter === 'today') return t >= todayStart && t < todayEnd
        if (classFilter === 'week')  return t >= todayStart && t < weekEnd
        return true
    })

    const filteredStudents = students.filter(s => {
        const matchAge    = filterAge    === 'all' || s.age_band === filterAge
        const matchCohort = filterCohort === 'all' || getCohort(s.enrollment_date) === filterCohort
        return matchAge && matchCohort
    })

    const fmt = (iso: string) =>
        new Date(iso).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
    const fmtTime = (iso: string) =>
        new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    const fmtDate = (iso: string) =>
        new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

    const greeting = () => {
        const h = now.getHours()
        if (h < 12) return 'Good morning'
        if (h < 17) return 'Good afternoon'
        return 'Good evening'
    }

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center animate-pulse">
                    <Sparkles className="w-6 h-6 text-indigo-500" />
                </div>
                <p className="text-sm font-semibold text-slate-400 tracking-wider uppercase animate-pulse">Loading Dashboard…</p>
            </div>
        </div>
    )

    return (
        <div className="p-6 lg:p-10 space-y-10 max-w-[1400px] mx-auto">

            {/* ── Page Header ────────────────────────────────────────────────── */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <p className="text-sm font-bold text-indigo-500 uppercase tracking-widest mb-1">
                        {greeting()}{instructorName ? `, ${instructorName}` : ''} 👋
                    </p>
                    <h1 className="text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-none">
                        Academy Overview
                    </h1>
                    <p className="text-slate-400 mt-2 text-sm">
                        {now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20">
                    <Shield className="w-4 h-4 text-indigo-500" />
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">Lead Instructor</span>
                </div>
            </div>

            {/* ── KPI Strip ──────────────────────────────────────────────────── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    {
                        icon: UserCheck, label: 'Instructors', value: stats.instructorsTotal,
                        sub: 'active team members',
                        color: 'text-indigo-600 dark:text-indigo-400',
                        bg: 'bg-indigo-50 dark:bg-indigo-500/10',
                        border: 'border-indigo-100 dark:border-indigo-500/20',
                        accent: 'from-indigo-500 to-purple-500',
                    },
                    {
                        icon: Users, label: 'Students', value: stats.studentsTotal,
                        sub: 'currently enrolled',
                        color: 'text-sky-600 dark:text-sky-400',
                        bg: 'bg-sky-50 dark:bg-sky-500/10',
                        border: 'border-sky-100 dark:border-sky-500/20',
                        accent: 'from-sky-500 to-cyan-500',
                    },
                    {
                        icon: Calendar, label: 'Upcoming', value: upcomingClasses.length,
                        sub: 'scheduled classes',
                        color: 'text-violet-600 dark:text-violet-400',
                        bg: 'bg-violet-50 dark:bg-violet-500/10',
                        border: 'border-violet-100 dark:border-violet-500/20',
                        accent: 'from-violet-500 to-indigo-500',
                    },
                    {
                        icon: Zap, label: 'Today', value: todayCount,
                        sub: 'classes happening today',
                        color: 'text-amber-600 dark:text-amber-400',
                        bg: 'bg-amber-50 dark:bg-amber-500/10',
                        border: 'border-amber-100 dark:border-amber-500/20',
                        accent: 'from-amber-400 to-orange-500',
                    },
                ].map(({ icon: Icon, label, value, sub, color, bg, border, accent }) => (
                    <div key={label} className={`relative overflow-hidden rounded-[1.75rem] bg-white dark:bg-[#0F1424] border ${border} p-6 shadow-sm hover:shadow-md transition-shadow`}>
                        <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${accent}`} />
                        <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-4`}>
                            <Icon className={`w-5 h-5 ${color}`} />
                        </div>
                        <p className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">{value}</p>
                        <p className={`text-xs font-bold uppercase tracking-widest mt-1 ${color}`}>{label}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">{sub}</p>
                    </div>
                ))}
            </div>

            {/* ── Age Demographics ───────────────────────────────────────────── */}
            <div className="rounded-[1.75rem] bg-white dark:bg-[#0F1424] border border-slate-100 dark:border-white/5 p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
                        <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <h2 className="font-bold text-slate-900 dark:text-white">Student Demographics</h2>
                </div>
                <div className="grid grid-cols-3 gap-4">
                    {([['6-9','sky'],['10-13','violet'],['14-17','emerald']] as const).map(([band, c]) => {
                        const count = stats.studentsByAgeBand[band] || 0
                        const pct = stats.studentsTotal ? Math.round((count / stats.studentsTotal) * 100) : 0
                        return (
                            <div key={band} className={`rounded-2xl p-5 bg-${c}-50 dark:bg-${c}-500/10 border border-${c}-100 dark:border-${c}-500/20`}>
                                <p className={`text-3xl font-extrabold text-${c}-700 dark:text-${c}-400`}>{count}</p>
                                <p className={`text-xs font-bold text-${c}-600 dark:text-${c}-400 uppercase tracking-widest mt-1`}>Ages {band}</p>
                                <div className={`mt-3 h-1.5 rounded-full bg-${c}-100 dark:bg-${c}-500/20`}>
                                    <div className={`h-full rounded-full bg-${c}-500`} style={{ width: `${pct}%` }} />
                                </div>
                                <p className="text-[11px] text-slate-400 mt-1.5">{pct}% of total</p>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* ── Quick Actions ──────────────────────────────────────────────── */}
            <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Quick Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                        {
                            href: '/lead-instructor/assignments', icon: Briefcase, label: 'Manage Assignments',
                            desc: 'Assign instructors to classes and resolve conflicts.',
                            color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-500/10',
                            hover: 'hover:border-indigo-200 dark:hover:border-indigo-500/30',
                            accent: 'from-indigo-500 to-purple-500',
                        },
                        {
                            href: '/lead-instructor/reports', icon: FileText, label: 'Review Reports',
                            desc: 'Read and grade end-of-class reports from instructors.',
                            color: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-50 dark:bg-violet-500/10',
                            hover: 'hover:border-violet-200 dark:hover:border-violet-500/30',
                            accent: 'from-violet-500 to-indigo-500',
                        },
                        {
                            href: '/lead-instructor/meetings', icon: Calendar, label: 'Schedule Meetings',
                            desc: 'Set up evaluation sessions and team syncs.',
                            color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-500/10',
                            hover: 'hover:border-amber-200 dark:hover:border-amber-500/30',
                            accent: 'from-amber-400 to-orange-500',
                        },
                    ].map(({ href, icon: Icon, label, desc, color, bg, hover, accent }) => (
                        <button
                            key={href}
                            onClick={() => router.push(href)}
                            className={`group relative overflow-hidden text-left rounded-[1.75rem] bg-white dark:bg-[#0F1424] border border-slate-100 dark:border-white/5 ${hover} p-6 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200`}
                        >
                            <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${accent}`} />
                            <div className={`w-11 h-11 rounded-xl ${bg} flex items-center justify-center mb-5 group-hover:scale-105 transition-transform`}>
                                <Icon className={`w-5 h-5 ${color}`} />
                            </div>
                            <p className="font-bold text-slate-900 dark:text-white mb-1">{label}</p>
                            <p className="text-xs text-slate-400 leading-relaxed mb-5">{desc}</p>
                            <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${color} uppercase tracking-widest`}>
                                Open <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* ── Upcoming Classes ───────────────────────────────────────────── */}
            <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                    <div className="flex items-center gap-3">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Upcoming Classes</h2>
                        <span className="px-2.5 py-1 bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 rounded-full text-xs font-semibold">
                            {filteredClasses.length}
                        </span>
                        {todayCount > 0 && (
                            <span className="px-2.5 py-1 bg-blue-600 text-white rounded-full text-xs font-bold animate-pulse">
                                {todayCount} today
                            </span>
                        )}
                    </div>
                    <div className="flex p-1 bg-slate-100 dark:bg-white/5 rounded-xl">
                        {(['all', 'today', 'week'] as const).map(f => (
                            <button key={f} onClick={() => setClassFilter(f)}
                                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                    classFilter === f
                                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                                        : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                                }`}>
                                {f === 'all' ? 'All' : f === 'today' ? 'Today' : 'This Week'}
                            </button>
                        ))}
                    </div>
                </div>

                {filteredClasses.length === 0 ? (
                    <div className="rounded-[1.75rem] border border-dashed border-slate-200 dark:border-white/10 p-16 text-center">
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 dark:bg-white/5 flex items-center justify-center mb-4">
                            <Calendar className="w-7 h-7 text-slate-300 dark:text-slate-600" />
                        </div>
                        <p className="font-semibold text-slate-400 dark:text-slate-500">No classes scheduled for this period</p>
                        <p className="text-xs text-slate-300 dark:text-slate-600 mt-1">Instructors haven't added any upcoming sessions yet.</p>
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {filteredClasses.map(cls => {
                            const today = isToday(cls.start_time)
                            const badge = ageBadge(cls.age_group)
                            return (
                                <div key={cls.id} className={`group flex flex-col rounded-[1.5rem] border bg-white dark:bg-[#0F1424] overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 ${
                                    today ? 'border-blue-200 dark:border-blue-500/30' : 'border-slate-100 dark:border-white/5'
                                }`}>
                                    {/* Colour bar */}
                                    <div className={`h-1 w-full flex-shrink-0 ${
                                        today ? 'bg-gradient-to-r from-blue-500 to-indigo-500' : 'bg-gradient-to-r from-slate-200 to-slate-100 dark:from-white/10 dark:to-white/5'
                                    }`} />

                                    <div className="p-5 flex-grow space-y-3">
                                        {/* Title row */}
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex-1 min-w-0">
                                                <p className="font-bold text-slate-900 dark:text-white text-sm line-clamp-2 leading-snug">{cls.title}</p>
                                                {cls.description && (
                                                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">{cls.description}</p>
                                                )}
                                            </div>
                                            <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                                                {today && (
                                                    <span className="px-2 py-0.5 bg-blue-600 text-white text-[10px] font-bold rounded-full tracking-wide">TODAY</span>
                                                )}
                                                {cls.is_recurring && (
                                                    <span className="px-2 py-0.5 bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 text-[10px] font-bold rounded-full flex items-center gap-1">
                                                        <RefreshCw className="w-2.5 h-2.5" /> Recurring
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Time */}
                                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                            <Clock className="w-3.5 h-3.5 flex-shrink-0 text-slate-400" />
                                            <span className="font-medium">{fmt(cls.start_time)}</span>
                                            <span className="text-slate-300 dark:text-slate-600">–</span>
                                            <span>{fmtTime(cls.end_time)}</span>
                                        </div>

                                        {/* Meeting link */}
                                        {cls.meeting_link && (
                                            <a href={cls.meeting_link} target="_blank" rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                                                <Video className="w-3.5 h-3.5" /> Join Class Link
                                            </a>
                                        )}

                                        {/* Badges */}
                                        <div className="flex flex-wrap gap-1.5 pt-1">
                                            <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${badge.cls}`}>{badge.label}</span>
                                            {cls.max_students && (
                                                <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-400 flex items-center gap-1">
                                                    <Users className="w-2.5 h-2.5" /> {cls.max_students} max
                                                </span>
                                            )}
                                            <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold capitalize ${
                                                cls.event_type === 'class'
                                                    ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-400'
                                                    : 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'
                                            }`}>{cls.event_type}</span>
                                        </div>
                                    </div>

                                    {/* Instructor strip */}
                                    {cls.instructors && (
                                        <div className="px-5 py-3 border-t border-slate-100 dark:border-white/5 bg-slate-50/70 dark:bg-white/[0.02] flex items-center gap-2.5">
                                            <div className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-500/20 overflow-hidden flex-shrink-0 flex items-center justify-center">
                                                {cls.instructors.profile_image
                                                    ? <img src={cls.instructors.profile_image} alt="" className="w-full h-full object-cover" />
                                                    : <GraduationCap className="w-3.5 h-3.5 text-indigo-500" />}
                                            </div>
                                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">{cls.instructors.name}</span>
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>

            {/* ── Student Directory ──────────────────────────────────────────── */}
            <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                    <div className="flex items-center gap-3">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Student Directory</h2>
                        <span className="px-2.5 py-1 bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 rounded-full text-xs font-semibold">
                            {filteredStudents.length}
                        </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <div className="flex p-1 bg-slate-100 dark:bg-white/5 rounded-xl">
                            {['all', '6-9', '10-13', '14-17'].map(age => (
                                <button key={age} onClick={() => setFilterAge(age)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                        filterAge === age
                                            ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                                            : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                                    }`}>
                                    {age === 'all' ? 'All Ages' : age}
                                </button>
                            ))}
                        </div>
                        <div className="flex p-1 bg-slate-100 dark:bg-white/5 rounded-xl">
                            {['all', 'Cohort 1', 'Cohort 2'].map(c => (
                                <button key={c} onClick={() => setFilterCohort(c)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                        filterCohort === c
                                            ? 'bg-indigo-600 text-white shadow-sm'
                                            : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                                    }`}>
                                    {c === 'all' ? 'All' : c}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="rounded-[1.75rem] bg-white dark:bg-[#0F1424] border border-slate-100 dark:border-white/5 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-slate-50/80 dark:bg-white/[0.03] border-b border-slate-100 dark:border-white/5">
                                    {['Student', 'Cohort', 'Age Band', 'Status', 'Enrolled'].map(h => (
                                        <th key={h} className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50 dark:divide-white/[0.03]">
                                {filteredStudents.length > 0 ? filteredStudents.map(student => {
                                    const cohort = getCohort(student.enrollment_date)
                                    const ab = ageBadge(student.age_band)
                                    return (
                                        <tr key={student.id} className="hover:bg-slate-50/60 dark:hover:bg-white/[0.02] transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                                                        {student.display_name?.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-semibold text-slate-900 dark:text-white leading-none">{student.display_name}</p>
                                                        <p className="text-[11px] text-slate-400 mt-0.5">{student.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                                                    cohort === 'Cohort 2'
                                                        ? 'bg-violet-50 border-violet-100 text-violet-700 dark:bg-violet-500/10 dark:border-violet-500/20 dark:text-violet-400'
                                                        : 'bg-amber-50 border-amber-100 text-amber-700 dark:bg-amber-500/10 dark:border-amber-500/20 dark:text-amber-400'
                                                }`}>{cohort}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex px-2.5 py-1 rounded-lg text-[10px] font-bold ${ab.cls}`}>{ab.label}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                                    student.status === 'active'
                                                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                                                        : 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-500'
                                                }`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${student.status === 'active' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                                                    {student.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-xs text-slate-400 font-medium whitespace-nowrap">
                                                {fmtDate(student.enrollment_date)}
                                            </td>
                                        </tr>
                                    )
                                }) : (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-16 text-center">
                                            <p className="text-slate-400 font-medium">No students match your filters.</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

        </div>
    )
}
