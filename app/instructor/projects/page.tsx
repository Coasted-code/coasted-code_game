'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Code, Plus, Calendar, Search, X, CheckCircle2,
  Clock, Github, Link as LinkIcon, ArrowUpRight,
  FileText, Users, Loader2, ChevronRight
} from 'lucide-react'

interface Project {
  id: string
  title: string
  description: string
  points: number
  due_date: string
  status: 'active' | 'draft' | 'archived'
}

interface ProjectSubmission {
  id: string
  student_name: string
  student_email: string
  repo_url: string
  live_url?: string
  submitted_at: string
  grade: number | null
  feedback: string | null
  submission_data?: { text?: string; repo_url?: string; live_url?: string }
  attachments?: string[]
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [submissions, setSubmissions] = useState<ProjectSubmission[]>([])
  const [loading, setLoading] = useState(true)
  const [subLoading, setSubLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [gradingId, setGradingId] = useState<string | null>(null)
  const [gradeScore, setGradeScore] = useState('')
  const [gradeFeedback, setGradeFeedback] = useState('')
  const [saving, setSaving] = useState(false)
  const [mounted, setMounted] = useState(false)
  const router = useRouter()

  useEffect(() => { setMounted(true); fetchProjects() }, [])

  const fetchProjects = async () => {
    const token = localStorage.getItem('instructorToken')
    if (!token) { router.push('/instructor/login'); return }
    try {
      const res = await fetch('/api/instructor/projects', { headers: { Authorization: `Bearer ${token}` } })
      if (res.ok) { const d = await res.json(); setProjects(d.projects || []) }
    } catch (e) { console.error(e) } finally { setLoading(false) }
  }

  const openSubmissions = async (project: Project) => {
    setSelectedProject(project)
    setIsOpen(true)
    setSubmissions([])
    setSubLoading(true)
    const token = localStorage.getItem('instructorToken')
    try {
      const res = await fetch(`/api/instructor/projects/submissions?project_id=${project.id}`, { headers: { Authorization: `Bearer ${token}` } })
      if (res.ok) { const d = await res.json(); setSubmissions(d.submissions || []) }
    } catch (e) { console.error(e) } finally { setSubLoading(false) }
  }

  const saveGrade = async (submissionId: string) => {
    if (!gradeScore) return
    setSaving(true)
    const token = localStorage.getItem('instructorToken')
    try {
      const res = await fetch('/api/instructor/projects/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ submission_id: submissionId, grade: gradeScore, feedback: gradeFeedback })
      })
      if (!res.ok) throw new Error(`Server error: ${res.status}`)
      const d = await res.json()
      if (d.success) {
        await openSubmissions(selectedProject!)
        setGradingId(null); setGradeScore(''); setGradeFeedback('')
      }
    } catch (e) { console.error(e) } finally { setSaving(false) }
  }

  if (!mounted) return null

