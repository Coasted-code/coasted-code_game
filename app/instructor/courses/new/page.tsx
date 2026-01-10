'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, X, Play, Eye, ArrowLeft, Save, Sparkles, Layout, Info } from 'lucide-react'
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

  const addTag = () => setCourseData({ ...courseData, tags: [...courseData.tags, ''] })
  const updateTag = (index: number, value: string) => {
    const tags = [...courseData.tags]
    tags[index] = value
    setCourseData({ ...courseData, tags: tags })
  }
  const removeTag = (index: number) => setCourseData({ ...courseData, tags: courseData.tags.filter((_, i) => i !== index) })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const instructorData = localStorage.getItem('instructorData')
      if (!instructorData) {
        throw new Error('Please log in again')
      }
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
        setError(data.message || 'Failed to create course')
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-gray-900 dark:text-slate-100 p-8 lg:p-12 space-y-12 relative overflow-hidden transition-colors duration-500">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 dark:bg-blue-500/20 rounded-full blur-3xl animate-blob"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/10 dark:bg-purple-500/20 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto space-y-12">
        {/* Header */}
        <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-10 border border-gray-200 dark:border-white/10 relative overflow-hidden shadow-2xl transition-all">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
            <button
              onClick={() => router.push('/instructor/courses')}
              className="p-3 hover:bg-gray-100 dark:hover:bg-white/10 rounded-2xl transition-all text-gray-500 dark:text-slate-400 group border border-gray-200 dark:border-white/5"
            >
              <ArrowLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
            </button>
            <div>
              <h1 className="text-4xl lg:text-5xl font-light tracking-tight text-gray-900 dark:text-white">Initialize Digital Module</h1>
              <p className="text-gray-500 dark:text-slate-400 text-lg font-light mt-1">Configure pedagogical parameters for local deployment.</p>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-200 px-6 py-4 rounded-[1.5rem] backdrop-blur-sm flex items-center gap-3">
            <Info className="w-5 h-5" />
            <p className="font-medium">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-12 pb-24">
          {/* Section 1: Core Logistics */}
          <div className="bg-white/80 dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] p-10 lg:p-12 border border-gray-200 dark:border-white/10 shadow-xl space-y-10">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-600 dark:bg-blue-500 text-white rounded-[1.25rem] flex items-center justify-center font-bold shadow-lg shadow-blue-900/20">1</div>
              <h2 className="text-2xl font-light text-gray-900 dark:text-white">Core Protocol Identity</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="md:col-span-2 space-y-3">
                <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Module Title</label>
                <input
                  type="text"
                  required
                  value={courseData.title}
                  onChange={(e) => setCourseData({ ...courseData, title: e.target.value })}
                  className="w-full px-6 py-5 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 transition-all font-light"
                  placeholder="e.g., Quantum Mechanics for Biological Entities"
                />
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Demographic Focus</label>
                <div className="relative">
                  <select
                    value={courseData.age_group}
                    onChange={(e) => setCourseData({ ...courseData, age_group: e.target.value })}
                    className="w-full px-6 py-5 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white transition-all appearance-none cursor-pointer font-light"
                  >
                    <option value="6-9">Ages 6-9 (Early Elementary)</option>
                    <option value="10-13">Ages 10-13 (Middle School)</option>
                    <option value="14-17">Ages 14-17 (High School)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Complexity Gradient</label>
                <select
                  value={courseData.difficulty_level}
                  onChange={(e) => setCourseData({ ...courseData, difficulty_level: parseInt(e.target.value) })}
                  className="w-full px-6 py-5 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white transition-all appearance-none cursor-pointer font-light"
                >
                  <option value={1}>1 - Intro</option>
                  <option value={2}>2 - Foundation</option>
                  <option value={3}>3 - Intermediate</option>
                  <option value={4}>4 - Advanced</option>
                  <option value={5}>5 - Mastery</option>
                </select>
              </div>

              <div className="md:col-span-2 space-y-3">
                <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Structural Classification</label>
                <select
                  value={courseData.category}
                  onChange={(e) => setCourseData({ ...courseData, category: e.target.value })}
                  className="w-full px-6 py-5 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white transition-all appearance-none cursor-pointer font-light"
                >
                  <option value="coding">Coding</option>
                  <option value="robotics">Robotics</option>
                  <option value="ai">Artificial Intelligence</option>
                  <option value="general">General Science</option>
                </select>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Abstract Implementation</label>
              <textarea
                required
                rows={6}
                value={courseData.description}
                onChange={(e) => setCourseData({ ...courseData, description: e.target.value })}
                className="w-full px-6 py-5 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 transition-all resize-none font-light leading-relaxed"
                placeholder="Declare the modules pedagogical intent and structural overview..."
              />
            </div>
          </div>

          {/* Section 2: Endpoints */}
          <div className="bg-white/80 dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] p-10 lg:p-12 border border-gray-200 dark:border-white/10 shadow-xl space-y-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-600 dark:bg-emerald-500 text-white rounded-[1.25rem] flex items-center justify-center font-bold shadow-lg shadow-emerald-900/20">2</div>
                <h2 className="text-2xl font-light text-gray-900 dark:text-white">Success Verification Endpoints</h2>
              </div>
              <button
                type="button"
                onClick={addObjective}
                className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest flex items-center gap-2 hover:opacity-70 transition-opacity"
              >
                <Plus className="w-4 h-4" /> Add Array Endpoint
              </button>
            </div>

            <div className="space-y-4">
              {courseData.learning_objectives.map((objective, index) => (
                <div key={index} className="flex gap-4 group">
                  <div className="flex-1 relative">
                    <span className="absolute left-6 top-1/2 -translate-y-1/2 text-[10px] font-mono text-gray-400 dark:text-slate-500">
                      {index + 1}.
                    </span>
                    <input
                      type="text"
                      value={objective}
                      onChange={(e) => updateObjective(index, e.target.value)}
                      className="w-full pl-12 pr-6 py-5 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 transition-all font-light"
                      placeholder="Declare verified outcome..."
                    />
                  </div>
                  {courseData.learning_objectives.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeObjective(index)}
                      className="p-4 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-2xl transition-all"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Media */}
          <div className="bg-white/80 dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] p-10 lg:p-12 border border-gray-200 dark:border-white/10 shadow-xl space-y-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-600 dark:bg-purple-500 text-white rounded-[1.25rem] flex items-center justify-center font-bold shadow-lg shadow-purple-900/20">3</div>
                <h2 className="text-2xl font-light text-gray-900 dark:text-white">Digital Instruction Assets</h2>
              </div>
              <button
                type="button"
                onClick={addVideoLink}
                className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-widest flex items-center gap-2 hover:opacity-70 transition-opacity"
              >
                <Plus className="w-4 h-4" /> Initialize Stream
              </button>
            </div>

            <div className="space-y-8">
              {courseData.video_links.map((link, index) => (
                <div key={index} className="border border-gray-200 dark:border-white/10 rounded-[2rem] overflow-hidden bg-gray-100 dark:bg-slate-800/30">
                  <div className="bg-white/50 dark:bg-white/5 px-8 py-4 border-b border-gray-200 dark:border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-3 text-purple-600 dark:text-purple-300 text-[10px] font-bold uppercase tracking-widest">
                      <Play className="w-4 h-4" />
                      Digital Asset {index + 1}
                    </div>
                    {courseData.video_links.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeVideoLink(index)}
                        className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className="p-8 space-y-6">
                    <input
                      type="url"
                      value={link}
                      onChange={(e) => updateVideoLink(index, e.target.value)}
                      className="w-full px-6 py-4 bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 font-light text-sm"
                      placeholder="Input secure broadcast URL..."
                    />
                    {link.trim() && (
                      <div className="rounded-[1.5rem] overflow-hidden border border-gray-200 dark:border-white/10 bg-white dark:bg-black/40 shadow-inner">
                        <VideoPlayer url={link} title={`Stream Validation ${index + 1}`} className="max-h-96" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 4: Secondary Protocols */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="bg-white/80 dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] p-10 border border-gray-200 dark:border-white/10 shadow-xl space-y-10">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-amber-500 text-white rounded-xl flex items-center justify-center font-bold shadow-lg shadow-amber-900/20">4</div>
                <h2 className="text-xl font-light text-gray-900 dark:text-white">Deployment Logistics</h2>
              </div>
              <div className="space-y-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Cycle Count (Weeks)</label>
                  <input
                    type="number"
                    min="1"
                    value={courseData.duration_weeks}
                    onChange={(e) => setCourseData({ ...courseData, duration_weeks: parseInt(e.target.value) || 1 })}
                    className="w-full px-6 py-4 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white transition-all font-light"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Constituent Cap</label>
                  <input
                    type="number"
                    min="1"
                    value={courseData.max_students}
                    onChange={(e) => setCourseData({ ...courseData, max_students: parseInt(e.target.value) || 1 })}
                    className="w-full px-6 py-4 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white transition-all font-light"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white/80 dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] p-10 border border-gray-200 dark:border-white/10 shadow-xl space-y-10">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-pink-500 text-white rounded-xl flex items-center justify-center font-bold shadow-lg shadow-pink-900/20">5</div>
                <h2 className="text-xl font-light text-gray-900 dark:text-white">Prerequisites</h2>
              </div>
              <div className="space-y-4">
                {courseData.prerequisites.map((prerequisite, index) => (
                  <div key={index} className="flex gap-4">
                    <input
                      type="text"
                      value={prerequisite}
                      onChange={(e) => updatePrerequisite(index, e.target.value)}
                      className="w-full px-6 py-4 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 transition-all font-light text-sm"
                      placeholder="e.g., Basic computer literacy..."
                    />
                    {courseData.prerequisites.length > 1 && (
                      <button type="button" onClick={() => removePrerequisite(index)} className="p-3 text-gray-400 hover:text-red-500">
                        <X className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addPrerequisite}
                  className="text-[10px] font-bold text-pink-500 dark:text-pink-400 uppercase tracking-widest flex items-center gap-2 hover:opacity-70 p-1"
                >
                  <Plus className="w-3 h-3" /> Add Requirement
                </button>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex flex-col sm:flex-row justify-end gap-6 pt-12 border-t border-gray-200 dark:border-white/10">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-10 py-5 bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-500 dark:text-slate-300 rounded-[1.5rem] hover:bg-gray-50 dark:hover:bg-white/10 transition-all font-medium"
            >
              Cancel Operation
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-12 py-5 bg-blue-600 text-white rounded-[1.5rem] hover:bg-blue-500 shadow-2xl shadow-blue-900/40 disabled:opacity-50 transition-all font-medium flex items-center gap-3 active:scale-95"
            >
              {isLoading ? 'Synchronizing Registry...' : 'Commt Module to Primary Registry'}
              <Save className="w-5 h-5" />
            </button>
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
        .animation-delay-2000 { animation-delay: 4s; }
      `}</style>
    </div>
  )
}
