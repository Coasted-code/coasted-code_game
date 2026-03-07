'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  FileText,
  Plus,
  Calendar,
  Users,
  Search,
  ArrowRight,
  TrendingUp,
  X,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  MoreVertical,
  Clock,
  ArrowUpRight,
  Download
} from 'lucide-react'

// Mock Data Types
interface Assignment {
  id: string
  title: string
  description: string
  points: number
  due_date: string
  type: 'assignment' | 'quiz' | 'project'
  status: 'active' | 'draft' | 'archived'
  submission_count?: number
}

interface Submission {
  id: string
  student_name: string
  student_email: string
  submission_data?: {
    text?: string
    files?: string[]
  }
  attachments?: string[]
  status: 'submitted' | 'graded' | 'late'
  submitted_at: string
  grade: number | null
  feedback: string | null
}

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  // State for Submissions Modal
  const [selectedAssignment, setSelectedAssignment] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [gradingSubmission, setGradingSubmission] = useState<string | null>(null)
  const [gradeScore, setGradeScore] = useState('')
  const [gradeFeedback, setGradeFeedback] = useState('')

  const router = useRouter()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    fetchAssignments()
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

  const fetchSubmissions = async (assignmentId: string) => {
    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) return

      const response = await fetch(`/api/instructor/assignments/submissions?assignment_id=${assignmentId}`, {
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

  const handleOpenSubmissions = (assignmentId: string) => {
    setSelectedAssignment(assignmentId)
    setIsModalOpen(true)
    fetchSubmissions(assignmentId)
  }

  const handleGradeSubmission = async (submissionId: string) => {
    if (!gradeScore) {
      alert('Please enter a score')
      return
    }

    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) return

      const response = await fetch('/api/instructor/assignments/grade', {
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
        await fetchSubmissions(selectedAssignment!)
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

  const filteredAssignments = assignments.filter(a =>
    a.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F1A] font-plus-jakarta transition-colors duration-300">

      {/* Top Navigation Bar */}
      <div className="sticky top-0 z-30 bg-white/80 dark:bg-[#0B0F1A]/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-blue-600 rounded-xl text-white shadow-lg shadow-blue-600/20">
              <FileText className="w-5 h-5" strokeWidth={2.5} />
            </div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              Assignments
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden md:block group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
              <input
                type="text"
                placeholder="Search assignments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64 pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-white/5 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500/20 transition-all outline-none"
              />
            </div>
            <button
              onClick={() => router.push('/instructor/assignments/new')}
              className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-semibold text-sm hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-slate-900/10"
            >
              <Plus className="w-4 h-4" strokeWidth={2.5} />
              <span>New Assignment</span>
            </button>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto p-6 lg:p-10 space-y-10">

        {/* Stats Overview (Optional, keeps it looking premium) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { label: 'Active Assignments', value: assignments.length, icon: FileText, color: 'text-blue-600', bg: 'bg-blue-600/10' },
            { label: 'Total Submissions', value: '142', icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-600/10' },
            { label: 'Pending Grades', value: '8', icon: AlertCircle, color: 'text-amber-600', bg: 'bg-amber-600/10' },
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

        {/* Assignments Grid */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Active Curriculum</h2>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-64 bg-slate-200 dark:bg-white/5 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          ) : filteredAssignments.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAssignments.map((assignment, index) => (
                <div
                  key={assignment.id}
                  className="group bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="p-3 bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-100 dark:border-white/5">
                        <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div className="px-3 py-1 bg-slate-100 dark:bg-white/10 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {assignment.points} Points
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 line-clamp-1 group-hover:text-blue-600 transition-colors">
                        {assignment.title}
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {assignment.description || 'No description provided.'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-slate-100 dark:border-white/5 space-y-4">
                    <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(assignment.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        <span>Pending</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleOpenSubmissions(assignment.id)}
                      className="w-full py-3 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 group-hover:bg-slate-900 group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-slate-900"
                    >
                      <span>View Submissions</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => router.push(`/instructor/assignments/${assignment.id}`)}
                      className="w-full py-3 bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-sm"
                    >
                      <FileText className="w-4 h-4" />
                      <span>Edit Assignment</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white dark:bg-white/5 rounded-3xl border border-dashed border-slate-200 dark:border-white/10">
              <div className="w-16 h-16 bg-slate-50 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                <FileText className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">No assignments found</h3>
              <p className="text-slate-500 text-sm mb-6">Create your first assignment to get started.</p>
              <button
                onClick={() => router.push('/instructor/assignments/new')}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-semibold text-sm hover:bg-blue-700 transition-all"
              >
                Create Assignment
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
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Submissions</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Review and grade student work</p>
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
                    <Users className="w-8 h-8 opacity-50" />
                  </div>
                  <p className="font-medium">No submissions yet</p>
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
                      {sub.submission_data?.text && (
                        <div className="mb-3">
                          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Submission Text:</p>
                          <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap max-h-40 overflow-y-auto">
                            {sub.submission_data.text}
                          </p>
                        </div>
                      )}

                      {(sub.attachments?.length || 0) > 0 ? (
                        <div>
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
                      ) : !sub.submission_data?.text && (
                        <p className="text-sm text-slate-500 italic">No content submitted.</p>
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
                              placeholder="Great work, but..."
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
                          Grade Work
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
