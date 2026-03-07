'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Code,
  Plus,
  Calendar,
  Layers,
  Search,
  ArrowRight,
  TrendingUp,
  X,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  MoreVertical,
  Clock,
  Download,
  Box,
  Github,
  Link as LinkIcon,
  ShieldCheck,
  ArrowUpRight,
  Edit3,
  FileText
} from 'lucide-react'

// Mock Data Types
interface Project {
  id: string
  title: string
  description: string
  points: number
  due_date: string
  status: 'active' | 'draft' | 'archived'
  tech_stack?: string[]
}

interface ProjectSubmission {
  id: string
  student_name: string
  student_email: string
  repo_url: string
  live_url?: string
  status: 'submitted' | 'graded' | 'late'
  submitted_at: string
  grade: number | null
  feedback: string | null
  submission_data?: {
    text?: string
    repo_url?: string
    live_url?: string
  }
  attachments?: string[]
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [submissions, setSubmissions] = useState<ProjectSubmission[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  // State for Submissions Modal
  const [selectedProject, setSelectedProject] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [gradingSubmission, setGradingSubmission] = useState<string | null>(null)
  const [gradeScore, setGradeScore] = useState('')
  const [gradeFeedback, setGradeFeedback] = useState('')

  const router = useRouter()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    fetchProjects()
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

  const fetchSubmissions = async (projectId: string) => {
    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) return

      const response = await fetch(`/api/instructor/projects/submissions?project_id=${projectId}`, {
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

  const handleOpenSubmissions = (projectId: string) => {
    setSelectedProject(projectId)
    setIsModalOpen(true)
    fetchSubmissions(projectId)
  }

  const handleGradeSubmission = async (submissionId: string) => {
    if (!gradeScore) {
      alert('Please enter a score')
      return
    }

    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) return

      const response = await fetch('/api/instructor/projects/grade', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          submission_id: submissionId,
          grade: gradeScore,
          feedback: gradeFeedback
        })
      })

