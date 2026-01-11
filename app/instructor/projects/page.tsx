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
  Cpu,
  ArrowLeft,
  Activity,
  Edit3,
  Radio,
  Zap,
  TrendingUp,
  ShieldCheck,
  Search,
  ArrowRight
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
  const [searchQuery, setSearchQuery] = useState('')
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
      <div className="p-10 lg:p-16 space-y-16 animate-in fade-in duration-1000">
        <div className="h-96 bg-slate-50/50 dark:bg-white/[0.01] rounded-[3.5rem] animate-pulse border border-slate-100 dark:border-white/5 shadow-inner"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-[450px] bg-slate-50/50 dark:bg-white/[0.01] rounded-[3rem] animate-pulse border border-slate-100 dark:border-white/5 shadow-inner"></div>
          ))}
        </div>
      </div>
    )
  }

  const filteredProjects = projects.filter((p: any) =>
    p.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-32 space-y-20 relative overflow-hidden transition-colors duration-700 font-plus-jakarta">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[5%] right-[5%] w-[800px] h-[800px] bg-blue-500/[0.02] rounded-full blur-[140px]"></div>
        <div className="absolute bottom-[5%] left-[5%] w-[600px] h-[600px] bg-purple-500/[0.02] rounded-full blur-[140px]"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto space-y-20">
        {/* Header Section */}
        <div className="cc-glass rounded-[4rem] p-12 lg:p-20 border-none shadow-2xl relative overflow-hidden group bg-white/40 dark:bg-white/[0.01]">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/[0.02] dark:bg-blue-400/[0.01] rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-16 relative z-10">
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.6)] animate-pulse"></div>
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-[0.4em] leading-none">Engineering Registry</span>
              </div>
              <h1 className="text-6xl lg:text-7xl font-semibold tracking-tight text-slate-900 dark:text-white leading-none uppercase tracking-tight">Projects</h1>
              <p className="text-slate-500 dark:text-slate-400 text-2xl font-light leading-relaxed max-w-2xl italic opacity-80">Initialize high-fidelity engineering nodes and perform artifact audits within the curriculum cluster.</p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-8">
              <div className="relative group/search">
                <Search strokeWidth={1.5} className="absolute left-8 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within/search:text-blue-500 transition-colors" />
                <input
                  type="text"
                  placeholder="Filter logic..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full sm:w-[350px] pl-20 pr-10 py-6 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2.5rem] outline-none transition-all placeholder:opacity-20 text-lg font-medium shadow-inner"
                />
              </div>
              <button
                onClick={() => router.push('/instructor/projects/new')}
                className="cc-btn-primary px-12 py-6 rounded-[2.5rem] flex items-center gap-6 shadow-2xl active:scale-95 text-[11px] font-bold uppercase tracking-[0.3em] transition-all"
              >
                <Plus strokeWidth={2.5} className="w-5 h-5 group-hover:rotate-90 transition-transform duration-500" />
                <span>Initialize Node</span>
              </button>
            </div>
          </div>
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {filteredProjects.length > 0 ? (
            filteredProjects.map((project: any, index) => (
              <div
                key={project.id}
                className="group relative flex flex-col bg-white/40 dark:bg-white/[0.01] border-none rounded-[4.5rem] transition-all duration-700 hover:scale-[1.01] hover:shadow-2xl overflow-hidden backdrop-blur-md shadow-xl animate-in fade-in slide-in-from-bottom-8"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="p-12 lg:p-14 flex-1 space-y-12">
                  <div className="flex items-start justify-between">
                    <div className="w-20 h-20 rounded-[2.5rem] bg-blue-500/10 flex items-center justify-center border border-white/5 group-hover:rotate-12 transition-all duration-700 shadow-inner">
                      <FileCode strokeWidth={1.5} className="w-10 h-10 text-blue-500" />
                    </div>
                    <div className="flex flex-col items-end space-y-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none opacity-60">Success Weight</span>
                      <p className="text-4xl font-semibold text-slate-900 dark:text-white leading-none tracking-tighter">{project.points}<span className="text-[12px] text-slate-400 font-bold ml-1">PX</span></p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.6)]"></div>
                      <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] opacity-60">L-Node: {project.id.slice(0, 8)}</span>
                    </div>
                    <h3 className="text-3xl font-semibold text-slate-900 dark:text-white leading-tight uppercase tracking-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-500">
                      {project.title}
                    </h3>
                    <p className="text-slate-500 dark:text-slate-400 text-lg font-light line-clamp-2 leading-relaxed italic opacity-80">
                      "{project.description || 'Modern engineering framework. Scientific assessment protocols required.'}"
                    </p>
                  </div>

                  <div className="pt-12 border-t border-slate-100 dark:border-white/[0.03] grid grid-cols-2 gap-8">
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 rounded-2xl bg-white/60 dark:bg-white/[0.02] flex items-center justify-center border border-slate-100 dark:border-white/5 shadow-inner">
                        <Calendar strokeWidth={1.5} className="w-6 h-6 text-slate-400" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest opacity-60">Horizon</p>
                        <p className="text-base font-semibold text-slate-700 dark:text-slate-200 uppercase leading-none">{new Date(project.due_date).toLocaleDateString([], { month: 'short', day: 'numeric' })}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 rounded-2xl bg-white/60 dark:bg-white/[0.02] flex items-center justify-center border border-slate-100 dark:border-white/5 shadow-inner">
                        <Users strokeWidth={1.5} className="w-6 h-6 text-slate-400" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest opacity-60">Analytics</p>
                        <p className="text-base font-semibold text-slate-700 dark:text-slate-200 uppercase leading-none">08 Artifacts</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-8 px-12 bg-white/60 dark:bg-white/[0.02] border-t border-slate-100 dark:border-white/[0.03] flex items-center gap-6">
                  <button
                    onClick={() => {
                      setSelectedProject(project.id)
                      setShowSubmissions(true)
                      fetchSubmissions(project.id)
                    }}
                    className="flex-1 py-6 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2rem] text-[11px] font-bold uppercase tracking-[0.3em] hover:scale-[1.02] transition-all shadow-2xl active:scale-95 flex items-center justify-center gap-4 group"
                  >
                    <Activity strokeWidth={2} className="w-4.5 h-4.5 group-hover:rotate-180 transition-transform duration-700" />
                    Audit Artifacts
                  </button>
                  <button className="p-6 bg-white dark:bg-white/5 border border-slate-100 dark:border-white/5 rounded-2xl text-slate-400 hover:text-blue-500 transition-all shadow-sm active:scale-90">
                    <ArrowRight strokeWidth={1.5} className="w-6 h-6" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-40 text-center space-y-12 cc-glass rounded-[5rem] border-none shadow-2xl overflow-hidden group bg-white/40 dark:bg-white/[0.01]">
              <div className="w-32 h-32 bg-slate-50/50 dark:bg-white/[0.02] rounded-[3rem] flex items-center justify-center mx-auto mb-12 border border-slate-100 dark:border-white/5 shadow-inner group-hover:scale-110 transition-transform duration-1000">
                <Box strokeWidth={0.5} className="w-16 h-16 text-slate-200 dark:text-slate-800" />
              </div>
              <div className="space-y-6">
                <h2 className="text-4xl font-semibold text-slate-900 dark:text-white uppercase tracking-widest leading-none">Registry Offline</h2>
                <p className="text-slate-500 dark:text-slate-400 text-2xl font-light max-w-md mx-auto italic leading-relaxed opacity-60">No engineering projects have been initialized in this curriculum cluster.</p>
              </div>
              <button
                onClick={() => router.push('/instructor/projects/new')}
                className="cc-btn-primary px-16 py-6 rounded-[2.5rem] font-bold text-[11px] uppercase tracking-[0.4em] shadow-2xl active:scale-95 transition-all"
              >
                Initialize Logic Node
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Submissions Modal */}
      {showSubmissions && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-8 lg:p-24">
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl animate-in fade-in duration-1000" onClick={() => setShowSubmissions(false)}></div>
          <div className="relative w-full max-w-7xl bg-white dark:bg-[#0B0F1A] rounded-[5rem] shadow-[0_80px_160px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col h-[90vh] animate-in zoom-in duration-700 border border-white/5">
            {/* Modal Header */}
            <div className="p-12 lg:p-16 border-b border-slate-100 dark:border-white/[0.03] flex items-center justify-between bg-white dark:bg-[#0B0F1A] relative z-20">
              <div className="flex items-center gap-10">
                <div className="w-24 h-24 bg-blue-600 rounded-[2.5rem] flex items-center justify-center text-white shadow-2xl transition-transform hover:rotate-6 duration-700">
                  <Cpu strokeWidth={1.5} className="w-12 h-12" />
                </div>
                <div className="space-y-3">
                  <h3 className="text-5xl font-semibold text-slate-900 dark:text-white tracking-tight uppercase leading-none">Technical Audit</h3>
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-3 px-5 py-2 bg-blue-500/10 text-blue-500 rounded-xl border border-blue-500/10">
                      <ShieldCheck strokeWidth={2.5} className="w-4 h-4" />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Active Engineering Array</span>
                    </div>
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800"></div>
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest opacity-60">Protocol v2.9.1</p>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setShowSubmissions(false)}
                className="p-8 hover:bg-slate-50 dark:hover:bg-white/[0.03] rounded-[2.5rem] transition-all text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-100 dark:border-white/5 group shadow-sm active:scale-90"
              >
                <X strokeWidth={1.5} className="w-8 h-8 group-hover:rotate-90 transition-transform duration-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-16 lg:p-20 custom-scrollbar bg-slate-50/30 dark:bg-[#0B0F1A]/30 relative z-10">
              {submissions.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-12">
                  <div className="w-40 h-40 bg-white/60 dark:bg-white/[0.01] rounded-[3.5rem] flex items-center justify-center shadow-inner border border-slate-100 dark:border-white/5 group">
                    <Sparkles strokeWidth={1} className="w-16 h-16 text-slate-200 group-hover:text-blue-500 transition-all duration-1000" />
                  </div>
                  <p className="text-slate-500 dark:text-slate-600 text-3xl font-light italic opacity-40 uppercase tracking-widest">No engineering artifacts detected.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-12 max-w-6xl mx-auto">
                  {submissions.map((submission, idx) => (
                    <div key={submission.id} className="cc-glass rounded-[4.5rem] p-12 border-none shadow-2xl hover:scale-[1.005] transition-all duration-1000 animate-in slide-in-from-bottom-12 bg-white/60 dark:bg-white/[0.01]" style={{ animationDelay: `${idx * 100}ms` }}>
                      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-20">
                        <div className="flex-1 space-y-16">
                          <div className="flex items-center gap-10">
                            <div className="relative">
                              <div className="w-24 h-24 rounded-[3rem] bg-slate-900 dark:bg-white flex items-center justify-center text-white dark:text-slate-900 text-4xl font-semibold shadow-2xl ring-4 ring-white/10">
                                {submission.student_name?.charAt(0).toUpperCase()}
                              </div>
                              <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-blue-500 border-[7px] border-white dark:border-[#0B0F1A] rounded-full shadow-lg"></div>
                            </div>
                            <div className="space-y-2">
                              <h4 className="text-4xl font-semibold text-slate-900 dark:text-white tracking-tight leading-none uppercase">{submission.student_name}</h4>
                              <p className="text-lg text-slate-500 dark:text-slate-400 font-medium italic opacity-60 tracking-tight">{submission.student_email}</p>
                            </div>
                          </div>

                          <div className="p-12 bg-white/80 dark:bg-white/[0.02] rounded-[3rem] border border-slate-100 dark:border-white/5 shadow-inner group cursor-pointer overflow-hidden relative backdrop-blur-md">
                            <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:scale-125 group-hover:rotate-12 transition-all duration-1000">
                              <ArrowUpRight strokeWidth={1} className="w-24 h-24" />
                            </div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] mb-4 leading-none opacity-60">Deployment Source</p>
                            <a
                              href={submission.submission_url}
                              target="_blank"
                              className="text-blue-600 dark:text-blue-400 hover:text-blue-500 text-2xl font-semibold truncate block group-hover:translate-x-2 transition-transform duration-700 underline underline-offset-8 decoration-blue-500/10"
                            >
                              {submission.submission_url}
                            </a>
                          </div>

                          {submission.feedback && (
                            <div className="p-12 bg-emerald-500/[0.03] rounded-[3rem] border border-emerald-500/10 flex gap-10 backdrop-blur-sm">
                              <MessageSquare strokeWidth={1.5} className="w-8 h-8 text-emerald-500 mt-2 opacity-60" />
                              <div className="space-y-3">
                                <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-[0.4em] leading-none opacity-60">Annotation</p>
                                <p className="text-xl font-light text-slate-600 dark:text-slate-400 leading-relaxed italic opacity-90">"{submission.feedback}"</p>
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="xl:w-[450px] h-full flex flex-col justify-center">
                          {gradingSubmission === submission.id ? (
                            <div className="space-y-12 p-14 bg-blue-500/[0.02] rounded-[4rem] border border-blue-500/10 animate-in zoom-in-95 duration-700 shadow-inner backdrop-blur-3xl">
                              <div className="space-y-10">
                                <div className="space-y-4">
                                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] ml-6 block opacity-60">Score Matrix</label>
                                  <input
                                    type="number"
                                    value={gradeScore}
                                    onChange={(e) => setGradeScore(e.target.value)}
                                    className="w-full px-12 py-8 bg-white dark:bg-slate-900/50 border border-slate-100 dark:border-white/5 rounded-[2rem] text-5xl font-semibold outline-none focus:ring-4 focus:ring-blue-500/10 transition-all text-center placeholder:opacity-10 shadow-inner"
                                    placeholder="00"
                                  />
                                </div>
                                <div className="space-y-4">
                                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] ml-6 block opacity-60">Annotation</label>
                                  <textarea
                                    value={gradeFeedback}
                                    onChange={(e) => setGradeFeedback(e.target.value)}
                                    rows={4}
                                    className="w-full px-10 py-8 bg-white dark:bg-slate-900/50 border border-slate-100 dark:border-white/5 rounded-[2.5rem] text-xl font-light leading-relaxed resize-none outline-none focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:italic placeholder:opacity-20 shadow-inner"
                                    placeholder="Technical Audit..."
                                  />
                                </div>
                              </div>
                              <div className="flex gap-8">
                                <button
                                  onClick={() => setGradingSubmission(null)}
                                  className="flex-1 py-7 bg-white dark:bg-white/[0.03] text-slate-400 font-bold text-[11px] uppercase tracking-[0.3em] rounded-[2rem] hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-900 transition-all active:scale-95 shadow-sm"
                                >
                                  Abort
                                </button>
                                <button
                                  onClick={() => handleGradeSubmission(submission.id)}
                                  className="flex-1 py-7 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-[11px] uppercase tracking-[0.3em] rounded-[2rem] shadow-[0_25px_60px_rgba(0,0,0,0.3)] active:scale-95 transition-all"
                                >
                                  Commit
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="text-center space-y-16 py-16 px-12 bg-white/40 dark:bg-white/[0.02] rounded-[4.5rem] border border-slate-100 dark:border-white/5 shadow-inner backdrop-blur-md relative overflow-hidden group/grade">
                              <div className="absolute inset-0 bg-blue-500/[0.01] pointer-events-none group-hover/grade:bg-blue-500/[0.03] transition-colors duration-1000"></div>
                              {submission.grade !== null ? (
                                <div className="space-y-4 relative z-10">
                                  <span className="text-[11px] font-bold text-blue-500 uppercase tracking-[0.5em] opacity-80 leading-none block">Verified Score</span>
                                  <div className="flex items-center justify-center gap-2">
                                    <p className="text-9xl font-semibold text-slate-900 dark:text-white tracking-tighter leading-none">{submission.grade}</p>
                                    <p className="text-3xl font-bold text-slate-200 dark:text-slate-800 mt-12"> /100</p>
                                  </div>
                                </div>
                              ) : (
                                <div className="space-y-6 relative z-10">
                                  <span className="text-[11px] font-bold text-amber-500 uppercase tracking-[0.5em] animate-pulse block">Pending Audit</span>
                                  <div className="h-32 flex items-center justify-center">
                                    <div className="relative">
                                      <div className="absolute inset-0 bg-amber-500/20 rounded-full blur-3xl animate-pulse"></div>
                                      <Loader2 strokeWidth={1} className="w-20 h-20 text-slate-200 dark:text-slate-800 animate-spin relative z-10" />
                                    </div>
                                  </div>
                                </div>
                              )}
                              <button
                                onClick={() => {
                                  setGradingSubmission(submission.id)
                                  setGradeScore(submission.grade?.toString() || '')
                                  setGradeFeedback(submission.feedback || '')
                                }}
                                className="w-full py-8 bg-slate-900 dark:bg-white hover:bg-blue-600 dark:hover:bg-blue-600 text-white dark:text-slate-900 hover:dark:text-white rounded-[2.5rem] transition-all font-bold text-[12px] uppercase tracking-[0.4em] shadow-2xl flex items-center justify-center gap-6 group/btn active:scale-95 relative z-10"
                              >
                                <Edit3 strokeWidth={2.5} className="w-6 h-6 group-hover/btn:rotate-12 transition-transform duration-700" />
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
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0, 0, 0, 0.05); border-radius: 10px; }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.05); }
      `}</style>
    </div>
  )
}
