'use client'
import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import VideoPlayer from '@/lib/video-player'
import { Play, Eye, Plus, X, ChevronLeft, Save, Trash2, Edit3, Settings, Users, BarChart3, Star, Clock, Info, Target, Layout, CheckCircle2 } from 'lucide-react'

export default function CourseDetailsPage() {
  const router = useRouter()
  const params = useParams()
  const courseId = params.id as string

  const [course, setCourse] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState({
    title: '',
    description: '',
    age_group: '',
    difficulty_level: 1,
    category: '',
    learning_objectives: [''],
    video_links: ['']
  })

  useEffect(() => {
    if (courseId) {
      fetchCourseDetails()
    }
  }, [courseId])

  const fetchCourseDetails = async () => {
    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) {
        router.push('/instructor/login')
        return
      }

      const response = await fetch(`/api/instructor/courses/${courseId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setCourse(data.course)
        setEditData({
          title: data.course.title || '',
          description: data.course.description || '',
          age_group: data.course.age_group || '6-9',
          difficulty_level: data.course.difficulty_level || 1,
          category: data.course.category || 'coding',
          learning_objectives: data.course.learning_objectives || [''],
          video_links: data.course.video_links || ['']
        })
      } else {
        setError('Failed to fetch course details')
      }
    } catch (error) {
      console.error('Error fetching course:', error)
      setError('Failed to fetch course details')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) return

      const response = await fetch(`/api/instructor/courses/${courseId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editData)
      })

      if (response.ok) {
        const data = await response.json()
        setCourse(data.course)
        setIsEditing(false)
        alert('Course updated successfully!')
      } else {
        alert('Failed to update course')
      }
    } catch (error) {
      console.error('Error updating course:', error)
      alert('Failed to update course')
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
      return
    }

    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) return

      const response = await fetch(`/api/instructor/courses/${courseId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        alert('Course deleted successfully!')
        router.push('/instructor/courses')
      } else {
        alert('Failed to delete course')
      }
    } catch (error) {
      console.error('Error deleting course:', error)
      alert('Failed to delete course')
    }
  }

  const updateLearningObjective = (index: number, value: string) => {
    const objectives = [...editData.learning_objectives]
    objectives[index] = value
    setEditData({ ...editData, learning_objectives: objectives })
  }

  const addLearningObjective = () => {
    setEditData({
      ...editData,
      learning_objectives: [...editData.learning_objectives, '']
    })
  }

  const removeLearningObjective = (index: number) => {
    const objectives = editData.learning_objectives.filter((_, i) => i !== index)
    setEditData({ ...editData, learning_objectives: objectives })
  }

  const updateVideoLink = (index: number, value: string) => {
    const videoLinks = [...editData.video_links]
    videoLinks[index] = value
    setEditData({ ...editData, video_links: videoLinks })
  }

  const addVideoLink = () => {
    setEditData({
      ...editData,
      video_links: [...editData.video_links, '']
    })
  }

  const removeVideoLink = (index: number) => {
    const videoLinks = editData.video_links.filter((_, i) => i !== index)
    setEditData({ ...editData, video_links: videoLinks })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-slate-400 font-light">Loading course workspace...</p>
        </div>
      </div>
    )
  }

  if (error || !course) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white/5 backdrop-blur-xl rounded-3xl p-10 border border-white/10 text-center shadow-2xl">
          <div className="w-20 h-20 bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-red-500/20">
            <X className="w-10 h-10 text-red-400" />
          </div>
          <h1 className="text-3xl font-light text-white mb-3">Course Unavailable</h1>
          <p className="text-slate-400 mb-8 font-light leading-relaxed">{error || 'The course you are looking for does not exist or has been moved.'}</p>
          <button
            onClick={() => router.push('/instructor/courses')}
            className="w-full px-6 py-4 bg-blue-600 text-white rounded-2xl hover:bg-blue-500 transition-all duration-300 shadow-lg shadow-blue-900/40 font-medium border border-blue-400/20"
          >
            Return to Courses
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-8 space-y-8 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob animation-delay-4000"></div>
      </div>

      {/* Header */}
      <div className="relative z-10 space-y-4">
        <button
          onClick={() => router.back()}
          className="group flex items-center text-slate-400 hover:text-white transition-colors text-sm font-light"
        >
          <ChevronLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Dashboard / Courses / {course.title}
        </button>

        <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-8 border border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div>
              <div className="flex items-center gap-4 mb-3">
                <span className="px-3 py-1 bg-blue-500/10 text-blue-400 text-xs font-medium rounded-full border border-blue-500/20 uppercase tracking-widest">
                  Course Workspace
                </span>
                {!isEditing && (
                  <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-xs font-medium rounded-full border border-emerald-500/20">
                    Live
                  </span>
                )}
              </div>
              <h1 className="text-4xl font-light tracking-tight text-white mb-2">
                {isEditing ? 'Edit Course Content' : course.title}
              </h1>
              <p className="text-slate-400 text-lg font-light max-w-2xl">
                {isEditing ? 'Curate and update your course modules, learning objectives, and media.' : 'Manage student enrollment, curriculum, and course settings.'}
              </p>
            </div>

            <div className="flex items-center space-x-3">
              {!isEditing ? (
                <>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center px-6 py-3 bg-white/5 border border-white/10 text-white rounded-xl hover:bg-white/10 transition-all duration-200 font-medium"
                  >
                    <Edit3 className="w-5 h-5 mr-2" />
                    Edit
                  </button>
                  <button
                    onClick={handleDelete}
                    className="flex items-center px-6 py-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl hover:bg-red-500/20 transition-all duration-200 font-medium"
                  >
                    <Trash2 className="w-5 h-5 mr-2" />
                    Delete
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-6 py-3 border border-white/10 text-slate-400 rounded-xl hover:bg-white/5 transition-all duration-200 font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-500 transition-all duration-200 shadow-lg shadow-blue-900/20 font-medium border border-blue-400/20"
                  >
                    <Save className="w-5 h-5 mr-2" />
                    Apply Changes
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Basic Information Section */}
          <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden shadow-xl">
            <div className="px-8 py-6 border-b border-white/5 bg-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500/10 rounded-lg border border-blue-500/20">
                  <Info className="w-5 h-5 text-blue-400" />
                </div>
                <h2 className="text-xl font-light text-white">Curriculum Overview</h2>
              </div>
            </div>

            <div className="p-8">
              {isEditing ? (
                <div className="space-y-6">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 uppercase tracking-widest mb-3">
                      Course Title
                    </label>
                    <input
                      type="text"
                      value={editData.title}
                      onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                      className="w-full px-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white transition-all font-light"
                      placeholder="e.g. Advanced Python Patterns"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-500 uppercase tracking-widest mb-3">
                      Abstract / Description
                    </label>
                    <textarea
                      value={editData.description}
                      onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                      rows={6}
                      className="w-full px-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white transition-all font-light resize-none leading-relaxed"
                      placeholder="Detail the course journey and outcomes..."
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-medium text-slate-500 uppercase tracking-widest mb-3">
                        Target Age Group
                      </label>
                      <select
                        value={editData.age_group}
                        onChange={(e) => setEditData({ ...editData, age_group: e.target.value })}
                        className="w-full px-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white transition-all font-light appearance-none"
                      >
                        <option value="6-9">Elementary (Ages 6-9)</option>
                        <option value="10-13">Middle School (Ages 10-13)</option>
                        <option value="14-17">High School (Ages 14-17)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-500 uppercase tracking-widest mb-3">
                        Instructional Depth
                      </label>
                      <select
                        value={editData.difficulty_level}
                        onChange={(e) => setEditData({ ...editData, difficulty_level: parseInt(e.target.value) })}
                        className="w-full px-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white transition-all font-light appearance-none"
                      >
                        <option value={1}>Beginner (Foundations)</option>
                        <option value={2}>Intermediate (Development)</option>
                        <option value={3}>Advanced (Mastery)</option>
                      </select>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-8">
                  <div className="prose prose-invert max-w-none">
                    <p className="text-slate-300 text-lg leading-relaxed font-light whitespace-pre-wrap">
                      {course.description || 'No description provided for this curriculum.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-4 pt-4">
                    <div className="px-4 py-2 bg-blue-500/10 text-blue-400 rounded-xl text-sm font-medium border border-blue-500/20 flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      Ages {course.age_group}
                    </div>
                    <div className="px-4 py-2 bg-emerald-500/10 text-emerald-400 rounded-xl text-sm font-medium border border-emerald-500/20 flex items-center gap-2">
                      <BarChart3 className="w-4 h-4" />
                      {course.difficulty_level === 1 ? 'Beginner' : course.difficulty_level === 2 ? 'Intermediate' : 'Advanced'}
                    </div>
                    <div className="px-4 py-2 bg-purple-500/10 text-purple-400 rounded-xl text-sm font-medium border border-purple-500/20 flex items-center gap-2">
                      <Layout className="w-4 h-4" />
                      {course.category}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Learning Objectives Section */}
          <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden shadow-xl">
            <div className="px-8 py-6 border-b border-white/5 bg-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                  <Target className="w-5 h-5 text-emerald-400" />
                </div>
                <h2 className="text-xl font-light text-white">Learning Outcomes</h2>
              </div>
            </div>

            <div className="p-8">
              {isEditing ? (
                <div className="space-y-4">
                  {editData.learning_objectives.map((objective, index) => (
                    <div key={index} className="flex gap-4 group">
                      <div className="flex-1 relative">
                        <input
                          type="text"
                          value={objective}
                          onChange={(e) => updateLearningObjective(index, e.target.value)}
                          className="w-full px-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white transition-all font-light"
                          placeholder="e.g. Master asynchronous patterns in Python"
                        />
                      </div>
                      {editData.learning_objectives.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeLearningObjective(index)}
                          className="p-4 text-slate-500 hover:text-red-400 bg-white/5 hover:bg-red-500/10 rounded-xl transition-all border border-white/5 hover:border-red-500/20"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addLearningObjective}
                    className="flex items-center gap-2 text-blue-400 hover:text-blue-300 bg-blue-500/5 hover:bg-blue-500/10 px-6 py-4 rounded-xl transition-all border border-blue-500/10 font-light mt-2"
                  >
                    <Plus className="w-5 h-5" />
                    New Learning Objective
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {course.learning_objectives && course.learning_objectives.length > 0 ? (
                    course.learning_objectives.map((objective: string, index: number) => (
                      <div key={index} className="flex items-start gap-4 p-5 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-all group">
                        <div className="p-1.5 bg-emerald-500/10 rounded-lg border border-emerald-500/20 mt-0.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        </div>
                        <span className="text-slate-300 font-light leading-relaxed">{objective}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-500 font-light italic py-4 col-span-2">No learning objectives specified for this course.</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Video Content Section */}
          <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden shadow-xl">
            <div className="px-8 py-6 border-b border-white/5 bg-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-500/10 rounded-lg border border-purple-500/20">
                  <Play className="w-5 h-5 text-purple-400" />
                </div>
                <h2 className="text-xl font-light text-white">Media Resources</h2>
              </div>
              <span className="text-xs text-slate-500 font-medium uppercase tracking-widest">
                {isEditing ? 'Editing Mode' : `${course.video_links?.length || 0} Assets`}
              </span>
            </div>

            <div className="p-8">
              {isEditing ? (
                <div className="space-y-6">
                  {editData.video_links.map((link, index) => (
                    <div key={index} className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden transition-all group">
                      <div className="px-6 py-4 border-b border-white/10 bg-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center border border-purple-500/20">
                            <span className="text-xs font-bold text-purple-400">{index + 1}</span>
                          </div>
                          <span className="font-medium text-white text-sm">Target URL</span>
                        </div>
                        {editData.video_links.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeVideoLink(index)}
                            className="p-2 text-slate-500 hover:text-red-400 bg-white/5 hover:bg-red-500/10 rounded-lg transition-all"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <div className="p-6 space-y-4">
                        <input
                          type="url"
                          value={link}
                          onChange={(e) => updateVideoLink(index, e.target.value)}
                          className="w-full px-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white transition-all font-light"
                          placeholder="https://youtube.com/watch?v=..."
                        />
                        {link.trim() && (
                          <div className="rounded-xl overflow-hidden border border-white/10 bg-black/40">
                            <div className="px-4 py-2 border-b border-white/5 flex items-center justify-between bg-white/5">
                              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-tighter">Instant Preview</span>
                              <a href={link} target="_blank" rel="noopener noreferrer" className="text-[10px] text-blue-400 flex items-center gap-1">
                                <Eye className="w-3 h-3" /> External View
                              </a>
                            </div>
                            <div className="p-2">
                              <VideoPlayer url={link} title={`Preview ${index + 1}`} className="aspect-video" />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addVideoLink}
                    className="flex items-center gap-2 text-purple-400 hover:text-purple-300 bg-purple-500/5 hover:bg-purple-500/10 px-6 py-4 rounded-xl transition-all border border-purple-500/10 font-light"
                  >
                    <Plus className="w-5 h-5" />
                    Connect New Asset
                  </button>
                </div>
              ) : (
                <div className="space-y-8">
                  {course.video_links && course.video_links.length > 0 ? (
                    <div className="grid grid-cols-1 gap-8">
                      {course.video_links.map((link: string, index: number) => (
                        <div key={index} className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden group shadow-lg">
                          <div className="px-6 py-4 border-b border-white/10 bg-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-purple-500/10 rounded-lg border border-purple-500/20">
                                <Play className="w-4 h-4 text-purple-400" />
                              </div>
                              <span className="font-light text-slate-200">Module {index + 1} Resource</span>
                            </div>
                            <a
                              href={link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm text-slate-400 hover:text-blue-400 transition-colors flex items-center gap-2 font-light"
                            >
                              <Eye className="w-4 h-4" />
                              Inspect
                            </a>
                          </div>
                          <div className="p-6 bg-black/20">
                            <VideoPlayer url={link} title={`Course Video ${index + 1}`} className="aspect-video shadow-2xl rounded-xl" />
                          </div>
                          <div className="px-6 py-3 bg-white/5 flex items-center gap-3">
                            <div className="text-[10px] font-mono text-slate-500 truncate flex-1">{link}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-20 bg-white/5 rounded-2xl border border-white/5 border-dashed">
                      <Play className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                      <p className="text-slate-500 font-light">No modular video content has been linked to this course yet.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          {/* Statistics Card */}
          <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-white/5 bg-white/5 flex items-center gap-3">
              <BarChart3 className="w-5 h-5 text-blue-400" />
              <h3 className="text-lg font-light text-white">Performance</h3>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-white/5 rounded-xl border border-white/5 text-center">
                  <p className="text-2xl font-light text-white">0</p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Students</p>
                </div>
                <div className="p-4 bg-white/5 rounded-xl border border-white/5 text-center">
                  <p className="text-2xl font-light text-white">-</p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Grade Avg</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Star className="w-3.5 h-3.5 text-amber-500" />
                    Rating
                  </div>
                  <span className="text-sm font-medium text-white">4.8/5.0</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Clock className="w-3.5 h-3.5 text-blue-400" />
                    Updated
                  </div>
                  <span className="text-sm font-medium text-white">
                    {new Date(course.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions Card */}
          <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-white/5 bg-white/5 flex items-center gap-3">
              <Settings className="w-5 h-5 text-slate-400" />
              <h3 className="text-lg font-light text-white">Operations</h3>
            </div>
            <div className="p-6 space-y-3">
              <button className="w-full px-5 py-3.5 bg-blue-600 text-white rounded-xl hover:bg-blue-500 transition-all text-sm font-medium shadow-lg shadow-blue-900/20 text-left flex items-center justify-between group">
                Student Tracking
                <ChevronLeft className="w-4 h-4 rotate-180 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => router.push('/instructor/assignments/new')}
                className="w-full px-5 py-3.5 bg-white/5 border border-white/10 text-slate-300 rounded-xl hover:bg-white/10 transition-all text-sm font-medium text-left flex items-center justify-between group"
              >
                Draft Assignment
                <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />
              </button>
              <button className="w-full px-5 py-3.5 bg-white/5 border border-white/10 text-slate-300 rounded-xl hover:bg-white/10 transition-all text-sm font-medium text-left flex items-center justify-between group">
                Live Session
                <Play className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          <div className="p-6 bg-blue-600/5 rounded-2xl border border-blue-500/10 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-1.5 bg-blue-500/20 rounded-lg">
                <Info className="w-4 h-4 text-blue-400" />
              </div>
              <h4 className="text-sm font-medium text-blue-300">Workspace Tip</h4>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-light">
              Changes to video assets are live immediately. Ensure metadata checks are performed before student announcement.
            </p>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob { animation: blob 15s infinite; }
        .animation-delay-2000 { animation-delay: 3s; }
        .animation-delay-4000 { animation-delay: 6s; }
      `}</style>
    </div>
  )
}
