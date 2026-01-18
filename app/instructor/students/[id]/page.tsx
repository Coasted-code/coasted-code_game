'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
    User,
    Calendar,
    BarChart3,
    Clock,
    ArrowLeft,
    Mail,
    Award,
    BookOpen
} from 'lucide-react'

export default function StudentProfilePage() {
    const params = useParams()
    const router = useRouter()
    const studentId = params.id as string
    const [student, setStudent] = useState<any>(null)
    const [attendance, setAttendance] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        // Determine student ID and fetch details.
        // NOTE: In a real scenario, we would have a dedicated API for single student details
        // For now, we reuse the list API or assume we can filter locally if the list is cached, 
        // but better to fetch fresh. I will mock the fetch for now as the dedicated endpoint might not exist.

        // Simulate fetch delay
        setTimeout(() => {
            setStudent({
                id: studentId,
                name: 'Alex Rivera',
                age_group: '10-13',
                email: 'alex.r@example.com',
                cohort: 'Spring 2025',
                attendance_rate: '92%'
            })
            setAttendance([
                { date: '2025-01-15', status: 'present', class: 'Intro to Python' },
                { date: '2025-01-12', status: 'present', class: 'Web Basics' },
                { date: '2025-01-08', status: 'absent', class: 'CSS Layouts' },
            ])
            setLoading(false)
        }, 800)
    }, [studentId])

    if (loading) {
        return (
            <div className="min-h-screen p-12 flex items-center justify-center">
                <div className="w-16 h-16 border-4 border-slate-200 border-t-blue-500 rounded-full animate-spin"></div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F1A] font-plus-jakarta transition-colors duration-300 p-8 lg:p-12">
            <button
                onClick={() => router.back()}
                className="mb-8 flex items-center gap-2 text-slate-500 hover:text-slate-900 dark:hover:text-white font-bold uppercase tracking-widest text-xs transition-colors"
            >
                <ArrowLeft className="w-4 h-4" /> Back to Students
            </button>

            <div className="max-w-5xl mx-auto space-y-12">
                {/* Profile Header */}
                <div className="bg-white dark:bg-white/5 rounded-[3rem] p-12 border border-slate-100 dark:border-white/5 shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>

                    <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
                        <div className="w-32 h-32 bg-slate-100 dark:bg-white/10 rounded-full flex items-center justify-center text-4xl font-bold text-slate-400">
                            {student.name.charAt(0)}
                        </div>
                        <div className="text-center md:text-left space-y-4">
                            <h1 className="text-5xl font-bold text-slate-900 dark:text-white tracking-tight">{student.name}</h1>
                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                                <span className="px-4 py-1.5 rounded-full bg-blue-500/10 text-blue-600 font-bold text-xs uppercase tracking-widest border border-blue-500/20">
                                    {student.cohort}
                                </span>
                                <span className="px-4 py-1.5 rounded-full bg-purple-500/10 text-purple-600 font-bold text-xs uppercase tracking-widest border border-purple-500/20">
                                    {student.age_group} Years
                                </span>
                            </div>
                        </div>
                        <div className="md:ml-auto flex gap-4">
                            <button className="p-4 rounded-2xl bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors border border-slate-200 dark:border-white/5">
                                <Mail className="w-6 h-6 text-slate-400" />
                            </button>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Stats Column */}
                    <div className="space-y-8">
                        <div className="bg-white dark:bg-white/5 p-8 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-lg">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-3">
                                <BarChart3 className="w-5 h-5 text-emerald-500" />
                                Performance
                            </h3>
                            <div className="space-y-6">
                                <div>
                                    <div className="flex justify-between text-sm font-bold mb-2 text-slate-500 uppercase tracking-wider">
                                        <span>Attendance</span>
                                        <span className="text-slate-900 dark:text-white">{student.attendance_rate}</span>
                                    </div>
                                    <div className="h-2 bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                                        <div className="h-full bg-emerald-500 w-[92%]"></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm font-bold mb-2 text-slate-500 uppercase tracking-wider">
                                        <span>Assignments</span>
                                        <span className="text-slate-900 dark:text-white">88%</span>
                                    </div>
                                    <div className="h-2 bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                                        <div className="h-full bg-blue-500 w-[88%]"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Attendance History */}
                    <div className="lg:col-span-2 bg-white dark:bg-white/5 p-10 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-lg">
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-8 flex items-center gap-4">
                            <Calendar className="w-6 h-6 text-purple-500" />
                            Attendance History
                        </h3>

                        <div className="space-y-4">
                            {attendance.map((record, i) => (
                                <div key={i} className="flex items-center justify-between p-6 bg-slate-50 dark:bg-white/[0.02] rounded-2xl border border-slate-100 dark:border-white/5">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-white dark:bg-white/5 rounded-xl flex items-center justify-center font-bold text-slate-400 border border-slate-200 dark:border-white/5 shadow-sm">
                                            {new Date(record.date).getDate()}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-slate-900 dark:text-white">{record.class}</h4>
                                            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">{new Date(record.date).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</p>
                                        </div>
                                    </div>
                                    <div>
                                        <span className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest ${record.status === 'present'
                                                ? 'bg-emerald-500/10 text-emerald-600'
                                                : 'bg-red-500/10 text-red-600'
                                            }`}>
                                            {record.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
