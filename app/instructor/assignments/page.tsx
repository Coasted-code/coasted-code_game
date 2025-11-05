'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { FileText, Plus, Calendar, Users, Clock, Star, AlertCircle, CheckCircle2 } from 'lucide-react'

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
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
    </div>
  )
}

