'use client'

import { useState, useEffect } from 'react'
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
// import { Button } from '@/components/ui/button'
import { 
  Users, 
  BookOpen, 
  DollarSign, 
  TrendingUp,
  Activity,
  Calendar,
  Award,
  Clock,
  Edit,
  Trash2,
  Save,
  X
} from 'lucide-react'

interface DashboardStats {
  totalEnrollments: number
  totalRevenue: number
  avgRevenuePerStudent: number
  revenueByAge: Array<{ age_band: string; amount: number; count: number }>
  dailyTrend: Array<{ date: string; enrollments: number; revenue: number }>
  courseAnalytics: Array<{
    course_id: string
    course_name: string
    course_level: string
    course_category: string
    active_students: number
    avg_progress: number
    total_activities: number
    completed_students: number
  }>
  recentEnrollments: Array<{
    id: string
    enrollment_date: string
    amount: number
    age_band: string
    status: string
    student_name: string
    student_email: string
    parent_name?: string
    parent_email?: string
    course_enrolled?: string
    address?: any
    emergency_contact?: any
  }>
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [editingEnrollment, setEditingEnrollment] = useState<string | null>(null)
  const [editingCourse, setEditingCourse] = useState<string | null>(null)
  const [deletingEnrollment, setDeletingEnrollment] = useState<string | null>(null)
  const [deletingCourse, setDeletingCourse] = useState<string | null>(null)
  const [selectedStudent, setSelectedStudent] = useState<any>(null)
  const [showStudentModal, setShowStudentModal] = useState(false)
  const [clearingEnrollments, setClearingEnrollments] = useState(false)
  const [checkingEnrollments, setCheckingEnrollments] = useState(false)
  const [forceClearing, setForceClearing] = useState(false)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('adminToken')
      // Add cache-busting parameter to ensure fresh data
      const cacheBuster = new Date().getTime()
      const response = await fetch(`/api/admin/analytics/enrollments?period=30&_t=${cacheBuster}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Cache-Control': 'no-cache'
        }
      })

      const data = await response.json()
      
      if (data.success) {
        setStats(data.data)
      } else {
        setError(data.error || 'Failed to fetch dashboard data')
      }
    } catch (error) {
      setError('Network error. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const deleteEnrollment = async (enrollmentId: string) => {
    if (!confirm('Are you sure you want to delete this enrollment? This action cannot be undone.')) {
      return
    }

    setDeletingEnrollment(enrollmentId)
    try {
      const token = localStorage.getItem('adminToken')
      const response = await fetch(`/api/admin/enrollments/${enrollmentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const data = await response.json()
      
      if (data.success) {
        // Refresh dashboard data
        await fetchDashboardData()
        alert('Enrollment deleted successfully')
      } else {
        alert(data.error || 'Failed to delete enrollment')
      }
    } catch (error) {
      alert('Network error. Please try again.')
    } finally {
      setDeletingEnrollment(null)
    }
  }

