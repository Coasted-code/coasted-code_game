'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Play, BookOpen, Clock, Star, ChevronDown, CheckCircle, Layout, ChevronRight } from 'lucide-react'
import VideoPlayer from '@/lib/video-player'
import Link from 'next/link'

export default function StudentCoursePage() {
  const params = useParams()
  const [course, setCourse] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | null>(null)

  useEffect(() => {
    if (params.id) {
      fetchCourse(params.id as string)
    }
  }, [params.id])

  const fetchCourse = async (courseId: string) => {
    try {
      const response = await fetch(`/api/student/courses/${courseId}`)

      if (response.ok) {
        const data = await response.json()
        setCourse(data.course)

        // Set initial video from first lesson or course resources
        if (data.course.modules?.[0]?.lessons?.[0]?.video_url) {
          setActiveVideoUrl(data.course.modules[0].lessons[0].video_url)
        } else if (data.course.resources?.find((r: any) => r.resource_type === 'video')) {
          setActiveVideoUrl(data.course.resources.find((r: any) => r.resource_type === 'video').url)
        } else if (data.course.video_links?.[0]) {
          setActiveVideoUrl(data.course.video_links[0])
        }
      } else {
        // Course not found or not published
        setCourse(null)
      }
    } catch (error) {
      console.error('Failed to fetch course:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!course) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900">Course not found</h2>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Course Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Course Image */}
          {course.course_image && (
            <div className="lg:w-1/3">
              <img
                src={course.course_image}
                alt={course.title}
                className="w-full h-48 object-cover rounded-lg"
              />
            </div>
          )}

          {/* Course Info */}
          <div className="flex-1 space-y-4">
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded uppercase tracking-wider">
                {course.category}
              </span>
              <span className="text-sm text-gray-500">• {course.age_group}</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900">{course.title}</h1>
            <p className="text-gray-600 leading-relaxed">{course.description}</p>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-400" />
                <span className="text-sm font-medium text-gray-700">{course.duration_weeks} Weeks</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-400 fill-current" />
                <span className="text-sm font-medium text-gray-700">Level {course.difficulty_level}</span>
              </div>
            </div>

            {course.tags && course.tags.length > 0 && (
              <div className="pt-2">
                <div className="flex flex-wrap gap-2">
                  {course.tags.map((tag: string, index: number) => (
                    <span key={index} className="text-xs text-gray-500">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Featured Video Hub - Dynamically show first video resource or legacy video_links */}
      <div id="main-video-hub">
        {(course.resources?.some((r: any) => r.resource_type === 'video') || (course.video_links && course.video_links.length > 0)) && (
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden group">
            <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                  <Play strokeWidth={2.5} className="w-6 h-6 ml-1" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 tracking-tight uppercase">Course Player</h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">Video Instruction</p>
                </div>
              </div>
            </div>
            <div className="aspect-video relative bg-slate-950 overflow-hidden">
              <VideoPlayer
                url={activeVideoUrl || ''}
                title={course.title}
                className="w-full h-full"
              />
            </div>
          </div>
        )}
      </div>

      {/* Video Links Playlist */}
      {course.video_links && course.video_links.length > 1 && (
        <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest mb-5">Video Playlist</h3>
          <div className="space-y-2">
            {course.video_links.map((url: string, idx: number) => {
              const isActive = activeVideoUrl === url
              const label = url.includes('youtube') || url.includes('youtu.be')
                ? `YouTube Video ${idx + 1}`
                : url.includes('vimeo')
                ? `Vimeo Video ${idx + 1}`
                : url.includes('drive.google')
                ? `Google Drive Video ${idx + 1}`
                : `Video ${idx + 1}`
              return (
                <button
                  key={idx}
                  onClick={() => {
                    setActiveVideoUrl(url)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                  className={`w-full flex items-center gap-4 p-4 rounded-2xl border text-left transition-all ${
                    isActive
                      ? 'bg-blue-50 border-blue-200 text-blue-700'
                      : 'bg-slate-50 border-slate-100 text-slate-700 hover:bg-blue-50 hover:border-blue-200'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${isActive ? 'bg-blue-600' : 'bg-slate-200'}`}>
                    <Play className={`w-4 h-4 ${isActive ? 'text-white fill-white' : 'text-slate-500'}`} />
                  </div>
                  <span className="text-sm font-bold uppercase tracking-wide">{label}</span>
                  {isActive && (
                    <span className="ml-auto text-[10px] font-black text-blue-600 uppercase tracking-widest">Playing</span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Structured Curriculum Section */}
      {course.modules && course.modules.length > 0 && (
        <div className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-slate-100">
          <div className="flex items-center gap-6 mb-10">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <Layout strokeWidth={2.5} className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 tracking-tight uppercase">Course Curriculum</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">Structured Learning Path</p>
            </div>
          </div>

          <div className="space-y-6">
            {course.modules.map((mod: any, idx: number) => (
              <div key={mod.id} className="group overflow-hidden bg-slate-50 rounded-3xl border border-slate-200/60 transition-all hover:border-indigo-500/30">
                <div className="p-6 md:p-8 flex items-center justify-between bg-white/50">
                  <div className="flex items-center gap-6">
                    <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center font-bold text-slate-400">
                      {idx + 1}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-lg tracking-tight uppercase">{mod.title}</h4>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                        {mod.lessons?.length || 0} Lessons • Module {idx + 1}
                      </p>
                    </div>
                  </div>
                </div>

                {mod.lessons && mod.lessons.length > 0 && (
                  <div className="p-6 space-y-3">
                    {mod.lessons.map((lesson: any) => (
                      <div key={lesson.id} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-100 group-hover:border-indigo-500/10 transition-all">
                        <div className="flex items-center gap-4">
                          <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
                            <Play className="w-4 h-4 text-indigo-600" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-700 text-sm uppercase tracking-tight">{lesson.title}</p>
                            {lesson.duration_minutes && (
                              <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                                {lesson.duration_minutes} Minutes
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {(() => {
                            const asset = course.resources?.find((r: any) => r.title === `${lesson.title} - Asset`);
                            return asset ? (
                              <a
                                href={asset.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors flex items-center gap-2"
                              >
                                <span className="text-[10px] font-bold uppercase tracking-wider">Asset</span>
                                <BookOpen className="w-4 h-4" />
                              </a>
                            ) : null;
                          })()}
                          {lesson.video_url ? (
                            <button
                              onClick={() => {
                                setActiveVideoUrl(lesson.video_url);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors flex items-center gap-2"
                            >
                              <span className="text-[10px] font-bold uppercase tracking-wider">Play</span>
                              <Play className="w-4 h-4 fill-current" />
                            </button>
                          ) : (
                            <div className="p-2 text-slate-300">
                              <CheckCircle className="w-4 h-4" />
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Dynamic Resources Section (Replaces legacy static lists) */}
      {course.resources && course.resources.length > 0 && (
        <div className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-slate-100">
          <div className="flex items-center gap-6 mb-10">
            <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center border border-slate-200 shadow-inner text-slate-400">
              <BookOpen strokeWidth={2} className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 tracking-tight uppercase">Course Materials</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">Dynamic Resources</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {course.resources.map((res: any) => (
              <div key={res.id} className="p-6 bg-slate-50 rounded-2xl border border-slate-200/60 flex items-center justify-between group hover:border-blue-500/40 transition-all">
                <div className="flex items-center gap-4 overflow-hidden">
                  <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center text-slate-400 border border-slate-100 shrink-0 shadow-sm">
                    {res.resource_type === 'video' ? <Play className="w-5 h-5 text-blue-500" /> : <BookOpen className="w-5 h-5 text-emerald-500" />}
                  </div>
                  <div className="overflow-hidden">
                    <h4 className="font-bold text-slate-900 truncate text-sm" title={res.title}>{res.title}</h4>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1">
                      {res.resource_type} • {new Date(res.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <a
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-white text-slate-900 rounded-lg font-bold text-[9px] uppercase tracking-widest border border-slate-200 hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                >
                  View Material
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Objectives Grid */}
      {course.learning_objectives && course.learning_objectives.length > 0 && (
        <div className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-slate-100">
          <h2 className="text-xl font-bold text-slate-900 mb-8 uppercase tracking-tight">Objectives</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {course.learning_objectives.map((objective: string, index: number) => (
              <div key={index} className="flex gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-200/60 group hover:border-emerald-500/40 transition-all">
                <div className="w-2 h-2 bg-emerald-500 rounded-full mt-2 shrink-0"></div>
                <span className="text-slate-700 font-bold text-xs uppercase tracking-wide leading-relaxed">{objective}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
