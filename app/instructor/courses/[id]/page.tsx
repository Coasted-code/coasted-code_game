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
  const [editStatus, setEditStatus] = useState<'idle' | 'syncing'>('idle')
  const [editData, setEditData] = useState({
    title: '',
    description: '',
    age_group: '',
    difficulty_level: 1,
    category: '',
    learning_objectives: [''],
    video_links: [''],
    duration_weeks: 8
  })
  const [selectedVideoIndex, setSelectedVideoIndex] = useState(0)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    if (courseId) {
      fetchCourseDetails()
      fetchResources()
    }
  }, [courseId])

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
        setCourse(data.course)
        setEditData({
          title: data.course.title || '',
          description: data.course.description || '',
          age_group: data.course.age_group || '6-9',
          difficulty_level: data.course.difficulty_level || 1,
          category: data.course.category || 'coding',
          learning_objectives: data.course.learning_objectives || [''],
          video_links: data.course.video_links || [''],
          duration_weeks: data.course.duration_weeks || 8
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

  if (!mounted) return null

  if (loading) {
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

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-40 space-y-20 relative overflow-hidden transition-colors duration-700 font-plus-jakarta">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[5%] right-[5%] w-[800px] h-[800px] bg-blue-500/[0.02] rounded-full blur-[140px]"></div>
        <div className="absolute bottom-[5%] left-[5%] w-[600px] h-[600px] bg-purple-500/[0.02] rounded-full blur-[140px]"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto space-y-20">
        {/* Header Section */}
        <div className="cc-glass rounded-[4rem] p-12 lg:p-20 border-none shadow-2xl relative overflow-hidden group bg-white/40 dark:bg-white/[0.01]">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/[0.02] dark:bg-blue-400/[0.01] rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-16 relative z-10">
            <div className="flex items-center gap-12">
              <button
                onClick={() => router.push('/instructor/courses')}
                className="p-5 bg-white/60 dark:bg-white/[0.03] hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-900 rounded-[2rem] transition-all text-slate-400 border border-slate-100 dark:border-white/5 shadow-sm active:scale-90"
              >
                <ArrowLeft strokeWidth={1.5} className="w-7 h-7" />
              </button>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.6)] animate-pulse"></div>
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-[0.4em] leading-none">Course ID: {course.id.slice(0, 8)}</span>
                </div>
                <h1 className="text-6xl lg:text-7xl font-semibold tracking-tight text-slate-900 dark:text-white leading-none uppercase tracking-tight">
                  {isEditing ? 'Edit Course' : course.title}
                </h1>
                <p className="text-slate-500 dark:text-slate-400 text-2xl font-light leading-relaxed max-w-2xl italic opacity-80">
                  {isEditing ? 'Update your course details and resources.' : 'Manage your course materials and student progress.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              {!isEditing ? (
                <>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="cc-btn-primary px-12 py-6 rounded-[2.5rem] flex items-center gap-6 shadow-2xl active:scale-95 text-[11px] font-bold uppercase tracking-[0.3em] transition-all"
                  >
                    <Edit3 strokeWidth={2} className="w-5 h-5 group-hover:rotate-12 transition-transform duration-500" />
                    <span>Edit Course</span>
                  </button>
                  <button
                    onClick={handleDelete}
                    className="p-6 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/10 rounded-[2rem] transition-all shadow-xl active:scale-90"
                  >
                    <Trash2 strokeWidth={1.5} className="w-7 h-7" />
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-10 py-6 text-slate-400 hover:text-slate-900 dark:hover:text-white font-bold text-[11px] uppercase tracking-[0.3em] transition-all active:scale-95"
                  >
                    Discard
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={editStatus === 'syncing'}
                    className="cc-btn-primary px-14 py-6 rounded-[2.5rem] flex items-center gap-6 shadow-2xl active:scale-95 disabled:opacity-50 text-[11px] font-bold uppercase tracking-[0.3em] transition-all"
                  >
                    <span>{editStatus === 'syncing' ? 'Saving...' : 'Save Changes'}</span>
                    <Save strokeWidth={2} className="w-5 h-5 group-hover:rotate-12 transition-transform duration-500" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Main Workspace */}
          <div className="lg:col-span-8 space-y-16">
            {!isEditing ? (
              <>
                {/* Media Hub */}
                <div className="cc-glass rounded-[4.5rem] border-none shadow-2xl overflow-hidden group bg-white/40 dark:bg-white/[0.01]">
                  <div className="p-12 border-b border-slate-100 dark:border-white/[0.03] flex items-center justify-between backdrop-blur-md">
                    <div className="flex items-center gap-6">
                      <div className="w-14 h-14 bg-blue-600 rounded-[1.75rem] flex items-center justify-center text-white shadow-2xl transition-transform group-hover:rotate-12 duration-700">
                        <Play strokeWidth={1.5} className="w-7 h-7" />
                      </div>
                      <div>
                        <h3 className="text-3xl font-semibold text-slate-900 dark:text-white tracking-tight uppercase leading-none">Course Video</h3>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2 opacity-60">Primary Video</p>
                      </div>
                    </div>
                    {course.video_links && course.video_links.length > 0 && (
                      <div className="flex items-center gap-3 px-4 py-1.5 bg-blue-500/5 rounded-full border border-blue-500/10">
                        <Monitor strokeWidth={2} className="w-3.5 h-3.5 text-blue-500" />
                        <span className="text-[9px] font-bold text-blue-600 uppercase tracking-widest leading-none">High Fidelity</span>
                      </div>
                    )}
                  </div>
                  <div className="aspect-video relative bg-slate-950/20 backdrop-blur-3xl overflow-hidden group/player">
                    {course.video_links && course.video_links.length > 0 ? (
                      <>
                        <VideoPlayer
                          url={course.video_links[selectedVideoIndex] || course.video_links[0]}
                          title={course.title}
                          className="w-full h-full"
                        />
                        {course.video_links.length > 1 && (
                          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-3 p-3 bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 opacity-0 group-hover/player:opacity-100 transition-all duration-500 translate-y-4 group-hover/player:translate-y-0 shadow-2xl z-20">
                            {course.video_links.map((_, idx) => (
                              <button
                                key={idx}
                                onClick={() => setSelectedVideoIndex(idx)}
                                className={`w-3.5 h-3.5 rounded-full transition-all border-2 ${selectedVideoIndex === idx
                                  ? 'bg-blue-500 border-white scale-110'
                                  : 'bg-white/20 border-transparent hover:bg-white/40'}`}
                                title={`Module ${idx + 1}`}
                              />
                            ))}
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600 p-16 text-center space-y-8">
                        <Video strokeWidth={1} className="w-24 h-24 mb-6 opacity-10" />
                        <div className="space-y-4">
                          <p className="text-2xl font-light italic opacity-40 uppercase tracking-widest">No videos available.</p>
                          <p className="text-sm font-medium opacity-20 uppercase tracking-[0.3em]">Upload a video to get started</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Course Resources Section - NEW */}
                <div className="cc-glass rounded-[4.5rem] p-12 lg:p-20 border-none shadow-2xl bg-white/40 dark:bg-white/[0.01]">
                  <div className="flex items-center justify-between mb-16">
                    <div className="flex items-center gap-8">
                      <div className="w-16 h-16 bg-slate-100 dark:bg-white/5 rounded-2xl flex items-center justify-center border border-slate-200/50 dark:border-white/5 shadow-inner">
                        <FileText strokeWidth={1.5} className="w-8 h-8 text-slate-400" />
                      </div>
                      <div>
                        <h3 className="text-4xl font-semibold text-slate-900 dark:text-white tracking-tight uppercase leading-none">Resources</h3>
                        <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.4em] mt-3 opacity-60">Course Materials</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setIsUploadingFile(true)}
                      className="px-8 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-bold text-[10px] uppercase tracking-widest hover:scale-105 transition-all"
                    >
                      Add File
                    </button>
                  </div>

                  {/* Placeholder for resources list if we had API fetching fully integrated here. 
                      Since this is a client page component, we would ideally fetch the resources 
                      via useEffect using the new API we created. For now, we show the UI structure. */}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {fetchingResources ? (
                      [1, 2].map(i => (
                        <div key={i} className="h-24 bg-slate-50/50 dark:bg-white/[0.01] rounded-[2rem] animate-pulse border border-slate-100 dark:border-white/5"></div>
                      ))
                    ) : resources.length > 0 ? (
                      resources.map((res) => (
                        <div key={res.id} className="p-8 bg-white/60 dark:bg-white/[0.02] rounded-[3rem] border border-slate-100 dark:border-white/5 flex items-center justify-between group hover:border-blue-500/20 transition-all shadow-sm">
                          <div className="flex items-center gap-6 overflow-hidden">
                            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 shrink-0">
                              {res.resource_type === 'video' ? <Video className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
                            </div>
                            <div className="overflow-hidden">
                              <h4 className="font-bold text-slate-900 dark:text-white truncate" title={res.title}>{res.title}</h4>
                              <p className="text-[10px] text-slate-500 uppercase tracking-wider mt-1 font-bold">
                                {res.resource_type} • {new Date(res.created_at).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <a
                              href={res.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-3 bg-slate-100 dark:bg-white/5 hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-900 rounded-xl transition-all"
                            >
                              <Eye className="w-4 h-4" />
                            </a>
                            <button
                              onClick={() => handleDeleteResource(res.id)}
                              className="p-3 bg-red-50 dark:bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="col-span-full py-12 text-center bg-slate-50/50 dark:bg-white/[0.01] rounded-[3rem] border border-dashed border-slate-200 dark:border-white/10">
                        <p className="text-slate-400 font-medium italic">No additional resources uploaded yet.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Description & Abstract */}
                <div className="cc-glass rounded-[4.5rem] p-12 lg:p-20 border-none shadow-2xl relative overflow-hidden bg-white/40 dark:bg-white/[0.01]">
                  <div className="absolute top-0 right-0 p-16 lg:p-24 opacity-[0.02] pointer-events-none group-hover:scale-110 transition-transform duration-[3s]">
                    <FileText strokeWidth={0.5} className="w-80 h-80" />
                  </div>
                  <div className="flex items-center gap-8 mb-16">
                    <div className="w-16 h-16 bg-slate-100 dark:bg-white/5 rounded-2xl flex items-center justify-center border border-slate-200/50 dark:border-white/5 shadow-inner">
                      <ShieldCheck strokeWidth={1.5} className="w-8 h-8 text-slate-400" />
                    </div>
                    <h3 className="text-4xl font-semibold text-slate-900 dark:text-white tracking-tight uppercase leading-none">Description</h3>
                  </div>
                  <div className="prose prose-slate dark:prose-invert max-w-none">
                    <p className="text-slate-600 dark:text-slate-400 font-light text-2xl leading-relaxed whitespace-pre-wrap italic opacity-90">
                      {course.description || 'No description provided.'}
                    </p>
                  </div>
                </div>

                {/* Outcomes Array */}
                <div className="cc-glass rounded-[4.5rem] p-12 lg:p-20 border-none shadow-2xl bg-white/40 dark:bg-white/[0.01]">
                  <div className="flex items-center gap-8 mb-16">
                    <div className="w-16 h-16 bg-slate-100 dark:bg-white/5 rounded-2xl flex items-center justify-center border border-slate-200/50 dark:border-white/5 shadow-inner">
                      <Target strokeWidth={1.5} className="w-8 h-8 text-slate-400" />
                    </div>
                    <div>
                      <h3 className="text-4xl font-semibold text-slate-900 dark:text-white tracking-tight uppercase leading-none">Learning Objectives</h3>
                      <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.4em] mt-3 opacity-60">Course Goals</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {course.learning_objectives?.map((objective: string, index: number) => (
                      <div key={index} className="flex flex-col gap-8 p-10 bg-white/60 dark:bg-white/[0.02] rounded-[3rem] border border-slate-100 dark:border-white/5 group hover:border-emerald-500/20 transition-all duration-700 shadow-inner hover:scale-[1.02]">
                        <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center border border-emerald-500/10 group-hover:scale-110 group-hover:rotate-6 transition-all duration-700">
                          <CheckCircle2 strokeWidth={2} className="w-6 h-6 text-emerald-500" />
                        </div>
                        <span className="text-slate-700 dark:text-slate-300 font-medium text-lg leading-relaxed">{objective}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="cc-glass rounded-[4.5rem] p-12 lg:p-20 border-none shadow-2xl space-y-20 bg-white/40 dark:bg-white/[0.01] animate-in slide-in-from-bottom-8 duration-700">
                <div className="flex items-center gap-8">
                  <div className="w-16 h-16 bg-blue-600 rounded-[1.75rem] flex items-center justify-center text-white shadow-[0_20px_50px_rgba(37,99,235,0.4)] animate-pulse">
                    <Settings strokeWidth={1.5} className="w-8 h-8 rotate-45" />
                  </div>
                  <div>
                    <h3 className="text-4xl font-semibold text-slate-900 dark:text-white tracking-tight uppercase leading-none">Edit Course Settings</h3>
                    <p className="text-blue-500 text-[10px] font-bold uppercase tracking-[0.4em] mt-3 opacity-80">Update the information below</p>
                  </div>
                </div>

                <div className="space-y-16">
                  <InputWrapper label="Course Title" tip="Public Label">
                    <input
                      type="text"
                      value={editData.title}
                      onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                      className="w-full px-12 py-8 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2.5rem] text-3xl font-semibold outline-none focus:ring-4 focus:ring-blue-500/10 transition-all shadow-inner"
                      placeholder="e.g. Masterclass Final..."
                    />
                  </InputWrapper>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <InputWrapper label="Age Group" tip="Target Age Group">
                      <select
                        value={editData.age_group}
                        onChange={(e) => setEditData({ ...editData, age_group: e.target.value })}
                        className="w-full px-12 py-7 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-xl font-semibold outline-none focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none cursor-pointer"
                      >
                        <option value="6-9">Ages 6 - 9</option>
                        <option value="10-13">Ages 10 - 13</option>
                        <option value="14-17">Ages 14 - 17</option>
                      </select>
                    </InputWrapper>
                    <InputWrapper label="Difficulty Level" tip="Task Level">
                      <input
                        type="number"
                        min="1" max="5"
                        value={editData.difficulty_level}
                        onChange={(e) => setEditData({ ...editData, difficulty_level: parseInt(e.target.value) })}
                        className="w-full px-12 py-7 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-xl font-semibold outline-none focus:ring-4 focus:ring-blue-500/10 transition-all shadow-inner"
                      />
                    </InputWrapper>
                  </div>

                  <InputWrapper label="Course Description" tip="Contextual Metadata">
                    <textarea
                      rows={8}
                      value={editData.description}
                      onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                      className="w-full px-12 py-10 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[4rem] text-xl font-light leading-relaxed outline-none focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:italic shadow-inner resize-none opacity-80"
                      placeholder="Enter course description here..."
                    />
                  </InputWrapper>
                </div>
              </div>
            )}
          </div>

          {/* Quick Stats */}
          <div className="cc-glass rounded-[4rem] p-12 border-none shadow-2xl relative overflow-hidden bg-white/40 dark:bg-white/[0.01]">
            <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/[0.02] rounded-full blur-[80px] -translate-y-16 translate-x-16"></div>
            <h3 className="text-2xl font-semibold text-slate-900 dark:text-white mb-12 flex items-center gap-5 uppercase tracking-tight">
              <BarChart3 strokeWidth={1.5} className="w-7 h-7 text-blue-500" />
              Quick Stats
            </h3>

            <div className="space-y-12">
              {[
                { label: 'Students', value: `${course._count?.student_enrollments || 0} Learners`, icon: Users, accent: 'blue' },
                { label: 'Complexity', value: `Level ${course.difficulty_level}`, icon: Target, accent: 'purple' },
                { label: 'Duration', value: `${course.duration_weeks} Weeks`, icon: Clock, accent: 'emerald' },
                { label: 'Quality Index', value: '4.9 Star', icon: Star, accent: 'amber' }
              ].map((stat, i) => (
                <div key={i} className="flex items-center gap-8 group">
                  <div className={`w-16 h-16 bg-white dark:bg-white/[0.05] rounded-[1.5rem] flex items-center justify-center border border-slate-100 dark:border-white/5 shadow-inner transition-transform group-hover:rotate-12 duration-700`}>
                    <stat.icon strokeWidth={1.5} className={`w-7 h-7 text-slate-400 group-hover:text-blue-500 transition-colors duration-500`} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] mb-2 leading-none opacity-60">{stat.label}</p>
                    <p className="text-2xl font-semibold text-slate-900 dark:text-white leading-none tracking-tight uppercase leading-none">{stat.value}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-16 pt-12 border-t border-slate-100 dark:border-white/[0.03] space-y-6">
              <button className="w-full py-6 bg-slate-100 dark:bg-white/[0.03] hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-900 rounded-[2rem] border border-slate-200 dark:border-white/10 transition-all font-bold text-[10px] uppercase tracking-[0.3em] shadow-sm transform group">
                Course Report <ArrowRight strokeWidth={2} className="inline w-3.5 h-3.5 ml-2 group-hover:translate-x-1 transition-transform" />
              </button>
              <div className="flex items-center justify-center gap-3 text-[10px] text-slate-400 font-bold uppercase tracking-[0.5em] opacity-40">
                <ShieldCheck strokeWidth={2.5} className="w-4 h-4 text-emerald-500" />
                Verified Course
              </div>
            </div>
          </div>

          {/* Engagement Tactical */}
          <div className="cc-glass rounded-[4.5rem] p-12 bg-slate-900 dark:bg-white border-none text-white dark:text-slate-900 shadow-[0_50px_100px_rgba(0,0,0,0.5)] relative overflow-hidden group">
            <div className="absolute inset-0 bg-blue-500/[0.05] pointer-events-none group-hover:scale-150 transition-transform duration-[5s]"></div>
            <div className="relative z-10 space-y-10">
              <div className="w-16 h-16 bg-white/10 dark:bg-slate-900/10 rounded-2xl flex items-center justify-center border border-white/10 dark:border-slate-900/10 shadow-2xl">
                <Sparkles strokeWidth={1} className="w-8 h-8 text-blue-400 animate-pulse" />
              </div>
              <div className="space-y-4">
                <h4 className="text-4xl font-semibold leading-tight tracking-tight uppercase tracking-tight">Student <br />Engagement</h4>
                <p className="text-slate-400 dark:text-slate-600 text-lg font-light leading-relaxed italic opacity-80">Track student progress and assignments for this course.</p>
              </div>
              <button
                onClick={() => router.push('/instructor/assignments')}
                className="w-full py-7 bg-white/5 dark:bg-slate-900/5 hover:bg-white dark:hover:bg-slate-900 text-white dark:text-slate-900 hover:text-slate-900 dark:hover:text-white backdrop-blur-md rounded-[2rem] transition-all font-bold text-[11px] uppercase tracking-[0.4em] border border-white/10 dark:border-slate-900/10 active:scale-95 flex items-center justify-center gap-4 group/btn"
              >
                View Assignments
                <ChevronRight strokeWidth={2.5} className="w-4 h-4 group-hover/btn:translate-x-2 transition-transform duration-500" />
              </button>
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
                const type = url.toLowerCase().endsWith('.pdf') ? 'pdf' : url.toLowerCase().match(/\.(mp4|mov|avi|wmv)$/) ? 'video' : 'link'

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