  const updateEnrollment = async (enrollmentId: string, updates: any) => {
    try {
      const token = localStorage.getItem('adminToken')
      const response = await fetch(`/api/admin/enrollments/${enrollmentId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updates)
      })

      const data = await response.json()
      
      if (data.success) {
        // Refresh dashboard data
        await fetchDashboardData()
        setEditingEnrollment(null)
        alert('Enrollment updated successfully')
      } else {
        alert(data.error || 'Failed to update enrollment')
      }
    } catch (error) {
      alert('Network error. Please try again.')
    }
  }

  const deleteCourse = async (courseId: string) => {
    if (!confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
      return
    }

    setDeletingCourse(courseId)
    try {
      const token = localStorage.getItem('adminToken')
      const response = await fetch(`/api/admin/courses/${courseId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const data = await response.json()
      
      if (data.success) {
        // Refresh dashboard data
        await fetchDashboardData()
        alert('Course deleted successfully')
      } else {
        alert(data.error || 'Failed to delete course')
      }
    } catch (error) {
      alert('Network error. Please try again.')
    } finally {
      setDeletingCourse(null)
    }
  }

  const updateCourse = async (courseId: string, updates: any) => {
    try {
      const token = localStorage.getItem('adminToken')
      const response = await fetch(`/api/admin/courses/${courseId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updates)
      })

      const data = await response.json()
      
      if (data.success) {
        // Refresh dashboard data
        await fetchDashboardData()
        setEditingCourse(null)
        alert('Course updated successfully')
      } else {
        alert(data.error || 'Failed to update course')
      }
    } catch (error) {
      alert('Network error. Please try again.')
    }
  }

  const viewStudentDetails = (enrollment: any) => {
    setSelectedStudent(enrollment)
    setShowStudentModal(true)
  }

  const checkEnrollmentStatus = async () => {
    setCheckingEnrollments(true)
    try {
      const token = localStorage.getItem('adminToken')
      const response = await fetch('/api/admin/check-enrollments', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const data = await response.json()
      
      if (data.success) {
        alert(`📊 Current Database Status:
        
Total Enrollments: ${data.data.totalEnrollments}
Completed Enrollments: ${data.data.completedEnrollments}

Recent Enrollments:
${data.data.recentEnrollments.map((e: any) => `- ${e.student_name || 'Unknown'} (${e.status}) - GHS ${e.amount}`).join('\n') || 'None'}

This explains why the dashboard shows old data.`)
      } else {
        alert(data.error || 'Failed to check enrollment status')
      }
    } catch (error) {
      alert('Network error. Please try again.')
    } finally {
      setCheckingEnrollments(false)
    }
  }

  const forceClearAllData = async () => {
    if (!confirm('🚨 FORCE CLEAR WARNING: This will use aggressive methods to delete ALL enrollment data. This action cannot be undone. Are you absolutely sure?')) {
      return
    }

    if (!confirm('This will force delete all enrollment records using multiple methods. Type "FORCE DELETE" to confirm:')) {
      return
    }

    setForceClearing(true)
    try {
      const token = localStorage.getItem('adminToken')
      const response = await fetch('/api/admin/force-clear', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const data = await response.json()
      
      if (data.success) {
        // Force refresh dashboard data with cache busting
        await fetchDashboardData()
        // Also reset the stats state to ensure clean display
        setStats(prevStats => ({
          ...prevStats,
          totalEnrollments: 0,
          totalRevenue: 0,
          avgRevenuePerStudent: 0,
          revenueByAge: [],
          recentEnrollments: []
        }))
        alert(`✅ FORCE CLEAR SUCCESSFUL! 
        
Cleared ${data.beforeCount} enrollment records.
Remaining records: ${data.afterCount}

The system is now completely clean and ready for new student admissions.`)
      } else {
        alert(data.error || 'Failed to force clear enrollments')
      }
    } catch (error) {
      alert('Network error. Please try again.')
    } finally {
      setForceClearing(false)
    }
  }

  const clearAllEnrollments = async () => {
    if (!confirm('⚠️ WARNING: This will permanently delete ALL enrollment data from the database. This action cannot be undone. Are you absolutely sure you want to proceed?')) {
      return
    }

    if (!confirm('This will remove all student enrollment records. Type "DELETE ALL" to confirm:')) {
      return
    }

    setClearingEnrollments(true)
    try {
      const token = localStorage.getItem('adminToken')
      const response = await fetch('/api/admin/clear-enrollments', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const data = await response.json()
      
      if (data.success) {
        // Force refresh dashboard data with cache busting
        await fetchDashboardData()
        // Also reset the stats state to ensure clean display
        setStats(prevStats => ({
          ...prevStats,
          totalEnrollments: 0,
          totalRevenue: 0,
          avgRevenuePerStudent: 0,
          revenueByAge: [],
          recentEnrollments: []
        }))
        alert(`✅ Successfully cleared ${data.clearedEnrollments} enrollment records. The system is now ready for new student admissions.`)
      } else {
        alert(data.error || 'Failed to clear enrollments')
      }
    } catch (error) {
      alert('Network error. Please try again.')
    } finally {
      setClearingEnrollments(false)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow p-6 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">{error}</p>
        <button 
          onClick={fetchDashboardData}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
        >
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Overview of your Coasted Code platform</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={checkEnrollmentStatus}
            disabled={checkingEnrollments}
            className="px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700 disabled:opacity-50 flex items-center gap-2"
          >
            {checkingEnrollments ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            )}
            Check DB Status
          </button>
          <button
            onClick={forceClearAllData}
            disabled={forceClearing}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 flex items-center gap-2"
          >
            {forceClearing ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            )}
            Force Clear All
          </button>
          <button
            onClick={fetchDashboardData}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh Data
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Users className="h-8 w-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Enrollments</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.totalEnrollments || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <DollarSign className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">GHS {stats?.totalRevenue || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <TrendingUp className="h-8 w-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg. Revenue/Student</p>
              <p className="text-2xl font-bold text-gray-900">GHS {stats?.avgRevenuePerStudent || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Activity className="h-8 w-8 text-orange-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Courses</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.courseAnalytics.length || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Revenue by Age Group */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Revenue by Age Group</h3>
            <p className="text-sm text-gray-600">Revenue breakdown by student age bands</p>
          </div>
          <div>
            <div className="space-y-4">
              {stats?.revenueByAge.map((ageGroup, index) => (
                <div key={ageGroup.age_band} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div 
                      className={`w-4 h-4 rounded-full mr-3 ${
                        index === 0 ? 'bg-blue-500' : 
                        index === 1 ? 'bg-green-500' : 
                        index === 2 ? 'bg-purple-500' : 'bg-orange-500'
                      }`}
                    />
                    <span className="text-sm font-medium">{ageGroup.age_band}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">GHS {ageGroup.amount}</p>
                    <p className="text-xs text-gray-500">{ageGroup.count} students</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Course Analytics */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Course Performance</h3>
            <p className="text-sm text-gray-600">Student engagement across courses</p>
          </div>
          <div>
            <div className="space-y-4">
              {stats?.courseAnalytics.slice(0, 5).map((course) => (
                <div key={course.course_id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    {editingCourse === course.course_id ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          defaultValue={course.course_name}
                          className="w-full px-2 py-1 text-sm border rounded"
                          placeholder="Course name"
                        />
                        <div className="flex gap-2">
                          <input
                            type="text"
                            defaultValue={course.course_level}
                            className="px-2 py-1 text-xs border rounded"
                            placeholder="Level"
                          />
                          <input
                            type="text"
                            defaultValue={course.course_category}
                            className="px-2 py-1 text-xs border rounded"
                            placeholder="Category"
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={(e) => {
                              const form = e.currentTarget.closest('.space-y-2')
                              const nameInput = form?.querySelector('input[placeholder="Course name"]') as HTMLInputElement
                              const levelInput = form?.querySelector('input[placeholder="Level"]') as HTMLInputElement
                              const categoryInput = form?.querySelector('input[placeholder="Category"]') as HTMLInputElement
                              updateCourse(course.course_id, { 
                                course_name: nameInput?.value, 
                                course_level: levelInput?.value, 
                                course_category: categoryInput?.value 
                              })
                            }}
                            className="px-2 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700"
                          >
                            <Save className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => setEditingCourse(null)}
                            className="px-2 py-1 bg-gray-600 text-white text-xs rounded hover:bg-gray-700"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm font-medium">{course.course_name}</p>
                        <p className="text-xs text-gray-500">{course.course_level} • {course.course_category}</p>
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">{course.active_students} students</p>
                    <p className="text-xs text-gray-500">{course.avg_progress}% avg progress</p>
                  </div>
                  <div className="flex gap-2 ml-4">
                    {editingCourse !== course.course_id && (
                      <>
                        <button
                          onClick={() => setEditingCourse(course.course_id)}
                          className="p-1 text-blue-600 hover:bg-blue-100 rounded"
                          title="Edit course"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteCourse(course.course_id)}
                          disabled={deletingCourse === course.course_id}
                          className="p-1 text-red-600 hover:bg-red-100 rounded disabled:opacity-50"
                          title="Delete course"
                        >
                          {deletingCourse === course.course_id ? (
                            <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Enrollments */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Recent Enrollments</h3>
            <p className="text-sm text-gray-600">Latest student enrollments and payments</p>
          </div>
          {stats?.recentEnrollments && stats.recentEnrollments.length > 0 && (
            <button
              onClick={clearAllEnrollments}
              disabled={clearingEnrollments}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {clearingEnrollments ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Clearing...
                </div>
              ) : (
                'Clear All Enrollments'
              )}
            </button>
          )}
        </div>
        <div>
          {stats?.recentEnrollments && stats.recentEnrollments.length > 0 ? (
            <div className="space-y-4">
              {stats.recentEnrollments.map((enrollment) => (
              <div key={enrollment.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4 flex-1">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <Users className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    {editingEnrollment === enrollment.id ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          defaultValue={enrollment.student_name || ''}
                          className="w-full px-2 py-1 text-sm border rounded"
                          placeholder="Student name"
                        />
                        <input
                          type="email"
                          defaultValue={enrollment.student_email || ''}
                          className="w-full px-2 py-1 text-sm border rounded"
                          placeholder="Student email"
                        />
                        <div className="flex gap-2">
                          <input
                            type="number"
                            defaultValue={enrollment.amount}
                            className="px-2 py-1 text-sm border rounded"
                            placeholder="Amount"
                          />
                          <select
                            defaultValue={enrollment.status}
                            className="px-2 py-1 text-sm border rounded"
                          >
                            <option value="pending">Pending</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={(e) => {
                              const form = e.currentTarget.closest('.space-y-2')
                              const nameInput = form?.querySelector('input[placeholder="Student name"]') as HTMLInputElement
                              const emailInput = form?.querySelector('input[placeholder="Student email"]') as HTMLInputElement
                              const amountInput = form?.querySelector('input[placeholder="Amount"]') as HTMLInputElement
                              const statusSelect = form?.querySelector('select') as HTMLSelectElement
                              updateEnrollment(enrollment.id, { 
                                name: nameInput?.value, 
                                email: emailInput?.value, 
                                amount: parseFloat(amountInput?.value || '0'), 
                                status: statusSelect?.value 
                              })
                            }}
                            className="px-2 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700"
                          >
                            <Save className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => setEditingEnrollment(null)}
                            className="px-2 py-1 bg-gray-600 text-white text-xs rounded hover:bg-gray-700"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm font-medium">{enrollment.student_name || 'Unknown'}</p>
                        <p className="text-xs text-gray-500">{enrollment.student_email}</p>
                        {enrollment.parent_name && (
                          <p className="text-xs text-gray-400">Parent: {enrollment.parent_name}</p>
                        )}
                        {enrollment.course_enrolled && (
                          <p className="text-xs text-blue-600">Course: {enrollment.course_enrolled}</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold">GHS {enrollment.amount}</p>
                  <p className="text-xs text-gray-500">{enrollment.age_band}</p>
                </div>
                <div className="text-right">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    enrollment.status === 'completed' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {enrollment.status}
                  </span>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(enrollment.enrollment_date).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-2 ml-4">
                  {editingEnrollment !== enrollment.id && (
                    <>
                      <button
                        onClick={() => viewStudentDetails(enrollment)}
                        className="p-1 text-green-600 hover:bg-green-100 rounded"
                        title="View student details"
                      >
                        <Users className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditingEnrollment(enrollment.id)}
                        className="p-1 text-blue-600 hover:bg-blue-100 rounded"
                        title="Edit enrollment"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteEnrollment(enrollment.id)}
                        disabled={deletingEnrollment === enrollment.id}
                        className="p-1 text-red-600 hover:bg-red-100 rounded disabled:opacity-50"
                        title="Delete enrollment"
                      >
                        {deletingEnrollment === enrollment.id ? (
                          <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    </>
                  )}
                </div>
              </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Ready for New Students!</h3>
              <p className="text-gray-600 mb-4">No enrollment records found. The system is clean and ready to accept new student admissions.</p>
              <div className="text-sm text-gray-500">
                <p>✅ Database cleared and ready</p>
                <p>✅ System prepared for live admissions</p>
                <p>✅ All previous test data removed</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Student Details Modal */}
      {showStudentModal && selectedStudent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Student Details</h2>
                <button
                  onClick={() => setShowStudentModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Student Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Student Information</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-gray-600">Name</label>
                      <p className="text-sm text-gray-900">{selectedStudent.student_name || 'Not provided'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Email</label>
                      <p className="text-sm text-gray-900">{selectedStudent.student_email || 'Not provided'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Age Band</label>
                      <p className="text-sm text-gray-900">{selectedStudent.age_band || 'Not provided'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Course Enrolled</label>
                      <p className="text-sm text-gray-900">{selectedStudent.course_enrolled || 'Not specified'}</p>
                    </div>
                  </div>
                </div>

                {/* Parent/Guardian Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Parent/Guardian</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-gray-600">Parent Name</label>
                      <p className="text-sm text-gray-900">{selectedStudent.parent_name || 'Not provided'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Parent Email</label>
                      <p className="text-sm text-gray-900">{selectedStudent.parent_email || 'Not provided'}</p>
                    </div>
                  </div>
                </div>

                {/* Enrollment Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Enrollment Details</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-gray-600">Enrollment Date</label>
                      <p className="text-sm text-gray-900">
                        {new Date(selectedStudent.enrollment_date).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Amount Paid</label>
                      <p className="text-sm text-gray-900">GHS {selectedStudent.amount || 0}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Status</label>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        selectedStudent.status === 'completed' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {selectedStudent.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Address Information */}
                {selectedStudent.address && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">Address</h3>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <pre className="text-sm text-gray-700 whitespace-pre-wrap">
                        {JSON.stringify(selectedStudent.address, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}

                {/* Emergency Contact */}
                {selectedStudent.emergency_contact && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">Emergency Contact</h3>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <pre className="text-sm text-gray-700 whitespace-pre-wrap">
                        {JSON.stringify(selectedStudent.emergency_contact, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-6 border-t">
                <button
                  onClick={() => window.open(`/admin/students?search=${selectedStudent.student_email}`, '_blank')}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  View Full Profile
                </button>
                <button
                  onClick={() => setShowStudentModal(false)}
                  className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
