'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Code,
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
  Target,
  FileCode,
  Box,
  Cpu
} from 'lucide-react'

export default function ProjectsPage() {
  const [projects, setProjects] = useState([])
  const [submissions, setSubmissions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedProject, setSelectedProject] = useState<string | null>(null)
  const [showSubmissions, setShowSubmissions] = useState(false)
  const [gradingSubmission, setGradingSubmission] = useState<string | null>(null)
  const [gradeScore, setGradeScore] = useState('')
  const [gradeFeedback, setGradeFeedback] = useState('')
  const [mounted, setMounted] = useState(false)
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
    fetchProjects()
    fetchSubmissions()
  }, [])

  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) {
        router.push('/instructor/login')
        return
      }

      const response = await fetch('/api/instructor/projects', {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (response.ok) {
        const data = await response.json()
        setProjects(data.projects || [])
      }
    } catch (error) {
      console.error('Failed to fetch projects:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchSubmissions = async (projectId?: string) => {
    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) return

      const url = projectId
        ? `/api/instructor/projects/submissions?project_id=${projectId}`
        : '/api/instructor/projects/submissions'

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

      const response = await fetch('/api/instructor/projects/submissions', {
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
        await fetchSubmissions(selectedProject || undefined)
        setGradingSubmission(null)
        setGradeScore('')
        setGradeFeedback('')
      }
    } catch (error) {
      console.error('Failed to grade submission:', error)
    }
  }

  if (!mounted) return null

  if (loading) {
    return (
      <div className="p-10 lg:p-16 space-y-12 animate-in fade-in duration-700">
        <div className="h-48 bg-slate-200 dark:bg-white/[0.03] rounded-[3rem] animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[1, 2, 3].map(i => <div key={i} className="h-80 bg-slate-200 dark:bg-white/[0.03] rounded-[2.5rem] animate-pulse"></div>)}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-24 space-y-12 relative overflow-hidden transition-colors duration-500 font-plus-jakarta">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[5%] right-[5%] w-[600px] h-[600px] bg-blue-500/[0.03] rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[5%] left-[5%] w-[500px] h-[500px] bg-indigo-500/[0.03] rounded-full blur-[100px]"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto space-y-12">
        {/* Header Section */}
        <div className="cc-glass rounded-[3.5rem] p-10 lg:p-16 border shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/[0.05] dark:bg-blue-400/[0.02] rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-12 relative z-10">
            <div className="space-y-4 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-4">
                <span className="px-4 py-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-bold rounded-full border border-blue-500/20 uppercase tracking-[0.3em]">
                  Engineering Lab
                </span>
              </div>
              <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight uppercase tracking-tight">
                Project <span className="text-blue-600 dark:text-blue-400">Registry</span>
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-xl font-light leading-relaxed max-w-2xl italic">
                Initialize high-fidelity engineering tasks and audit complex student deliverables within the curriculum framework.
              </p>
            </div>

            <button
              onClick={() => router.push('/instructor/projects/new')}
              className="cc-btn-primary px-10 py-6 rounded-[2rem] flex items-center gap-4 shadow-[0_25px_60px_rgba(37,99,235,0.35)] active:scale-95 group"
            >
              <Plus className="w-6 h-6 group-hover:rotate-90 transition-transform duration-500" />
              <span className="font-bold text-sm uppercase tracking-widest whitespace-nowrap">Create Project</span>
            </button>
          </div>
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.length > 0 ? (
            projects.map((project: any) => (
              <div
                key={project.id}
                className="cc-glass group rounded-[3rem] border shadow-xl hover:-translate-y-2 transition-all duration-500 overflow-hidden flex flex-col bg-white/40 dark:bg-white/[0.02]"
              >
                <div className="p-10 flex-1 space-y-8">
                  <div className="flex items-start justify-between">
                    <div className="w-16 h-16 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center border border-blue-500/10 group-hover:scale-110 transition-transform shadow-sm">
                      <FileCode className="w-8 h-8" />
                    </div>
                    <span className="px-4 py-2 bg-slate-50 dark:bg-white/[0.05] text-[10px] font-bold text-slate-400 dark:text-slate-500 border border-slate-100 dark:border-white/10 rounded-full uppercase tracking-widest leading-none">
                      #{project.id.slice(0, 4)}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white truncate group-hover:text-blue-600 transition-colors uppercase tracking-tight leading-tight">
                      {project.title}
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed font-light italic opacity-80">
                      {project.description || 'No technical abstract defined for this engineering task...'}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-5 bg-slate-50 dark:bg-white/[0.03] rounded-3xl border border-slate-100 dark:border-white/5 space-y-1">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">Max Yield</p>
                      <p className="text-lg font-bold text-slate-900 dark:text-white leading-none">{project.points} XP</p>
                    </div>
                    <div className="p-5 bg-slate-50 dark:bg-white/[0.03] rounded-3xl border border-slate-100 dark:border-white/5 space-y-1 text-right">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">Temporal Term</p>
                      <p className="text-lg font-bold text-slate-900 dark:text-white leading-none">{new Date(project.due_date).toLocaleDateString([], { month: 'short', day: 'numeric' })}</p>
                    </div>
                  </div>
                </div>

                <div className="p-8 bg-slate-50/50 dark:bg-white/[0.05] border-t border-slate-100 dark:border-white/10 flex items-center gap-4">
                  <button
                    onClick={() => {
                      setSelectedProject(project.id)
                      setShowSubmissions(true)
                      fetchSubmissions(project.id)
                    }}
                    className="flex-1 py-5 bg-blue-600 text-white rounded-[1.75rem] text-[10px] font-bold uppercase tracking-widest hover:bg-blue-500 transition-all shadow-xl shadow-blue-900/10 active:scale-95"
                  >
                    Audit Artifacts
                  </button>
                  <button className="p-5 bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 rounded-[1.75rem] text-slate-400 hover:text-blue-500 transition-all active:scale-90">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-24 text-center space-y-10 cc-glass rounded-[4rem] border shadow-2xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-blue-500/[0.02] pointer-events-none"></div>
              <div className="w-28 h-28 bg-slate-100 dark:bg-white/[0.03] rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 border border-slate-200 dark:border-white/10 shadow-inner group-hover:rotate-12 transition-transform duration-700">
                <Box className="w-14 h-14 text-slate-300 dark:text-slate-700" />
              </div>
              <div className="space-y-4">
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white italic uppercase tracking-tight">Engineering Void Detected</h2>
                <p className="text-slate-500 dark:text-slate-400 text-lg font-light max-w-md mx-auto italic">The projects registry is currently offline. Initialize a new task to begin auditing student technical achievement.</p>
              </div>
              <button
                onClick={() => router.push('/instructor/projects/new')}
                className="cc-btn-primary px-12 py-5 rounded-[2rem] font-bold text-sm uppercase tracking-widest shadow-2xl shadow-blue-900/30 active:scale-95"
              >
                Initialize Logic Node
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Submissions Deep Dive Modal */}
      {showSubmissions && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 lg:p-20 transition-all duration-700">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-2xl animate-in fade-in duration-700" onClick={() => setShowSubmissions(false)}></div>
          <div className="relative w-full max-w-7xl bg-white dark:bg-[#0B0F1A] rounded-[4rem] border border-slate-200 dark:border-white/[0.05] shadow-[0_60px_150px_rgba(0,0,0,0.6)] overflow-hidden flex flex-col h-[90vh] animate-in zoom-in duration-500">
            <div className="p-10 lg:p-14 border-b border-slate-100 dark:border-white/[0.03] flex items-center justify-between bg-white/50 dark:bg-white/[0.02]">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em]">Live Audit Session</span>
                </div>
                <h3 className="text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white tracking-tight uppercase tracking-tight">Technical <span className="text-blue-600">Review</span></h3>
              </div>
              <button
                onClick={() => setShowSubmissions(false)}
                className="p-5 hover:bg-slate-100 dark:hover:bg-white/10 rounded-3xl transition-all text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-100 dark:border-white/10 active:scale-90"
              >
                <X className="w-7 h-7" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-10 lg:p-14 custom-scrollbar bg-slate-50/30 dark:bg-black/20">
              {submissions.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400/40 space-y-6">
                  <div className="w-24 h-24 bg-slate-100 dark:bg-white/[0.02] rounded-[2rem] flex items-center justify-center border border-slate-200 dark:border-white/5">
                    <Sparkles className="w-12 h-12" />
                  </div>
                  <p className="text-xl font-light italic">No engineering artifacts detected for this logic node.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                  {submissions.map((submission) => (
                    <div key={submission.id} className="cc-glass rounded-[3.5rem] p-10 lg:p-12 border shadow-xl hover:shadow-2xl transition-all duration-500 bg-white/60 dark:bg-white/[0.03]">
                      <div className="flex flex-col gap-10">
                        <div className="flex items-center justify-between gap-6">
                          <div className="flex items-center gap-6">
                            <div className="w-16 h-16 bg-blue-600/10 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center border border-blue-500/10 shadow-sm">
                              <Users className="w-8 h-8" />
                            </div>
                            <div className="space-y-1">
                              <h4 className="text-xl font-bold text-slate-900 dark:text-white uppercase tracking-tight">{submission.student_name}</h4>
                              <p className="text-sm text-slate-500 dark:text-slate-500 font-mono italic opacity-60 leading-none">{submission.student_email}</p>
                            </div>
                          </div>
                          {submission.grade !== null && gradingSubmission !== submission.id && (
                            <div className="text-right">
                              <p className="text-4xl font-bold text-blue-600 leading-none">{submission.grade}</p>
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Points</span>
                            </div>
                          )}
                        </div>

                        <div className="space-y-4">
                          <div className="p-6 bg-white/50 dark:bg-black/30 rounded-3xl border border-slate-100 dark:border-white/[0.05] space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Deployment Link</span>
                              <ArrowUpRight className="w-3 h-3 text-blue-500" />
                            </div>
                            <a
                              href={submission.submission_url}
                              target="_blank"
                              className="text-blue-600 dark:text-blue-400 hover:underline text-lg font-bold break-all flex items-center gap-3 drop-shadow-sm"
                            >
                              {submission.submission_url}
                            </a>
                          </div>

                          {submission.feedback && gradingSubmission !== submission.id && (
                            <div className="p-6 bg-emerald-500/[0.03] dark:bg-emerald-500/[0.02] rounded-3xl border border-emerald-500/10 space-y-2">
                              <div className="flex items-center gap-2">
                                <Sparkles className="w-3 h-3 text-emerald-500" />
                                <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-[0.2em]">Pedagogical Annotation</span>
                              </div>
                              <p className="text-sm font-medium text-slate-600 dark:text-slate-400 italic leading-relaxed">"{submission.feedback}"</p>
                            </div>
                          )}
                        </div>

                        <div className="pt-4">
                          {gradingSubmission === submission.id ? (
                            <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500 bg-slate-50 dark:bg-white/[0.02] p-8 lg:p-10 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-inner">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-3">
                                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Assign XP</label>
                                  <input
                                    type="number"
                                    value={gradeScore}
                                    onChange={(e) => setGradeScore(e.target.value)}
                                    className="cc-input w-full px-8 py-5 bg-white dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl text-xl font-bold"
                                    placeholder="00"
                                  />
                                </div>
                                <div className="space-y-3">
                                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Action</label>
                                  <div className="flex gap-2">
                                    <button
                                      onClick={() => setGradingSubmission(null)}
                                      className="flex-1 py-5 bg-white dark:bg-white/[0.05] text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-2xl text-[10px] font-bold uppercase transition-all border border-slate-100 dark:border-white/5 active:scale-90"
                                    >
                                      Abort
                                    </button>
                                    <button
                                      onClick={() => handleGradeSubmission(submission.id)}
                                      className="flex-1 py-5 bg-blue-600 text-white rounded-2xl text-[10px] font-bold uppercase shadow-xl shadow-blue-900/10 active:scale-95 transition-all"
                                    >
                                      Commit
                                    </button>
                                  </div>
                                </div>
                              </div>
                              <div className="space-y-3">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Technical Annotation</label>
                                <textarea
                                  value={gradeFeedback}
                                  onChange={(e) => setGradeFeedback(e.target.value)}
                                  className="cc-input w-full px-8 py-5 bg-white dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-[2rem] text-sm h-32 resize-none leading-relaxed font-light italic"
                                  placeholder="Provide professional feedback markers..."
                                />
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setGradingSubmission(submission.id)
                                setGradeScore(submission.grade?.toString() || '')
                                setGradeFeedback(submission.feedback || '')
                              }}
                              className={`w-full py-6 rounded-3xl font-bold text-[11px] uppercase tracking-[0.3em] transition-all active:scale-[0.98] flex items-center justify-center gap-3 border shadow-sm ${submission.grade !== null ? 'bg-white dark:bg-white/[0.03] border-slate-200 dark:border-white/10 text-slate-400 hover:text-blue-500' : 'cc-btn-primary shadow-blue-900/20'}`}
                            >
                              <Edit3 className="w-5 h-5" />
                              {submission.grade !== null ? 'Modify Audit Registry' : 'Initialize Artifact Audit'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Modal Compliance Footer */}
            <div className="p-8 lg:p-10 border-t border-slate-100 dark:border-white/[0.03] bg-white/50 dark:bg-white/[0.01] flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <Cpu className="w-6 h-6 text-slate-300 animate-pulse" />
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] italic">Encrypted pedagogical auditing in progress.</p>
              </div>
              <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Registry Sync v2.4.0</p>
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
