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
  Zap,
  ArrowLeft,
  Monitor,
  ChevronRight,
  Upload,
  Loader2
} from 'lucide-react'
import FileUploadZone from '@/components/instructor/FileUploadZone'

export default function CourseDetailsPage() {
  const router = useRouter()
  const params = useParams()
  const courseId = params.id as string

  const [course, setCourse] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [isUploadingFile, setIsUploadingFile] = useState(false)
  const [resources, setResources] = useState<any[]>([])
  const [fetchingResources, setFetchingResources] = useState(false)
  const [curriculum, setCurriculum] = useState<any[]>([])
  const [fetchingCurriculum, setFetchingCurriculum] = useState(false)
  const [editStatus, setEditStatus] = useState<'idle' | 'syncing'>('idle')
  const [editData, setEditData] = useState({
    title: '',
    description: '',
    age_group: '',
    age_groups: [] as string[],
    learning_outcomes: [''],
    difficulty_level: 1,
    difficulty_level_v2: 'BEGINNER',
    estimated_duration: '',
    category: '',
    learning_objectives: [''],
    video_links: [''],
    duration_weeks: 4,
    max_students: 20,
    course_image: '',
    prerequisites: [''],
    tags: [''],
    is_published: true,
    status: 'PUBLISHED',
    modules: [] as any[]
  })
  const [selectedVideoIndex, setSelectedVideoIndex] = useState(0)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    if (courseId) {
      fetchCourseDetails()
      fetchResources()
      fetchCurriculum()
    }
  }, [courseId])

  const fetchCurriculum = async () => {
    setFetchingCurriculum(true)
    try {
      const token = localStorage.getItem('instructorToken')
      const response = await fetch(`/api/instructor/courses/${courseId}/curriculum`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setCurriculum(data.modules || [])
      }
    } catch (error) {
      console.error('Error fetching curriculum:', error)
    } finally {
      setFetchingCurriculum(false)
    }
  }

  const fetchResources = async () => {
    setFetchingResources(true)
    try {
      const token = localStorage.getItem('instructorToken')
      const response = await fetch(`/api/instructor/courses/${courseId}/resources`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setResources(data.resources || [])
      }
    } catch (error) {
      console.error('Error fetching resources:', error)
    } finally {
      setFetchingResources(false)
    }
  }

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
        const courseWithSlides = {
          ...data.course,
          modules: data.course.modules?.map((m: any) => ({
            ...m,
            lessons: m.lessons?.map((l: any) => ({
              ...l,
              slide_url: l.lesson_assets?.find((a: any) => a.asset_type === 'SLIDES')?.url || ''
            }))
          }))
        }
        setCourse(courseWithSlides)
        setEditData({
          title: courseWithSlides.title || '',
          description: courseWithSlides.description || '',
          age_group: courseWithSlides.age_group || '6-9',
          age_groups: courseWithSlides.age_groups || [],
          learning_outcomes: courseWithSlides.learning_outcomes || [''],
          difficulty_level: courseWithSlides.difficulty_level || 1,
          difficulty_level_v2: courseWithSlides.difficulty_level_v2 || 'BEGINNER',
          estimated_duration: courseWithSlides.estimated_duration || '',
          category: courseWithSlides.category || 'coding',
          learning_objectives: courseWithSlides.learning_objectives || [''],
          video_links: courseWithSlides.video_links || [''],
          duration_weeks: courseWithSlides.duration_weeks || 4,
          max_students: courseWithSlides.max_students || 20,
          course_image: courseWithSlides.course_image || '',
          prerequisites: courseWithSlides.prerequisites || [''],
          tags: courseWithSlides.tags || [''],
          is_published: courseWithSlides.is_published ?? true,
          status: courseWithSlides.status || (courseWithSlides.is_published ? 'PUBLISHED' : 'DRAFT'),
          modules: courseWithSlides.modules || []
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

  const handleSave = async (data: any) => {
    setEditStatus('syncing')
    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) return

      const response = await fetch(`/api/instructor/courses/${courseId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      })

      if (response.ok) {
        fetchCourseDetails() // Refresh all data including curriculum
        setIsEditing(false)
      } else {
        alert('Failed to update course')
      }
    } catch (error) {
      console.error('Error updating course:', error)
      alert('Failed to update course')
    } finally {
      setEditStatus('idle')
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

  const handleDeleteResource = async (resourceId: string) => {
    if (!confirm('Remove this resource?')) return
    try {
      const token = localStorage.getItem('instructorToken')
      const response = await fetch(`/api/instructor/courses/${courseId}/resources/${resourceId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        fetchResources()
      }
    } catch (error) {
      console.error('Error deleting resource:', error)
    }
  }

  const handleAddModule = async () => {
    const title = prompt('Enter Module Title:')
    if (!title) return
    try {
      const token = localStorage.getItem('instructorToken')
      const response = await fetch(`/api/instructor/courses/${courseId}/curriculum`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          order_index: (course.modules?.length || 0) + 1
        })
      })

      if (response.ok) {
        fetchCourseDetails()
      } else {
        const err = await response.json()
        alert(err.error || 'Failed to add module')
      }
    } catch (error) {
      console.error('Error adding module:', error)
      alert('An error occurred while adding the module')
    }
  }

  const handleDeleteModule = async (moduleId: string) => {
    if (!confirm('Delete this module and all its content?')) return
    try {
      const token = localStorage.getItem('instructorToken')
      await fetch(`/api/instructor/courses/${courseId}/curriculum`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ action: 'delete_module', moduleId })
      })
      fetchCourseDetails()
    } catch (error) {
      console.error('Error deleting module:', error)
    }
  }

  const handleAddLesson = async (moduleId: string) => {
    const title = prompt('Enter Lesson Title:')
    const url = prompt('Enter Content URL (YouTube/Vimeo/S3):')
    if (!title) return
    try {
      const token = localStorage.getItem('instructorToken')
      await fetch(`/api/instructor/courses/${courseId}/curriculum`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          action: 'add_content',
          moduleId,
          title,
          content_url: url || '',
          content_type: 'video'
        })
      })
      fetchCourseDetails()
    } catch (error) {
      console.error('Error adding lesson:', error)
    }
  }

  const handleDeleteLesson = async (contentId: string) => {
    if (!confirm('Delete this lesson?')) return
    try {
      const token = localStorage.getItem('instructorToken')
      await fetch(`/api/instructor/courses/${courseId}/curriculum`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ action: 'delete_content', contentId })
      })
      fetchCourseDetails()
    } catch (error) {
      console.error('Error deleting lesson:', error)
    }
  }

  if (!mounted) return null

  if (loading) {
    // ... existing loading UI
    return (
      <div className="p-10 lg:p-16 space-y-16 animate-in fade-in duration-1000">
        <div className="h-96 bg-slate-50/50 dark:bg-white/[0.01] rounded-[3.5rem] animate-pulse border border-slate-100 dark:border-white/5 shadow-inner"></div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8 h-[600px] bg-slate-50/50 dark:bg-white/[0.01] rounded-[3.5rem] animate-pulse border border-slate-100 dark:border-white/5 shadow-inner"></div>
          <div className="lg:col-span-4 h-[600px] bg-slate-50/50 dark:bg-white/[0.01] rounded-[3.5rem] animate-pulse border border-slate-100 dark:border-white/5 shadow-inner"></div>
        </div>
      </div>
    )
  }

  if (error || !course) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 lg:p-12 font-plus-jakarta relative overflow-hidden">
        <div className="absolute inset-0 bg-red-500/[0.02] pointer-events-none"></div>
        <div className="cc-glass max-w-2xl w-full p-16 lg:p-20 rounded-[5rem] border-none text-center shadow-[0_50px_100px_rgba(0,0,0,0.4)] relative z-10 bg-white/40 dark:bg-white/[0.01]">
          <div className="w-24 h-24 bg-red-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto mb-10 border border-red-500/10 animate-pulse">
            <AlertCircle strokeWidth={1.5} className="w-12 h-12 text-red-500" />
          </div>
          <h2 className="text-5xl font-semibold text-slate-900 dark:text-white mb-6 uppercase tracking-tight">Access Terminated</h2>
          <p className="text-slate-500 dark:text-slate-400 text-xl font-light leading-relaxed mb-12 italic opacity-80">
            {error || 'Unable to connect to the course registry.'}
          </p>
          <button
            onClick={() => router.push('/instructor/courses')}
            className="cc-btn-primary w-full py-6 rounded-[2rem] font-bold uppercase tracking-[0.4em] text-xs shadow-2xl active:scale-95 transition-all"
          >
            Return to Registry
          </button>
        </div>
      </div>
    )
  }

  const InputWrapper = ({ label, children, tip }: { label: string, children: React.ReactNode, tip?: string }) => (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-2">
        <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] leading-none">{label}</label>
        {tip && <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest opacity-40">{tip}</span>}
      </div>
      {children}
    </div>
  )

  if (isEditing) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F1A] p-8 lg:p-12 pb-40">
        <div className="max-w-4xl mx-auto space-y-12">
            <header className="flex items-center justify-between mb-8">
            <button
                onClick={() => setIsEditing(false)}
                className="p-4 bg-white dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-white/10 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all shadow-sm group"
            >
                <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            </button>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Edit Course</h1>
            </header>

            <form onSubmit={(e) => { e.preventDefault(); handleSave(editData); }} className="cc-glass rounded-[4rem] p-12 lg:p-16 border-none shadow-2xl bg-white/40 dark:bg-white/[0.01] space-y-16">
                
                <div className="space-y-12">
                    <div className="space-y-4">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] px-2">Course Title</label>
                        <input
                            type="text"
                            value={editData.title}
                            onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                            className="w-full px-8 py-5 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-lg font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner"
                        />
                    </div>

                    <div className="space-y-4">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] px-2">Description</label>
                        <textarea
                            rows={4}
                            value={editData.description}
                            onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                            className="w-full px-8 py-6 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-sm font-light leading-relaxed outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner resize-none"
                        />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                         <div className="space-y-8">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] px-2">Difficulty Level: L{editData.difficulty_level}</label>
                            <div className="flex items-center gap-6 px-4">
                                <span className="text-xs font-bold text-slate-400">1</span>
                                <input
                                    type="range"
                                    min="1" max="5" step="1"
                                    value={editData.difficulty_level}
                                    onChange={(e) => setEditData({ ...editData, difficulty_level: parseInt(e.target.value) })}
                                    className="flex-1 h-2 bg-slate-100 dark:bg-white/10 rounded-full appearance-none cursor-pointer accent-blue-600"
                                />
                                <span className="text-xs font-bold text-blue-600">5</span>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] px-2">Duration (Weeks)</label>
                            <input
                                type="number"
                                min="1"
                                value={editData.duration_weeks}
                                onChange={(e) => setEditData({ ...editData, duration_weeks: parseInt(e.target.value) || 1 })}
                                className="w-full px-8 py-5 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-lg font-bold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner"
                            />
                        </div>
                    </div>
                </div>

                <div className="pt-10 flex items-center justify-end gap-6 border-t border-slate-100 dark:border-white/5">
                    <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="px-8 py-4 text-slate-500 hover:bg-slate-50 dark:hover:bg-white/5 rounded-[1.5rem] font-bold text-xs uppercase tracking-widest transition-all"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={editStatus === 'syncing'}
                        className="px-10 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[1.5rem] font-bold text-xs uppercase tracking-widest flex items-center gap-3 hover:scale-[1.02] transition-all shadow-xl active:scale-95 disabled:opacity-50"
                    >
                        {editStatus === 'syncing' ? 'Saving...' : 'Save Changes'}
                        {editStatus === 'syncing' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    </button>
                </div>
            </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F1A] pb-40 relative overflow-hidden transition-colors duration-700 font-plus-jakarta">
      {/* Background Decor - More Subtle */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[1000px] h-[1000px] bg-blue-500/[0.03] rounded-full blur-[150px]"></div>
        <div className="absolute bottom-[20%] left-[-5%] w-[800px] h-[800px] bg-indigo-500/[0.02] rounded-full blur-[150px]"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 pt-12 space-y-12">
        {/* Navigation Breadcrumb-like Header */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.push('/instructor/courses')}
            className="group flex items-center gap-3 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all font-bold text-[10px] uppercase tracking-[0.3em]"
          >
            <div className="p-3 bg-white dark:bg-white/5 rounded-xl border border-slate-200 dark:border-white/10 group-hover:scale-95 transition-transform shadow-sm">
              <ArrowLeft strokeWidth={2.5} className="w-4 h-4" />
            </div>
            Back to Registry
          </button>

          <div className="flex items-center gap-4">
            {!isEditing ? (
              <>
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-3 px-8 py-3.5 bg-white dark:bg-white/5 text-slate-900 dark:text-white rounded-2xl font-bold text-[10px] uppercase tracking-widest border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/10 transition-all shadow-sm active:scale-95"
                >
                  <Edit3 strokeWidth={2} className="w-4 h-4" />
                  Edit Course
                </button>
                <button
                  onClick={handleDelete}
                  className="p-3.5 bg-red-50 dark:bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white border border-red-500/10 rounded-2xl transition-all shadow-sm active:scale-90"
                  title="Delete Course"
                >
                  <Trash2 strokeWidth={2} className="w-4 h-4" />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-6 py-3 text-slate-400 hover:text-slate-900 dark:hover:text-white font-bold text-[10px] uppercase tracking-widest"
                >
                  Discard
                </button>
                <button
                  onClick={handleSave}
                  disabled={editStatus === 'syncing'}
                  className="flex items-center gap-3 px-10 py-3.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-bold text-[10px] uppercase tracking-widest shadow-xl active:scale-95 disabled:opacity-50 transition-all"
                >
                  {editStatus === 'syncing' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save strokeWidth={2} className="w-4 h-4" />}
                  Save Changes
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Hero Course Header */}
        <div className="relative rounded-[3rem] overflow-hidden bg-slate-900 dark:bg-white/[0.02] border border-white/5 shadow-2xl">
          <div className="absolute inset-0 opacity-40">
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-blue-600/20 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/2"></div>
          </div>

          <div className="relative z-10 p-12 lg:p-16 flex flex-col md:flex-row items-end justify-between gap-12">
            <div className="space-y-6 max-w-3xl">
              <div className="flex items-center gap-3">
                <span className="px-4 py-1.5 bg-blue-500/20 text-blue-400 text-[10px] font-bold rounded-xl uppercase tracking-widest border border-blue-500/20">
                  {course.category}
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/40"></span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">ID: {course.id.slice(0, 8)}</span>
              </div>
              <h1 className="text-5xl lg:text-6xl font-bold text-white tracking-tight leading-tight">
                {isEditing ? 'Curriculum Settings' : course.title}
              </h1>
              <p className="text-slate-400 text-xl font-light leading-relaxed max-w-2xl">
                {isEditing ? 'Modernise your course materials and student engagement outcomes.' : course.description?.split('\n')[0] || 'Refining the next generation of digital learners.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-8 pb-2">
              <div className="text-center">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Duration</p>
                <p className="text-2xl font-bold text-white">{course.duration_weeks}w</p>
              </div>
              <div className="w-px h-10 bg-white/10"></div>
              <div className="text-center">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Level</p>
                <p className="text-2xl font-bold text-white">L{course.difficulty_level}</p>
              </div>
              <div className="w-px h-10 bg-white/10"></div>
              <div className="text-center">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Learners</p>
                <p className="text-2xl font-bold text-white">{course._count?.student_enrollments || 0}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Main Workspace */}
          <div className="lg:col-span-8 space-y-12">
            {!isEditing ? (
              <>
                {/* Media Hub */}
                <div className="bg-white dark:bg-white/[0.02] rounded-[2.5rem] border border-slate-200 dark:border-white/5 shadow-sm overflow-hidden group">
                  <div className="p-8 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                        <Play strokeWidth={2} className="w-6 h-6 ml-1" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight uppercase">Media Hub</h3>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">Core Instruction</p>
                      </div>
                    </div>
                    {course.video_links && course.video_links.length > 0 && (
                      <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/5 rounded-lg border border-emerald-500/10">
                        <Monitor strokeWidth={2.5} className="w-3 h-3 text-emerald-500" />
                        <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest leading-none">Ready</span>
                      </div>
                    )}
                  </div>
                  <div className="aspect-video relative bg-slate-950/40 overflow-hidden group/player">
                    {course.video_links && course.video_links.length > 0 ? (
                      <>
                        <VideoPlayer
                          url={course.video_links[selectedVideoIndex] || course.video_links[0]}
                          title={course.title}
                          className="w-full h-full"
                        />
                        {course.video_links.length > 1 && (
                          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2.5 p-2.5 bg-black/60 backdrop-blur-xl rounded-2xl border border-white/10 opacity-0 group-hover/player:opacity-100 transition-all duration-300 translate-y-2 group-hover/player:translate-y-0 shadow-2xl z-20">
                            {course.video_links.map((_, idx) => (
                              <button
                                key={idx}
                                onClick={() => setSelectedVideoIndex(idx)}
                                className={`w-3 h-3 rounded-full transition-all border ${selectedVideoIndex === idx
                                  ? 'bg-blue-500 border-white scale-110'
                                  : 'bg-white/20 border-transparent hover:bg-white/40'}`}
                                title={`Module ${idx + 1}`}
                              />
                            ))}
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-100 dark:bg-white/[0.01]">
                        <div className="w-20 h-20 bg-slate-200/50 dark:bg-white/5 rounded-3xl flex items-center justify-center mb-6">
                          <Video strokeWidth={1} className="w-10 h-10 text-slate-300" />
                        </div>
                        <p className="text-xl font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">No Content</p>
                        <p className="text-[10px] text-slate-400 uppercase tracking-[0.3em] mt-2 font-bold opacity-60 mb-8">Upload a video to begin</p>
                        <button
                          onClick={() => {
                            setIsEditing(true);
                          }}
                          className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all shadow-xl shadow-blue-500/20 flex items-center gap-3"
                        >
                          <Upload className="w-4 h-4" />
                          Add Core Instruction
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Course Curriculum Section */}
                <div className="bg-white dark:bg-white/[0.02] rounded-[2.5rem] p-10 border border-slate-200 dark:border-white/5 shadow-sm space-y-10">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-6">
                      <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                        <Layout strokeWidth={2} className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight uppercase">Course Curriculum</h3>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">Modules & Lessons</p>
                      </div>
                    </div>
                    <button
                      onClick={handleAddModule}
                      className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/10"
                    >
                      Add Module
                    </button>
                  </div>

                  {fetchingCurriculum ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                    </div>
                  ) : course.modules && course.modules.length > 0 ? (
                    <div className="space-y-6">
                      {course.modules.map((mod: any, idx: number) => (
                        <div key={mod.id} className="group overflow-hidden bg-slate-50 dark:bg-white/[0.01] rounded-3xl border border-slate-200 dark:border-white/5 transition-all hover:border-indigo-500/30 shadow-sm">
                          <div className="p-6 md:p-8 flex items-center justify-between bg-white/50 dark:bg-white/5">
                            <div className="flex items-center gap-6">
                              <div className="w-10 h-10 bg-slate-100 dark:bg-white/10 rounded-xl flex items-center justify-center font-bold text-slate-400">
                                {idx + 1}
                              </div>
                              <div>
                                <h4 className="font-bold text-slate-900 dark:text-white text-lg tracking-tight uppercase">{mod.title}</h4>
                                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-1">{mod.lessons?.length || 0} Lessons • Module {idx + 1}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => handleAddLesson(mod.id)}
                                className="p-2.5 bg-white dark:bg-white/5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-xl border border-slate-200 dark:border-white/10 transition-all active:scale-90"
                                title="Add Lesson"
                              >
                                <Plus strokeWidth={2.5} className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteModule(mod.id)}
                                className="p-2.5 bg-white dark:bg-white/5 text-slate-400 hover:text-red-500 rounded-xl border border-slate-200 dark:border-white/10 transition-all active:scale-90"
                                title="Delete Module"
                              >
                                <Trash2 strokeWidth={2} className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {mod.lessons && mod.lessons.length > 0 && (
                            <div className="p-6 space-y-3">
                              {mod.lessons.map((lesson: any) => (
                                <div key={lesson.id} className="flex items-center justify-between p-4 bg-white dark:bg-white/5 rounded-2xl border border-slate-100 dark:border-white/5 hover:border-indigo-500/20 transition-all">
                                  <div className="flex items-center gap-4">
                                    <div className="w-2 h-2 rounded-full bg-indigo-500/40"></div>
                                    <div>
                                      <p className="font-bold text-slate-700 dark:text-slate-300 text-sm uppercase tracking-tight">{lesson.title}</p>
                                      {lesson.video_url && (
                                        <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest mt-1 truncate max-w-[200px]">{lesson.video_url}</p>
                                      )}
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => handleDeleteLesson(lesson.id)}
                                    className="p-1.5 text-slate-300 hover:text-red-500 transition-colors"
                                  >
                                    <X strokeWidth={2.5} className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-20 text-center bg-slate-50/50 dark:bg-white/5 rounded-[2.5rem] border-2 border-dashed border-slate-200 dark:border-white/5">
                      <div className="w-16 h-16 bg-white dark:bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-6 text-slate-300">
                        <Layout strokeWidth={1} className="w-8 h-8" />
                      </div>
                      <h4 className="text-xl font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">No Curriculum</h4>
                      <p className="text-[10px] text-slate-400 uppercase tracking-[0.3em] mt-2 font-bold opacity-60">Add modules to structure your course</p>
                    </div>
                  )}
                </div>

                {/* Course Resources Section */}
                <div className="bg-white dark:bg-white/[0.02] rounded-[2.5rem] p-10 border border-slate-200 dark:border-white/5 shadow-sm">
                  <div className="flex items-center justify-between mb-10">
                    <div className="flex items-center gap-6">
                      <div className="w-12 h-12 bg-slate-100 dark:bg-white/5 rounded-xl flex items-center justify-center border border-slate-200 dark:border-white/5 shadow-inner text-slate-400">
                        <FileText strokeWidth={2} className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight uppercase">Resources</h3>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">Course Materials</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setIsUploadingFile(true)}
                      className="px-6 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold text-[10px] uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-lg shadow-black/10 dark:shadow-white/5"
                    >
                      Add Material
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {fetchingResources ? (
                      [1, 2].map(i => (
                        <div key={i} className="h-24 bg-slate-50/50 dark:bg-white/[0.01] rounded-2xl animate-pulse border border-slate-100 dark:border-white/5"></div>
                      ))
                    ) : resources.length > 0 ? (
                      resources.map((res) => (
                        <div key={res.id} className="p-6 bg-slate-50 dark:bg-white/[0.02] rounded-2xl border border-slate-200/60 dark:border-white/5 flex items-center justify-between group hover:border-blue-500/40 transition-all">
                          <div className="flex items-center gap-4 overflow-hidden">
                            <div className="w-10 h-10 rounded-lg bg-white dark:bg-white/5 flex items-center justify-center text-slate-400 border border-slate-100 dark:border-white/10 shrink-0 shadow-sm">
                              {res.resource_type === 'video' ? <Video className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                            </div>
                            <div className="overflow-hidden">
                              <h4 className="font-bold text-slate-900 dark:text-white truncate text-sm" title={res.title}>{res.title}</h4>
                              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1">
                                {res.resource_type} • {new Date(res.created_at).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <a
                              href={res.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2.5 bg-white dark:bg-white/10 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg transition-all border border-slate-100 dark:border-white/10 shadow-sm"
                            >
                              <Eye className="w-4 h-4" />
                            </a>
                            <button
                              onClick={() => handleDeleteResource(res.id)}
                              className="p-2.5 bg-white dark:bg-white/10 text-slate-400 hover:text-red-500 rounded-lg transition-all border border-slate-100 dark:border-white/10 shadow-sm"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="col-span-full py-12 text-center bg-slate-50 dark:bg-white/[0.01] rounded-2xl border border-dashed border-slate-200 dark:border-white/10">
                        <p className="text-slate-400 text-sm font-medium italic">No materials uploaded.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Description & Learning Path */}
                <div className="bg-white dark:bg-white/[0.02] rounded-[2.5rem] p-10 border border-slate-200 dark:border-white/5 shadow-sm space-y-10">
                  <div className="flex items-center gap-6">
                    <div className="w-12 h-12 bg-slate-100 dark:bg-white/5 rounded-xl flex items-center justify-center border border-slate-200 dark:border-white/5 shadow-inner text-slate-400">
                      <Target strokeWidth={2} className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight uppercase">Course Vision</h3>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">Objectives & Outcomes</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-lg italic opacity-80">
                      {course.description || 'Define your course vision to guide students.'}
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6">
                      {course.learning_objectives?.map((objective: string, index: number) => (
                        <div key={index} className="flex gap-4 p-5 bg-slate-50 dark:bg-white/[0.01] rounded-2xl border border-slate-200/60 dark:border-white/5 group hover:border-emerald-500/40 transition-all shadow-sm">
                          <CheckCircle2 strokeWidth={2.5} className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                          <span className="text-slate-700 dark:text-slate-300 font-bold text-xs uppercase tracking-wide leading-relaxed">{objective}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-white dark:bg-white/[0.02] rounded-[2.5rem] p-10 lg:p-12 border border-blue-500/20 dark:border-white/10 shadow-2xl space-y-12 animate-in slide-in-from-bottom-8 duration-700">
                <div className="flex items-center gap-6">
                  <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-xl shadow-blue-500/20">
                    <Settings strokeWidth={2} className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight uppercase">Course Settings</h3>
                    <p className="text-[10px] text-blue-500 font-bold uppercase tracking-[0.2em] mt-1">Update Curriculum</p>
                  </div>
                </div>

                <div className="space-y-10">
                  <InputWrapper label="Course Title" tip="Professional Identifier">
                    <input
                      type="text"
                      value={editData.title}
                      onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                      className="w-full px-8 py-5 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-2xl text-xl font-bold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner"
                    />
                  </InputWrapper>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <InputWrapper label="Age Group" tip="Target Audience">
                      <select
                        value={editData.age_group}
                        onChange={(e) => setEditData({ ...editData, age_group: e.target.value })}
                        className="w-full px-8 py-4 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-2xl text-base font-bold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all appearance-none cursor-pointer"
                      >
                        <option value="6-9">Ages 6 - 9</option>
                        <option value="10-13">Ages 10 - 13</option>
                        <option value="14-17">Ages 14 - 17</option>
                      </select>
                    </InputWrapper>
                    <InputWrapper label="Complexity" tip="Difficulty Rating">
                      <input
                        type="number"
                        min="1" max="5"
                        value={editData.difficulty_level}
                        onChange={(e) => setEditData({ ...editData, difficulty_level: parseInt(e.target.value) })}
                        className="w-full px-8 py-4 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-2xl text-base font-bold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                      />
                    </InputWrapper>
                  </div>

                  <InputWrapper label="Description" tip="Course Abstract">
                    <textarea
                      rows={4}
                      value={editData.description}
                      onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                      className="w-full px-8 py-6 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-2xl text-base font-medium leading-relaxed outline-none focus:ring-2 focus:ring-blue-500/20 transition-all resize-none shadow-inner"
                    />
                  </InputWrapper>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-slate-100 dark:border-white/5">
                    <div className="space-y-6">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-widest">Media Assets</h4>
                      <FileUploadZone
                        label="Course Thumbnail"
                        onUpload={(url) => setEditData({ ...editData, course_image: url })}
                        folder={`courses/${courseId}/thumbs`}
                      />
                      <FileUploadZone
                        label="Main Video Instruction"
                        accept="video/*"
                        onUpload={(url) => setEditData({ ...editData, video_links: [url, ...editData.video_links.filter(l => l && !l.startsWith('http'))] })}
                        folder={`courses/${courseId}/videos`}
                      />

                      <div className="space-y-4 pt-4">
                        <div className="flex items-center justify-between px-2">
                          <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em]">Video Links (YouTube / Vimeo / Drive)</label>
                          <button
                            type="button"
                            onClick={() => setEditData({ ...editData, video_links: [...editData.video_links, ''] })}
                            className="flex items-center gap-1 text-[10px] font-bold text-blue-600 hover:text-blue-700 uppercase tracking-widest"
                          >
                            <Plus className="w-3 h-3" /> Add Link
                          </button>
                        </div>
                        <div className="space-y-3">
                          {editData.video_links.map((link, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              <div className="relative flex-1">
                                <Play className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 pointer-events-none" />
                                <input
                                  type="url"
                                  value={link}
                                  onChange={(e) => {
                                    const updated = [...editData.video_links];
                                    updated[idx] = e.target.value;
                                    setEditData({ ...editData, video_links: updated });
                                  }}
                                  placeholder="https://www.youtube.com/watch?v=..."
                                  className="w-full pl-10 pr-4 py-4 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-2xl text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner"
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = editData.video_links.filter((_, i) => i !== idx);
                                  setEditData({ ...editData, video_links: updated });
                                }}
                                className="w-10 h-10 flex items-center justify-center rounded-xl bg-red-50 dark:bg-red-900/20 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors flex-shrink-0"
                                title="Remove video link"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                          {editData.video_links.length === 0 && (
                            <p className="text-xs text-slate-400 italic px-2">No video links yet. Click "Add Link" to add one.</p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-10">
                      <InputWrapper label="Duration (Weeks)">
                        <input
                          type="number"
                          value={editData.duration_weeks}
                          onChange={(e) => setEditData({ ...editData, duration_weeks: parseInt(e.target.value) })}
                          className="w-full px-8 py-4 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-2xl text-base font-bold outline-none focus:ring-2 focus:ring-blue-500/20"
                        />
                      </InputWrapper>

                      <InputWrapper label="Max Learners">
                        <input
                          type="number"
                          value={editData.max_students}
                          onChange={(e) => setEditData({ ...editData, max_students: parseInt(e.target.value) })}
                          className="w-full px-8 py-4 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-2xl text-base font-bold outline-none focus:ring-2 focus:ring-blue-500/20"
                        />
                      </InputWrapper>

                      <div className="flex items-center justify-between p-6 bg-slate-50 dark:bg-white/[0.02] rounded-2xl border border-slate-200 dark:border-white/5">
                        <div className="space-y-1">
                          <p className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-tight">Visibility</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Course Publication Status</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditData({ ...editData, is_published: !editData.is_published })}
                          className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${editData.is_published ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'bg-slate-200 dark:bg-white/10 text-slate-500'}`}
                        >
                          {editData.is_published ? 'Published' : 'Draft'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar Area */}
          <div className="lg:col-span-4 space-y-12">
            {/* Quick Insights */}
            <div className="bg-white dark:bg-white/[0.02] rounded-[2.5rem] p-10 border border-slate-200 dark:border-white/5 shadow-sm">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-10 flex items-center gap-4 uppercase tracking-tight">
                <BarChart3 strokeWidth={2.5} className="w-5 h-5 text-blue-500" />
                Performance
              </h3>

              <div className="grid grid-cols-1 gap-8">
                {[
                  { label: 'Active Learners', value: `${course._count?.student_enrollments || 0}`, icon: Users, color: 'text-blue-500' },
                  { label: 'Difficulty Index', value: `Level ${course.difficulty_level}`, icon: Target, color: 'text-purple-500' },
                  { label: 'Course Duration', value: `${course.duration_weeks} Weeks`, icon: Clock, color: 'text-emerald-500' },
                  { label: 'Avg. Rating', value: '4.9 / 5.0', icon: Star, color: 'text-amber-500' }
                ].map((stat, i) => (
                  <div key={i} className="flex items-center gap-6 group">
                    <div className="w-12 h-12 bg-slate-50 dark:bg-white/5 rounded-xl flex items-center justify-center border border-slate-200/60 dark:border-white/10 group-hover:scale-105 transition-transform">
                      <stat.icon strokeWidth={2} className={`w-5 h-5 ${stat.color} opacity-70`} />
                    </div>
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-1 leading-none">{stat.label}</p>
                      <p className="text-lg font-bold text-slate-900 dark:text-white leading-none tracking-tight">{stat.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-12 pt-10 border-t border-slate-100 dark:border-white/5 space-y-4">
                <button className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold text-[10px] uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-black/10">
                  Generate Report
                </button>
                <div className="flex items-center justify-center gap-2 text-[9px] text-slate-400 font-bold uppercase tracking-widest opacity-60">
                  <ShieldCheck strokeWidth={2.5} className="w-3.5 h-3.5 text-emerald-500" />
                  Verified Curriculum
                </div>
              </div>
            </div>

            {/* Engagement Tactical */}
            <div className="bg-slate-900 dark:bg-white rounded-[2.5rem] p-10 text-white dark:text-slate-900 shadow-2xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-transparent pointer-events-none"></div>
              <div className="relative z-10 space-y-8">
                <div className="w-12 h-12 bg-white/10 dark:bg-slate-900/10 rounded-xl flex items-center justify-center border border-white/10 dark:border-slate-900/10 mb-4">
                  <Sparkles strokeWidth={1.5} className="w-6 h-6 text-blue-400" />
                </div>
                <div className="space-y-3">
                  <h4 className="text-2xl font-bold leading-tight tracking-tight uppercase">Student <br />Engagement</h4>
                  <p className="text-slate-400 dark:text-slate-500 text-sm font-medium leading-relaxed opacity-90">Review progress and manage course assessments.</p>
                </div>
                <button
                  onClick={() => router.push('/instructor/assignments')}
                  className="w-full py-4 bg-white/10 dark:bg-slate-900/10 hover:bg-white dark:hover:bg-slate-900 text-white dark:text-slate-900 hover:text-slate-900 dark:hover:text-white rounded-xl transition-all font-bold text-[10px] uppercase tracking-widest border border-white/10 dark:border-slate-900/10 flex items-center justify-center gap-3 group/btn"
                >
                  Manage Assignments
                  <ChevronRight strokeWidth={2.5} className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* File Upload Modal */}
      {isUploadingFile && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md">
          <div className="bg-white dark:bg-[#0B0F1A] rounded-[3rem] p-12 max-w-lg w-full shadow-2xl border border-slate-100 dark:border-white/5 relative">
            <button
              onClick={() => setIsUploadingFile(false)}
              className="absolute top-8 right-8 p-3 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            <h3 className="text-3xl font-bold text-slate-900 dark:text-white mb-8">Upload Resource</h3>
            <FileUploadZone
              label="Resource File"
              folder={`courses/${courseId}`}
              onUpload={async (url) => {
                const title = prompt('Enter a title for this resource:', 'New Resource') || 'New Resource'
                const type = url.toLowerCase().endsWith('.pdf') ? 'pdf' : url.toLowerCase().match(/\.(mp4|mov|avi|wmv|webm|mkv|3gp|flv)$/i) ? 'video' : 'link'

                try {
                  const token = localStorage.getItem('instructorToken')
                  await fetch(`/api/instructor/courses/${courseId}/resources`, {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                      url,
                      title,
                      resourceType: type
                    })
                  })
                  fetchResources()
                  setIsUploadingFile(false)
                } catch (err) {
                  console.error('Failed to save resource info:', err)
                  setIsUploadingFile(false)
                }
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
