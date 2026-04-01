'use client'

import { useState, useEffect } from 'react'
import { FileText, CheckCircle, Clock, AlertTriangle, ChevronDown, Check } from 'lucide-react'
import CommentThread from '@/components/instructor/CommentThread'

export default function ReportsPage() {
    const [reports, setReports] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedReport, setSelectedReport] = useState<any>(null)
    const [note, setNote] = useState('')

    const fetchReports = async () => {
        const token = localStorage.getItem('instructorToken')
        try {
            const res = await fetch('/api/lead/reports', {
                headers: { 'Authorization': `Bearer ${token}` }
            })
            if (res.ok) {
                const data = await res.json()
                setReports(data.reports || [])
            }
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchReports()
    }, [])

    const updateStatus = async (status: string) => {
        if (!selectedReport) return
        const token = localStorage.getItem('instructorToken')

        try {
            const res = await fetch('/api/lead/reports', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    reportId: selectedReport.id,
                    reviewStatus: status,
                    notes: note || selectedReport.lead_instructor_notes
                })
            })
            if (res.ok) {
                setSelectedReport(null)
                fetchReports()
            }
        } catch (e) {
            console.error(e)
        }
    }

    if (loading) return <div className="p-10 text-slate-400">Loading reports...</div>

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Class Reports</h1>

            <div className="grid gap-4">
                {reports.map(report => (
                    <div key={report.id} className="bg-white dark:bg-[#0F1424] rounded-2xl border border-slate-200 dark:border-white/5 p-6 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between">
                            <div>
                                <div className="flex items-center gap-3 mb-2">
                                    <span className={`px-2 py-1 rounded-md text-xs font-bold uppercase tracking-wider ${report.review_status === 'reviewed' ? 'bg-emerald-500/10 text-emerald-600' :
                                        report.review_status === 'flagged' ? 'bg-red-500/10 text-red-600' :
                                            'bg-amber-500/10 text-amber-600'
                                        }`}>
                                        {report.review_status}
                                    </span>
                                    <span className="text-sm text-slate-500">{new Date(report.submitted_at).toLocaleDateString()}</span>
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">{report.class?.title || 'Unknown Class'}</h3>
                                <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Instructor: {report.instructor?.name}</p>
                            </div>
                            <button
                                onClick={() => { setSelectedReport(report); setNote(report.lead_instructor_notes || ''); }}
                                className="p-2 hover:bg-slate-100 dark:hover:bg-white/5 rounded-lg text-slate-400 hover:text-blue-500 transition-colors"
                            >
                                <ChevronDown className={`w-5 h-5 transition-transform ${selectedReport?.id === report.id ? 'rotate-180' : ''}`} />
                            </button>
                        </div>

                        {selectedReport?.id === report.id && (
                            <div className="mt-6 pt-6 border-t border-slate-100 dark:border-white/5 animate-in slide-in-from-top-2">
                                <div className="grid md:grid-cols-2 gap-8">
                                    <div className="space-y-4">
                                        <div>
                                            <span className="text-xs font-bold text-slate-400 uppercase">Topics Covered</span>
                                            <p className="text-sm text-slate-800 dark:text-slate-200 mt-1">{report.topics_covered}</p>
                                        </div>
                                        <div>
                                            <span className="text-xs font-bold text-slate-400 uppercase">Engagement (1-5)</span>
                                            <div className="flex gap-1 mt-1">
                                                {[1, 2, 3, 4, 5].map(star => (
                                                    <div key={star} className={`w-2 h-2 rounded-full ${star <= report.student_engagement_rating ? 'bg-blue-500' : 'bg-slate-200 dark:bg-slate-700'}`} />
                                                ))}
                                            </div>
                                        </div>
                                        {report.pdf_url && (
                                            <div className="mt-4">
                                                <span className="text-xs font-bold text-slate-400 uppercase">Description Document</span>
                                                <a
                                                    href={report.pdf_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-3 mt-2 p-3 bg-indigo-50 dark:bg-indigo-500/10 rounded-xl border border-indigo-100 dark:border-indigo-500/20 text-indigo-600 dark:text-indigo-400 font-bold text-xs hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors group"
                                                >
                                                    <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                                                        <FileText className="w-4 h-4" />
                                                    </div>
                                                    <span>View Attached PDF Report</span>
                                                </a>
                                            </div>
                                        )}
                                        <div>
                                            <span className="text-xs font-bold text-slate-400 uppercase">Challenges</span>
                                            <p className="text-sm text-slate-800 dark:text-slate-200 mt-1">{report.challenges || 'None reported'}</p>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-xs font-bold text-slate-400 uppercase">Lead Instructor Notes</label>
                                            <textarea
                                                value={note}
                                                onChange={(e) => setNote(e.target.value)}
                                                className="w-full mt-1 p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                rows={3}
                                                placeholder="Add feedback..."
                                            />
                                        </div>
                                        <div className="flex gap-3">
                                            <button
                                                onClick={() => updateStatus('reviewed')}
                                                className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2"
                                            >
                                                <CheckCircle className="w-4 h-4" /> Mark Reviewed
                                            </button>
                                            <button
                                                onClick={() => updateStatus('flagged')}
                                                className="py-2 px-4 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-sm font-bold flex items-center gap-2"
                                            >
                                                <AlertTriangle className="w-4 h-4" /> Flag
                                            </button>
                                        </div>

                                        {/* New Comment Thread */}
                                        <CommentThread reportId={report.id} />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
                {reports.length === 0 && <div className="text-center py-10 text-slate-500">No reports found.</div>}
            </div>
        </div>
    )
}
