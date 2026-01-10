'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, X, Play, Eye, ArrowLeft, Save } from 'lucide-react'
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
    is_published: true, // Default to published so courses appear immediately
    course_image: '',
    tags: ['']
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const addObjective = () => {
    setCourseData({
      ...courseData,
      learning_objectives: [...courseData.learning_objectives, '']
    })
  }

  const updateObjective = (index: number, value: string) => {
    const objectives = [...courseData.learning_objectives]
    objectives[index] = value
    setCourseData({ ...courseData, learning_objectives: objectives })
  }

  const removeObjective = (index: number) => {
    const objectives = courseData.learning_objectives.filter((_, i) => i !== index)
    setCourseData({ ...courseData, learning_objectives: objectives })
  }

  const addVideoLink = () => {
    setCourseData({
      ...courseData,
      video_links: [...courseData.video_links, '']
    })
  }

  const updateVideoLink = (index: number, value: string) => {
    const videoLinks = [...courseData.video_links]
    videoLinks[index] = value
    setCourseData({ ...courseData, video_links: videoLinks })
  }

  const removeVideoLink = (index: number) => {
    const videoLinks = courseData.video_links.filter((_, i) => i !== index)
    setCourseData({ ...courseData, video_links: videoLinks })
  }

  const addPrerequisite = () => {
    setCourseData({
      ...courseData,
      prerequisites: [...courseData.prerequisites, '']
    })
  }

  const updatePrerequisite = (index: number, value: string) => {
    const prerequisites = [...courseData.prerequisites]
    prerequisites[index] = value
    setCourseData({ ...courseData, prerequisites: prerequisites })
  }

  const removePrerequisite = (index: number) => {
    const prerequisites = courseData.prerequisites.filter((_, i) => i !== index)
    setCourseData({ ...courseData, prerequisites: prerequisites })
  }

  const addTag = () => {
    setCourseData({
      ...courseData,
      tags: [...courseData.tags, '']
    })
  }

  const updateTag = (index: number, value: string) => {
    const tags = [...courseData.tags]
    tags[index] = value
    setCourseData({ ...courseData, tags: tags })
  }

  const removeTag = (index: number) => {
    const tags = courseData.tags.filter((_, i) => i !== index)
    setCourseData({ ...courseData, tags: tags })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) {
        router.push('/instructor/login')
        return
      }

      const response = await fetch('/api/instructor/courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...courseData,
          learning_objectives: courseData.learning_objectives.filter(obj => obj.trim()),
          video_links: courseData.video_links.filter(link => link.trim()),
          prerequisites: courseData.prerequisites.filter(prereq => prereq.trim()),
          tags: courseData.tags.filter(tag => tag.trim())
        })
      })

      if (response.ok) {
        const data = await response.json()
        router.push(`/instructor/courses/${data.course.id}`)
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Failed to create course')
      }
    } catch (error) {
      console.error('Error creating course:', error)
      setError('Network error. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-8 space-y-8 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8 p-8 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex items-center gap-4 mb-4 relative z-10">
            <a
              href="/instructor/courses"
              className="p-2 hover:bg-white/10 rounded-lg transition-colors text-slate-300 hover:text-white"
            >
              <ArrowLeft className="w-5 h-5" />
            </a>
          </div>
          <h1 className="text-3xl font-light tracking-tight text-white mb-2 relative z-10">Create New Course</h1>
          <p className="text-slate-400 font-light relative z-10">Design a comprehensive learning experience for your students</p>
        </div>

        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/20 text-red-200 px-5 py-4 rounded-xl backdrop-blur-sm">
            <p className="font-medium text-red-100">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Course Information */}
          <div className="bg-white/5 backdrop-blur-md rounded-2xl shadow-lg border border-white/10 p-8">
            <h2 className="text-xl font-medium text-white mb-6 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400 border border-blue-500/30">1</span>
              Course Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Course Title *
                </label>
                <input
                  type="text"
                  required
                  value={courseData.title}
                  onChange={(e) => setCourseData({ ...courseData, title: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-slate-500 transition-all font-light"
                  placeholder="e.g., Fundamentals of Python Programming: From Zero to Hero"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Age Group *
                </label>
                <div className="relative">
                  <select
                    value={courseData.age_group}
                    onChange={(e) => setCourseData({ ...courseData, age_group: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white transition-all appearance-none cursor-pointer"
                  >
                    <option value="6-9">Ages 6-9 (Early Elementary)</option>
                    <option value="10-13">Ages 10-13 (Middle School)</option>
                    <option value="14-17">Ages 14-17 (High School)</option>
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Difficulty Level *
                </label>
                <div className="relative">
                  <select
                    value={courseData.difficulty_level}
                    onChange={(e) => setCourseData({ ...courseData, difficulty_level: parseInt(e.target.value) })}
                    className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white transition-all appearance-none cursor-pointer"
                  >
                    <option value={1}>1 - Beginner</option>
                    <option value={2}>2 - Elementary</option>
                    <option value={3}>3 - Intermediate</option>
                    <option value={4}>4 - Advanced</option>
                    <option value={5}>5 - Expert</option>
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Category *
                </label>
                <div className="relative">
                  <select
                    value={courseData.category}
                    onChange={(e) => setCourseData({ ...courseData, category: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white transition-all appearance-none cursor-pointer"
                  >
                    <option value="coding">Coding</option>
                    <option value="robotics">Robotics</option>
                    <option value="ai">Artificial Intelligence</option>
                    <option value="general">General Tech</option>
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Course Description *
              </label>
              <textarea
                required
                rows={4}
                value={courseData.description}
                onChange={(e) => setCourseData({ ...courseData, description: e.target.value })}
                className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-slate-500 transition-all resize-none font-light"
                placeholder="Provide a comprehensive overview of the course curriculum, teaching methodology, and what makes this course unique..."
              />
            </div>
          </div>

          {/* Learning Objectives */}
          <div className="bg-white/5 backdrop-blur-md rounded-2xl shadow-lg border border-white/10 p-8">
            <h2 className="text-xl font-medium text-white mb-2 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 border border-emerald-500/30">2</span>
              Learning Objectives
            </h2>
            <p className="text-slate-400 mb-6 font-light text-sm pl-10">Define clear outcomes for student success.</p>

            <div className="space-y-3">
              {courseData.learning_objectives.map((objective, index) => (
                <div key={index} className="flex gap-2 group">
                  <div className="flex-1 relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-light text-sm">
                      {index + 1}.
                    </span>
                    <input
                      type="text"
                      value={objective}
                      onChange={(e) => updateObjective(index, e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-slate-500 transition-all font-light"
                      placeholder="e.g., Master the syntax of Python loops and conditionals..."
                    />
                  </div>
                  {courseData.learning_objectives.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeObjective(index)}
                      className="px-3 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addObjective}
              className="mt-4 flex items-center text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 px-4 py-2 rounded-lg transition-all text-sm font-medium border border-transparent hover:border-emerald-500/20"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Learning Objective
            </button>
          </div>

          {/* Video Content */}
          <div className="bg-white/5 backdrop-blur-md rounded-2xl shadow-lg border border-white/10 p-8">
            <h2 className="text-xl font-medium text-white mb-2 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400 border border-purple-500/30">3</span>
              Video Content
            </h2>
            <p className="text-slate-400 mb-6 font-light text-sm pl-10">Curate high-quality video resources.</p>

            <div className="space-y-6">
              {courseData.video_links.map((link, index) => (
                <div key={index} className="border border-white/10 rounded-xl overflow-hidden bg-slate-800/30">
                  <div className="bg-white/5 px-4 py-3 border-b border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-purple-300 text-sm font-medium">
                      <Play className="w-4 h-4" />
                      <span>Video Resource {index + 1}</span>
                    </div>
                    {courseData.video_links.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeVideoLink(index)}
                        className="p-1 text-slate-400 hover:text-red-400 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className="p-4 space-y-4">
                    <input
                      type="url"
                      value={link}
                      onChange={(e) => updateVideoLink(index, e.target.value)}
                      className="w-full px-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white placeholder-slate-500 text-sm font-light"
                      placeholder="Paste secure video URL (YouTube, Vimeo, etc.)..."
                    />
                    {link.trim() && (
                      <div className="rounded-lg overflow-hidden border border-white/10 bg-black/40">
                        <div className="p-2 border-b border-white/5 flex items-center justify-between bg-white/5">
                          <span className="text-xs font-medium text-slate-400">Preview</span>
                          <a
                            href={link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
                          >
                            <Eye className="w-3 h-3" />
                            Open in new tab
                          </a>
                        </div>
                        <VideoPlayer url={link} title={`Video Preview ${index + 1}`} className="max-h-64" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addVideoLink}
              className="mt-4 flex items-center text-purple-400 hover:text-purple-300 hover:bg-purple-500/10 px-4 py-2 rounded-lg transition-all text-sm font-medium border border-transparent hover:border-purple-500/20"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Video Link
            </button>
          </div>

          {/* Details & Prerequisites */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Course Details */}
            <div className="bg-white/5 backdrop-blur-md rounded-2xl shadow-lg border border-white/10 p-8">
              <h2 className="text-xl font-medium text-white mb-6 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-400 border border-amber-500/30">4</span>
                Logistics
              </h2>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Duration (weeks)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="52"
                    value={courseData.duration_weeks}
                    onChange={(e) => setCourseData({ ...courseData, duration_weeks: parseInt(e.target.value) || 1 })}
                    className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white transition-all font-light"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Maximum Students
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={courseData.max_students}
                    onChange={(e) => setCourseData({ ...courseData, max_students: parseInt(e.target.value) || 1 })}
                    className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white transition-all font-light"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Course Image URL
                  </label>
                  <input
                    type="url"
                    value={courseData.course_image}
                    onChange={(e) => setCourseData({ ...courseData, course_image: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-slate-500 transition-all font-light"
                    placeholder="https://example.com/course-thumbnail.jpg"
                  />
                </div>

                <div className="p-4 bg-lime-500/10 border border-lime-500/20 rounded-xl">
                  <label className="flex items-start cursor-pointer">
                    <input
                      type="checkbox"
                      checked={courseData.is_published}
                      onChange={(e) => setCourseData({ ...courseData, is_published: e.target.checked })}
                      className="mt-1 mr-3 w-5 h-5 text-lime-500 border-white/20 rounded focus:ring-lime-500 bg-slate-800"
                    />
                    <div className="flex-1">
                      <span className="text-base font-medium text-lime-100 block mb-1">
                        Publish Course
                      </span>
                      <span className="text-xs text-lime-200/70 font-light">
                        {courseData.is_published
                          ? 'Course will be visible to students immediately.'
                          : 'Course will be saved as draft.'}
                      </span>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            {/* Prerequisites */}
            <div className="bg-white/5 backdrop-blur-md rounded-2xl shadow-lg border border-white/10 p-8">
              <h2 className="text-xl font-medium text-white mb-6 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-pink-500/20 flex items-center justify-center text-pink-400 border border-pink-500/30">5</span>
                Prerequisites
              </h2>

              <div className="space-y-3">
                {courseData.prerequisites.map((prerequisite, index) => (
                  <div key={index} className="flex gap-2">
                    <input
                      type="text"
                      value={prerequisite}
                      onChange={(e) => updatePrerequisite(index, e.target.value)}
                      className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-slate-500 transition-all font-light"
                      placeholder="e.g., Basic computer literacy..."
                    />
                    {courseData.prerequisites.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removePrerequisite(index)}
                        className="px-3 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={addPrerequisite}
                className="mt-4 flex items-center text-pink-400 hover:text-pink-300 hover:bg-pink-500/10 px-4 py-2 rounded-lg transition-all text-sm font-medium border border-transparent hover:border-pink-500/20"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Prerequisite
              </button>

              <div className="mt-8 pt-6 border-t border-white/10">
                <h3 className="text-sm font-medium text-slate-300 mb-4">Course Tags</h3>
                <div className="space-y-3">
                  {courseData.tags.map((tag, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={tag}
                        onChange={(e) => updateTag(index, e.target.value)}
                        className="w-full px-4 py-2 bg-slate-800/50 border border-white/10 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-slate-500 transition-all text-sm font-light"
                        placeholder="e.g., Python, Kids, Beginner..."
                      />
                      {courseData.tags.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeTag(index)}
                          className="px-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={addTag}
                  className="mt-4 flex items-center text-cyan-400 hover:text-cyan-300 px-2 py-1 transition-all text-sm"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  Add Tag
                </button>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end space-x-4 pt-8 border-t border-white/10">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-8 py-4 border border-white/10 rounded-xl text-slate-300 hover:bg-white/5 transition-all font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-medium shadow-lg shadow-blue-900/30 hover:shadow-blue-900/50 hover:scale-[1.02] flex items-center gap-2"
            >
              <Save className="w-5 h-5" />
              {isLoading ? 'Creating Course...' : 'Create Course'}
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
        .animate-blob { animation: blob 10s infinite; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-4000 { animation-delay: 4s; }
      `}</style>
    </div>
  )
}
