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
  AlertCircle,
  Link2,
  ChevronRight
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
    <div className="space-y-4">
      <div className="flex items-center justify-between px-2">
        <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] leading-none">{label}</label>
        {tip && <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest opacity-40">{tip}</span>}
      </div>
      {children}
    </div>
  )

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-48 space-y-20 relative overflow-hidden transition-colors duration-700 font-plus-jakarta">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[5%] right-[5%] w-[800px] h-[800px] bg-blue-500/[0.02] rounded-full blur-[140px]"></div>
        <div className="absolute bottom-[5%] left-[5%] w-[600px] h-[600px] bg-purple-500/[0.02] rounded-full blur-[140px]"></div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto space-y-20">
        {/* Header */}
        <div className="cc-glass rounded-[4rem] p-12 lg:p-20 border-none shadow-2xl relative overflow-hidden group bg-white/40 dark:bg-white/[0.01]">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/[0.02] dark:bg-blue-400/[0.01] rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex flex-col md:flex-row items-center gap-12 relative z-10">
            <button
              onClick={() => router.push('/instructor/courses')}
              className="p-5 bg-white/60 dark:bg-white/[0.03] hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-900 rounded-[2rem] transition-all text-slate-400 border border-slate-100 dark:border-white/5 shadow-sm active:scale-90"
            >
              <ArrowLeft strokeWidth={1.5} className="w-7 h-7" />
            </button>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.6)] animate-pulse"></div>
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-[0.4em] leading-none">Initialization Sequence</span>
              </div>
              <h1 className="text-6xl lg:text-7xl font-semibold tracking-tight text-slate-900 dark:text-white leading-none">Create <span className="text-blue-600 dark:text-blue-400">Module</span></h1>
              <p className="text-slate-500 dark:text-slate-400 text-xl font-light leading-relaxed max-w-2xl italic opacity-80">Configure structural identity and digital assets for your new curriculum node.</p>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/[0.05] border border-red-500/10 text-red-600 dark:text-red-400 px-10 py-6 rounded-[2.5rem] backdrop-blur-xl flex items-center gap-6 animate-in slide-in-from-top-4 duration-700 shadow-2xl">
            <AlertCircle strokeWidth={1.5} className="w-8 h-8" />
            <p className="font-semibold tracking-tight text-lg">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-24">
          {/* Section 1: Core Parameters */}
          <div className="cc-glass rounded-[4rem] p-12 lg:p-20 border-none shadow-2xl space-y-16 bg-white/40 dark:bg-white/[0.01]">
            <div className="flex items-center gap-8">
              <div className="w-16 h-16 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2rem] flex items-center justify-center text-2xl font-semibold shadow-2xl border border-white/10 dark:border-black/10 transition-transform hover:rotate-6 duration-700">01</div>
              <div className="space-y-1">
                <h2 className="text-4xl font-semibold text-slate-900 dark:text-white tracking-tight leading-none">Identity</h2>
                <p className="text-slate-500 text-sm font-medium uppercase tracking-widest opacity-60">Core System Metadata</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="md:col-span-2">
                <InputWrapper label="Module Title" tip="Descriptive Registry">
                  <input
                    type="text"
                    required
                    value={courseData.title}
                    onChange={(e) => setCourseData({ ...courseData, title: e.target.value })}
                    className="w-full px-10 py-6 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-xl font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:opacity-20 shadow-inner"
                    placeholder="e.g., Intro to Neural Networks"
                  />
                </InputWrapper>
              </div>

              <InputWrapper label="Category" tip="Logic Group">
                <select
                  value={courseData.category}
                  onChange={(e) => setCourseData({ ...courseData, category: e.target.value })}
                  className="w-full px-10 py-6 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-[15px] font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all appearance-none cursor-pointer shadow-inner pr-16"
                >
                  <option value="coding">Coding & Development</option>
                  <option value="robotics">Robotics Engineering</option>
                  <option value="ai">Artificial Intelligence</option>
                  <option value="general">General Technology</option>
                </select>
              </InputWrapper>

              <InputWrapper label="Age Group" tip="Tier Target">
                <select
                  value={courseData.age_group}
                  onChange={(e) => setCourseData({ ...courseData, age_group: e.target.value })}
                  className="w-full px-10 py-6 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-[15px] font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all appearance-none cursor-pointer shadow-inner"
                >
                  <option value="6-9">Ages 6 - 9 (Early Learner)</option>
                  <option value="10-13">Ages 10 - 13 (Intermediate)</option>
                  <option value="14-17">Ages 14 - 17 (Advanced)</option>
                </select>
              </InputWrapper>

              <InputWrapper label="Difficulty" tip="Mastery Level">
                <div className="flex items-center gap-6 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] p-4 px-10 shadow-inner">
                  <span className="text-xs font-bold text-slate-400">1</span>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    step="1"
                    value={courseData.difficulty_level}
                    onChange={(e) => setCourseData({ ...courseData, difficulty_level: parseInt(e.target.value) })}
                    className="flex-1 h-1.5 bg-slate-100 dark:bg-white/10 rounded-full appearance-none cursor-pointer accent-blue-600"
                  />
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400">Lv.{courseData.difficulty_level}</span>
                </div>
              </InputWrapper>

              <InputWrapper label="Duration (Weeks)" tip="Time Scale">
                <input
                  type="number"
                  min="1"
                  value={courseData.duration_weeks}
                  onChange={(e) => setCourseData({ ...courseData, duration_weeks: parseInt(e.target.value) || 1 })}
                  className="w-full px-10 py-6 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-lg font-bold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner"
                />
              </InputWrapper>
            </div>

            <InputWrapper label="Abstract" tip="Module Summary">
              <textarea
                required
                rows={6}
                value={courseData.description}
                onChange={(e) => setCourseData({ ...courseData, description: e.target.value })}
                className="w-full px-10 py-8 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2.5rem] text-[16px] font-light leading-relaxed outline-none focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:italic shadow-inner resize-none"
                placeholder="Describe the pedagogical path and key deliverables..."
              />
            </InputWrapper>
          </div>

          {/* Section 2: Learning Outcomes */}
          <div className="cc-glass rounded-[4rem] p-12 lg:p-20 border-none shadow-2xl space-y-16 bg-white/40 dark:bg-white/[0.01]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-8">
                <div className="w-16 h-16 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2rem] flex items-center justify-center text-2xl font-semibold shadow-2xl border border-white/10 dark:border-black/10 transition-transform hover:rotate-6 duration-700">02</div>
                <div className="space-y-1">
                  <h2 className="text-4xl font-semibold text-slate-900 dark:text-white tracking-tight leading-none">Outcomes</h2>
                  <p className="text-slate-500 text-sm font-medium uppercase tracking-widest opacity-60">Achievement Markers</p>
                </div>
              </div>
              <button
                type="button"
                onClick={addObjective}
                className="p-5 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-2xl hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-900 transition-all border border-blue-500/10 active:scale-90"
              >
                <Plus strokeWidth={2} className="w-7 h-7" />
              </button>
            </div>

            <div className="space-y-6">
              {courseData.learning_objectives.map((objective, index) => (
                <div key={index} className="flex gap-6 group animate-in slide-in-from-left-6 duration-700">
                  <div className="flex-1 relative">
                    <div className="absolute left-8 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-slate-900 dark:bg-white flex items-center justify-center text-[12px] font-bold text-white dark:text-slate-900 shadow-xl transition-transform group-hover:rotate-6">
                      {index + 1}
                    </div>
                    <input
                      type="text"
                      value={objective}
                      onChange={(e) => updateObjective(index, e.target.value)}
                      className="w-full pl-24 pr-10 py-6 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-[15px] font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:opacity-20 shadow-inner"
                      placeholder="e.g., Master state management protocols"
                    />
                  </div>
                  {courseData.learning_objectives.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeObjective(index)}
                      className="p-6 text-slate-300 hover:text-red-500 hover:bg-red-500/5 rounded-2xl transition-all active:scale-90"
                    >
                      <X strokeWidth={1.5} className="w-8 h-8" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Digital Instruction */}
          <div className="cc-glass rounded-[4rem] p-12 lg:p-20 border-none shadow-2xl space-y-16 bg-white/40 dark:bg-white/[0.01]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-8">
                <div className="w-16 h-16 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2rem] flex items-center justify-center text-2xl font-semibold shadow-2xl border border-white/10 dark:border-black/10 transition-transform hover:rotate-6 duration-700">03</div>
                <div className="space-y-1">
                  <h2 className="text-4xl font-semibold text-slate-900 dark:text-white tracking-tight leading-none">Assets</h2>
                  <p className="text-slate-500 text-sm font-medium uppercase tracking-widest opacity-60">Digital Transmission</p>
                </div>
              </div>
              <button
                type="button"
                onClick={addVideoLink}
                className="p-5 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-2xl hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-900 transition-all border border-blue-500/10 active:scale-90"
              >
                <Plus strokeWidth={2} className="w-7 h-7" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-12">
              {courseData.video_links.map((link, index) => (
                <div key={index} className="group relative bg-white/40 dark:bg-white/[0.01] rounded-[3.5rem] border border-slate-100 dark:border-white/5 overflow-hidden shadow-2xl backdrop-blur-md">
                  <div className="p-10 border-b border-slate-100 dark:border-white/5 flex items-center justify-between bg-white/20">
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 bg-slate-900 dark:bg-white rounded-2xl flex items-center justify-center text-white dark:text-slate-900 transition-transform group-hover:rotate-12 duration-700 shadow-xl">
                        <Link2 strokeWidth={1.5} className="w-6 h-6" />
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-[0.3em]">Asset Node #{index + 1}</h4>
                    </div>
                    {courseData.video_links.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeVideoLink(index)}
                        className="p-4 text-slate-300 hover:text-red-500 transition-all active:scale-90"
                      >
                        <X strokeWidth={1.5} className="w-7 h-7" />
                      </button>
                    )}
                  </div>
                  <div className="p-12 space-y-12">
                    <InputWrapper label="Resource URL (Youtube / Vimeo)">
                      <input
                        type="url"
                        value={link}
                        onChange={(e) => updateVideoLink(index, e.target.value)}
                        className="w-full px-10 py-6 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] font-mono text-sm outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner"
                        placeholder="https://youtube.com/watch?v=..."
                      />
                    </InputWrapper>
                    {link.trim() && (
                      <div className="rounded-[2.5rem] overflow-hidden border border-slate-100 dark:border-white/5 shadow-2xl bg-black/90 animate-in zoom-in-95 duration-1000 relative">
                        <div className="absolute inset-0 bg-blue-500/5 pointer-events-none"></div>
                        <VideoPlayer url={link} title={`Stream Preview ${index + 1}`} className="aspect-video" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Control Bar */}
          <div className="cc-glass rounded-[4rem] p-10 lg:p-16 border-none shadow-2xl flex flex-col md:flex-row items-center justify-between gap-12 sticky bottom-10 z-[70] bg-white/80 dark:bg-[#0B0F1A]/80 backdrop-blur-3xl border border-white/10">
            <div className="flex items-center gap-10">
              <div className="hidden sm:flex flex-col space-y-2">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] leading-none mb-1 opacity-60">System Status</p>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>
                  <span className="text-[14px] font-semibold text-slate-900 dark:text-white uppercase tracking-widest">Awaiting Commit</span>
                </div>
              </div>
              <div className="w-px h-12 bg-slate-100 dark:bg-white/10 hidden sm:block"></div>
              <div className="flex items-center gap-4 text-slate-400 dark:text-slate-500">
                <Info strokeWidth={1.5} className="w-5 h-5 opacity-60" />
                <p className="text-[13px] italic font-light">Temporal cache active...</p>
              </div>
            </div>

            <div className="flex items-center gap-6 w-full md:w-auto">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex-1 md:flex-none px-12 py-6 bg-slate-50 dark:bg-white/[0.03] text-slate-500 dark:text-slate-400 rounded-[2rem] hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-900 transition-all font-bold text-[11px] uppercase tracking-[0.3em] active:scale-95 shadow-sm"
              >
                Discard
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 md:flex-none px-16 py-6 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2rem] hover:scale-[1.02] shadow-2xl disabled:opacity-50 transition-all font-bold text-[11px] uppercase tracking-[0.3em] flex items-center justify-center gap-4 active:scale-95 group"
              >
                {isLoading ? 'Syncing...' : 'Commit Node'}
                <Save strokeWidth={2} className="w-5 h-5 group-hover:rotate-12 transition-transform duration-500" />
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
