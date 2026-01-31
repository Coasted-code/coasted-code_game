'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
    Users,
    BookOpen,
    Calendar,
    FileText,
    Activity,
    ArrowRight,
    UserCheck,
    Briefcase
} from 'lucide-react'

// Define Student Interface
interface Student {
    id: string;
    display_name: string;
    email: string;
    age_band: string;
    enrollment_date: string;
    status: string;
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
        studentsByAgeBand: {
            '6-9': 0,
            '10-13': 0,
            '14-17': 0
        }
    })
    const [students, setStudents] = useState<Student[]>([])
    const [loading, setLoading] = useState(true)

    // Filters
    const [filterAge, setFilterAge] = useState('all')
    const [filterCohort, setFilterCohort] = useState('all')

    useEffect(() => {
        const fetchMetricsAndStudents = async () => {
            const token = localStorage.getItem('instructorToken')
            if (!token) return

            try {
                // Fetch Metrics
                const metricsRes = await fetch('/api/lead/metrics', {
                    headers: { 'Authorization': `Bearer ${token}` }
                })
                if (metricsRes.ok) {
                    const data = await metricsRes.json()
                    setStats(data)
                }

                // Fetch Students
                const studentsRes = await fetch('/api/lead/students', {
                    headers: { 'Authorization': `Bearer ${token}` }
                })
                if (studentsRes.ok) {
                    const data = await studentsRes.json()
                    setStudents(data)
                }

            } catch (error) {
                console.error('Error fetching data:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchMetricsAndStudents()
    }, [])

    const filteredStudents = students.filter(student => {
        const matchesAge = filterAge === 'all' || student.age_band === filterAge
        const matchesCohort = filterCohort === 'all' || getCohort(student.enrollment_date) === filterCohort
        return matchesAge && matchesCohort
    })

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

                <div className="cc-glass p-6 rounded-[2rem] border-white/20 dark:border-white/5 bg-emerald-500/5 lg:col-span-2">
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

            {/* Student Directory */}
            <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Enrolled Students</h2>
                        <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full text-xs font-medium">
                            {filteredStudents.length} Students
                        </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {/* Age Filters */}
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

                        {/* Cohort Filters */}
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
                                                <span className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-medium border
                                                    ${getCohort(student.enrollment_date) === 'Cohort 2'
                                                        ? 'bg-purple-50 border-purple-200 text-purple-700 dark:bg-purple-500/10 dark:border-purple-500/20 dark:text-purple-400'
                                                        : 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-500/10 dark:border-amber-500/20 dark:text-amber-400'
                                                    }`}>
                                                    {getCohort(student.enrollment_date)}
                                                </span>
                                            </td>
                                            <td className="px-8 py-6">
                                                <span className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-medium
                                                    ${student.age_band === '6-9' ? 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400' :
                                                        student.age_band === '10-13' ? 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400' :
                                                            'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'}`}>
                                                    {student.age_band}
                                                </span>
                                            </td>
                                            <td className="px-8 py-6">
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium capitalize
                                                    ${student.status === 'active' ? 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'}`}>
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

