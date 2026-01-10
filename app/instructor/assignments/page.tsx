'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  FileText,
  Plus,
  Calendar,
  Users,
  Clock,
  Star,
  AlertCircle,
  CheckCircle2,
  Eye,
  MessageSquare,
  X,
  BarChart3,
  ChevronRight,
  Sparkles,
  Loader2,
  ArrowUpRight,
  TrendingUp,
  Award,
  Filter,
  Search,
  ArrowRight,
  ShieldCheck,
  Edit3
} from 'lucide-react'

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
  const [searchQuery, setSearchQuery] = useState('')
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
      <div className="p-10 lg:p-16 space-y-12 animate-in fade-in duration-700">
        <div className="h-64 bg-slate-200 dark:bg-white/[0.03] rounded-[3rem] animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[1, 2, 3].map(i => <div key={i} className="h-[400px] bg-slate-200 dark:bg-white/[0.03] rounded-[2.5rem] animate-pulse"></div>)}
        </div>
      </div>
    )
  }

  const filteredAssignments = assignments.filter((a: any) =>
    a.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-24 space-y-12 relative overflow-hidden transition-colors duration-500 font-plus-jakarta">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[10%] left-[10%] w-[600px] h-[600px] bg-blue-500/[0.03] rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[10%] right-[10%] w-[500px] h-[500px] bg-indigo-500/[0.03] rounded-full blur-[100px]"></div>
      </div>

      {/* Page Header */}
      <div className="relative z-10 cc-glass rounded-[3rem] p-10 lg:p-16 border shadow-2xl overflow-hidden group">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-500/[0.05] dark:bg-blue-400/[0.02] rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2"></div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-12 relative z-10">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-900/30">
                <FileText className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-[0.3em]">
                Assessment Repository
              </span>
            </div>
            <h1 className="text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              Assignments <span className="text-blue-600 dark:text-blue-400">Hub</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-lg font-light leading-relaxed max-w-xl">
              Deploy, track, and grade student deliverables with professional precision.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search deliverables..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-6 py-4 bg-white/50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-400 text-sm font-medium"
              />
            </div>
            <button
              onClick={() => router.push('/instructor/assignments/new')}
              className="cc-btn-primary w-full sm:w-auto px-10 py-4 rounded-2xl flex items-center justify-center gap-2 group shadow-xl shadow-blue-900/20"
            >
              <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
              <span>Create Assignment</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredAssignments.length > 0 ? (
          filteredAssignments.map((assignment: any, i) => (
            <div
              key={assignment.id}
              className="group relative flex flex-col bg-white dark:bg-white/[0.02] border border-slate-100 dark:border-white/[0.05] rounded-[2.5rem] transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15)] dark:hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.4)] overflow-hidden"
            >
              <div className="p-10 flex-1 space-y-8">
                <div className="flex items-start justify-between">
                  <div className={`p-5 rounded-[1.5rem] ${assignment.type === 'assignment' ? 'bg-blue-500/10' : 'bg-purple-500/10'} border border-white/5 group-hover:scale-110 transition-transform`}>
                    <FileText className={`w-7 h-7 ${assignment.type === 'assignment' ? 'text-blue-500' : 'text-purple-500'}`} />
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Success Val</span>
                    <p className="text-xl font-bold text-slate-900 dark:text-white leading-none">{assignment.points} <span className="text-[10px] text-slate-400">PTS</span></p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-[0.2em]">Deployment ID: {assignment.id.slice(0, 8)}</span>
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors uppercase tracking-tight">
                    {assignment.title}
                  </h3>
                  <p className="text-slate-500 dark:text-slate-500 text-sm font-light line-clamp-2 leading-relaxed italic">
                    {assignment.description || 'Module deliverable. Professional assessment protocols required.'}
                  </p>
                </div>

                <div className="pt-8 border-t border-slate-50 dark:border-white/[0.05] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-white/5 flex items-center justify-center border border-slate-100 dark:border-white/5">
                      <Calendar className="w-4 h-4 text-slate-400" />
                    </div>
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Due Date</p>
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{new Date(assignment.due_date).toLocaleDateString([], { month: 'short', day: 'numeric' })}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-white/5 flex items-center justify-center border border-slate-100 dark:border-white/5">
                      <Users className="w-4 h-4 text-slate-400" />
                    </div>
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Submissions</p>
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-200">12</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 px-10 bg-slate-50 dark:bg-white/[0.03] border-t border-slate-100 dark:border-white/[0.05] flex items-center gap-4">
                <button
                  onClick={() => {
                    setSelectedAssignment(assignment.id)
                    setShowSubmissions(true)
                    fetchSubmissions(assignment.id)
                  }}
                  className="flex-1 py-4 bg-blue-600 text-white rounded-2xl text-[10px] font-bold uppercase tracking-widest hover:bg-blue-500 transition-all shadow-xl shadow-blue-900/20 active:scale-95 flex items-center justify-center gap-2"
                >
                  <Eye className="w-4 h-4" />
                  Review Submissions
                </button>
                <button className="p-4 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl text-slate-400 hover:text-blue-500 transition-all shadow-sm">
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-24 text-center space-y-8 cc-glass rounded-[4rem] border shadow-2xl max-w-4xl mx-auto mt-12">
            <div className="w-24 h-24 bg-slate-100 dark:bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-slate-200 dark:border-white/10 shadow-inner">
              <FileText className="w-10 h-10 text-slate-300 dark:text-slate-700" />
            </div>
            <div className="space-y-4">
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">The Registry is Offline</h2>
              <p className="text-slate-500 dark:text-slate-500 text-lg font-light max-w-md mx-auto leading-relaxed italic">
                No deliverables have been initialized for this instructional cycle.
              </p>
            </div>
            <button
              onClick={() => router.push('/instructor/assignments/new')}
              className="cc-btn-primary px-12 py-5 rounded-[2rem] font-bold text-sm uppercase tracking-widest shadow-2xl shadow-blue-500/40"
            >
              Initialize Assessment
            </button>
          </div>
        )}
      </div>

      {/* Submissions Modal */}
      {showSubmissions && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 lg:p-12">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xl animate-in fade-in duration-500" onClick={() => setShowSubmissions(false)}></div>
          <div className="relative w-full max-w-6xl bg-white dark:bg-[#0B0F1A] rounded-[3.5rem] border border-slate-200 dark:border-white/10 shadow-[0_50px_100px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col h-[85vh] animate-in zoom-in duration-300">
            {/* Modal Header */}
            <div className="p-10 lg:p-12 border-b border-slate-100 dark:border-white/[0.05] flex items-center justify-between bg-white dark:bg-[#0B0F1A]">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-blue-600 rounded-[1.5rem] flex items-center justify-center text-white shadow-2xl">
                  <TrendingUp className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Submission Audit</h3>
                  <div className="flex items-center gap-3 mt-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Verification Array</p>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setShowSubmissions(false)}
                className="p-4 hover:bg-slate-100 dark:hover:bg-white/[0.05] rounded-[1.5rem] transition-all text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-white/10"
              >
                <X className="w-7 h-7" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-10 lg:p-16 custom-scrollbar bg-slate-50/50 dark:bg-[#0B0F1A]/50">
              {submissions.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                  <div className="w-24 h-24 bg-white dark:bg-white/5 rounded-[2rem] flex items-center justify-center shadow-inner border dark:border-white/5 group">
                    <Sparkles className="w-10 h-10 text-slate-200 group-hover:text-blue-500 transition-colors" />
                  </div>
                  <p className="text-slate-400 dark:text-slate-600 text-lg font-light italic">No student artifacts detected in this cluster.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-8 max-w-5xl mx-auto">
                  {submissions.map((submission) => (
                    <div key={submission.id} className="cc-glass rounded-[2.5rem] p-10 border shadow-md hover:shadow-2xl transition-all duration-500 animate-in slide-in-from-bottom-8">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-12">
                        <div className="flex-1 space-y-8">
                          <div className="flex items-center gap-6">
                            <div className="relative">
                              <div className="w-16 h-16 rounded-[1.5rem] bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xl font-bold shadow-xl ring-2 ring-white/20">
                                {submission.student_name?.charAt(0).toUpperCase()}
                              </div>
                              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 border-4 border-white dark:border-[#0B0F1A] rounded-full"></div>
                            </div>
                            <div>
                              <h4 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">{submission.student_name}</h4>
                              <p className="text-xs text-slate-500 font-medium italic opacity-60 tracking-tight">{submission.student_email}</p>
                            </div>
                          </div>

                          <div className="p-6 bg-white dark:bg-white/[0.03] rounded-3xl border border-slate-200 dark:border-white/10 shadow-inner group cursor-pointer overflow-hidden relative">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                              <ArrowUpRight className="w-12 h-12" />
                            </div>
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2 leading-none">Deliverable Source</p>
                            <a
                              href={submission.submission_url}
                              target="_blank"
                              className="text-blue-600 dark:text-blue-400 hover:text-blue-500 text-sm font-bold truncate block group-hover:translate-x-1 transition-transform"
                            >
                              {submission.submission_url}
                            </a>
                          </div>

                          {submission.feedback && (
                            <div className="p-6 bg-emerald-500/5 rounded-3xl border border-emerald-500/10 flex gap-4">
                              <MessageSquare className="w-5 h-5 text-emerald-500 mt-1" />
                              <div>
                                <p className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest mb-1 leading-none">Audit Feedback</p>
                                <p className="text-sm font-medium text-slate-600 dark:text-slate-400 leading-relaxed">"{submission.feedback}"</p>
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="lg:w-[320px] h-full flex flex-col justify-center">
                          {gradingSubmission === submission.id ? (
                            <div className="space-y-6 p-8 bg-blue-500/[0.03] rounded-[2rem] border border-blue-500/10 animate-in zoom-in-95 duration-300 shadow-inner">
                              <div className="space-y-4">
                                <div>
                                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-1">Score Matrix</label>
                                  <input
                                    type="number"
                                    value={gradeScore}
                                    onChange={(e) => setGradeScore(e.target.value)}
                                    className="cc-input w-full px-6 py-4 mt-2 bg-white dark:bg-slate-900 text-lg font-bold"
                                    placeholder="pts"
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-1">Annotation</label>
                                  <textarea
                                    value={gradeFeedback}
                                    onChange={(e) => setGradeFeedback(e.target.value)}
                                    rows={4}
                                    className="cc-input w-full px-6 py-4 mt-2 bg-white dark:bg-slate-900 text-sm leading-relaxed resize-none"
                                    placeholder="Critique..."
                                  />
                                </div>
                              </div>
                              <div className="flex gap-4">
                                <button
                                  onClick={() => setGradingSubmission(null)}
                                  className="flex-1 py-4 bg-slate-100 dark:bg-white/[0.05] text-slate-500 font-bold text-[10px] uppercase tracking-widest rounded-2xl"
                                >
                                  Discard
                                </button>
                                <button
                                  onClick={() => handleGradeSubmission(submission.id)}
                                  className="flex-1 py-4 bg-blue-600 text-white font-bold text-[10px] uppercase tracking-widest rounded-2xl shadow-xl shadow-blue-900/20"
                                >
                                  Commit
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="text-center space-y-8 py-8 px-6 bg-slate-50 dark:bg-white/[0.02] rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-inner">
                              {submission.grade !== null ? (
                                <div className="space-y-1">
                                  <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-[0.3em]">Verified Score</span>
                                  <div className="flex items-center justify-center gap-1">
                                    <p className="text-6xl font-bold text-slate-900 dark:text-white tracking-tighter">{submission.grade}</p>
                                    <p className="text-lg font-bold text-slate-300 dark:text-slate-700 mt-4">/100</p>
                                  </div>
                                </div>
                              ) : (
                                <div className="space-y-1">
                                  <span className="text-[10px] font-bold text-amber-500 uppercase tracking-[0.3em] animate-pulse">Pending Review</span>
                                  <div className="h-20 flex items-center justify-center">
                                    <Loader2 className="w-10 h-10 text-slate-200 dark:text-slate-800 animate-spin" />
                                  </div>
                                </div>
                              )}
                              <button
                                onClick={() => {
                                  setGradingSubmission(submission.id)
                                  setGradeScore(submission.grade?.toString() || '')
                                  setGradeFeedback(submission.feedback || '')
                                }}
                                className="w-full py-5 bg-white dark:bg-white/[0.05] hover:bg-blue-600 dark:hover:bg-blue-600 text-slate-900 dark:text-white hover:text-white rounded-3xl border border-slate-200 dark:border-white/10 transition-all font-bold text-[11px] uppercase tracking-[0.2em] shadow-sm flex items-center justify-center gap-3 group"
                              >
                                <Edit3 className="w-4 h-4 group-hover:rotate-12 transition-transform" />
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
      `}</style>
    </div>
  )
}
