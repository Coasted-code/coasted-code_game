'use client'

import { useState, useEffect } from 'react'
import {
    Calendar,
    Clock,
    Video,
    RefreshCw,
    Users,
    GraduationCap,
    Search,
    CheckCircle2,
    XCircle,
    ChevronLeft,
    ChevronRight,
    ChevronDown,
    ChevronUp
} from 'lucide-react'

interface Instructor {
    id: string
    name: string
    email: string
    specialization: string[] | null
    profile_image: string | null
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
    instructors: {
        id: string
        name: string
        email: string
        profile_image: string | null
    } | null
}

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
const DAYS   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

export default function LeadSchedulePage() {
    const [allInstructors, setAllInstructors] = useState<Instructor[]>([])
    const [classes, setClasses] = useState<ScheduledClass[]>([])
    const [loading, setLoading] = useState(true)

    const [search, setSearch] = useState('')
    const [filterAge, setFilterAge] = useState('all')
    const [filterInstructor, setFilterInstructor] = useState('all')
    const [filterType, setFilterType] = useState('all')
    const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list')
    const [calendarDate, setCalendarDate] = useState(new Date())
    const [expandedInstructor, setExpandedInstructor] = useState<string | null>(null)

    useEffect(() => {
        const fetchAll = async () => {
            try {
                const [instRes, schedRes] = await Promise.all([
                    fetch('/api/lead/instructors'),
                    fetch('/api/lead/schedule')
                ])
                if (instRes.ok)  setAllInstructors(await instRes.json())
                if (schedRes.ok) {
                    const data = await schedRes.json()
                    setClasses(data.schedule || [])
                }
            } catch (err) {
                console.error('Failed to fetch data:', err)
            } finally {
                setLoading(false)
            }
        }
        fetchAll()
    }, [])

    // ── Derived state ───────────────────────────────────────────────────────
    const scheduledInstructorIds = new Set(classes.map(c => c.instructor_id))

    const instructorsWithSchedule = allInstructors.filter(i => scheduledInstructorIds.has(i.id))
    const instructorsWithoutSchedule = allInstructors.filter(i => !scheduledInstructorIds.has(i.id))

    const classesForInstructor = (id: string) =>
        classes
            .filter(c => c.instructor_id === id)
            .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())

    // ── Filtered classes for list/calendar ──────────────────────────────────
    const now = new Date()
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const endOfToday   = new Date(startOfToday.getTime() + 86400000)
    const isToday = (iso: string) => { const d = new Date(iso); return d >= startOfToday && d < endOfToday }

    const filtered = classes.filter(cls => {
        const matchesSearch = !search ||
            cls.title.toLowerCase().includes(search.toLowerCase()) ||
            cls.instructors?.name.toLowerCase().includes(search.toLowerCase())
        const matchesAge  = filterAge === 'all' || cls.age_group === filterAge
        const matchesInst = filterInstructor === 'all' || cls.instructor_id === filterInstructor
        const matchesType = filterType === 'all' || cls.event_type === filterType
        return matchesSearch && matchesAge && matchesInst && matchesType
    })

    // ── Formatters ──────────────────────────────────────────────────────────
    const formatDateTime = (iso: string) =>
        new Date(iso).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

    const formatTime = (iso: string) =>
        new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

    const ageBadgeColor = (age: string | null) => {
        if (age === '6-9')   return 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400'
        if (age === '10-13') return 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400'
        if (age === '14-17') return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
        return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
    }

    // ── Calendar ────────────────────────────────────────────────────────────
    const year  = calendarDate.getFullYear()
    const month = calendarDate.getMonth()
    const firstDay    = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const classesInMonth = filtered.filter(c => {
        const d = new Date(c.start_time)
        return d.getFullYear() === year && d.getMonth() === month
    })
    const classesOnDay = (day: number) =>
        classesInMonth.filter(c => new Date(c.start_time).getDate() === day)

    if (loading) {
        return <div className="p-10 animate-pulse text-slate-400">Loading Schedule...</div>
    }

    return (
        <div className="p-8 space-y-10">

            {/* ── Page header ──────────────────────────────────────────────── */}
            <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                    Instructor Schedules
                </h1>
                <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
                    See which instructors have scheduled classes and who still needs to.
                </p>
            </div>

            {/* ── Scheduling Status ─────────────────────────────────────────── */}
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <h2 className="text-xl font-bold text-slate-800 dark:text-white">Scheduling Status</h2>
                    <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-full text-xs font-medium">
                        {allInstructors.length} instructor{allInstructors.length !== 1 ? 's' : ''} total
                    </span>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    {/* ── Has Scheduled ── */}
                    <div className="bg-white dark:bg-[#0F1424] rounded-[1.5rem] border border-emerald-200 dark:border-emerald-500/20 overflow-hidden shadow-sm">
                        <div className="flex items-center gap-3 px-5 py-4 border-b border-emerald-100 dark:border-emerald-500/10 bg-emerald-50/50 dark:bg-emerald-500/5">
                            <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                            <h3 className="font-bold text-emerald-700 dark:text-emerald-400 text-sm">Has Scheduled Classes</h3>
                            <span className="ml-auto text-xs font-bold px-2 py-0.5 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 rounded-full">
                                {instructorsWithSchedule.length}
                            </span>
                        </div>

                        {instructorsWithSchedule.length === 0 ? (
                            <p className="px-5 py-8 text-sm text-center text-slate-400">No instructors have scheduled yet.</p>
                        ) : (
                            <ul className="divide-y divide-slate-100 dark:divide-white/5">
                                {instructorsWithSchedule.map(inst => {
                                    const instClasses = classesForInstructor(inst.id)
                                    const isExpanded  = expandedInstructor === inst.id
                                    const next = instClasses.find(c => new Date(c.start_time) >= now)

                                    return (
                                        <li key={inst.id}>
                                            <button
                                                onClick={() => setExpandedInstructor(isExpanded ? null : inst.id)}
                                                className="w-full flex items-center gap-3 px-5 py-4 hover:bg-slate-50 dark:hover:bg-white/3 transition-colors text-left"
                                            >
                                                {/* Avatar */}
                                                <div className="w-9 h-9 rounded-full bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center overflow-hidden flex-shrink-0">
                                                    {inst.profile_image ? (
                                                        <img src={inst.profile_image} alt={inst.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <GraduationCap className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                                    )}
                                                </div>

                                                <div className="flex-1 min-w-0">
                                                    <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">{inst.name}</p>
                                                    {next ? (
                                                        <p className="text-xs text-slate-400 truncate">
                                                            Next: {formatDateTime(next.start_time)}
                                                        </p>
                                                    ) : (
                                                        <p className="text-xs text-slate-400">All classes are past</p>
                                                    )}
                                                </div>

                                                <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 rounded-full flex-shrink-0">
                                                    {instClasses.length} class{instClasses.length !== 1 ? 'es' : ''}
                                                </span>
                                                {isExpanded
                                                    ? <ChevronUp className="w-4 h-4 text-slate-400 flex-shrink-0" />
                                                    : <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
                                                }
                                            </button>

                                            {/* Expanded class list */}
                                            {isExpanded && (
                                                <div className="px-5 pb-4 space-y-2 bg-slate-50/50 dark:bg-white/2">
                                                    {instClasses.map(cls => (
                                                        <div
                                                            key={cls.id}
                                                            className={`flex items-start gap-3 p-3 rounded-xl border text-xs ${
                                                                isToday(cls.start_time)
                                                                    ? 'bg-blue-50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/20'
                                                                    : 'bg-white dark:bg-white/3 border-slate-200 dark:border-white/5'
                                                            }`}
                                                        >
                                                            <div className="flex-1 min-w-0">
                                                                <p className="font-semibold text-slate-900 dark:text-white truncate">{cls.title}</p>
                                                                <p className="text-slate-400 mt-0.5 flex items-center gap-1">
                                                                    <Clock className="w-3 h-3" />
                                                                    {formatDateTime(cls.start_time)} – {formatTime(cls.end_time)}
                                                                </p>
                                                            </div>
                                                            <div className="flex flex-col items-end gap-1 flex-shrink-0">
                                                                {isToday(cls.start_time) && (
                                                                    <span className="px-1.5 py-0.5 bg-blue-600 text-white text-[9px] font-bold rounded-full">TODAY</span>
                                                                )}
                                                                {cls.age_group && (
                                                                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-semibold ${ageBadgeColor(cls.age_group)}`}>
                                                                        Ages {cls.age_group}
                                                                    </span>
                                                                )}
                                                                {cls.meeting_link && (
                                                                    <a
                                                                        href={cls.meeting_link}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        onClick={e => e.stopPropagation()}
                                                                        className="flex items-center gap-1 text-blue-500 hover:underline text-[9px] font-semibold"
                                                                    >
                                                                        <Video className="w-2.5 h-2.5" /> Join
                                                                    </a>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </li>
                                    )
                                })}
                            </ul>
                        )}
                    </div>

                    {/* ── Has NOT Scheduled ── */}
                    <div className="bg-white dark:bg-[#0F1424] rounded-[1.5rem] border border-rose-200 dark:border-rose-500/20 overflow-hidden shadow-sm">
                        <div className="flex items-center gap-3 px-5 py-4 border-b border-rose-100 dark:border-rose-500/10 bg-rose-50/50 dark:bg-rose-500/5">
                            <XCircle className="w-5 h-5 text-rose-500 flex-shrink-0" />
                            <h3 className="font-bold text-rose-700 dark:text-rose-400 text-sm">Has Not Scheduled</h3>
                            <span className="ml-auto text-xs font-bold px-2 py-0.5 bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-300 rounded-full">
                                {instructorsWithoutSchedule.length}
                            </span>
                        </div>

                        {instructorsWithoutSchedule.length === 0 ? (
                            <p className="px-5 py-8 text-sm text-center text-slate-400">All instructors have scheduled.</p>
                        ) : (
                            <ul className="divide-y divide-slate-100 dark:divide-white/5">
                                {instructorsWithoutSchedule.map(inst => (
                                    <li key={inst.id} className="flex items-center gap-3 px-5 py-4">
                                        {/* Avatar */}
                                        <div className="w-9 h-9 rounded-full bg-rose-100 dark:bg-rose-500/20 flex items-center justify-center overflow-hidden flex-shrink-0">
                                            {inst.profile_image ? (
                                                <img src={inst.profile_image} alt={inst.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <GraduationCap className="w-4 h-4 text-rose-500 dark:text-rose-400" />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">{inst.name}</p>
                                            <p className="text-xs text-slate-400 truncate">{inst.email}</p>
                                        </div>
                                        <span className="text-[10px] font-bold px-2 py-0.5 bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-300 rounded-full flex-shrink-0">
                                            No classes
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>

            {/* ── Divider ───────────────────────────────────────────────────── */}
            <div className="border-t border-slate-100 dark:border-white/5" />

            {/* ── All Classes header + controls ─────────────────────────────── */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <h2 className="text-xl font-bold text-slate-800 dark:text-white">All Scheduled Classes</h2>
                    <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-full text-xs font-medium">
                        {filtered.length} session{filtered.length !== 1 ? 's' : ''}
                    </span>
                </div>

                {/* View toggle */}
                <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl self-start">
                    {(['list', 'calendar'] as const).map(v => (
                        <button
                            key={v}
                            onClick={() => setViewMode(v)}
                            className={`px-5 py-2 rounded-lg text-xs font-bold transition-all capitalize ${
                                viewMode === v
                                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                            }`}
                        >
                            {v}
                        </button>
                    ))}
                </div>
            </div>

            {/* ── Filters ───────────────────────────────────────────────────── */}
            <div className="flex flex-wrap gap-3 items-center">
                <div className="relative flex-1 min-w-[200px] max-w-xs">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search by title or instructor…"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                    />
                </div>

                <select
                    value={filterAge}
                    onChange={e => setFilterAge(e.target.value)}
                    className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                >
                    <option value="all">All Age Groups</option>
                    <option value="6-9">Ages 6-9</option>
                    <option value="10-13">Ages 10-13</option>
                    <option value="14-17">Ages 14-17</option>
                </select>

                <select
                    value={filterType}
                    onChange={e => setFilterType(e.target.value)}
                    className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                >
                    <option value="all">All Types</option>
                    <option value="class">Class</option>
                    <option value="meeting">Meeting</option>
                    <option value="office_hours">Office Hours</option>
                    <option value="workshop">Workshop</option>
                </select>

                <select
                    value={filterInstructor}
                    onChange={e => setFilterInstructor(e.target.value)}
                    className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                >
                    <option value="all">All Instructors</option>
                    {allInstructors.map(inst => (
                        <option key={inst.id} value={inst.id}>{inst.name}</option>
                    ))}
                </select>
            </div>

            {/* ── LIST VIEW ─────────────────────────────────────────────────── */}
            {viewMode === 'list' && (
                filtered.length === 0 ? (
                    <div className="cc-glass rounded-[2rem] border-white/20 dark:border-white/5 p-16 text-center">
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
                            <Calendar className="w-7 h-7 text-slate-400" />
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 font-medium">No scheduled classes found.</p>
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {filtered.map(cls => (
                            <div
                                key={cls.id}
                                className={`relative flex flex-col bg-white dark:bg-[#0F1424] rounded-[1.5rem] border transition-all shadow-sm hover:shadow-lg hover:-translate-y-0.5 overflow-hidden ${
                                    isToday(cls.start_time)
                                        ? 'border-blue-300 dark:border-blue-500/40'
                                        : 'border-slate-200 dark:border-white/5'
                                }`}
                            >
                                <div className={`h-1 w-full ${
                                    isToday(cls.start_time)
                                        ? 'bg-gradient-to-r from-blue-500 to-indigo-500'
                                        : cls.event_type === 'class'
                                            ? 'bg-gradient-to-r from-indigo-400 to-purple-400'
                                            : 'bg-gradient-to-r from-amber-400 to-orange-400'
                                }`} />

                                <div className="p-5 flex flex-col gap-3 flex-grow">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold text-slate-900 dark:text-white text-sm leading-snug line-clamp-2">{cls.title}</p>
                                            {cls.description && (
                                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{cls.description}</p>
                                            )}
                                        </div>
                                        <div className="flex flex-col items-end gap-1 flex-shrink-0">
                                            {isToday(cls.start_time) && (
                                                <span className="px-2 py-0.5 bg-blue-600 text-white text-[10px] font-bold rounded-full">TODAY</span>
                                            )}
                                            {cls.is_recurring && (
                                                <span className="px-2 py-0.5 bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400 text-[10px] font-bold rounded-full flex items-center gap-1">
                                                    <RefreshCw className="w-2.5 h-2.5" /> Recurring
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                            <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                                            <span>{formatDateTime(cls.start_time)} – {formatTime(cls.end_time)}</span>
                                        </div>
                                        {cls.meeting_link && (
                                            <div className="flex items-center gap-2 text-xs">
                                                <Video className="w-3.5 h-3.5 flex-shrink-0 text-blue-500" />
                                                <a
                                                    href={cls.meeting_link}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-blue-600 dark:text-blue-400 hover:underline truncate"
                                                >
                                                    Join Link
                                                </a>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap gap-1.5 mt-auto pt-2 border-t border-slate-100 dark:border-white/5">
                                        {cls.age_group && (
                                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${ageBadgeColor(cls.age_group)}`}>
                                                Ages {cls.age_group}
                                            </span>
                                        )}
                                        {cls.max_students && (
                                            <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 flex items-center gap-1">
                                                <Users className="w-2.5 h-2.5" /> {cls.max_students} max
                                            </span>
                                        )}
                                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold capitalize ${
                                            cls.event_type === 'class'
                                                ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-400'
                                                : 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'
                                        }`}>
                                            {cls.event_type.replace('_', ' ')}
                                        </span>
                                    </div>
                                </div>

                                {cls.instructors && (
                                    <div className="px-5 py-3 bg-slate-50 dark:bg-white/3 border-t border-slate-100 dark:border-white/5 flex items-center gap-2">
                                        <div className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center overflow-hidden flex-shrink-0">
                                            {cls.instructors.profile_image ? (
                                                <img src={cls.instructors.profile_image} alt={cls.instructors.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <GraduationCap className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                                            )}
                                        </div>
                                        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate">{cls.instructors.name}</span>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )
            )}

            {/* ── CALENDAR VIEW ─────────────────────────────────────────────── */}
            {viewMode === 'calendar' && (
                <div className="bg-white dark:bg-[#0F1424] rounded-[2rem] border border-slate-200 dark:border-white/5 overflow-hidden shadow-sm">
                    <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-white/5">
                        <button onClick={() => setCalendarDate(new Date(year, month - 1, 1))} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 transition-colors text-slate-500">
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{MONTHS[month]} {year}</h3>
                        <button onClick={() => setCalendarDate(new Date(year, month + 1, 1))} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 transition-colors text-slate-500">
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="grid grid-cols-7 border-b border-slate-100 dark:border-white/5">
                        {DAYS.map(d => (
                            <div key={d} className="py-3 text-center text-[11px] font-bold text-slate-400 uppercase tracking-wider">{d}</div>
                        ))}
                    </div>

                    <div className="grid grid-cols-7">
                        {Array.from({ length: firstDay }).map((_, i) => (
                            <div key={`e-${i}`} className="min-h-[100px] border-b border-r border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-white/2" />
                        ))}
                        {Array.from({ length: daysInMonth }).map((_, i) => {
                            const day = i + 1
                            const dayClasses = classesOnDay(day)
                            const isCurrentDay = day === now.getDate() && month === now.getMonth() && year === now.getFullYear()
                            return (
                                <div key={day} className={`min-h-[100px] p-2 border-b border-r border-slate-100 dark:border-white/5 ${isCurrentDay ? 'bg-indigo-50/50 dark:bg-indigo-500/5' : ''}`}>
                                    <span className={`text-xs font-bold inline-flex items-center justify-center w-6 h-6 rounded-full mb-1 ${isCurrentDay ? 'bg-indigo-600 text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                                        {day}
                                    </span>
                                    <div className="space-y-1">
                                        {dayClasses.slice(0, 3).map(cls => (
                                            <div
                                                key={cls.id}
                                                title={`${cls.title} — ${cls.instructors?.name || 'Unknown'} (${formatTime(cls.start_time)})`}
                                                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded truncate cursor-default ${
                                                    cls.event_type === 'class'
                                                        ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                                                        : 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                                                }`}
                                            >
                                                {formatTime(cls.start_time)} {cls.title}
                                            </div>
                                        ))}
                                        {dayClasses.length > 3 && (
                                            <div className="text-[10px] text-slate-400 font-medium px-1">+{dayClasses.length - 3} more</div>
                                        )}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}
        </div>
    )
}
