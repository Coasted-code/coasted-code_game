'use client'

import { useState, useEffect } from 'react'
import { Calendar as CalendarIcon, Plus, Clock, Users, Video, Edit2, ChevronLeft, Save, X, Info, Sparkles, MapPin, BarChart3, ChevronRight, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function SchedulePage() {
  const router = useRouter()
  const [schedule, setSchedule] = useState([])
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)
  const [showEventModal, setShowEventModal] = useState(false)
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
    } catch (error) {
      console.error('Failed to save event:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteEvent = async (id: string) => {
    if (!confirm('Are you sure you want to delete this event?')) return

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

  const formatDateTime = (dateStr: string) => {
    const d = new Date(dateStr)
    return {
      day: d.toLocaleDateString([], { day: 'numeric' }),
      month: d.toLocaleDateString([], { month: 'short' }),
      weekday: d.toLocaleDateString([], { weekday: 'short' }),
      time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  }

  if (!mounted) return null

  if (loading) {
    return (
      <div className="p-8 lg:p-12 space-y-8 animate-pulse">
        <div className="h-48 bg-gray-200 dark:bg-white/5 rounded-[2.5rem]"></div>
        <div className="space-y-4">
          {[1, 2, 3].map(i => <div key={i} className="h-32 bg-gray-200 dark:bg-white/5 rounded-3xl"></div>)}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-gray-900 dark:text-slate-100 p-8 lg:p-12 space-y-12 relative overflow-hidden transition-colors duration-500">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/10 dark:bg-blue-500/20 rounded-full blur-3xl animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500/10 dark:bg-purple-500/20 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
      </div>

      <div className="relative z-10 space-y-12">
        {/* Header */}
        <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-10 border border-gray-200 dark:border-white/10 relative overflow-hidden shadow-2xl transition-all">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
            <div>
              <h1 className="text-4xl lg:text-5xl font-light tracking-tight text-gray-900 dark:text-white">Temporal Logistics</h1>
              <p className="text-gray-500 dark:text-slate-400 text-lg font-light uppercase tracking-widest text-[10px] mt-1">Operational Event Matrix</p>
            </div>
            <button
              onClick={() => {
                setEditingId(null)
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
                setShowEventModal(true)
              }}
              className="px-8 py-4 bg-blue-600 text-white rounded-2xl hover:bg-blue-500 transition-all duration-300 shadow-xl shadow-blue-900/40 font-medium border border-blue-400/20 active:scale-95 flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Initialize Event
            </button>
          </div>
        </div>

        {/* Schedule Stream */}
        <div className="max-w-4xl mx-auto space-y-6">
          {schedule.length === 0 ? (
            <div className="py-24 text-center space-y-8 bg-white/50 dark:bg-white/5 backdrop-blur-xl rounded-[2.5rem] border border-gray-200 dark:border-white/10 shadow-2xl">
              <div className="w-24 h-24 bg-gray-100 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center mx-auto mb-8 border border-gray-200 dark:border-white/5 shadow-inner">
                <CalendarIcon className="w-12 h-12 text-gray-300 dark:text-slate-700" />
              </div>
              <h2 className="text-2xl font-light text-gray-900 dark:text-white mb-4 italic">No temporal events initialized.</h2>
              <p className="text-gray-500 dark:text-slate-500 font-light max-w-sm mx-auto mb-10 leading-relaxed">Schedule your first instructional broadcast to populate the timeline.</p>
            </div>
          ) : (
            <div className="space-y-8">
              {schedule.map((event: any, index) => {
                const dt = formatDateTime(event.start_time)
                return (
                  <div key={event.id} className="group relative flex gap-8">
                    <div className="flex flex-col items-center">
                      <div className="w-14 h-14 bg-white dark:bg-white/5 rounded-2xl border border-gray-200 dark:border-white/10 shadow-lg flex flex-col items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                        <span className="text-[10px] font-bold uppercase tracking-tighter opacity-60 leading-none">{dt.month}</span>
                        <span className="text-xl font-light leading-none">{dt.day}</span>
                      </div>
                      {index !== schedule.length - 1 && <div className="w-px flex-1 bg-gray-200 dark:bg-white/5 my-4"></div>}
                    </div>

                    <div className="flex-1 bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-[2rem] border border-gray-200 dark:border-white/10 p-8 shadow-xl group-hover:border-blue-500/30 transition-all duration-500 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                        <div className="space-y-3">
                          <div className="flex items-center gap-3">
                            <span className={`px-2 py-0.5 ${event.event_type === 'class' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' : 'bg-purple-500/10 text-purple-600 dark:text-purple-400'} text-[8px] font-bold rounded-md border border-white/5 uppercase tracking-[0.2em]`}>
                              {event.event_type}
                            </span>
                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 dark:text-slate-600 tracking-widest uppercase">
                              <Clock className="w-3 h-3" />
                              {dt.time}
                            </div>
                          </div>
                          <h3 className="text-xl font-light text-gray-900 dark:text-white tracking-tight">{event.title}</h3>
                          <p className="text-sm text-gray-500 dark:text-slate-500 italic font-light line-clamp-2">{event.description || 'No descriptive metadata provided...'}</p>
                        </div>
                        <div className="flex items-center gap-3">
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
                            className="p-3 bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-xl text-gray-400 hover:text-blue-500 transition-all shadow-sm"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteEvent(event.id)}
                            className="p-3 bg-red-500/5 border border-red-500/10 rounded-xl text-red-400/50 hover:text-red-500 transition-all shadow-sm"
                          >
                            <X className="w-4 h-4" />
                          </button>
                          <div className="w-12 h-12 bg-white dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-xl flex items-center justify-center text-gray-300">
                            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 group-hover:text-blue-500 transition-all" />
                          </div>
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
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 transition-all duration-500">
          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-500" onClick={() => setShowEventModal(false)}></div>
          <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-[2.5rem] border border-gray-200 dark:border-white/10 shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="p-8 border-b border-gray-100 dark:border-white/5 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-light text-gray-900 dark:text-white tracking-tight">{editingId ? 'Modify Event Protocol' : 'Initialize Event Protocol'}</h3>
                <p className="text-[10px] uppercase font-bold text-gray-400 dark:text-slate-500 tracking-widest mt-1">Operational Parameter Config</p>
              </div>
              <button onClick={() => setShowEventModal(false)} className="p-3 hover:bg-gray-100 dark:hover:bg-white/10 rounded-2xl transition-all text-gray-400 dark:text-slate-500 border border-gray-200 dark:border-white/5">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="p-10 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Event Identifier</label>
                  <input
                    type="text"
                    required
                    value={eventData.title}
                    onChange={(e) => setEventData({ ...eventData, title: e.target.value })}
                    className="w-full px-6 py-4 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 transition-all font-light"
                    placeholder="e.g. Masterclass: Neural Linkage"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Initial Sequence</label>
                    <input
                      type="datetime-local"
                      required
                      value={eventData.start_time}
                      onChange={(e) => setEventData({ ...eventData, start_time: e.target.value })}
                      className="w-full px-6 py-4 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white transition-all font-light"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Termination Sequence</label>
                    <input
                      type="datetime-local"
                      required
                      value={eventData.end_time}
                      onChange={(e) => setEventData({ ...eventData, end_time: e.target.value })}
                      className="w-full px-6 py-4 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white transition-all font-light"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Event Classification</label>
                    <select
                      value={eventData.event_type}
                      onChange={(e) => setEventData({ ...eventData, event_type: e.target.value })}
                      className="w-full px-6 py-4 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white transition-all appearance-none cursor-pointer font-light"
                    >
                      <option value="class">Instructional Class</option>
                      <option value="meeting">General Meeting</option>
                      <option value="workshop">Technical Workshop</option>
                      <option value="other">Miscellaneous</option>
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Constituent Cap</label>
                    <input
                      type="number"
                      value={eventData.max_students}
                      onChange={(e) => setEventData({ ...eventData, max_students: parseInt(e.target.value) || 20 })}
                      className="w-full px-6 py-4 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white transition-all font-light"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Digital Broadcast URL</label>
                  <div className="relative group">
                    <Video className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-600" />
                    <input
                      type="url"
                      value={eventData.meeting_link}
                      onChange={(e) => setEventData({ ...eventData, meeting_link: e.target.value })}
                      className="w-full pl-14 pr-6 py-4 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 transition-all font-light text-sm"
                      placeholder="https://zoom.us/j/..."
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Event Narrative</label>
                  <textarea
                    rows={4}
                    value={eventData.description}
                    onChange={(e) => setEventData({ ...eventData, description: e.target.value })}
                    className="w-full px-6 py-4 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 transition-all resize-none font-light leading-relaxed text-sm"
                    placeholder="Define operational objectives for this timeline node..."
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-6 border-t border-gray-100 dark:border-white/5">
                <button
                  type="button"
                  onClick={() => setShowEventModal(false)}
                  className="flex-1 py-4 bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-slate-400 rounded-2xl font-bold text-[10px] uppercase tracking-widest hover:bg-gray-200 dark:hover:bg-white/10 transition-all"
                >
                  Abort Initialization
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl font-bold text-[10px] uppercase tracking-widest shadow-xl shadow-blue-900/40 hover:bg-blue-500 transition-all active:scale-[0.98] border border-blue-400/20"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : editingId ? 'Commit Modification' : 'Commit Initialization'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob { animation: blob 15s infinite; }
        .animation-delay-2000 { animation-delay: 3s; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0, 0, 0, 0.05); border-radius: 10px; }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.05); }
      `}</style>
    </div>
  )
}
