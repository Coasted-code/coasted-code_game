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
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchMetrics = async () => {
            const token = localStorage.getItem('instructorToken')
            if (!token) return

            try {
                const res = await fetch('/api/lead/metrics', {
                    headers: { 'Authorization': `Bearer ${token}` }
                })
                if (res.ok) {
                    const data = await res.json()
                    setStats(data)
                } else {
                    console.error('Failed to fetch metrics')
                }
            } catch (error) {
                console.error('Error fetching metrics:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchMetrics()
    }, [])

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
        </div>
    )
}
