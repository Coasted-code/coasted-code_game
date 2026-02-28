'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Play, BookOpen, Clock, Star } from 'lucide-react'
import VideoPlayer from '@/lib/video-player'

export default function StudentCoursePage() {
  const params = useParams()
  const [course, setCourse] = useState<any>(null)
  const [loading, setLoading] = useState(true)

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
      } else {
        // Fallback to mock data if API fails
        const mockCourse = {
          id: courseId,
          title: "Introduction to Python Programming",
          description: "Learn the basics of Python programming with fun projects and games!",
          age_group: "10-13",
          difficulty_level: 2,
          category: "coding",
          duration_weeks: 4,
          max_students: 20,
          price: 800,
          course_image: "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=500",
          video_links: [
            "https://youtube.com/watch?v=kqtD5dpn9C8",
            "https://youtube.com/watch?v=rfscVS0vtbw",
            "https://vimeo.com/123456789"
          ],
          learning_objectives: [
            "Understand basic Python syntax",
            "Create simple programs",
            "Use variables and functions"
          ],
          prerequisites: [
            "Basic computer skills",
            "No prior programming experience needed"
          ],
          tags: ["Python", "Beginner", "Fun", "Programming"],
          instructor: {
            name: "John Doe",
            bio: "Experienced coding instructor with 5+ years of teaching children programming fundamentals."
          }
        }
        setCourse(mockCourse)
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
          <div className="flex-1">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{course.title}</h1>
                <p className="text-gray-600 mb-4">{course.description}</p>
              </div>
              <div className="text-right">
                {course.price > 0 && (
                  <div className="text-2xl font-bold text-green-600 mb-2">
                    ₵{course.price}
                  </div>
                )}
                <div className="flex items-center space-x-2">
                  <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                    Ages {course.age_group}
                  </span>
                  <div className="flex items-center text-yellow-500">
                    <Star className="w-4 h-4 mr-1" />
                    {course.difficulty_level === 1 ? 'Beginner' : course.difficulty_level === 2 ? 'Intermediate' : 'Advanced'}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-500">
              <div className="flex items-center">
                <BookOpen className="w-4 h-4 mr-1" />
                {course.category}
              </div>
              <div className="flex items-center">
                <Play className="w-4 h-4 mr-1" />
                {course.video_links?.length || 0} videos
              </div>
              <div className="flex items-center">
                <Clock className="w-4 h-4 mr-1" />
                {course.duration_weeks} weeks
              </div>
              <div className="flex items-center">
                <span className="w-4 h-4 mr-1">👥</span>
                Max {course.max_students} students
              </div>
            </div>

            {/* Tags */}
            {course.tags && course.tags.length > 0 && (
              <div className="mt-4">
                <div className="flex flex-wrap gap-2">
                  {course.tags.map((tag: string, index: number) => (
                    <span key={index} className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">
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
              url={
                course.resources?.find((r: any) => r.resource_type === 'video')?.url ||
                (course.video_links && course.video_links[0]) ||
                ''
              }
              title={course.title}
              className="w-full h-full"
            />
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

function getVideoPlatform(url: string): string {
  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    return 'YouTube'
  } else if (url.includes('vimeo.com')) {
    return 'Vimeo'
  } else if (url.includes('drive.google.com')) {
    return 'Google Drive'
  } else if (url.includes('dropbox.com')) {
    return 'Dropbox'
  } else {
    return 'Video'
  }
}
