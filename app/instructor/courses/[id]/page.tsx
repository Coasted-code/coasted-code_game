'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import VideoPlayer from '@/lib/video-player'
import {
  Play,
  Eye,
  Plus,
  X,
  ChevronLeft,
  Save,
  Trash2,
  Edit3,
  Settings,
  Users,
  BarChart3,
  Star,
  Clock,
  Info,
  Target,
  Layout,
  CheckCircle2,
  MoreVertical,
  Sparkles,
  FileText,
  Activity,
  ArrowRight,
  ShieldCheck,
  Video,
  AlertCircle,
  Zap
} from 'lucide-react'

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
      <div className="p-10 lg:p-16 space-y-12 animate-in fade-in duration-700">
        <div className="h-64 bg-slate-200 dark:bg-white/[0.03] rounded-[3rem] animate-pulse"></div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 h-96 bg-slate-200 dark:bg-white/[0.03] rounded-[2.5rem] animate-pulse"></div>
          <div className="h-96 bg-slate-200 dark:bg-white/[0.03] rounded-[2.5rem] animate-pulse"></div>
        </div>
      </div>
    )
  }

  if (error || !course) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 font-plus-jakarta">
        <div className="cc-glass max-w-lg p-12 rounded-[3.5rem] border text-center shadow-2xl">
          <div className="w-20 h-20 bg-red-500/10 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-red-500/20">
            <AlertCircle className="w-10 h-10 text-red-500" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-3 tracking-tight">Access Error</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-10 font-light leading-relaxed italic">{error || 'Unable to retrieve course pedagogical data.'}</p>
          <button
            onClick={() => router.push('/instructor/courses')}
            className="cc-btn-primary w-full py-4 rounded-2xl font-bold uppercase tracking-widest text-xs"
          >
            Return to Directory
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-24 space-y-12 relative overflow-hidden transition-colors duration-500 font-plus-jakarta">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[5%] right-[5%] w-[600px] h-[600px] bg-blue-500/[0.03] rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[5%] left-[5%] w-[500px] h-[500px] bg-indigo-500/[0.03] rounded-full blur-[100px]"></div>
      </div>

      {/* Header Section */}
      <div className="relative z-10 cc-glass rounded-[3rem] p-10 lg:p-16 border shadow-2xl overflow-hidden group">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/[0.05] dark:bg-blue-400/[0.02] rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10 relative z-10">
          <div className="flex items-center gap-8">
            <button
              onClick={() => router.push('/instructor/courses')}
              className="p-4 bg-white/50 dark:bg-white/[0.03] hover:bg-white dark:hover:bg-white/[0.08] rounded-[1.5rem] transition-all text-slate-400 hover:text-blue-500 border border-slate-200 dark:border-white/10 shadow-sm"
            >
              <ChevronLeft className="w-7 h-7" />
            </button>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em]">Course Identifier: {course.id.slice(0, 8)}</span>
              </div>
              <h1 className="text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight uppercase tracking-tight">
                {isEditing ? 'System <span className="text-blue-600">Override</span>' : course.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {!isEditing ? (
              <>
                <button
                  onClick={() => setIsEditing(true)}
                  className="cc-btn-outline px-8 py-4 rounded-2xl flex items-center gap-3 bg-white/50 dark:bg-white/[0.03] border-slate-200 dark:border-white/10"
                >
                  <Edit3 className="w-5 h-5 text-blue-500" />
                  <span className="font-bold text-sm uppercase tracking-widest">Edit Module</span>
                </button>
                <button
                  onClick={handleDelete}
                  className="p-4 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/20 rounded-2xl transition-all shadow-lg"
                >
                  <Trash2 className="w-6 h-6" />
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-8 py-4 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white font-bold text-xs uppercase tracking-widest"
                >
                  Discard
                </button>
                <button
                  onClick={handleSave}
                  className="cc-btn-primary px-10 py-4 rounded-2xl flex items-center gap-3 shadow-xl shadow-blue-900/40"
                >
                  <Save className="w-5 h-5" />
                  <span className="font-bold text-sm uppercase tracking-widest">Commit Changes</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Main Workspace */}
        <div className="lg:col-span-2 space-y-12">
          {!isEditing ? (
            <>
              {/* Media Hub */}
              <div className="cc-glass rounded-[3.5rem] border shadow-2xl overflow-hidden group">
                <div className="p-10 border-b border-slate-100 dark:border-white/[0.05] flex items-center justify-between bg-white/40 dark:bg-white/[0.02]">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center border border-blue-500/20">
                      <Play className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Instructional Assets</h3>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Primary Transmission</p>
                    </div>
                  </div>
                </div>
                <div className="aspect-video relative bg-slate-950">
                  {course.video_links && course.video_links.length > 0 ? (
                    <VideoPlayer
                      url={course.video_links[0]}
                      title={course.title}
                      className="w-full h-full"
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600 p-12 text-center">
                      <Video className="w-16 h-16 mb-6 opacity-20" />
                      <p className="text-xl font-light italic opacity-40">No digital assets sync'd to this module.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Description & Abstract */}
              <div className="cc-glass rounded-[3.5rem] p-12 lg:p-16 border shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none">
                  <FileText className="w-64 h-64" />
                </div>
                <div className="flex items-center gap-5 mb-10">
                  <div className="w-14 h-14 bg-indigo-500/10 rounded-[1.5rem] flex items-center justify-center border border-indigo-500/20">
                    <ShieldCheck className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <h3 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight uppercase tracking-tight">System Specification</h3>
                </div>
                <div className="prose prose-slate dark:prose-invert max-w-none">
                  <p className="text-slate-600 dark:text-slate-300 font-light text-xl leading-relaxed whitespace-pre-wrap selection:bg-blue-500/20">
                    {course.description || 'Modern module framework. No descriptive metadata provided.'}
                  </p>
                </div>
              </div>

              {/* Outcomes Array */}
              <div className="cc-glass rounded-[3.5rem] p-12 lg:p-16 border shadow-2xl">
                <div className="flex items-center gap-5 mb-12">
                  <div className="w-14 h-14 bg-emerald-500/10 rounded-[1.5rem] flex items-center justify-center border border-emerald-500/20">
                    <Target className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight uppercase tracking-tight">Pedagogical Endpoints</h3>
                    <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-1">Verified Achievement Markers</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {course.learning_objectives?.map((objective: string, index: number) => (
                    <div key={index} className="flex flex-col gap-4 p-8 bg-white/40 dark:bg-white/[0.03] rounded-[2.5rem] border border-slate-100 dark:border-white/[0.05] group hover:border-emerald-500/30 transition-all duration-500 shadow-sm hover:shadow-2xl">
                      <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center border border-emerald-500/20 group-hover:scale-110 transition-transform">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <span className="text-slate-700 dark:text-slate-300 font-medium text-base leading-relaxed leading-tight">{objective}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            /* Editing Workspace - Unified with New Course Page */
            <div className="cc-glass rounded-[4rem] p-12 lg:p-16 border border-blue-500/20 shadow-[0_0_100px_rgba(59,130,246,0.1)] space-y-16 animate-in slide-in-from-bottom-8 duration-500">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-blue-600 text-white rounded-[1.75rem] flex items-center justify-center shadow-2xl shadow-blue-900/40 animate-pulse">
                  <Settings className="w-8 h-8 rotate-45" />
                </div>
                <div>
                  <h3 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">System Override</h3>
                  <p className="text-blue-500 text-xs font-bold uppercase tracking-[0.2em] mt-1">Pedagogical Modification Active</p>
                </div>
              </div>

              <div className="space-y-12">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="md:col-span-2 space-y-3">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">Module Title</label>
                    <input
                      type="text"
                      value={editData.title}
                      onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                      className="cc-input w-full px-8 py-5 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl text-lg font-bold"
                    />
                  </div>
                  {/* Simplified Edit Grid */}
                  <div className="space-y-3">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">Target Age Group</label>
                    <select
                      value={editData.age_group}
                      onChange={(e) => setEditData({ ...editData, age_group: e.target.value })}
                      className="cc-input w-full px-8 py-5 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl font-bold cursor-pointer"
                    >
                      <option value="6-9">Ages 6 - 9</option>
                      <option value="10-13">Ages 10 - 13</option>
                      <option value="14-17">Ages 14 - 17</option>
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">Complexity Level</label>
                    <input
                      type="number"
                      min="1" max="5"
                      value={editData.difficulty_level}
                      onChange={(e) => setEditData({ ...editData, difficulty_level: parseInt(e.target.value) })}
                      className="cc-input w-full px-8 py-5 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">Module Abstract</label>
                  <textarea
                    rows={7}
                    value={editData.description}
                    onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                    className="cc-input w-full px-8 py-5 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-3xl font-light text-lg leading-relaxed resize-none"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Intel */}
        <div className="space-y-8 h-fit lg:sticky lg:top-12">
          {/* Module Stats */}
          <div className="cc-glass rounded-[3.5rem] p-12 border shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-blue-500/[0.03] rounded-full blur-[60px] -translate-y-12 translate-x-12"></div>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-10 flex items-center gap-4">
              <BarChart3 className="w-6 h-6 text-blue-500" />
              Module Intel
            </h3>

            <div className="space-y-10">
              {[
                { label: 'Network Reach', value: `${course._count?.student_enrollments || 0} Learners`, icon: Users, accent: 'blue' },
                { label: 'Complexity', value: `Level ${course.difficulty_level}`, icon: Target, accent: 'purple' },
                { label: 'Instruction Cycle', value: `${course.duration_weeks} Weeks`, icon: Clock, accent: 'emerald' },
                { label: 'Quality Score', value: '4.9 Star', icon: Star, accent: 'amber' }
              ].map((stat, i) => (
                <div key={i} className="flex items-center gap-6 group">
                  <div className={`w-14 h-14 bg-${stat.accent}-500/10 rounded-[1.25rem] flex items-center justify-center border border-${stat.accent}-500/10 shadow-sm transition-transform group-hover:scale-110`}>
                    <stat.icon className={`w-6 h-6 text-${stat.accent}-600 dark:text-${stat.accent}-400`} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-1 leading-none">{stat.label}</p>
                    <p className="text-xl font-bold text-slate-900 dark:text-white leading-none tracking-tight">{stat.value}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-12 pt-10 border-t border-slate-100 dark:border-white/[0.05] space-y-4">
              <button className="w-full py-5 bg-white dark:bg-white/[0.03] hover:bg-slate-50 dark:hover:bg-white/[0.08] text-slate-600 dark:text-slate-300 rounded-2xl border border-slate-200 dark:border-white/10 transition-all font-bold text-[10px] uppercase tracking-[0.2em] shadow-sm">
                Generate Integrity Report
              </button>
              <div className="flex items-center justify-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest opacity-60">
                <ShieldCheck className="w-3 h-3 text-emerald-500" />
                Verified Registry Entry
              </div>
            </div>
          </div>

          {/* Engagement CTA */}
          <div className="cc-glass rounded-[3.5rem] p-12 bg-gradient-to-br from-indigo-600 to-purple-700 border-none text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
            <Sparkles className="w-12 h-12 text-indigo-200 mb-8 animate-pulse" />
            <h4 className="text-3xl font-bold leading-tight mb-4 tracking-tight uppercase tracking-tight">Student Engagement</h4>
            <p className="text-indigo-100/70 text-base font-light mb-10 leading-relaxed italic">Synchronize this curriculum with active assignments to drive learner results.</p>
            <button
              onClick={() => router.push('/instructor/assignments')}
              className="w-full py-5 bg-white/10 hover:bg-white text-white hover:text-indigo-600 backdrop-blur-md rounded-[1.5rem] transition-all font-bold text-xs uppercase tracking-widest border border-white/20"
            >
              Analyze Deliverables
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