  const filtered = projects.filter(p => p.title.toLowerCase().includes(searchQuery.toLowerCase()))
  const isDue = (date: string) => date && new Date(date) < new Date()

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Projects</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              {loading ? 'Loading...' : `${projects.length} project${projects.length !== 1 ? 's' : ''}`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search projects..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 w-52"
              />
            </div>
            <button
              onClick={() => router.push('/instructor/projects/new')}
              className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-all shadow-md shadow-blue-500/20 active:scale-95"
            >
              <Plus className="w-4 h-4" /> New Project
            </button>
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1,2,3].map(i => <div key={i} className="h-56 bg-white dark:bg-slate-900 rounded-2xl animate-pulse border border-slate-100 dark:border-slate-800" />)}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map(project => {
              const overdue = isDue(project.due_date)
              return (
                <div key={project.id} className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200">
                  {/* Icon + points */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
                      <Code className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg">
                      {project.points || 0} pts
                    </span>
                  </div>

                  {/* Title + desc */}
                  <h3 className="font-bold text-slate-900 dark:text-white mb-1.5 line-clamp-1 group-hover:text-blue-600 transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed flex-1 mb-5">
                    {project.description || 'No description provided.'}
                  </p>

                  {/* Due date */}
                  <div className="flex items-center justify-between mb-4">
                    <div className={`flex items-center gap-1.5 text-xs font-medium ${overdue ? 'text-red-500' : 'text-slate-400'}`}>
                      <Calendar className="w-3.5 h-3.5" />
                      {project.due_date
                        ? (overdue ? 'Overdue · ' : 'Due ') + new Date(project.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                        : 'No due date'}
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      project.status === 'active' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                      : project.status === 'draft' ? 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                      : 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400'
                    }`}>{project.status}</span>
                  </div>

                  {/* CTA */}
                  <button
                    onClick={() => openSubmissions(project)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-700 dark:text-slate-300 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-600 transition-all"
                  >
                    View Submissions <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 bg-white dark:bg-slate-900 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 text-center">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
              <Code className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
              {searchQuery ? 'No projects found' : 'No projects yet'}
            </h3>
            <p className="text-sm text-slate-500 mb-6 max-w-xs">
              {searchQuery ? `No projects match "${searchQuery}".` : 'Create your first project so students can submit their work.'}
            </p>
            {!searchQuery && (
              <button
                onClick={() => router.push('/instructor/projects/new')}
                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-all"
              >
                <Plus className="w-4 h-4" /> Create Project
              </button>
            )}
          </div>
        )}
      </div>

      {/* Submissions Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsOpen(false)} />
          <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">

            {/* Drawer header */}
            <div className="flex items-start justify-between px-6 py-5 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="font-bold text-slate-900 dark:text-white">Submissions</h2>
                <p className="text-sm text-slate-500 mt-0.5 line-clamp-1">{selectedProject?.title}</p>
              </div>
              <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors ml-4">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            {/* Submissions list */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {subLoading ? (
                <div className="flex items-center justify-center py-16">
                  <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
                </div>
              ) : submissions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="w-14 h-14 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
                    <Users className="w-7 h-7 text-slate-400" />
                  </div>
                  <p className="font-semibold text-slate-700 dark:text-slate-300 mb-1">No submissions yet</p>
                  <p className="text-sm text-slate-400">Students haven't submitted for this project.</p>
                </div>
              ) : (
                submissions.map(sub => (
                  <div key={sub.id} className={`bg-slate-50 dark:bg-slate-800 rounded-2xl p-5 border transition-all ${gradingId === sub.id ? 'border-blue-400 dark:border-blue-500 ring-2 ring-blue-500/20' : 'border-slate-200 dark:border-slate-700'}`}>

                    {/* Student row */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm">
                          {sub.student_name?.charAt(0) || '?'}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white text-sm">{sub.student_name || 'Unknown'}</p>
                          <p className="text-xs text-slate-400">{sub.student_email}</p>
                        </div>
                      </div>
                      {sub.grade !== null ? (
                        <span className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-bold rounded-lg">
                          <CheckCircle2 className="w-3.5 h-3.5" /> {sub.grade}/100
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-bold rounded-lg">
                          <Clock className="w-3.5 h-3.5" /> Pending
                        </span>
                      )}
                    </div>

                    {/* Submission content */}
                    <div className="space-y-2 mb-4">
                      {sub.submission_data?.text && (
                        <div className="bg-white dark:bg-slate-900 rounded-xl p-3 border border-slate-200 dark:border-slate-700">
                          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Written response</p>
                          <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap max-h-32 overflow-y-auto leading-relaxed">{sub.submission_data.text}</p>
                        </div>
                      )}
                      <div className="flex gap-2">
                        {sub.repo_url?.startsWith('http') && (
                          <a href={sub.repo_url} target="_blank" rel="noopener noreferrer"
                            className="flex-1 flex items-center gap-2 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-400 transition-colors group/link">
                            <Github className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                            <span className="text-xs font-medium text-slate-600 dark:text-slate-300 truncate flex-1">Repository</span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover/link:text-blue-500" />
                          </a>
                        )}
                        {sub.live_url && (
                          <a href={sub.live_url} target="_blank" rel="noopener noreferrer"
                            className="flex-1 flex items-center gap-2 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-400 transition-colors group/link">
                            <LinkIcon className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                            <span className="text-xs font-medium text-slate-600 dark:text-slate-300 truncate flex-1">Live Demo</span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover/link:text-blue-500" />
                          </a>
                        )}
                      </div>
                      {(sub.attachments?.length || 0) > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {sub.attachments?.map((file, i) => (
                            <a key={i} href={file.startsWith('http') ? file : undefined} target="_blank" rel="noopener noreferrer"
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-blue-400 transition-colors">
                              <FileText className="w-3.5 h-3.5 text-blue-500" />
                              {file.split('/').pop()?.slice(0, 20) || 'File'}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Grading */}
                    {gradingId === sub.id ? (
                      <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                        <div className="grid grid-cols-4 gap-3">
                          <div>
                            <label className="text-xs font-semibold text-slate-500 block mb-1">Score /100</label>
                            <input type="number" min={0} max={100} value={gradeScore} onChange={e => setGradeScore(e.target.value)} autoFocus
                              className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl text-sm font-bold text-center focus:outline-none focus:ring-2 focus:ring-blue-500/30" placeholder="—" />
                          </div>
                          <div className="col-span-3">
                            <label className="text-xs font-semibold text-slate-500 block mb-1">Feedback</label>
                            <input type="text" value={gradeFeedback} onChange={e => setGradeFeedback(e.target.value)}
                              className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30" placeholder="Good work, but..." />
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => { setGradingId(null); setGradeScore(''); setGradeFeedback('') }}
                            className="flex-1 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors">Cancel</button>
                          <button onClick={() => saveGrade(sub.id)} disabled={!gradeScore || saving}
                            className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-all flex items-center justify-center gap-2">
                            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Grade'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="pt-3 border-t border-slate-200 dark:border-slate-700">
                        {sub.feedback && (
                          <p className="text-xs text-slate-500 italic mb-2 line-clamp-2">"{sub.feedback}"</p>
                        )}
                        <button
                          onClick={() => { setGradingId(sub.id); setGradeScore(sub.grade?.toString() || ''); setGradeFeedback(sub.feedback || '') }}
                          className="w-full py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 hover:bg-blue-600 hover:text-white border border-slate-200 dark:border-slate-700 hover:border-blue-600 rounded-xl transition-all"
                        >
                          {sub.grade !== null ? 'Edit Grade' : 'Grade Project'}
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
