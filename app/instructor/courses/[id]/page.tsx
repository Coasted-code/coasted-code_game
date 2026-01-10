'use client'
import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import VideoPlayer from '@/lib/video-player'
import { Play, Eye, Plus, X, ChevronLeft, Save, Trash2, Edit3, Settings, Users, BarChart3, Star, Clock, Info, Target, Layout, CheckCircle2, MoreVertical, Sparkles, FileText } from 'lucide-react'

export default function CourseDetailsPage() {
  const router = useRouter()
  const params = useParams()
  const courseId = params.id as string

  const [course, setCourse] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [mounted, setMounted] = useState(false)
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
    setMounted(true)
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
        headers: { 'Authorization': `Bearer ${token}` }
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
        router.push('/instructor/courses')
      } else {
        alert('Failed to delete course')
      }
    } catch (error) {
      console.error('Error deleting course:', error)
      alert('Failed to delete course')
    }
  }

  if (!mounted) return null

  if (loading) {
    return (
      <div className="min-h-screen p-8 lg:p-12 space-y-8 animate-pulse">
        <div className="h-64 bg-gray-200 dark:bg-white/5 rounded-3xl"></div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 h-96 bg-gray-200 dark:bg-white/5 rounded-3xl"></div>
          <div className="h-96 bg-gray-200 dark:bg-white/5 rounded-3xl"></div>
        </div>
      </div>
    )
  }

  if (error || !course) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 bg-slate-50 dark:bg-slate-900">
        <div className="text-center p-12 bg-white dark:bg-white/5 backdrop-blur-xl rounded-[2.5rem] border border-gray-200 dark:border-white/10 shadow-2xl">
          <Info className="w-16 h-16 text-red-500 mx-auto mb-6 opacity-50" />
          <h2 className="text-2xl font-light text-gray-900 dark:text-white mb-2">Module Synchronization Error</h2>
          <p className="text-gray-500 dark:text-slate-400 mb-8 font-light italic">{error || 'Unable to retrieve pedagogical data.'}</p>
          <button
            onClick={() => router.push('/instructor/courses')}
            className="px-8 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-500 transition-all font-medium shadow-xl shadow-blue-900/40"
          >
            Return to Registry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-8 lg:p-12 space-y-12 relative overflow-hidden transition-colors duration-500">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/10 dark:bg-blue-500/20 rounded-full blur-3xl animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500/10 dark:bg-purple-500/20 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
      </div>

      {/* Header Section */}
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8 bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-10 border border-gray-200 dark:border-white/10 shadow-2xl transition-all duration-500 overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="flex items-center gap-6 relative z-10">
          <button
            onClick={() => router.push('/instructor/courses')}
            className="p-3 hover:bg-gray-100 dark:hover:bg-white/10 rounded-2xl transition-all text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white group border border-gray-200 dark:border-white/5"
          >
            <ChevronLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
          </button>
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="px-3 py-1 bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-bold rounded-full border border-blue-500/20 uppercase tracking-widest shadow-sm">
                Primary Module Registry
              </span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-light tracking-tight text-gray-900 dark:text-white leading-tight">
              {isEditing ? 'Configuring System...' : course.title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-4 relative z-10">
          {!isEditing ? (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center px-8 py-4 bg-white/10 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-white rounded-2xl hover:bg-gray-50 dark:hover:bg-white/10 transition-all font-medium backdrop-blur-sm shadow-xl active:scale-95"
              >
                <Edit3 className="w-5 h-5 mr-3 text-blue-500 dark:text-blue-400" />
                Edit Module
              </button>
              <button
                onClick={handleDelete}
                className="p-4 bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 rounded-2xl hover:bg-red-500 hover:text-white transition-all shadow-xl active:scale-95"
              >
                <Trash2 className="w-6 h-6" />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setIsEditing(false)}
                className="px-8 py-4 border border-gray-200 dark:border-white/10 text-gray-500 dark:text-slate-400 rounded-2xl hover:bg-gray-50 dark:hover:bg-white/10 transition-all font-medium"
              >
                Abort
              </button>
              <button
                onClick={handleSave}
                className="flex items-center px-10 py-4 bg-blue-600 text-white rounded-2xl hover:bg-blue-500 transition-all font-medium shadow-2xl shadow-blue-900/40 active:scale-95 border border-blue-400/20"
              >
                <Save className="w-5 h-5 mr-3" />
                Commit Changes
              </button>
            </>
          )}
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-12">
          {!isEditing ? (
            <>
              {/* Media Section */}
              <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-[2.5rem] border border-gray-200 dark:border-white/10 shadow-xl overflow-hidden group">
                <div className="p-8 border-b border-gray-100 dark:border-white/5 flex items-center justify-between bg-white/50 dark:bg-white/5">
                  <div className="flex items-center gap-3">
                    <Play className="w-5 h-5 text-blue-500 dark:text-blue-400" />
                    <h3 className="text-lg font-light text-gray-900 dark:text-white">Authorized Digital Assets</h3>
                  </div>
                </div>
                <div className="aspect-video relative bg-gray-50 dark:bg-black/40">
                  {course.video_links && course.video_links.length > 0 ? (
                    <VideoPlayer
                      url={course.video_links[0]}
                      title={course.title}
                      className="w-full h-full"
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 dark:text-slate-600 p-8 text-center bg-gray-50 dark:bg-slate-900/50">
                      <div className="w-20 h-20 bg-gray-100 dark:bg-white/5 rounded-3xl flex items-center justify-center mb-6 border border-gray-200 dark:border-white/5">
                        <Video className="w-10 h-10" />
                      </div>
                      <p className="text-xl font-light italic">Universal stream offline...</p>
                      <p className="text-xs uppercase tracking-widest mt-2">Initialize media protocol to begin broadcast.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Description Section */}
              <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-10 border border-gray-200 dark:border-white/10 shadow-xl">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center border border-blue-500/20">
                    <FileText className="w-5 h-5 text-blue-500 dark:text-blue-400" />
                  </div>
                  <h3 className="text-2xl font-light text-gray-900 dark:text-white tracking-tight">System Specification</h3>
                </div>
                <div className="space-y-6">
                  <p className="text-gray-700 dark:text-slate-300 font-light text-lg leading-relaxed whitespace-pre-wrap first-letter:text-5xl first-letter:font-medium first-letter:text-blue-600 dark:first-letter:text-blue-500 first-letter:mr-3 first-letter:float-left">
                    {course.description || 'No descriptive metadata assigned to this pedagogical module.'}
                  </p>
                </div>
              </div>

              {/* Objectives */}
              <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-10 border border-gray-200 dark:border-white/10 shadow-xl">
                <div className="flex items-center gap-4 mb-10">
                  <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center border border-emerald-500/20">
                    <Target className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-light text-gray-900 dark:text-white tracking-tight">Pedagogical Endpoints</h3>
                    <p className="text-gray-400 dark:text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-1">Verification Array</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {course.learning_objectives?.map((objective: string, index: number) => (
                    <div key={index} className="flex items-start gap-4 p-6 bg-gray-50 dark:bg-white/5 rounded-[1.5rem] border border-gray-100 dark:border-white/5 group hover:bg-gray-100 dark:hover:bg-white/10 transition-all duration-300 shadow-sm">
                      <div className="p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/20 mt-0.5 group-hover:scale-110 transition-transform">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <span className="text-gray-700 dark:text-slate-300 font-light text-sm leading-relaxed">{objective}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            /* Editing Workspace */
            <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-12 border border-blue-500/20 dark:border-white/10 shadow-2xl space-y-12">
              <div className="flex items-center gap-4 border-b border-gray-100 dark:border-white/5 pb-8">
                <div className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-900/40">
                  <Settings className="w-6 h-6 animate-spin-slow" />
                </div>
                <div>
                  <h3 className="text-2xl font-light text-gray-900 dark:text-white">Registry Modification</h3>
                  <p className="text-gray-400 dark:text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-1">System Override Active</p>
                </div>
              </div>

              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="md:col-span-2 space-y-3">
                    <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Module Identity</label>
                    <input
                      type="text"
                      value={editData.title}
                      onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                      className="w-full px-6 py-4 bg-gray-100 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white transition-all font-light"
                      placeholder="Enter module identifier..."
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Demographic Bracket</label>
                    <select
                      value={editData.age_group}
                      onChange={(e) => setEditData({ ...editData, age_group: e.target.value })}
                      className="w-full px-6 py-4 bg-gray-100 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white transition-all cursor-pointer font-light appearance-none"
                    >
                      <option value="6-9">Ages 6-9 (Early elementary)</option>
                      <option value="10-13">Ages 10-13 (Middle School)</option>
                      <option value="14-17">Ages 14-17 (High School)</option>
                    </select>
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Complexity Gradient</label>
                    <input
                      type="number"
                      min="1"
                      max="5"
                      value={editData.difficulty_level}
                      onChange={(e) => setEditData({ ...editData, difficulty_level: parseInt(e.target.value) })}
                      className="w-full px-6 py-4 bg-gray-100 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white transition-all font-light"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Operational Summary</label>
                  <textarea
                    rows={6}
                    value={editData.description}
                    onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                    className="w-full px-6 py-4 bg-gray-100 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white transition-all font-light resize-none leading-relaxed"
                    placeholder="Provide detailed system overview..."
                  />
                </div>

                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Execution Objectives</label>
                    <button
                      onClick={() => setEditData({ ...editData, learning_objectives: [...editData.learning_objectives, ''] })}
                      className="text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:opacity-70 uppercase tracking-widest flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> Add Array Endpoint
                    </button>
                  </div>
                  {editData.learning_objectives.map((obj, i) => (
                    <div key={i} className="flex gap-4 group">
                      <div className="flex-1 relative">
                        <span className="absolute left-6 top-1/2 -translate-y-1/2 text-[10px] font-mono text-gray-400 dark:text-slate-600">{i + 1}.</span>
                        <input
                          type="text"
                          value={obj}
                          onChange={(e) => {
                            const newObj = [...editData.learning_objectives]
                            newObj[i] = e.target.value
                            setEditData({ ...editData, learning_objectives: newObj })
                          }}
                          className="w-full pl-12 pr-6 py-4 bg-gray-100 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white transition-all font-light text-sm shadow-inner"
                        />
                      </div>
                      <button
                        onClick={() => setEditData({ ...editData, learning_objectives: editData.learning_objectives.filter((_, idx) => idx !== i) })}
                        className="p-4 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-2xl transition-all border border-transparent hover:border-red-500/20"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Intel */}
        <div className="space-y-8">
          {/* Module Metadata */}
          <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-10 border border-gray-200 dark:border-white/10 shadow-xl overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
            <h3 className="text-xl font-light text-gray-900 dark:text-white mb-8 flex items-center gap-3">
              <BarChart3 className="w-5 h-5 text-blue-500 dark:text-blue-400" />
              Module Intel
            </h3>
            <div className="space-y-8">
              {[
                { label: 'Enrollment', value: course._count?.student_enrollments || 0, icon: Users, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-500/10' },
                { label: 'Difficulty', value: `Level ${course.difficulty_level}`, icon: Target, color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-500/10' },
                { label: 'Timeline', value: `${course.duration_weeks} Cycles`, icon: Clock, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-500/10' },
                { label: 'Assessment', value: '88% AVG', icon: Star, color: 'text-amber-500 dark:text-amber-400', bg: 'bg-amber-500/10' }
              ].map((stat, i) => (
                <div key={i} className="flex items-center gap-6 group">
                  <div className={`w-12 h-12 ${stat.bg} rounded-2xl flex items-center justify-center border border-white/5 transition-transform group-hover:scale-110 shadow-sm`}>
                    <stat.icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest mb-0.5">{stat.label}</p>
                    <p className="text-lg font-light text-gray-900 dark:text-white leading-none">{stat.value}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-12 pt-10 border-t border-gray-100 dark:border-white/5 space-y-6">
              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-slate-500 px-1">
                <span>Registry Authenticated</span>
                <CheckCircle2 className="w-3 h-3 text-emerald-500" />
              </div>
              <button className="w-full py-5 bg-white dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-2xl text-xs font-bold uppercase tracking-widest text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-white/10 transition-all shadow-sm">
                Download Protocol PDF
              </button>
            </div>
          </div>

          {/* Quick Access */}
          <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-1000"></div>
            <Sparkles className="w-10 h-10 text-blue-200 mb-6 group-hover:rotate-12 transition-transform" />
            <h4 className="text-2xl font-light mb-2 leading-tight">Sync Assignment Repository</h4>
            <p className="text-blue-100/70 text-sm font-light mb-8 leading-relaxed">Cross-index this curriculum with relevant student deliverables.</p>
            <button onClick={() => router.push('/instructor/assignments')} className="w-full py-4 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-xl border border-white/20 transition-all text-xs font-bold uppercase tracking-widest">
              Initialize Search
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob { animation: blob 20s infinite; }
        .animation-delay-2000 { animation-delay: 4s; }
        .animate-spin-slow { animation: spin 8s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}

function Video(props: any) {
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
      <path d="m22 8-6 4 6 4V8Z" />
      <rect width="14" height="12" x="2" y="6" rx="2" ry="2" />
    </svg>
  )
}

function PlusCircle(props: any) {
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
      <circle cx="12" cy="12" r="10" />
      <path d="M8 12h8" />
      <path d="M12 8v8" />
    </svg>
  )
}
