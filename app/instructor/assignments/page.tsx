'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { FileText, Plus, Calendar, Users, Clock, Star, AlertCircle, CheckCircle2, Eye, MessageSquare, X } from 'lucide-react'

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState([])
  const [submissions, setSubmissions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedAssignment, setSelectedAssignment] = useState<string | null>(null)
  const [showSubmissions, setShowSubmissions] = useState(false)
  const [gradingSubmission, setGradingSubmission] = useState<string | null>(null)
  const [gradeScore, setGradeScore] = useState('')
  const [gradeFeedback, setGradeFeedback] = useState('')
  const router = useRouter()

  useEffect(() => {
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
        headers: {
          'Authorization': `Bearer ${token}`
        }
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
        alert('Submission graded successfully!')
      } else {
        alert(data.error || 'Failed to grade submission')
      }
    } catch (error) {
      console.error('Error grading submission:', error)
      alert('Failed to grade submission')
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

  const formatTime = (dateString: string) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusBadge = (assignment: any) => {
    const dueDate = assignment.due_date ? new Date(assignment.due_date) : null
    const isOverdue = dueDate && dueDate < new Date()

    if (isOverdue) {
      return (
        <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium flex items-center gap-1">
          <AlertCircle className="w-3 h-3" />
          Overdue
        </span>
      )
    }
    if (dueDate) {
      return (
        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
          Active
        </span>
      )
    }
    return (
      <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
        No due date
      </span>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-600 to-amber-600 rounded-2xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">Assignments</h1>
            <p className="text-orange-100 text-lg">Create and manage assignments for your students</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="hidden md:block">
              <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center">
                <FileText className="w-10 h-10 text-white" />
              </div>
            </div>
            <a
              href="/instructor/assignments/new"
              className="flex items-center px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-xl hover:bg-white/30 transition-all duration-200 shadow-lg hover:shadow-xl border border-white/20"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create Assignment
            </a>
          </div>
        </div>
      </div>

      {/* Assignments List */}
      {assignments.length > 0 ? (
        <div className="space-y-6">
          {assignments.map((assignment: any) => (
            <div key={assignment.id} className="group bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-6 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-orange-700 transition-colors">
                      {assignment.title}
                    </h3>
                    {getStatusBadge(assignment)}
                  </div>
                  
                  {assignment.description && (
                    <p className="text-gray-600 mb-4 leading-relaxed">{assignment.description}</p>
                  )}

                  {assignment.instructions && (
                    <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="text-sm font-medium text-blue-900 mb-1">Instructions:</p>
                      <p className="text-sm text-blue-800">{assignment.instructions}</p>
                    </div>
                  )}
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="flex items-center p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200/50">
                      <Users className="w-5 h-5 mr-3 text-blue-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Ages {assignment.age_group}</p>
                        <p className="text-xs text-gray-500">Age Group</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200/50">
                      <Calendar className="w-5 h-5 mr-3 text-green-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {assignment.due_date ? formatDate(assignment.due_date) : 'No due date'}
                        </p>
                        <p className="text-xs text-gray-500">Due Date</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center p-3 bg-gradient-to-r from-purple-50 to-violet-50 rounded-xl border border-purple-200/50">
                      <Star className="w-5 h-5 mr-3 text-purple-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {assignment.difficulty_level || 1}/5
                        </p>
                        <p className="text-xs text-gray-500">Difficulty</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center p-3 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl border border-orange-200/50">
                      <Clock className="w-5 h-5 mr-3 text-orange-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {assignment.max_score || 100} pts
                        </p>
                        <p className="text-xs text-gray-500">Max Score</p>
                      </div>
                    </div>
                  </div>

                  {assignment.estimated_time && (
                    <div className="mt-4 flex items-center text-sm text-gray-600">
                      <Clock className="w-4 h-4 mr-2" />
                      <span>Estimated time: {assignment.estimated_time} minutes</span>
                    </div>
                  )}

                  {assignment.submission_type && (
                    <div className="mt-2 flex items-center text-sm text-gray-600">
                      <FileText className="w-4 h-4 mr-2" />
                      <span>Submission type: {assignment.submission_type}</span>
                    </div>
                  )}

                  {/* Submissions count */}
                  {(() => {
                    const assignmentSubmissions = submissions.filter(s => s.assignment_id === assignment.id)
                    const pendingCount = assignmentSubmissions.filter(s => !s.graded).length
                    const gradedCount = assignmentSubmissions.filter(s => s.graded).length
                    
                    return assignmentSubmissions.length > 0 && (
                      <div className="mt-4 p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-purple-900">
                              {assignmentSubmissions.length} Submission{assignmentSubmissions.length !== 1 ? 's' : ''}
                            </p>
                            <p className="text-xs text-purple-700">
                              {gradedCount} graded, {pendingCount} pending
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              setSelectedAssignment(assignment.id)
                              setShowSubmissions(true)
                              fetchSubmissions(assignment.id)
                            }}
                            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium flex items-center gap-2"
                          >
                            <Eye className="w-4 h-4" />
                            View Submissions
                          </button>
                        </div>
                      </div>
                    )
                  })()}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <div className="w-24 h-24 bg-gradient-to-br from-orange-100 to-amber-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <FileText className="w-12 h-12 text-orange-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-3">No assignments yet</h3>
          <p className="text-gray-600 mb-8 text-lg max-w-md mx-auto">
            Create your first assignment to engage your students and track their progress.
          </p>
          <a
            href="/instructor/assignments/new"
            className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-orange-600 to-amber-600 text-white rounded-2xl hover:from-orange-700 hover:to-amber-700 transition-all duration-200 shadow-lg hover:shadow-xl text-lg font-medium"
          >
            <Plus className="w-6 h-6 mr-3" />
            Create Your First Assignment
          </a>
        </div>
      )}

      {/* Submissions Modal */}
      {showSubmissions && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">
                  Submissions
                </h2>
                <button
                  onClick={() => {
                    setShowSubmissions(false)
                    setSelectedAssignment(null)
                    setGradingSubmission(null)
                    setGradeScore('')
                    setGradeFeedback('')
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              {submissions.filter(s => !selectedAssignment || s.assignment_id === selectedAssignment).length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No submissions yet</h3>
                  <p className="mt-1 text-sm text-gray-500">Students haven't submitted this assignment yet.</p>
                </div>
              ) : (
                submissions
                  .filter(s => !selectedAssignment || s.assignment_id === selectedAssignment)
                  .map((submission: any) => (
                    <div key={submission.id} className="border border-gray-200 rounded-lg p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {submission.assignment?.title || 'Assignment'}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            Student: {submission.student_email}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Submitted: {new Date(submission.submitted_at).toLocaleString()}
                          </p>
                        </div>
                        <div>
                          {submission.graded ? (
                            <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              Graded: {submission.score}/{submission.assignment?.max_score || 100}
                            </span>
                          ) : (
                            <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                              Pending Review
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mb-4">
                        <h4 className="text-sm font-medium text-gray-900 mb-2">Submission:</h4>
                        <div className="bg-gray-50 rounded-lg p-4">
                          <p className="text-sm text-gray-700 whitespace-pre-wrap">
                            {submission.submission_data?.text || JSON.stringify(submission.submission_data, null, 2)}
                          </p>
                        </div>
                      </div>

                      {submission.attachments && submission.attachments.length > 0 && (
                        <div className="mb-4">
                          <h4 className="text-sm font-medium text-gray-900 mb-2">Attachments:</h4>
                          <div className="flex flex-wrap gap-2">
                            {submission.attachments.map((attachment: string, index: number) => (
                              <span
                                key={index}
                                className="px-3 py-1 bg-blue-100 text-blue-800 rounded text-xs"
                              >
                                {attachment}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {submission.feedback && (
                        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                          <h4 className="text-sm font-medium text-green-900 mb-1">Your Feedback:</h4>
                          <p className="text-sm text-green-800">{submission.feedback}</p>
                        </div>
                      )}

                      {!submission.graded && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          {gradingSubmission === submission.id ? (
                            <div className="space-y-4">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                  Score (out of {submission.assignment?.max_score || 100})
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  max={submission.assignment?.max_score || 100}
                                  value={gradeScore}
                                  onChange={(e) => setGradeScore(e.target.value)}
                                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                  placeholder="Enter score"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                  Feedback
                                </label>
                                <textarea
                                  value={gradeFeedback}
                                  onChange={(e) => setGradeFeedback(e.target.value)}
                                  rows={4}
                                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                  placeholder="Provide feedback to the student..."
                                />
                              </div>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleGradeSubmission(submission.id)}
                                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                  Submit Grade
                                </button>
                                <button
                                  onClick={() => {
                                    setGradingSubmission(null)
                                    setGradeScore('')
                                    setGradeFeedback('')
                                  }}
                                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() => setGradingSubmission(submission.id)}
                              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2"
                            >
                              <MessageSquare className="w-4 h-4" />
                              Grade Submission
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
    </div>
  )
}

