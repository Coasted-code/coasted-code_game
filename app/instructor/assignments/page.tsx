'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { FileText, Plus, Calendar, Users, Clock, Star, AlertCircle, CheckCircle2, Eye, MessageSquare, X, BarChart3, ChevronRight, Sparkles, Loader2, ArrowUpRight } from 'lucide-react'

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState([])
  const [submissions, setSubmissions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedAssignment, setSelectedAssignment] = useState<string | null>(null)
  const [showSubmissions, setShowSubmissions] = useState(false)
  const [gradingSubmission, setGradingSubmission] = useState<string | null>(null)
  const [gradeScore, setGradeScore] = useState('')
  const [gradeFeedback, setGradeFeedback] = useState('')
  const [mounted, setMounted] = useState(false)
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
    fetchAssignments()
    fetchSubmissions()
  }, [])

  const fetchAssignments = async () => {
    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) {
        router.push('/instructor/login')
        return
      }

      const response = await fetch('/api/instructor/assignments', {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (response.ok) {
        const data = await response.json()
        setAssignments(data.assignments || [])
      }
    } catch (error) {
      console.error('Failed to fetch assignments:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchSubmissions = async (assignmentId?: string) => {
    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) return

      const url = assignmentId
        ? `/api/instructor/assignments/submissions?assignment_id=${assignmentId}`
        : '/api/instructor/assignments/submissions'

      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (response.ok) {
        const data = await response.json()
        setSubmissions(data.submissions || [])
      }
    } catch (error) {
      console.error('Failed to fetch submissions:', error)
    }
  }

  const handleGradeSubmission = async (submissionId: string) => {
    if (!gradeScore) {
      alert('Please enter a score')
      return
    }

    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) return

      const response = await fetch('/api/instructor/assignments/submissions', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          submission_id: submissionId,
          score: parseInt(gradeScore),
          feedback: gradeFeedback
        })
      })

      const data = await response.json()
      if (response.ok && data.success) {
        await fetchSubmissions(selectedAssignment || undefined)
        setGradingSubmission(null)
        setGradeScore('')
        setGradeFeedback('')
      }
    } catch (error) {
      console.error('Failed to grade submission:', error)
      alert('Failed to grade submission')
    }
  }

  if (!mounted) return null

  if (loading) {
    return (
      <div className="p-8 lg:p-12 space-y-8 animate-pulse">
        <div className="h-48 bg-gray-200 dark:bg-white/5 rounded-[2.5rem]"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map(i => <div key={i} className="h-64 bg-gray-200 dark:bg-white/5 rounded-3xl"></div>)}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-8 lg:p-12 space-y-12 relative overflow-hidden transition-colors duration-500">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/10 dark:bg-blue-500/20 rounded-full blur-3xl animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500/10 dark:bg-purple-500/20 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
      </div>

      {/* Header */}
      <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-10 border border-gray-200 dark:border-white/10 relative z-10 overflow-hidden shadow-2xl transition-all duration-500">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
          <div>
            <h1 className="text-4xl lg:text-5xl font-light tracking-tight text-gray-900 dark:text-white mb-2">Deliverable Inventory</h1>
            <p className="text-gray-500 dark:text-slate-400 text-lg font-light uppercase tracking-widest text-[10px]">Academic Assessment Array</p>
          </div>
          <button
            onClick={() => router.push('/instructor/assignments/new')}
            className="px-8 py-4 bg-blue-600 text-white rounded-2xl hover:bg-blue-500 transition-all duration-300 shadow-xl shadow-blue-900/40 font-medium border border-blue-400/20 active:scale-95 flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Initialize Deliverable
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 relative z-10">
        {assignments.length > 0 ? (
          assignments.map((assignment: any) => (
            <div
              key={assignment.id}
              className="group bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-3xl border border-gray-200 dark:border-white/5 hover:border-blue-500/30 hover:shadow-[0_20px_40px_rgba(0,0,0,0.1)] dark:hover:shadow-[0_20px_40px_rgba(0,0,0,0.3)] transition-all duration-500 overflow-hidden flex flex-col"
            >
              <div className="p-8 flex-1 space-y-6">
                <div className="flex items-start justify-between">
                  <div className={`p-4 ${assignment.type === 'assignment' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' : 'bg-purple-500/10 text-purple-600 dark:text-purple-400'} rounded-2xl border border-white/5 group-hover:scale-110 transition-transform`}>
                    <FileText className="w-6 h-6" />
                  </div>
                  <span className="px-3 py-1 bg-white dark:bg-slate-800/50 text-[10px] font-bold text-gray-400 dark:text-slate-500 border border-gray-100 dark:border-white/10 rounded-full uppercase tracking-widest">
                    ID-{assignment.id.slice(0, 4)}
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl font-light text-gray-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors uppercase tracking-tight">
                    {assignment.title}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-slate-500 line-clamp-2 leading-relaxed font-light italic">
                    {assignment.description || 'No execution metadata provided...'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-gray-50 dark:bg-white/5 rounded-2xl border border-gray-100 dark:border-white/5">
                    <p className="text-[8px] font-bold text-gray-400 dark:text-slate-600 uppercase tracking-widest mb-1">Success Criteria</p>
                    <p className="text-sm font-light text-gray-900 dark:text-white">{assignment.points} Points</p>
                  </div>
                  <div className="p-4 bg-gray-50 dark:bg-white/5 rounded-2xl border border-gray-100 dark:border-white/5">
                    <p className="text-[8px] font-bold text-gray-400 dark:text-slate-600 uppercase tracking-widest mb-1">Termination Date</p>
                    <p className="text-sm font-light text-gray-900 dark:text-white">{new Date(assignment.due_date).toLocaleDateString([], { month: 'short', day: 'numeric' })}</p>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-gray-50 dark:bg-white/5 border-t border-gray-100 dark:border-white/5 flex items-center gap-3">
                <button
                  onClick={() => {
                    setSelectedAssignment(assignment.id)
                    setShowSubmissions(true)
                    fetchSubmissions(assignment.id)
                  }}
                  className="flex-1 py-4 bg-blue-600 text-white rounded-2xl text-[10px] font-bold uppercase tracking-widest hover:bg-blue-500 transition-all shadow-lg shadow-blue-900/20 active:scale-[0.98]"
                >
                  Review Submissions
                </button>
                <button className="p-4 bg-white dark:bg-white/5 border border-gray-200 dark:border-white/5 rounded-2xl text-gray-400 hover:text-blue-500 transition-all">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-20 text-center space-y-8 bg-white/50 dark:bg-white/5 backdrop-blur-xl rounded-[2.5rem] border border-gray-200 dark:border-white/10 shadow-2xl">
            <div className="w-24 h-24 bg-gray-100 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center mx-auto mb-8 border border-gray-200 dark:border-white/5 shadow-inner">
              <FileText className="w-12 h-12 text-gray-300 dark:text-slate-700" />
            </div>
            <h2 className="text-2xl font-light text-gray-900 dark:text-white mb-4 italic">The assessment registry is offline.</h2>
            <button
              onClick={() => router.push('/instructor/assignments/new')}
              className="px-10 py-5 bg-blue-600 text-white rounded-2xl hover:bg-blue-500 transition-all font-medium shadow-xl shadow-blue-900/40"
            >
              Initialize Primary Assessment
            </button>
          </div>
        )}
      </div>

      {/* Submissions Modal */}
      {showSubmissions && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 lg:p-12 transition-all duration-500">
          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-500" onClick={() => setShowSubmissions(false)}></div>
          <div className="relative w-full max-w-6xl bg-white dark:bg-slate-900 rounded-[2.5rem] border border-gray-200 dark:border-white/10 shadow-[0_50px_100px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col h-[85vh] animate-in zoom-in duration-300">
            <div className="p-8 border-b border-gray-100 dark:border-white/5 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-light text-gray-900 dark:text-white tracking-tight">Submission Audit Array</h3>
                <p className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest mt-1">Reviewing Module ID {selectedAssignment?.slice(0, 8)}</p>
              </div>
              <button
                onClick={() => setShowSubmissions(false)}
                className="p-3 hover:bg-gray-100 dark:hover:bg-white/10 rounded-2xl transition-all text-gray-400 dark:text-slate-500 hover:text-gray-900 dark:hover:text-white border border-gray-200 dark:border-white/5"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
              {submissions.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-500 italic opacity-50">
                  <Sparkles className="w-12 h-12 mb-4" />
                  <p>No student artifacts detected for this module.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {submissions.map((submission) => (
                    <div key={submission.id} className="bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/5 rounded-3xl p-8 transition-all hover:bg-gray-100 dark:hover:bg-white/10">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                        <div className="space-y-4">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-blue-500/10 text-blue-700 dark:text-blue-400 rounded-xl flex items-center justify-center border border-blue-500/20">
                              <Users className="w-6 h-6" />
                            </div>
                            <div>
                              <h4 className="font-medium text-gray-900 dark:text-white">{submission.student_name}</h4>
                              <p className="text-xs text-gray-500 dark:text-slate-500 font-mono tracking-tighter">{submission.student_email}</p>
                            </div>
                          </div>
                          <div className="p-4 bg-white dark:bg-black/20 rounded-2xl border border-gray-200 dark:border-white/5">
                            <p className="text-[10px] font-bold text-gray-400 dark:text-slate-600 uppercase tracking-widest mb-2">Artifact Implementation</p>
                            <a
                              href={submission.submission_url}
                              target="_blank"
                              className="text-blue-600 dark:text-blue-400 hover:underline text-sm font-light break-all flex items-center gap-2"
                            >
                              <ArrowUpRight className="w-3 h-3" />
                              {submission.submission_url}
                            </a>
                          </div>
                          {submission.feedback && (
                            <div className="p-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/10">
                              <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-500 uppercase tracking-widest mb-1">Feedback Log</p>
                              <p className="text-sm font-light text-gray-600 dark:text-slate-400 italic">"{submission.feedback}"</p>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col items-end gap-4 min-w-[240px]">
                          {gradingSubmission === submission.id ? (
                            <div className="w-full space-y-4 animate-in slide-in-from-right duration-300">
                              <div className="space-y-2">
                                <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Assign Points</label>
                                <input
                                  type="number"
                                  value={gradeScore}
                                  onChange={(e) => setGradeScore(e.target.value)}
                                  className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-gray-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white text-sm"
                                  placeholder="Value..."
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Feedback Annotation</label>
                                <textarea
                                  value={gradeFeedback}
                                  onChange={(e) => setGradeFeedback(e.target.value)}
                                  className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-gray-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white text-sm h-24 resize-none"
                                  placeholder="Enter review notes..."
                                />
                              </div>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => setGradingSubmission(null)}
                                  className="flex-1 py-3 bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-slate-400 rounded-xl text-[10px] font-bold uppercase transition-all"
                                >
                                  Cancel
                                </button>
                                <button
                                  onClick={() => handleGradeSubmission(submission.id)}
                                  className="flex-1 py-3 bg-blue-600 text-white rounded-xl text-[10px] font-bold uppercase shadow-lg shadow-blue-900/20 transition-all"
                                >
                                  Finalize
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="text-right space-y-4 w-full">
                              {submission.grade !== null ? (
                                <div className="inline-flex flex-col items-end">
                                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-500 uppercase tracking-widest mb-1">Audit Complete</span>
                                  <p className="text-4xl font-light text-gray-900 dark:text-white">{submission.grade}<span className="text-lg text-gray-400 dark:text-slate-600 ml-1">/100</span></p>
                                </div>
                              ) : (
                                <div className="inline-flex flex-col items-end">
                                  <span className="text-[10px] font-bold text-amber-600 dark:text-amber-500 uppercase tracking-widest mb-1">Awaiting Review</span>
                                  <p className="text-4xl font-light text-gray-300 dark:text-slate-700 italic">Nil</p>
                                </div>
                              )}
                              <button
                                onClick={() => {
                                  setGradingSubmission(submission.id)
                                  setGradeScore(submission.grade?.toString() || '')
                                  setGradeFeedback(submission.feedback || '')
                                }}
                                className={`w-full py-4 ${submission.grade !== null ? 'bg-white dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-600 dark:text-slate-300' : 'bg-blue-600 text-white shadow-blue-900/20'} rounded-2xl text-[10px] font-bold uppercase tracking-widest border transition-all active:scale-[0.98] flex items-center justify-center gap-2`}
                              >
                                <Edit3 className="w-3 h-3" />
                                {submission.grade !== null ? 'Modify Audit' : 'Initialize Grading'}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob { animation: blob 15s infinite; }
        .animation-delay-2000 { animation-delay: 3s; }
      `}</style>
    </div>
  )
}

function Edit3(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </svg>
  )
}
