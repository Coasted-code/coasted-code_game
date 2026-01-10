'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Plus,
  X,
  Play,
  Eye,
  ArrowLeft,
  Save,
  Sparkles,
  Layout,
  Info,
  Target,
  BookOpen,
  Clock,
  Users,
  Activity,
  Layers,
  CheckCircle2,
  AlertCircle
} from 'lucide-react'
import VideoPlayer from '@/lib/video-player'

export default function NewCoursePage() {
  const [courseData, setCourseData] = useState({
    title: '',
    description: '',
    age_group: '6-9',
    difficulty_level: 1,
    category: 'coding',
    learning_objectives: [''],
    video_links: [''],
    prerequisites: [''],
    duration_weeks: 4,
    max_students: 20,
    is_published: true,
    course_image: '',
    tags: ['']
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [mounted, setMounted] = useState(false)
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
  }, [])

  const addObjective = () => setCourseData({ ...courseData, learning_objectives: [...courseData.learning_objectives, ''] })
  const updateObjective = (index: number, value: string) => {
    const objectives = [...courseData.learning_objectives]
    objectives[index] = value
    setCourseData({ ...courseData, learning_objectives: objectives })
  }
  const removeObjective = (index: number) => setCourseData({ ...courseData, learning_objectives: courseData.learning_objectives.filter((_, i) => i !== index) })

  const addVideoLink = () => setCourseData({ ...courseData, video_links: [...courseData.video_links, ''] })
  const updateVideoLink = (index: number, value: string) => {
    const videoLinks = [...courseData.video_links]
    videoLinks[index] = value
    setCourseData({ ...courseData, video_links: videoLinks })
  }
  const removeVideoLink = (index: number) => setCourseData({ ...courseData, video_links: courseData.video_links.filter((_, i) => i !== index) })

  const addPrerequisite = () => setCourseData({ ...courseData, prerequisites: [...courseData.prerequisites, ''] })
  const updatePrerequisite = (index: number, value: string) => {
    const prerequisites = [...courseData.prerequisites]
    prerequisites[index] = value
    setCourseData({ ...courseData, prerequisites: prerequisites })
  }
  const removePrerequisite = (index: number) => setCourseData({ ...courseData, prerequisites: courseData.prerequisites.filter((_, i) => i !== index) })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const instructorData = localStorage.getItem('instructorData')
      if (!instructorData) throw new Error('Authentication session expired. Please sign in.')
      const { id: instructorId } = JSON.parse(instructorData)

      const response = await fetch('/api/instructor/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...courseData, instructor_id: instructorId })
      })

      const data = await response.json()
      if (data.success) {
        router.push('/instructor/courses')
      } else {
        setError(data.message || 'Failed to initialize course module.')
      }
    } catch (err: any) {
      setError(err.message || 'A transmission error occurred.')
    } finally {
      setIsLoading(false)
    }
  }

  if (!mounted) return null

  const InputWrapper = ({ label, children, tip }: { label: string, children: React.ReactNode, tip?: string }) => (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">{label}</label>
        {tip && <span className="text-[10px] text-slate-400 font-medium italic opacity-60">{tip}</span>}
      </div>
      {children}
    </div>
  )

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-24 space-y-12 relative overflow-hidden transition-colors duration-500 font-plus-jakarta">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[10%] right-[10%] w-[500px] h-[500px] bg-blue-500/[0.03] rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[10%] left-[10%] w-[400px] h-[400px] bg-indigo-500/[0.03] rounded-full blur-[100px]"></div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto space-y-12">
        {/* Header */}
        <div className="cc-glass rounded-[3rem] p-10 lg:p-16 border shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-500/[0.05] dark:bg-blue-400/[0.02] rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
            <button
              onClick={() => router.push('/instructor/courses')}
              className="p-4 bg-white/50 dark:bg-white/[0.03] hover:bg-white dark:hover:bg-white/[0.08] rounded-[1.5rem] transition-all text-slate-400 hover:text-blue-500 border border-slate-200 dark:border-white/10 shadow-sm group"
            >
              <ArrowLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
            </button>
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em]">New Module Initialization</span>
              </div>
              <h1 className="text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">Create <span className="text-blue-600 dark:text-blue-400">Course</span></h1>
              <p className="text-slate-500 dark:text-slate-400 text-lg font-light mt-2 max-w-xl">Configure structural identity and digital assets for your new curriculum module.</p>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/[0.08] border border-red-500/20 text-red-600 dark:text-red-400 px-8 py-5 rounded-[2rem] backdrop-blur-md flex items-center gap-4 animate-in slide-in-from-top-4 duration-500">
            <AlertCircle className="w-6 h-6" />
            <p className="font-semibold tracking-tight">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-16">
          {/* Section 1: Core Parameters */}
          <div className="cc-glass rounded-[3.5rem] p-12 lg:p-16 border shadow-2xl space-y-12">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-[1.5rem] flex items-center justify-center text-xl font-bold shadow-xl shadow-blue-900/40 ring-1 ring-white/20">01</div>
              <div>
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Identity & Logistics</h2>
                <p className="text-slate-500 text-sm font-medium">Define the core metadata for this module.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="md:col-span-2">
                <InputWrapper label="Module Title" tip="Professional & descriptive">
                  <input
                    type="text"
                    required
                    value={courseData.title}
                    onChange={(e) => setCourseData({ ...courseData, title: e.target.value })}
                    className="cc-input w-full px-8 py-5 bg-white/50 dark:bg-[#0B0F1A]/50 border-slate-200 dark:border-white/10 rounded-2xl text-lg font-medium"
                    placeholder="e.g., Introduction to Neural Networks"
                  />
                </InputWrapper>
              </div>

              <InputWrapper label="Course Category" tip="System classification">
                <select
                  value={courseData.category}
                  onChange={(e) => setCourseData({ ...courseData, category: e.target.value })}
                  className="cc-input w-full px-8 py-5 bg-white/50 dark:bg-[#0B0F1A]/50 border-slate-200 dark:border-white/10 rounded-2xl appearance-none cursor-pointer font-medium"
                >
                  <option value="coding">Coding & Development</option>
                  <option value="robotics">Robotics Engineering</option>
                  <option value="ai">Artificial Intelligence</option>
                  <option value="general">General Technology</option>
                </select>
              </InputWrapper>

              <InputWrapper label="Age Group" tip="Target demographic">
                <select
                  value={courseData.age_group}
                  onChange={(e) => setCourseData({ ...courseData, age_group: e.target.value })}
                  className="cc-input w-full px-8 py-5 bg-white/50 dark:bg-[#0B0F1A]/50 border-slate-200 dark:border-white/10 rounded-2xl appearance-none cursor-pointer font-medium"
                >
                  <option value="6-9">Ages 6 - 9 (Early Learner)</option>
                  <option value="10-13">Ages 10 - 13 (Intermediate)</option>
                  <option value="14-17">Ages 14 - 17 (Advanced)</option>
                </select>
              </InputWrapper>

              <InputWrapper label="Difficulty Level" tip="Mastery depth">
                <div className="flex items-center gap-4 bg-white/50 dark:bg-[#0B0F1A]/50 border border-slate-200 dark:border-white/10 rounded-2xl p-2 px-6">
                  <span className="text-sm font-bold text-slate-400">1</span>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    step="1"
                    value={courseData.difficulty_level}
                    onChange={(e) => setCourseData({ ...courseData, difficulty_level: parseInt(e.target.value) })}
                    className="flex-1 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full appearance-none cursor-pointer accent-blue-600"
                  />
                  <span className="text-sm font-bold text-blue-600 dark:text-blue-400">Lv.{courseData.difficulty_level}</span>
                </div>
              </InputWrapper>

              <InputWrapper label="Duration (Weeks)" tip="Instructional cycle">
                <input
                  type="number"
                  min="1"
                  value={courseData.duration_weeks}
                  onChange={(e) => setCourseData({ ...courseData, duration_weeks: parseInt(e.target.value) || 1 })}
                  className="cc-input w-full px-8 py-5 bg-white/50 dark:bg-[#0B0F1A]/50 border-slate-200 dark:border-white/10 rounded-2xl font-bold"
                />
              </InputWrapper>
            </div>

            <InputWrapper label="Module Abstract" tip="High-level description">
              <textarea
                required
                rows={5}
                value={courseData.description}
                onChange={(e) => setCourseData({ ...courseData, description: e.target.value })}
                className="cc-input w-full px-8 py-5 bg-white/50 dark:bg-[#0B0F1A]/50 border-slate-200 dark:border-white/10 rounded-3xl resize-none font-light leading-relaxed text-base"
                placeholder="Describe the learning path and key takeaways of this module..."
              />
            </InputWrapper>
          </div>

          {/* Section 2: Learning Outcomes */}
          <div className="cc-glass rounded-[3.5rem] p-12 lg:p-16 border shadow-2xl space-y-12">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 bg-gradient-to-br from-emerald-600 to-teal-600 text-white rounded-[1.5rem] flex items-center justify-center text-xl font-bold shadow-xl shadow-emerald-900/40 ring-1 ring-white/20">02</div>
                <div>
                  <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Learning Outcomes</h2>
                  <p className="text-slate-500 text-sm font-medium">Define verifiable achievement markers.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={addObjective}
                className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl hover:bg-emerald-500/20 transition-all border border-emerald-500/20"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {courseData.learning_objectives.map((objective, index) => (
                <div key={index} className="flex gap-4 group animate-in slide-in-from-left-4 duration-300">
                  <div className="flex-1 relative">
                    <div className="absolute left-6 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/5 flex items-center justify-center text-[11px] font-bold text-slate-400 border border-slate-200 dark:border-white/5">
                      {index + 1}
                    </div>
                    <input
                      type="text"
                      value={objective}
                      onChange={(e) => updateObjective(index, e.target.value)}
                      className="cc-input w-full pl-20 pr-8 py-5 bg-white/50 dark:bg-[#0B0F1A]/50 border-slate-200 dark:border-white/10 rounded-2xl font-medium"
                      placeholder="e.g., Master the fundamentals of state management"
                    />
                  </div>
                  {courseData.learning_objectives.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeObjective(index)}
                      className="p-5 text-slate-300 hover:text-red-500 hover:bg-red-500/5 rounded-2xl transition-all"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Digital Instruction (Videos) */}
          <div className="cc-glass rounded-[3.5rem] p-12 lg:p-16 border shadow-2xl space-y-12">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 bg-gradient-to-br from-purple-600 to-indigo-600 text-white rounded-[1.5rem] flex items-center justify-center text-xl font-bold shadow-xl shadow-purple-900/40 ring-1 ring-white/20">03</div>
                <div>
                  <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Instructional Assets</h2>
                  <p className="text-slate-500 text-sm font-medium">Embed digital instruction and video streams.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={addVideoLink}
                className="p-3 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-xl hover:bg-purple-500/20 transition-all border border-purple-500/20"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-10">
              {courseData.video_links.map((link, index) => (
                <div key={index} className="group relative bg-white/40 dark:bg-[#0B0F1A]/30 rounded-[2.5rem] border border-slate-200 dark:border-white/10 overflow-hidden shadow-inner">
                  <div className="p-8 border-b border-slate-100 dark:border-white/[0.05] flex items-center justify-between bg-white/20">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-purple-500/10 rounded-lg">
                        <Play className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-widest">Asset #{index + 1}</h4>
                    </div>
                    {courseData.video_links.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeVideoLink(index)}
                        className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                  <div className="p-10 space-y-8">
                    <InputWrapper label="Transmission URL (Youtube/Vimeo)">
                      <input
                        type="url"
                        value={link}
                        onChange={(e) => updateVideoLink(index, e.target.value)}
                        className="cc-input w-full px-8 py-5 bg-white dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl font-mono text-xs"
                        placeholder="https://youtube.com/watch?v=..."
                      />
                    </InputWrapper>
                    {link.trim() && (
                      <div className="rounded-3xl overflow-hidden border border-slate-200 dark:border-white/10 shadow-2xl bg-black animate-in zoom-in-95 duration-500">
                        <VideoPlayer url={link} title={`Stream Preview ${index + 1}`} className="aspect-video" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Control Bar */}
          <div className="cc-glass rounded-[3rem] p-10 lg:p-12 border shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8 sticky bottom-8 z-[70]">
            <div className="flex items-center gap-6">
              <div className="hidden sm:flex flex-col">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Status</p>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                  <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Awaiting Commit</span>
                </div>
              </div>
              <div className="w-px h-10 bg-slate-200 dark:bg-white/10 hidden sm:block"></div>
              <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500">
                <Info className="w-4 h-4" />
                <p className="text-xs italic font-medium">Auto-saving locally...</p>
              </div>
            </div>

            <div className="flex items-center gap-4 w-full md:w-auto">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex-1 md:flex-none px-10 py-5 bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-slate-300 rounded-[1.5rem] hover:bg-slate-200 dark:hover:bg-white/[0.1] transition-all font-bold text-sm uppercase tracking-widest"
              >
                Discard
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 md:flex-none px-12 py-5 bg-blue-600 text-white rounded-[1.5rem] hover:bg-blue-500 shadow-xl shadow-blue-900/40 disabled:opacity-50 transition-all font-bold text-sm uppercase tracking-widest flex items-center justify-center gap-3 active:scale-95 translate-y-[-2px] hover:translate-y-[-4px]"
              >
                {isLoading ? 'Syncing...' : 'Commit Module'}
                <Save className="w-5 h-5" />
              </button>
            </div>
          </div>
        </form>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob { animation: blob 20s infinite; }
      `}</style>
    </div>
  )
}
