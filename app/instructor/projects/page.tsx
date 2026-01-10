'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Code, Plus, Calendar, Users, Clock, Star, AlertCircle, CheckCircle2, Eye, MessageSquare, X, BarChart3 } from 'lucide-react'

export default function ProjectsPage() {
  const [projects, setProjects] = useState([])
  const [submissions, setSubmissions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedProject, setSelectedProject] = useState<string | null>(null)
  const [showSubmissions, setShowSubmissions] = useState(false)
  const [gradingSubmission, setGradingSubmission] = useState<string | null>(null)
  const [gradeScore, setGradeScore] = useState('')
  const [gradeFeedback, setGradeFeedback] = useState('')
  const router = useRouter()

  useEffect(() => {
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
        headers: {
          'Authorization': `Bearer ${token}`
        }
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
        headers: {
          'Authorization': `Bearer ${token}`
        }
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
        alert('Project graded successfully!')
      } else {
        alert(data.error || 'Failed to grade project')
      }
    } catch (error) {
      console.error('Error grading project:', error)
      alert('Failed to grade project')
    }
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return 'No due date'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const getStatusBadge = (project: any) => {
    const dueDate = project.due_date ? new Date(project.due_date) : null
    const isOverdue = dueDate && dueDate < new Date()

    if (isOverdue) {
      return (
        <span className="px-3 py-1 bg-red-500/10 text-red-400 rounded-full text-xs font-medium flex items-center gap-1 border border-red-500/20">
          <AlertCircle className="w-3 h-3" />
          Overdue
        </span>
      )
    }
    if (dueDate) {
      return (
        <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 rounded-full text-xs font-medium border border-indigo-500/20">
          Active
        </span>
      )
    }
    return (
      <span className="px-3 py-1 bg-slate-500/10 text-slate-400 rounded-full text-xs font-medium border border-slate-500/20">
        No due date
      </span>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-8 space-y-8 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob animation-delay-4000"></div>
      </div>

      {/* Header */}
      <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-8 border border-white/10 relative z-10 overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="flex items-center justify-between relative z-10">
          <div>
            <h1 className="text-4xl font-light tracking-tight text-white mb-2">Projects</h1>
            <p className="text-slate-400 text-lg font-light">Create and manage large-scale projects for your students</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="hidden md:block">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-900/20 ring-1 ring-white/10">
                <Code className="w-8 h-8 text-white" />
              </div>
            </div>
            <a
              href="/instructor/projects/new"
              className="flex items-center px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-all duration-200 shadow-lg shadow-indigo-900/20 font-medium border border-indigo-400/20"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create Project
            </a>
          </div>
        </div>
      </div>

      {/* Projects List */}
      {projects.length > 0 ? (
        <div className="space-y-6 relative z-10">
          {projects.map((project: any) => (
            <div key={project.id} className="group bg-white/5 backdrop-blur-md rounded-2xl shadow-lg border border-white/5 hover:bg-white/10 transition-all duration-300 overflow-hidden">
              <div className="p-8">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-4">
                      <h3 className="text-2xl font-light text-white group-hover:text-indigo-400 transition-colors">
                        {project.title}
                      </h3>
                      {getStatusBadge(project)}
                    </div>

                    {project.description && (
                      <p className="text-slate-400 mb-6 font-light leading-relaxed max-w-3xl line-clamp-2">
                        {project.description}
                      </p>
                    )}

                    {project.instructions && (
                      <div className="mb-6 p-5 bg-indigo-500/5 rounded-xl border border-indigo-500/10 group/instr">
                        <p className="text-xs font-medium text-indigo-400 mb-2 uppercase tracking-widest">Project Brief & Instructions</p>
                        <p className="text-sm text-slate-300 font-light whitespace-pre-wrap leading-relaxed">
                          {project.instructions}
                        </p>
                      </div>
                    )}

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                      <div className="flex items-center group/item">
                        <div className="p-2.5 bg-blue-500/10 rounded-xl mr-3 border border-blue-500/20">
                          <Users className="w-5 h-5 text-blue-400" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Age Group</p>
                          <p className="text-sm font-medium text-slate-200">Ages {project.age_group}</p>
                        </div>
                      </div>

                      <div className="flex items-center group/item">
                        <div className="p-2.5 bg-emerald-500/10 rounded-xl mr-3 border border-emerald-500/20">
                          <Calendar className="w-5 h-5 text-emerald-400" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Deadline</p>
                          <p className="text-sm font-medium text-slate-200">
                            {project.due_date ? formatDate(project.due_date) : 'No due date'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center group/item">
                        <div className="p-2.5 bg-amber-500/10 rounded-xl mr-3 border border-amber-500/20">
                          <Star className="w-5 h-5 text-amber-400" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Proficiency</p>
                          <p className="text-sm font-medium text-slate-200">
                            {project.difficulty_level || 1}/5
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center group/item">
                        <div className="p-2.5 bg-purple-500/10 rounded-xl mr-3 border border-purple-500/20">
                          <BarChart3 className="w-5 h-5 text-purple-400" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Weight</p>
                          <p className="text-sm font-medium text-slate-200">
                            {project.max_score || 100} pts
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-center items-end gap-3 min-w-[200px]">
                    {(() => {
                      const projectSubmissions = submissions.filter(s => s.project_id === project.id)
                      const pendingCount = projectSubmissions.filter(s => !s.graded).length

                      return (
                        <>
                          <div className="text-right mb-2">
                            <span className="text-2xl font-light text-white">{projectSubmissions.length}</span>
                            <span className="text-xs text-slate-500 ml-2 uppercase tracking-widest">Responses</span>
                            {pendingCount > 0 && (
                              <div className="text-xs text-indigo-400 mt-1 flex items-center justify-end gap-1">
                                <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></div>
                                {pendingCount} awaiting grade
                              </div>
                            )}
                          </div>
                          <button
                            onClick={() => {
                              setSelectedProject(project.id)
                              setShowSubmissions(true)
                              fetchSubmissions(project.id)
                            }}
                            className="w-full px-6 py-3 bg-white/5 border border-white/10 text-white rounded-xl hover:bg-white/10 transition-all font-medium flex items-center justify-center gap-2"
                          >
                            <Eye className="w-4 h-4" />
                            View Submissions
                          </button>
                        </>
                      )
                    })()}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-32 relative z-10">
          <div className="w-24 h-24 bg-white/5 backdrop-blur-md rounded-3xl flex items-center justify-center mx-auto mb-6 border border-white/10 shadow-xl">
            <Code className="w-12 h-12 text-slate-500" />
          </div>
          <h3 className="text-2xl font-light text-white mb-3">No projects initiated</h3>
          <p className="text-slate-400 mb-10 text-lg max-w-md mx-auto font-light leading-relaxed">
            Launch your first major project to challenge your students' creativity and technical depth.
          </p>
          <a
            href="/instructor/projects/new"
            className="inline-flex items-center px-8 py-4 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-500 transition-all duration-300 shadow-lg shadow-indigo-900/40 text-lg font-medium border border-indigo-400/20"
          >
            <Plus className="w-6 h-6 mr-3" />
            Launch First Project
          </a>
        </div>
      )}

      {/* Submissions Modal */}
      {showSubmissions && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden border border-white/10 flex flex-col">
            <div className="p-8 border-b border-white/5 bg-white/5 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-light text-white">
                  Project Submission Portal
                </h2>
                <p className="text-sm text-slate-400 mt-1 font-light">Review, comment, and grade student projects</p>
              </div>
              <button
                onClick={() => {
                  setShowSubmissions(false)
                  setSelectedProject(null)
                  setGradingSubmission(null)
                  setGradeScore('')
                  setGradeFeedback('')
                }}
                className="p-3 bg-white/5 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-all"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-8 space-y-6 overflow-y-auto">
              {submissions.filter(s => !selectedProject || s.project_id === selectedProject).length === 0 ? (
                <div className="text-center py-20">
                  <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/5">
                    <Code className="w-8 h-8 text-slate-500" />
                  </div>
                  <h3 className="text-lg font-medium text-white mb-1">Awaiting Student Output</h3>
                  <p className="text-slate-400 font-light text-sm">Students haven't submitted this project work yet.</p>
                </div>
              ) : (
                submissions
                  .filter(s => !selectedProject || s.project_id === selectedProject)
                  .map((submission: any) => (
                    <div key={submission.id} className="bg-white/5 rounded-2xl border border-white/5 p-6 hover:bg-white/10 transition-all duration-300">
                      <div className="flex items-start justify-between mb-6">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <div className="w-8 h-8 bg-indigo-500/20 rounded-lg flex items-center justify-center text-indigo-400 text-xs font-bold border border-indigo-500/20">
                              {submission.student_email?.charAt(0).toUpperCase() || 'S'}
                            </div>
                            <p className="font-medium text-white">
                              {submission.student_email}
                            </p>
                          </div>
                          <p className="text-xs text-slate-500 font-light">
                            Finalized on {new Date(submission.submitted_at).toLocaleString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                        <div>
                          {submission.graded ? (
                            <div className="flex flex-col items-end">
                              <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-full text-xs font-medium flex items-center gap-1.5 border border-emerald-500/20">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Verified & Graded
                              </span>
                              <p className="text-lg font-light text-white mt-1">
                                {submission.score}<span className="text-slate-500 text-sm">/{submission.project?.max_score || 100}</span>
                              </p>
                            </div>
                          ) : (
                            <span className="px-3 py-1 bg-amber-500/10 text-amber-400 rounded-full text-xs font-medium flex items-center gap-1.5 border border-amber-500/20">
                              <Clock className="w-3.5 h-3.5" />
                              Awaiting Assessment
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mb-6">
                        <h4 className="text-xs font-medium text-slate-500 uppercase tracking-widest mb-3">Project Deliverables</h4>
                        <div className="bg-slate-950/50 rounded-xl p-5 border border-white/5">
                          <pre className="text-sm text-slate-300 font-mono leading-relaxed whitespace-pre-wrap">
                            {submission.submission_data?.text || JSON.stringify(submission.submission_data, null, 2)}
                          </pre>
                        </div>
                      </div>

                      {submission.attachments && submission.attachments.length > 0 && (
                        <div className="mb-6">
                          <h4 className="text-xs font-medium text-slate-500 uppercase tracking-widest mb-3">Assets & Files</h4>
                          <div className="flex flex-wrap gap-2">
                            {submission.attachments.map((attachment: string, index: number) => (
                              <div
                                key={index}
                                className="px-4 py-2 bg-indigo-500/10 text-indigo-300 rounded-xl text-xs font-medium border border-indigo-500/20 flex items-center gap-2"
                              >
                                <Code className="w-3.5 h-3.5" />
                                {attachment}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {submission.feedback && (
                        <div className="mb-6 p-5 bg-white/5 border border-white/5 rounded-xl">
                          <h4 className="text-xs font-medium text-slate-400 uppercase tracking-widest mb-3">Assessment Feedback</h4>
                          <p className="text-sm text-slate-300 font-light leading-relaxed">{submission.feedback}</p>
                        </div>
                      )}

                      {!submission.graded && (
                        <div className="mt-6 pt-6 border-t border-white/5">
                          {gradingSubmission === submission.id ? (
                            <div className="space-y-6">
                              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                <div className="md:col-span-1">
                                  <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-widest">
                                    Quality Score / {submission.project?.max_score || 100}
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    max={submission.project?.max_score || 100}
                                    value={gradeScore}
                                    onChange={(e) => setGradeScore(e.target.value)}
                                    className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-white transition-all font-light"
                                    placeholder="0"
                                  />
                                </div>
                                <div className="md:col-span-3">
                                  <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-widest">
                                    Strategic Feedback
                                  </label>
                                  <textarea
                                    value={gradeFeedback}
                                    onChange={(e) => setGradeFeedback(e.target.value)}
                                    rows={3}
                                    className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-white transition-all font-light resize-none"
                                    placeholder="Provide detailed feedback on the project implementation..."
                                  />
                                </div>
                              </div>
                              <div className="flex justify-end gap-3">
                                <button
                                  onClick={() => {
                                    setGradingSubmission(null)
                                    setGradeScore('')
                                    setGradeFeedback('')
                                  }}
                                  className="px-6 py-2.5 border border-white/10 text-slate-400 rounded-xl hover:bg-white/5 transition-all text-sm font-medium"
                                >
                                  Discard
                                </button>
                                <button
                                  onClick={() => handleGradeSubmission(submission.id)}
                                  className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-all text-sm font-medium shadow-lg shadow-indigo-900/20"
                                >
                                  Confirm Grade
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() => setGradingSubmission(submission.id)}
                              className="w-full md:w-auto px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-all text-sm font-medium flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/20"
                            >
                              <MessageSquare className="w-4 h-4" />
                              Grade Deliverable
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))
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
        .animate-blob { animation: blob 10s infinite; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-4000 { animation-delay: 4s; }
      `}</style>
    </div>
  )
}
