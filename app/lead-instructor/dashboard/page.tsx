'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
    Users,
    Calendar,
    FileText,
    Activity,
    ArrowRight,
    UserCheck,
    Briefcase,
    Clock,
    Video,
    RefreshCw,
    GraduationCap
} from 'lucide-react'

interface Student {
    id: string;
    display_name: string;
    email: string;
    age_band: string;
    enrollment_date: string;
    status: string;
}

interface ScheduledClass {
    id: string;
    title: string;
    description: string | null;
    start_time: string;
    end_time: string;
    event_type: string;
    age_group: string | null;
    max_students: number | null;
    meeting_link: string | null;
    is_recurring: boolean;
    instructor_id: string;
    instructors: {
        id: string;
        name: string;
        email: string;
        profile_image: string | null;
    } | null;
}

const getCohort = (dateString: string) => {
    const year = new Date(dateString).getFullYear()
    return year >= 2026 ? 'Cohort 2' : 'Cohort 1'
}

export default function LeadInstructorDashboard() {
    const router = useRouter()
    const [stats, setStats] = useState({
        instructorsTotal: 0,
        studentsTotal: 0,
        studentsByAgeBand: { '6-9': 0, '10-13': 0, '14-17': 0 }
    })
    const [students, setStudents] = useState<Student[]>([])
    const [upcomingClasses, setUpcomingClasses] = useState<ScheduledClass[]>([])
    const [loading, setLoading] = useState(true)

    // Student filters
    const [filterAge, setFilterAge] = useState('all')
    const [filterCohort, setFilterCohort] = useState('all')

    // Class filter
    const [classFilter, setClassFilter] = useState<'all' | 'today' | 'week'>('all')

    useEffect(() => {
        const fetchAll = async () => {
            const token = localStorage.getItem('instructorToken')
            if (!token) return

            try {
                const [metricsRes, studentsRes, scheduleRes] = await Promise.all([
                    fetch('/api/lead/metrics', { headers: { 'Authorization': `Bearer ${token}` } }),
                    fetch('/api/lead/students', { headers: { 'Authorization': `Bearer ${token}` } }),
                    fetch('/api/lead/schedule')
                ])

                if (metricsRes.ok) setStats(await metricsRes.json())
                if (studentsRes.ok) setStudents(await studentsRes.json())
                if (scheduleRes.ok) {
                    const data = await scheduleRes.json()
                    setUpcomingClasses(data.schedule || [])
                }
            } catch (error) {
                console.error('Error fetching data:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchAll()
    }, [])

    // Student filters
    const filteredStudents = students.filter(student => {
        const matchesAge = filterAge === 'all' || student.age_band === filterAge
        const matchesCohort = filterCohort === 'all' || getCohort(student.enrollment_date) === filterCohort
        return matchesAge && matchesCohort
    })

    // Class filters
    const now = new Date()
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const endOfToday   = new Date(startOfToday.getTime() + 86400000)
    const endOfWeek    = new Date(startOfToday.getTime() + 7 * 86400000)

    const filteredClasses = upcomingClasses.filter(cls => {
        const t = new Date(cls.start_time)
        if (classFilter === 'today') return t >= startOfToday && t < endOfToday
        if (classFilter === 'week')  return t >= startOfToday && t < endOfWeek
        return true
    })

    const isToday = (iso: string) => {
        const d = new Date(iso)
        return d >= startOfToday && d < endOfToday
    }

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

    if (loading) {
        return <div className="p-10 animate-pulse text-slate-400">Loading Dashboard...</div>
    }

    return (
        <div className="space-y-12">
            <div className="space-y-4">
                <h1 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
                    Lead Instructor Dashboard
                </h1>
                <p className="text-slate-500 dark:text-slate-400 max-w-2xl">
                    Overview of the academy performance, student enrollment, and instructor assignments.
                </p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="cc-glass p-6 rounded-[2rem] border-white/20 dark:border-white/5 bg-blue-500/5">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                            <UserCheck className="w-6 h-6" />
                        </div>
                        <span className="text-sm font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">Instructors</span>
                    </div>
                    <p className="text-4xl font-bold text-slate-900 dark:text-white">{stats.instructorsTotal}</p>
                </div>

                <div className="cc-glass p-6 rounded-[2rem] border-white/20 dark:border-white/5 bg-purple-500/5">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
                            <Users className="w-6 h-6" />
                        </div>
                        <span className="text-sm font-bold text-purple-600 dark:text-purple-400 uppercase tracking-widest">Total Students</span>
                    </div>
                    <p className="text-4xl font-bold text-slate-900 dark:text-white">{stats.studentsTotal}</p>
                </div>

                <div className="cc-glass p-6 rounded-[2rem] border-white/20 dark:border-white/5 bg-indigo-500/5">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                            <Calendar className="w-6 h-6" />
                        </div>
                        <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">Upcoming</span>
                    </div>
                    <p className="text-4xl font-bold text-slate-900 dark:text-white">{upcomingClasses.length}</p>
                    <p className="text-xs text-slate-400 mt-1">scheduled classes</p>
                </div>

                <div className="cc-glass p-6 rounded-[2rem] border-white/20 dark:border-white/5 bg-emerald-500/5">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                            <Activity className="w-6 h-6" />
                        </div>
                        <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Today</span>
                    </div>
                    <p className="text-4xl font-bold text-slate-900 dark:text-white">
                        {upcomingClasses.filter(c => isToday(c.start_time)).length}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">classes today</p>
                </div>
            </div>

            {/* Demographics */}
            <div className="cc-glass p-6 rounded-[2rem] border-white/20 dark:border-white/5 bg-emerald-500/5">
                <div className="flex items-center gap-4 mb-4">
                    <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                        <Activity className="w-6 h-6" />
                    </div>
                    <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Demographics</span>
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                    <div className="p-4 rounded-xl bg-white/50 dark:bg-white/5">
                        <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.studentsByAgeBand['6-9']}</p>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider mt-1">6-9 Years</p>
                    </div>
                    <div className="p-4 rounded-xl bg-white/50 dark:bg-white/5">
                        <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.studentsByAgeBand['10-13']}</p>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider mt-1">10-13 Years</p>
                    </div>
                    <div className="p-4 rounded-xl bg-white/50 dark:bg-white/5">
                        <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.studentsByAgeBand['14-17']}</p>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider mt-1">14-17 Years</p>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <button
                    onClick={() => router.push('/lead-instructor/assignments')}
                    className="group flex flex-col p-8 rounded-[2rem] bg-white dark:bg-[#0F1424] border border-slate-200 dark:border-white/5 hover:border-blue-500/30 transition-all text-left shadow-sm hover:shadow-xl hover:-translate-y-1"
                >
                    <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-6 group-hover:scale-110 transition-transform">
                        <Briefcase className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Manage Assignments</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Assign instructors to classes and manage scheduling conflicts.</p>
                    <span className="inline-flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest mt-auto">
                        Go to Assignments <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                </button>

                <button
                    onClick={() => router.push('/lead-instructor/reports')}
                    className="group flex flex-col p-8 rounded-[2rem] bg-white dark:bg-[#0F1424] border border-slate-200 dark:border-white/5 hover:border-purple-500/30 transition-all text-left shadow-sm hover:shadow-xl hover:-translate-y-1"
                >
                    <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center text-purple-600 dark:text-purple-400 mb-6 group-hover:scale-110 transition-transform">
                        <FileText className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Review Reports</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Read and grade end-of-class reports submitted by instructors.</p>
                    <span className="inline-flex items-center gap-2 text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-widest mt-auto">
                        Go to Reports <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                </button>

                <button
                    onClick={() => router.push('/lead-instructor/meetings')}
                    className="group flex flex-col p-8 rounded-[2rem] bg-white dark:bg-[#0F1424] border border-slate-200 dark:border-white/5 hover:border-amber-500/30 transition-all text-left shadow-sm hover:shadow-xl hover:-translate-y-1"
                >
                    <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-6 group-hover:scale-110 transition-transform">
                        <Calendar className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Schedule Meetings</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Set up evaluation meetings or syncs with instructors.</p>
                    <span className="inline-flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest mt-auto">
                        Go to Calendar <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                </button>
            </div>

            {/* ── Upcoming Classes ─────────────────────────────────────────────── */}
            <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Upcoming Classes</h2>
                        <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full text-xs font-medium">
                            {filteredClasses.length} scheduled
                        </span>
                    </div>
                    <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                        {(['all', 'today', 'week'] as const).map(f => (
                            <button
                                key={f}
                                onClick={() => setClassFilter(f)}
                                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                                    classFilter === f
                                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                                        : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                                }`}
                            >
                                {f === 'all' ? 'All Upcoming' : f === 'today' ? 'Today' : 'This Week'}
                            </button>
                        ))}
                    </div>
                </div>

                {filteredClasses.length === 0 ? (
                    <div className="cc-glass rounded-[2rem] border-white/20 dark:border-white/5 p-12 text-center">
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
                            <Calendar className="w-7 h-7 text-slate-400" />
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 font-medium">No classes scheduled for this period.</p>
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {filteredClasses.map(cls => (
                            <div
                                key={cls.id}
                                className={`relative flex flex-col bg-white dark:bg-[#0F1424] rounded-[1.5rem] border transition-all shadow-sm hover:shadow-lg hover:-translate-y-0.5 overflow-hidden ${
                                    isToday(cls.start_time)
                                        ? 'border-blue-300 dark:border-blue-500/40'
                                        : 'border-slate-200 dark:border-white/5'
                                }`}
                            >
                                {/* Top accent bar */}
                                <div className={`h-1 w-full ${
                                    isToday(cls.start_time)
                                        ? 'bg-gradient-to-r from-blue-500 to-indigo-500'
                                        : 'bg-gradient-to-r from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-600'
                                }`} />

                                <div className="p-5 flex flex-col gap-3 flex-grow">
                                    {/* Title + badges */}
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

                                    {/* Time + link */}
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

                                    {/* Tag badges */}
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
                                            {cls.event_type}
                                        </span>
                                    </div>
                                </div>

                                {/* Instructor footer */}
                                {cls.instructors && (
                                    <div className="px-5 py-3 bg-slate-50 dark:bg-white/3 border-t border-slate-100 dark:border-white/5 flex items-center gap-2">
                                        <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-500/20 flex items-center justify-center overflow-hidden flex-shrink-0">
                                            {cls.instructors.profile_image ? (
                                                <img src={cls.instructors.profile_image} alt={cls.instructors.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <GraduationCap className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                                            )}
                                        </div>
                                        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate">{cls.instructors.name}</span>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* ── Student Directory ────────────────────────────────────────────── */}
            <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Enrolled Students</h2>
                        <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full text-xs font-medium">
                            {filteredStudents.length} Students
                        </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                            {['all', '6-9', '10-13', '14-17'].map((age) => (
                                <button
                                    key={age}
                                    onClick={() => setFilterAge(age)}
                                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${filterAge === age
                                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                                        : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                                    }`}
                                >
                                    {age === 'all' ? 'All Ages' : age}
                                </button>
                            ))}
                        </div>

                        <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                            {['all', 'Cohort 1', 'Cohort 2'].map((cohort) => (
                                <button
                                    key={cohort}
                                    onClick={() => setFilterCohort(cohort)}
                                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${filterCohort === cohort
                                        ? 'bg-blue-600 text-white shadow-sm'
                                        : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                                    }`}
                                >
                                    {cohort === 'all' ? 'All Cohorts' : cohort}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="cc-glass rounded-[2rem] border-white/20 dark:border-white/5 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider font-semibold border-b border-slate-100 dark:border-slate-800">
                                <tr>
                                    <th className="px-8 py-6">Name</th>
                                    <th className="px-8 py-6">Cohort</th>
                                    <th className="px-8 py-6">Age Band</th>
                                    <th className="px-8 py-6">Status</th>
                                    <th className="px-8 py-6">Enrolled Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {filteredStudents.length > 0 ? (
                                    filteredStudents.map((student) => (
                                        <tr key={student.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                                            <td className="px-8 py-6">
                                                <div className="font-semibold text-slate-900 dark:text-white">{student.display_name}</div>
                                                <div className="text-xs text-slate-500">{student.email}</div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <span className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-medium border ${
                                                    getCohort(student.enrollment_date) === 'Cohort 2'
                                                        ? 'bg-purple-50 border-purple-200 text-purple-700 dark:bg-purple-500/10 dark:border-purple-500/20 dark:text-purple-400'
                                                        : 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-500/10 dark:border-amber-500/20 dark:text-amber-400'
                                                }`}>
                                                    {getCohort(student.enrollment_date)}
                                                </span>
                                            </td>
                                            <td className="px-8 py-6">
                                                <span className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-medium ${
                                                    student.age_band === '6-9'   ? 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400' :
                                                    student.age_band === '10-13' ? 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400' :
                                                    'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
                                                }`}>
                                                    {student.age_band}
                                                </span>
                                            </td>
                                            <td className="px-8 py-6">
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
                                                    student.status === 'active'
                                                        ? 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400'
                                                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                                                }`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${student.status === 'active' ? 'bg-green-500' : 'bg-slate-500'}`}></span>
                                                    {student.status}
                                                </span>
                                            </td>
                                            <td className="px-8 py-6 text-slate-500 dark:text-slate-400">
                                                {new Date(student.enrollment_date).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={5} className="px-8 py-12 text-center text-slate-500 dark:text-slate-400">
                                            No students found matching your filters.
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