      const data = await response.json()
      if (response.ok && data.success) {
        await fetchSubmissions(selectedProject!)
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

  const filteredProjects = projects.filter(p =>
    p.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F1A] font-plus-jakarta transition-colors duration-300">

      {/* Top Navigation Bar */}
      <div className="sticky top-0 z-30 bg-white/80 dark:bg-[#0B0F1A]/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-blue-600 rounded-xl text-white shadow-lg shadow-blue-600/20">
              <Code className="w-5 h-5" strokeWidth={2.5} />
            </div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              Projects
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden md:block group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
              <input
                type="text"
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64 pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-white/5 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500/20 transition-all outline-none"
              />
            </div>
            <button
              onClick={() => router.push('/instructor/projects/new')}
              className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-semibold text-sm hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-slate-900/10"
            >
              <Plus className="w-4 h-4" strokeWidth={2.5} />
              <span>New Project</span>
            </button>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto p-6 lg:p-10 space-y-10">

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { label: 'Active Projects', value: projects.length, icon: Code, color: 'text-blue-600', bg: 'bg-blue-600/10' },
            { label: 'Code Submissions', value: '89', icon: Github, color: 'text-emerald-600', bg: 'bg-emerald-600/10' },
            { label: 'Pending Reviews', value: '12', icon: AlertCircle, color: 'text-amber-600', bg: 'bg-amber-600/10' },
          ].map((stat, i) => (
            <div key={i} className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 p-6 rounded-2xl flex items-center justify-between shadow-sm">
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white mt-1">{stat.value}</p>
              </div>
              <div className={`p-4 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
          ))}
        </div>

        {/* Projects Grid */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Active Projects</h2>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-64 bg-slate-200 dark:bg-white/5 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          ) : filteredProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project, index) => (
                <div
                  key={project.id}
                  className="group bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="p-3 bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-100 dark:border-white/5">
                        <Box className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div className="px-3 py-1 bg-slate-100 dark:bg-white/10 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {project.points} Points
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 line-clamp-1 group-hover:text-blue-600 transition-colors">
                        {project.title}
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {project.description || 'Modern engineering framework. Scientific assessment protocols required.'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-slate-100 dark:border-white/5 space-y-4">
                    <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(project.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4" />
                        <span>Active</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleOpenSubmissions(project.id)}
                      className="w-full py-3 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 group-hover:bg-slate-900 group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-slate-900"
                    >
                      <span>Review Code</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white dark:bg-white/5 rounded-3xl border border-dashed border-slate-200 dark:border-white/10">
              <div className="w-16 h-16 bg-slate-50 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                <Code className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">No projects initiated</h3>
              <p className="text-slate-500 text-sm mb-6">Create your first engineering project.</p>
              <button
                onClick={() => router.push('/instructor/projects/new')}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-semibold text-sm hover:bg-blue-700 transition-all"
              >
                Create Project
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Submissions Modal - Slide Over Style */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
            onClick={() => setIsModalOpen(false)}
          ></div>

          <div className="relative w-full max-w-2xl bg-white dark:bg-[#0B0F1A] h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-200 dark:border-white/10 flex items-center justify-between bg-white/50 dark:bg-white/[0.02] backdrop-blur-md sticky top-0 z-10">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Project Submissions</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Audit code and verify deployments</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-slate-100 dark:hover:bg-white/5 rounded-full text-slate-500 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Submissions List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {submissions.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 text-center">
                  <div className="w-16 h-16 bg-slate-100 dark:bg-white/5 rounded-full flex items-center justify-center mb-4">
                    <Github className="w-8 h-8 opacity-50" />
                  </div>
                  <p className="font-medium">No code submissions yet</p>
                </div>
              ) : (
                submissions.map((sub) => (
                  <div
                    key={sub.id}
                    className={`group bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-2xl p-5 hover:border-blue-500/50 transition-all ${gradingSubmission === sub.id ? 'ring-2 ring-blue-500 border-transparent shadow-lg' : ''}`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center font-bold text-sm">
                          {sub.student_name?.charAt(0) || '?'}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 dark:text-white text-sm">{sub.student_name || 'Unknown Student'}</h4>
                          <p className="text-xs text-slate-500">{sub.student_email}</p>
                        </div>
                      </div>
                      {sub.grade !== null ? (
                        <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-600 rounded-lg text-xs font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{sub.grade}/100</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 text-amber-600 rounded-lg text-xs font-bold">
                          <Clock className="w-3.5 h-3.5" />
                          <span>Pending</span>
                        </div>
                      )}
                    </div>

                    <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-3 mb-4 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/20 transition-colors">
                      {sub.submission_data?.text && !sub.repo_url?.startsWith('http') && (
                        <div className="mb-3">
                          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Submission Text:</p>
                          <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap max-h-40 overflow-y-auto">
                            {sub.submission_data.text}
                          </p>
                        </div>
                      )}

                      <div className="flex gap-2 mt-2">
                        {sub.repo_url && sub.repo_url !== '#' && sub.repo_url.startsWith('http') && (
                          <a
                            href={sub.repo_url}
                            target="_blank"
                            className="flex-1 p-3 bg-white dark:bg-white/5 rounded-xl flex items-center gap-3 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors border border-slate-200 dark:border-white/10 shadow-sm"
                          >
                            <Github className="w-5 h-5 text-slate-700 dark:text-slate-300" />
                            <div className="overflow-hidden">
                              <p className="text-[10px] font-bold text-slate-400 uppercase">Repository</p>
                              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">{sub.repo_url}</p>
                            </div>
                            <ArrowUpRight className="w-4 h-4 ml-auto text-slate-400" />
                          </a>
                        )}
                        {sub.live_url && (
                          <a
                            href={sub.live_url}
                            target="_blank"
                            className="flex-1 p-3 bg-white dark:bg-white/5 rounded-xl flex items-center gap-3 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors border border-slate-200 dark:border-white/10 shadow-sm"
                          >
                            <LinkIcon className="w-5 h-5 text-slate-700 dark:text-slate-300" />
                            <div className="overflow-hidden">
                              <p className="text-[10px] font-bold text-slate-400 uppercase">Live Demo</p>
                              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">{sub.live_url}</p>
                            </div>
                            <ArrowUpRight className="w-4 h-4 ml-auto text-slate-400" />
                          </a>
                        )}
                      </div>

                      {(sub.attachments?.length || 0) > 0 && (
                        <div className="mt-4">
                          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Attachments:</p>
                          <div className="flex flex-wrap gap-2">
                            {sub.attachments?.map((file, idx) => (
                              <div key={idx} className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 rounded-lg">
                                {file.startsWith('http') ? (
                                  <a href={file} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:opacity-70 transition-opacity">
                                    <FileText className="w-3.5 h-3.5 text-blue-500" />
                                    <span className="text-xs text-slate-700 dark:text-slate-300 truncate max-w-[150px]">{file.split('/').pop() || 'Attachment'}</span>
                                  </a>
                                ) : (
                                  <div className="flex items-center gap-2">
                                    <FileText className="w-3.5 h-3.5 text-slate-400" />
                                    <span className="text-xs text-slate-600 dark:text-slate-400 truncate max-w-[150px]">{file}</span>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {gradingSubmission === sub.id ? (
                      <div className="space-y-4 animate-in fade-in slide-in-from-top-2 pt-4 border-t border-slate-100 dark:border-white/5">
                        <div className="grid grid-cols-4 gap-4">
                          <div className="col-span-1">
                            <label className="text-xs font-bold text-slate-500 uppercase mb-1.5 block">Score</label>
                            <input
                              type="number"
                              value={gradeScore}
                              onChange={(e) => setGradeScore(e.target.value)}
                              className="w-full px-3 py-2 bg-white dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-lg text-sm font-bold text-center focus:ring-2 focus:ring-blue-500 outline-none"
                              placeholder="00"
                              autoFocus
                            />
                          </div>
                          <div className="col-span-3">
                            <label className="text-xs font-bold text-slate-500 uppercase mb-1.5 block">Feedback</label>
                            <input
                              type="text"
                              value={gradeFeedback}
                              onChange={(e) => setGradeFeedback(e.target.value)}
                              className="w-full px-3 py-2 bg-white dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                              placeholder="Code quality notes..."
                            />
                          </div>
                        </div>
                        <div className="flex gap-3">
                          <button
                            onClick={() => setGradingSubmission(null)}
                            className="flex-1 py-2 text-xs font-bold uppercase text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5 rounded-lg transition-colors"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleGradeSubmission(sub.id)}
                            className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold uppercase hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20"
                          >
                            Save Grade
                          </button>
                        </div>
                      </div>
                    ) : (
                      sub.feedback ? (
                        <div className="text-sm text-slate-600 dark:text-slate-400 italic bg-slate-50 dark:bg-white/5 p-3 rounded-xl border border-dashed border-slate-200 dark:border-white/10">
                          "{sub.feedback}"
                          <button
                            onClick={() => {
                              setGradingSubmission(sub.id)
                              setGradeScore(sub.grade?.toString() || '')
                              setGradeFeedback(sub.feedback || '')
                            }}
                            className="block mt-2 text-xs text-blue-600 font-bold hover:underline"
                          >
                            Edit Grade
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setGradingSubmission(sub.id)
                            setGradeScore('')
                            setGradeFeedback('')
                          }}
                          className="w-full py-2.5 bg-slate-100 dark:bg-white/5 hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-900 rounded-xl text-xs font-bold uppercase tracking-wider transition-all"
                        >
                          Grade Project
                        </button>
                      )
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Global Styles for Scrollbar */}
      <style jsx global>{`
        ::-webkit-scrollbar {
          width: 8px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 4px;
        }
        .dark ::-webkit-scrollbar-thumb {
          background: #334155;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
    </div>
  )
}
