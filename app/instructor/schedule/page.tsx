'use client'

import { useState, useEffect } from 'react'
import {
  Calendar as CalendarIcon,
  Plus,
  Clock,
  Users,
  Video,
  Edit2,
  ChevronLeft,
  Save,
  X,
  Info,
  Sparkles,
  MapPin,
  BarChart3,
  ChevronRight,
  Loader2,
  Zap,
  ShieldCheck,
  Target,
  ArrowRight,
  Monitor,
  Trash2,
  ArrowLeft,
  CalendarDays,
  FileText
} from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function SchedulePage() {
  const router = useRouter()
  const [schedule, setSchedule] = useState([])
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)
  const [showEventModal, setShowEventModal] = useState(false)

  // Filter State
  const [filterAgeGroup, setFilterAgeGroup] = useState('all')

  const [eventData, setEventData] = useState({
    title: '',
    description: '',
    start_time: '',
    end_time: '',
    event_type: 'class',
    age_group: '6-9',
    max_students: 20,
    meeting_link: '',
    is_recurring: false,
    recurrence_pattern: 'weekly'
  })
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Report State
  const [showReportModal, setShowReportModal] = useState(false)
  const [reportingEventId, setReportingEventId] = useState<string | null>(null)
  const [pdfFile, setPdfFile] = useState<File | null>(null)
  const [reportData, setReportData] = useState({
    attendanceCount: 0,
    topicsCovered: '',
    studentEngagementRating: 5,
    challenges: '',
    recommendations: '',
    nextSteps: ''
  })


  useEffect(() => {
    setMounted(true)
    fetchSchedule()
  }, [])

  const fetchSchedule = async () => {
    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) {
        router.push('/instructor/login')
        return
      }

      const response = await fetch('/api/instructor/schedule', {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (response.ok) {
        const data = await response.json()
        setSchedule(data.schedule || [])
      } else if (response.status === 401) {
        localStorage.removeItem('instructorToken')
        localStorage.removeItem('instructorData')
        router.push('/instructor/login')
      }
    } catch (error) {
      console.error('Failed to fetch schedule:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) return

      const method = editingId ? 'PUT' : 'POST'
      const body = editingId ? { ...eventData, id: editingId } : eventData

      const response = await fetch('/api/instructor/schedule', {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(body)
      })

      if (response.ok) {
        setShowEventModal(false)
        fetchSchedule()
        resetForm()
      }
    } catch (error) {
      console.error('Failed to save event:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteEvent = async (id: string) => {
    if (!confirm('Are you sure you want to delete this session? This action cannot be undone.')) return

    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) return

      const response = await fetch(`/api/instructor/schedule?id=${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (response.ok) {
        fetchSchedule()
      }
    } catch (error) {
      console.error('Failed to delete event:', error)
    }
  }

  const handleOpenReport = (event: any) => {
    setReportingEventId(event.id)
    setReportData({
      attendanceCount: event.max_students || 0,
      topicsCovered: '',
      studentEngagementRating: 5,
      challenges: '',
      recommendations: '',
      nextSteps: ''
    })
    setPdfFile(null)
    setShowReportModal(true)
  }

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const token = localStorage.getItem('instructorToken')
      const instructorData = localStorage.getItem('instructorData')
      if (!token || !instructorData) return

      const { id: instructorId } = JSON.parse(instructorData)

      const response = await fetch('/api/instructor/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          classId: reportingEventId,
          instructorId,
          ...reportData,
          pdfUrl: pdfFile ? `https://fake-url.com/${pdfFile.name}` : null // Placeholder until storage logic
        })
      })

      if (response.ok) {
        setShowReportModal(false)
        alert('Report submitted successfully!')
      } else {
        const err = await response.json()
        alert(err.error || 'Failed to submit report')
      }
    } catch (error) {
      console.error(error)
      alert('Error submitting report')
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetForm = () => {
    setEventData({
      title: '',
      description: '',
      start_time: '',
      end_time: '',
      event_type: 'class',
      age_group: '6-9',
      max_students: 20,
      meeting_link: '',
      is_recurring: false,
      recurrence_pattern: 'weekly'
    })
    setEditingId(null)
  }

  const formatDateTime = (dateStr: string) => {
    const d = new Date(dateStr)
    return {
      day: d.toLocaleDateString([], { day: 'numeric' }),
      month: d.toLocaleDateString([], { month: 'short' }),
      weekday: d.toLocaleDateString([], { weekday: 'short' }),
      time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  }

  const filteredSchedule = filterAgeGroup === 'all'
    ? schedule
    : schedule.filter((ev: any) => ev.age_group === filterAgeGroup)

  if (!mounted) return null

  if (loading) {
    return (
      <div className="p-10 lg:p-16 space-y-16 animate-in fade-in duration-1000">
        <div className="h-96 bg-slate-50/50 dark:bg-white/[0.01] rounded-[3.5rem] animate-pulse border border-slate-100 dark:border-white/5 shadow-inner"></div>
        <div className="space-y-10">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-40 bg-slate-50/50 dark:bg-white/[0.01] rounded-[3rem] animate-pulse border border-slate-100 dark:border-white/5 shadow-inner"></div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-32 space-y-20 relative overflow-hidden transition-colors duration-700 font-plus-jakarta">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[5%] right-[5%] w-[800px] h-[800px] bg-blue-500/[0.02] rounded-full blur-[140px]"></div>
        <div className="absolute bottom-[5%] left-[5%] w-[600px] h-[600px] bg-purple-500/[0.02] rounded-full blur-[140px]"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto space-y-16">
        {/* Header Section */}
        <div className="cc-glass rounded-[4rem] p-12 lg:p-20 border-none shadow-2xl relative overflow-hidden group bg-white/40 dark:bg-white/[0.01]">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/[0.02] dark:bg-blue-400/[0.01] rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-16 relative z-10">
            <div className="space-y-6 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-4">
                <span className="px-4 py-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-bold rounded-full border border-blue-500/20 uppercase tracking-[0.2em] flex items-center gap-2">
                  <CalendarDays className="w-3 h-3" />
                  Academic Calendar
                </span>
              </div>
              <h1 className="text-6xl lg:text-7xl font-semibold tracking-tight text-slate-900 dark:text-white leading-none">
                My Schedule
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-xl font-light leading-relaxed max-w-2xl">
                Manage your upcoming classes, workshops, and student sessions.
              </p>
            </div>

            <div className="flex flex-col items-center md:items-end gap-6">
              {/* Age Group Filter in creation header? Maybe just general add button */}
              <button
                onClick={() => {
                  resetForm()
                  setShowEventModal(true)
                }}
                className="cc-btn-primary px-10 py-5 rounded-[2rem] flex items-center gap-4 shadow-2xl active:scale-95 group text-[11px] font-bold uppercase tracking-[0.2em] transition-all"
              >
                <Plus strokeWidth={2.5} className="w-5 h-5 group-hover:rotate-90 transition-transform duration-500" />
                <span>Add Session</span>
              </button>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex items-center justify-center md:justify-start gap-3 overflow-x-auto pb-4 no-scrollbar">
          {['all', '6-9', '10-13', '14-17'].map((age) => (
            <button
              key={age}
              onClick={() => setFilterAgeGroup(age)}
              className={`px-6 py-3 rounded-2xl text-xs font-bold uppercase tracking-widest transition-all ${filterAgeGroup === age
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-lg'
                : 'bg-white/40 dark:bg-white/5 text-slate-500 hover:bg-white hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white'
                }`}
            >
              {age === 'all' ? 'All Groups' : `${age} Years`}
            </button>
          ))}
        </div>

        {/* Schedule Grid */}
        <div className="max-w-5xl mx-auto space-y-10">
          {filteredSchedule.length === 0 ? (
            <div className="py-32 text-center space-y-8 cc-glass rounded-[4rem] border-none shadow-2xl relative overflow-hidden group bg-white/40 dark:bg-white/[0.01]">
              <div className="w-24 h-24 bg-slate-50/50 dark:bg-white/[0.02] rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 border border-slate-100 dark:border-white/5 shadow-inner">
                <CalendarIcon strokeWidth={1} className="w-10 h-10 text-slate-300 dark:text-slate-600" />
              </div>
              <div className="space-y-4">
                <h2 className="text-3xl font-semibold text-slate-900 dark:text-white tracking-tight">No Sessions Found</h2>
                <p className="text-slate-500 dark:text-slate-400 text-lg font-light max-w-sm mx-auto">
                  {filterAgeGroup !== 'all' ? `No classes scheduled for the ${filterAgeGroup} age group.` : 'Your schedule is currently empty.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="relative space-y-8">
              {filteredSchedule.map((event: any, index) => {
                const dt = formatDateTime(event.start_time)
                return (
                  <div key={event.id} className="group relative flex flex-col md:flex-row gap-8 items-start md:items-center animate-in slide-in-from-bottom-4 duration-700" style={{ animationDelay: `${index * 100}ms` }}>
                    {/* Date Marker */}
                    <div className="z-10 hidden md:block w-24 flex-shrink-0 text-center">
                      <span className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">{dt.month}</span>
                      <span className="block text-4xl font-bold text-slate-900 dark:text-white">{dt.day}</span>
                      <span className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1 opacity-60">{dt.weekday}</span>
                    </div>

                    {/* Event Card */}
                    <div className="flex-1 w-full cc-glass group/card rounded-[3rem] border-none p-10 shadow-xl hover:shadow-2xl hover:scale-[1.01] transition-all duration-500 relative overflow-hidden bg-white/60 dark:bg-white/[0.02] backdrop-blur-xl">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative z-10">
                        <div className="space-y-6 flex-1">
                          <div className="flex flex-wrap items-center gap-4">
                            <span className={`px-4 py-1.5 ${event.event_type === 'class' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' : 'bg-purple-500/10 text-purple-600 dark:text-purple-400'} text-[10px] font-bold rounded-xl uppercase tracking-widest leading-none`}>
                              {event.event_type}
                            </span>
                            {event.age_group && (
                              <span className="px-4 py-1.5 bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 text-[10px] font-bold rounded-xl uppercase tracking-widest leading-none">
                                {event.age_group} Yrs
                              </span>
                            )}
                            <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                              <Clock strokeWidth={2} className="w-3.5 h-3.5" />
                              {dt.time}
                            </div>
                          </div>

                          <div>
                            <h3 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight mb-2">
                              {event.title}
                            </h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">
                              {event.description || 'No description provided.'}
                            </p>
                          </div>

                          {event.meeting_link && (
                            <div className="flex items-center gap-2">
                              <a href={event.meeting_link} target="_blank" className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 hover:underline">
                                <Video className="w-4 h-4" />
                                Join Meeting
                              </a>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          {new Date(event.end_time) < new Date() && (
                            <button
                              onClick={() => handleOpenReport(event)}
                              className="w-12 h-12 flex items-center justify-center bg-white dark:bg-white/5 rounded-full text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:scale-110 transition-all shadow-sm"
                              title="Submit Report"
                            >
                              <FileText strokeWidth={2} className="w-5 h-5" />
                            </button>
                          )}
                          <button
                            onClick={() => {
                              setEditingId(event.id)
                              setEventData({
                                title: event.title,
                                description: event.description || '',
                                start_time: new Date(event.start_time).toISOString().slice(0, 16),
                                end_time: new Date(event.end_time).toISOString().slice(0, 16),
                                event_type: event.event_type,
                                age_group: event.age_group || '6-9',
                                max_students: event.max_students || 20,
                                meeting_link: event.meeting_link || '',
                                is_recurring: event.is_recurring || false,
                                recurrence_pattern: event.recurrence_pattern || 'weekly'
                              })
                              setShowEventModal(true)
                            }}
                            className="w-12 h-12 flex items-center justify-center bg-white dark:bg-white/5 rounded-full text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:scale-110 transition-all shadow-sm"
                            title="Edit Session"
                          >
                            <Edit2 strokeWidth={2} className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDeleteEvent(event.id)}
                            className="w-12 h-12 flex items-center justify-center bg-white dark:bg-white/5 rounded-full text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:scale-110 transition-all shadow-sm"
                            title="Delete Session"
                          >
                            <Trash2 strokeWidth={2} className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Event Modal */}
      {showEventModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 lg:p-12">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-500" onClick={() => setShowEventModal(false)}></div>
          <div className="relative w-full max-w-3xl bg-white dark:bg-[#0B0F1A] rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-500">
            <div className="p-8 lg:p-10 border-b border-slate-100 dark:border-white/5 flex items-center justify-between bg-white/50 dark:bg-white/[0.02] backdrop-blur-xl">
              <div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                  {editingId ? 'Edit Session' : 'New Session'}
                </h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Class Details</p>
              </div>
              <button
                onClick={() => setShowEventModal(false)}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-100 dark:bg-white/5 text-slate-500 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
              >
                <X strokeWidth={2.5} className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="flex-1 overflow-y-auto p-8 lg:p-10 space-y-8 custom-scrollbar">

              <div className="space-y-3">
                <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Title</label>
                <input
                  type="text"
                  required
                  value={eventData.title}
                  onChange={(e) => setEventData({ ...eventData, title: e.target.value })}
                  className="w-full px-6 py-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl text-lg font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                  placeholder="e.g. Intro to Python - Week 1"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Start Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={eventData.start_time}
                    onChange={(e) => setEventData({ ...eventData, start_time: e.target.value })}
                    className="w-full px-6 py-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">End Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={eventData.end_time}
                    onChange={(e) => setEventData({ ...eventData, end_time: e.target.value })}
                    className="w-full px-6 py-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-3">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Type</label>
                  <select
                    value={eventData.event_type}
                    onChange={(e) => setEventData({ ...eventData, event_type: e.target.value })}
                    className="w-full px-6 py-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all appearance-none"
                  >
                    <option value="class">Class</option>
                    <option value="meeting">Meeting</option>
                    <option value="workshop">Workshop</option>
                  </select>
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Age Group</label>
                  <select
                    value={eventData.age_group}
                    onChange={(e) => setEventData({ ...eventData, age_group: e.target.value })}
                    className="w-full px-6 py-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all appearance-none"
                  >
                    <option value="6-9">6-9 Years</option>
                    <option value="10-13">10-13 Years</option>
                    <option value="14-17">14-17 Years</option>
                  </select>
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Capacity</label>
                  <input
                    type="number"
                    value={eventData.max_students}
                    onChange={(e) => setEventData({ ...eventData, max_students: parseInt(e.target.value) || 20 })}
                    className="w-full px-6 py-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Meeting Link</label>
                <input
                  type="url"
                  value={eventData.meeting_link}
                  onChange={(e) => setEventData({ ...eventData, meeting_link: e.target.value })}
                  className="w-full px-6 py-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl font-medium outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                  placeholder="https://zoom.us/j/..."
                />
              </div>

              <div className="space-y-3">
                <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Description</label>
                <textarea
                  rows={4}
                  value={eventData.description}
                  onChange={(e) => setEventData({ ...eventData, description: e.target.value })}
                  className="w-full px-6 py-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl font-medium outline-none focus:ring-2 focus:ring-blue-500/20 transition-all resize-none"
                  placeholder="Details about the session..."
                />
              </div>
            </form>

            <div className="p-8 lg:p-10 border-t border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-white/[0.02]">
              <button
                onClick={handleCreateEvent}
                disabled={isSubmitting}
                className="w-full py-5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-bold text-xs uppercase tracking-widest shadow-xl active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                  <>
                    <Save className="w-5 h-5" />
                    <span>{editingId ? 'Save Changes' : 'Create Session'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 lg:p-12">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-500" onClick={() => setShowReportModal(false)}></div>
          <div className="relative w-full max-w-3xl bg-white dark:bg-[#0B0F1A] rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-500">
            <div className="p-8 lg:p-10 border-b border-slate-100 dark:border-white/5 flex items-center justify-between bg-white/50 dark:bg-white/[0.02] backdrop-blur-xl">
              <div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">End of Class Report</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Submit Feedback</p>
              </div>
              <button
                onClick={() => setShowReportModal(false)}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-100 dark:bg-white/5 text-slate-500 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
              >
                <X strokeWidth={2.5} className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={submitReport} className="flex-1 overflow-y-auto p-8 lg:p-10 space-y-8 custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Attendance</label>
                  <input
                    type="number"
                    required
                    value={reportData.attendanceCount}
                    onChange={(e) => setReportData({ ...reportData, attendanceCount: parseInt(e.target.value) })}
                    className="w-full px-6 py-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl text-lg font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Engagement (1-5)</label>
                  <select
                    value={reportData.studentEngagementRating}
                    onChange={(e) => setReportData({ ...reportData, studentEngagementRating: parseInt(e.target.value) })}
                    className="w-full px-6 py-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl text-lg font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all appearance-none"
                  >
                    {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Topics Covered</label>
                <textarea
                  required
                  rows={3}
                  value={reportData.topicsCovered}
                  onChange={(e) => setReportData({ ...reportData, topicsCovered: e.target.value })}
                  className="w-full px-6 py-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl font-medium outline-none focus:ring-2 focus:ring-blue-500/20 transition-all resize-none"
                />
              </div>

              <div className="space-y-3">
                <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Challenges Faced</label>
                <textarea
                  rows={3}
                  value={reportData.challenges}
                  onChange={(e) => setReportData({ ...reportData, challenges: e.target.value })}
                  className="w-full px-6 py-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl font-medium outline-none focus:ring-2 focus:ring-blue-500/20 transition-all resize-none"
                />
              </div>

              <div className="space-y-3">
                <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Recommendations/Next Steps</label>
                <textarea
                  rows={3}
                  value={reportData.recommendations}
                  onChange={(e) => setReportData({ ...reportData, recommendations: e.target.value })}
                  className="w-full px-6 py-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl font-medium outline-none focus:ring-2 focus:ring-blue-500/20 transition-all resize-none"
                />
              </div>

              <div className="space-y-3">
                <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Upload PDF Report</label>
                <div className="relative">
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                    className="w-full px-6 py-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl font-medium file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-white/10 dark:file:text-white"
                  />
                  {pdfFile && (
                    <div className="absolute top-1/2 right-4 -translate-y-1/2 text-emerald-500 flex items-center gap-1 text-xs font-bold">
                      <ShieldCheck className="w-4 h-4" /> Ready
                    </div>
                  )}
                </div>
              </div>
            </form>

            <div className="p-8 lg:p-10 border-t border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-white/[0.02]">
              <button
                onClick={submitReport}
                disabled={isSubmitting}
                className="w-full py-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold text-xs uppercase tracking-widest shadow-xl active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                  <>
                    <Save className="w-5 h-5" />
                    <span>Submit Report</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0, 0, 0, 0.1); border-radius: 10px; }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.1); }
      `}</style>
    </div>
  )
}
