'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
    FileText,
    Upload,
    CheckCircle,
    AlertCircle,
    ArrowLeft,
    Calendar
} from 'lucide-react'

export default function SubmitReportPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const classId = searchParams.get('classId')
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)

    const [reportData, setReportData] = useState({
        attendanceCount: 0,
        topicsCovered: '',
        studentEngagementRating: 5,
        challenges: '',
        recommendations: '',
        nextSteps: ''
    })
    const [pdfFile, setPdfFile] = useState<File | null>(null)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            const token = localStorage.getItem('instructorToken')
            const instructorData = localStorage.getItem('instructorData')
            if (!token || !instructorData) return

            const { id: instructorId } = JSON.parse(instructorData)

            // Upload PDF first if exists (mocking s3/storage upload for now)
            let pdfUrl = null
            if (pdfFile) {
                // In real app: upload to Supabase storage here
                pdfUrl = `https://storage.example.com/${pdfFile.name}`
            }

            const response = await fetch('/api/instructor/reports', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    classId: classId, // Assuming classId is passed via URL query param
                    instructorId,
                    ...reportData,
                    pdfUrl
                })
            })

            if (response.ok) {
                setSuccess(true)
                setTimeout(() => router.push('/instructor/schedule'), 2000)
            } else {
                alert('Failed to submit report. Please try again.')
            }

        } catch (error) {
            console.error(error)
            alert('An error occurred.')
        } finally {
            setLoading(false)
        }
    }

    if (success) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F1A] flex items-center justify-center p-6">
                <div className="bg-white dark:bg-white/5 p-12 rounded-[3rem] border border-slate-100 dark:border-white/5 text-center space-y-6 max-w-lg w-full shadow-2xl animate-in zoom-in-95">
                    <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto text-emerald-500 mb-6">
                        <CheckCircle className="w-12 h-12" />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Report Submitted!</h2>
                    <p className="text-slate-500">Your end-of-class report has been successfully filed. Redirecting you to the schedule...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F1A] font-plus-jakarta transition-colors duration-300">
            <div className="max-w-4xl mx-auto p-6 lg:p-12">
                <button
                    onClick={() => router.back()}
                    className="mb-8 flex items-center gap-2 text-slate-500 hover:text-slate-900 dark:hover:text-white font-bold uppercase tracking-widest text-xs transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" /> Back to Schedule
                </button>

                <div className="flex items-center gap-6 mb-12">
                    <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-600/20">
                        <FileText className="w-8 h-8" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">Submit Class Report</h1>
                        <p className="text-slate-500 font-medium mt-2">Log attendance, observations, and outcomes.</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* ... Form Fields Reuse ... */}
                    <div className="bg-white dark:bg-white/5 p-10 rounded-[2.5rem] border border-slate-200 dark:border-white/5 shadow-lg space-y-8">

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 block">Attendance Count</label>
                                <input
                                    type="number"
                                    value={reportData.attendanceCount}
                                    onChange={e => setReportData({ ...reportData, attendanceCount: parseInt(e.target.value) })}
                                    className="w-full px-6 py-4 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 rounded-2xl font-bold text-2xl outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 block">Engagement (1-5)</label>
                                <div className="flex items-center gap-2">
                                    {[1, 2, 3, 4, 5].map((rating) => (
                                        <button
                                            key={rating}
                                            type="button"
                                            onClick={() => setReportData({ ...reportData, studentEngagementRating: rating })}
                                            className={`w-12 h-12 rounded-xl font-bold text-lg transition-all ${reportData.studentEngagementRating === rating
                                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 scale-110'
                                                    : 'bg-slate-100 dark:bg-white/10 text-slate-400 hover:bg-slate-200 dark:hover:bg-white/20'
                                                }`}
                                        >
                                            {rating}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 block">Topics Covered</label>
                            <textarea
                                rows={3}
                                value={reportData.topicsCovered}
                                onChange={e => setReportData({ ...reportData, topicsCovered: e.target.value })}
                                className="w-full px-6 py-4 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 rounded-2xl font-medium outline-none focus:ring-2 focus:ring-blue-500/50 transition-all resize-none"
                                placeholder="Key concepts taught today..."
                            />
                        </div>

                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 block">Challenges Faced</label>
                            <textarea
                                rows={3}
                                value={reportData.challenges}
                                onChange={e => setReportData({ ...reportData, challenges: e.target.value })}
                                className="w-full px-6 py-4 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 rounded-2xl font-medium outline-none focus:ring-2 focus:ring-blue-500/50 transition-all resize-none"
                                placeholder="Any difficulties students encountered..."
                            />
                        </div>

                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 block">Recommendations / Next Steps</label>
                            <textarea
                                rows={3}
                                value={reportData.nextSteps}
                                onChange={e => setReportData({ ...reportData, nextSteps: e.target.value })}
                                className="w-full px-6 py-4 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 rounded-2xl font-medium outline-none focus:ring-2 focus:ring-blue-500/50 transition-all resize-none"
                                placeholder="Plan for the next class..."
                            />
                        </div>

                        <div className="pt-6 border-t border-slate-100 dark:border-white/5">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 block">Attachment (Optional)</label>
                            <div className="border-2 border-dashed border-slate-200 dark:border-white/10 rounded-3xl p-8 text-center hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors cursor-pointer relative">
                                <input
                                    type="file"
                                    accept="application/pdf"
                                    onChange={e => setPdfFile(e.target.files?.[0] || null)}
                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                />
                                <div className="flex flex-col items-center gap-3">
                                    <div className="w-12 h-12 bg-slate-100 dark:bg-white/5 rounded-full flex items-center justify-center text-slate-400">
                                        <Upload className="w-5 h-5" />
                                    </div>
                                    {pdfFile ? (
                                        <span className="font-bold text-blue-600">{pdfFile.name}</span>
                                    ) : (
                                        <span className="font-medium text-slate-500">Drop PDF report or click to browse</span>
                                    )}
                                </div>
                            </div>
                        </div>

                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-5 bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 rounded-2xl font-bold text-sm uppercase tracking-widest shadow-xl shadow-slate-900/10 transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-3"
                    >
                        {loading ? 'Submitting...' : 'Submit Final Report'}
                    </button>
                </form>
            </div>
        </div>
    )
}
