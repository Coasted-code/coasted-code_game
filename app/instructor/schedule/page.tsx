'use client'

import { useState, useEffect } from 'react'
import { Calendar, Plus, Clock, Users, Video, Edit2, ChevronLeft, Save, X, Info, Sparkles, MapPin, BarChart3 } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function SchedulePage() {
  const router = useRouter()
  const [schedule, setSchedule] = useState([])
  const [loading, setLoading] = useState(true)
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
        headers: {
          'Authorization': `Bearer ${token}`
        }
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
        // Reset form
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

  const openEventModal = () => {
    const now = new Date()
    const startTime = new Date(now.getTime() + 60 * 60 * 1000)
    startTime.setMinutes(0)
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000)

    setEventData({
      title: '',
      description: '',
      start_time: startTime.toISOString().slice(0, 16),
      end_time: endTime.toISOString().slice(0, 16),
      event_type: 'class',
      age_group: '6-9',
      max_students: 20,
      meeting_link: '',
      is_recurring: false,
      recurrence_pattern: 'weekly'
    })
    setEditingId(null)
    setShowEventModal(true)
  }

  const handleEditEvent = (event: any) => {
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
      is_recurring: event.is_recurring,
      recurrence_pattern: event.recurrence_pattern?.pattern || 'weekly'
    })
    setShowEventModal(true)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric'
    })
  }

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-slate-400 font-light">Syncing your timeline...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-8 space-y-8 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob animation-delay-4000"></div>
      </div>

      {/* Header */}
      <div className="relative z-10 space-y-4">
        <button
          onClick={() => router.push('/instructor/dashboard')}
          className="group flex items-center text-slate-400 hover:text-white transition-colors text-sm font-light"
        >
          <ChevronLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Dashboard / Schedule
        </button>

        <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-8 border border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div>
              <div className="flex items-center gap-4 mb-3">
                <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-xs font-medium rounded-full border border-emerald-500/20 uppercase tracking-widest">
                  Academic Timeline
                </span>
              </div>
              <h1 className="text-4xl font-light tracking-tight text-white mb-2">Teaching Schedule</h1>
              <p className="text-slate-400 text-lg font-light max-w-2xl">Orchestrate your classes, workshops, and student mentorship sessions.</p>
            </div>

            <button
              onClick={openEventModal}
              className="flex items-center px-8 py-4 bg-blue-600 text-white rounded-2xl hover:bg-blue-500 transition-all duration-300 shadow-lg shadow-blue-900/40 font-medium border border-blue-400/20"
            >
              <Plus className="w-5 h-5 mr-3" />
              Schedule Event
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 space-y-6">
          {schedule.length > 0 ? (
            <div className="grid grid-cols-1 gap-6">
              {schedule.map((event: any) => (
                <div key={event.id} className="group bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-8 hover:bg-white/10 transition-all duration-300 relative overflow-hidden shadow-xl">
                  {/* Event Type Indicator */}
                  <div className={`absolute top-0 left-0 w-1 h-full ${event.event_type === 'class' ? 'bg-blue-500' :
                      event.event_type === 'office_hours' ? 'bg-emerald-500' : 'bg-purple-500'
                    }`}></div>

                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex-1 space-y-4">
                      <div className="flex items-center gap-3">
                        <h3 className="text-2xl font-light text-white group-hover:text-blue-400 transition-colors">{event.title}</h3>
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter border ${event.event_type === 'class' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                            event.event_type === 'office_hours' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                              'bg-purple-500/10 text-purple-400 border-purple-500/20'
                          }`}>
                          {event.event_type?.replace('_', ' ')}
                        </span>
                      </div>

                      {event.description && (
                        <p className="text-slate-400 font-light leading-relaxed max-w-2xl">{event.description}</p>
                      )}

                      <div className="flex flex-wrap gap-6 pt-2">
                        <div className="flex items-center gap-2 text-slate-300">
                          <Clock className="w-4 h-4 text-blue-400" />
                          <span className="text-sm font-light">{formatTime(event.start_time)} - {formatTime(event.end_time)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-300">
                          <Calendar className="w-4 h-4 text-purple-400" />
                          <span className="text-sm font-light">{formatDate(event.start_time)}</span>
                        </div>
                        {event.age_group && (
                          <div className="flex items-center gap-2 text-slate-300">
                            <Users className="w-4 h-4 text-emerald-400" />
                            <span className="text-sm font-light">Ages {event.age_group}</span>
                          </div>
                        )}
                        {event.meeting_link && (
                          <div className="flex items-center gap-2 text-slate-300">
                            <Video className="w-4 h-4 text-amber-400" />
                            <a href={event.meeting_link} target="_blank" rel="noopener noreferrer" className="text-sm font-light text-blue-400 hover:underline">Launch Meeting</a>
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => handleEditEvent(event)}
                      className="p-4 bg-white/5 border border-white/10 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-all self-start md:self-center"
                    >
                      <Edit2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-24 bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 border-dashed">
              <div className="w-24 h-24 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-blue-500/20">
                <Calendar className="w-12 h-12 text-blue-400" />
              </div>
              <h3 className="text-2xl font-light text-white mb-3">Workspace Empty</h3>
              <p className="text-slate-400 mb-8 font-light max-w-md mx-auto leading-relaxed">Your teaching schedule is clear. Use the action button to draft your first academic event.</p>
              <button
                onClick={openEventModal}
                className="inline-flex items-center px-8 py-4 bg-white/5 border border-white/10 text-white rounded-2xl hover:bg-white/10 transition-all font-medium"
              >
                <Plus className="w-6 h-6 mr-3" />
                Initialize Event
              </button>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-white/5 bg-white/5 flex items-center gap-3">
              <BarChart3 className="w-5 h-5 text-blue-400" />
              <h3 className="text-lg font-light text-white">Metrics</h3>
            </div>
            <div className="p-6 space-y-6">
              <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                <p className="text-3xl font-light text-white">{schedule.length}</p>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Total Events</p>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Users className="w-3.5 h-3.5 text-blue-400" />
                    Student Capacity
                  </div>
                  <span className="text-sm font-medium text-white">85%</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Clock className="w-3.5 h-3.5 text-emerald-400" />
                    Class Hours
                  </div>
                  <span className="text-sm font-medium text-white">12h / week</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 bg-blue-600/5 rounded-2xl border border-blue-500/10 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-1.5 bg-blue-500/20 rounded-lg">
                <Info className="w-4 h-4 text-blue-400" />
              </div>
              <h4 className="text-sm font-medium text-blue-300">Schedule Policy</h4>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-light">
              Events can be rescheduled up to 2 hours before start time. Notifications are automatically dispatched to enrolled students.
            </p>
          </div>
        </div>
      </div>

      {/* Modal - Unified Design */}
      {showEventModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-6 animate-fade-in">
          <div className="bg-slate-900 w-full max-w-2xl rounded-3xl border border-white/10 shadow-2xl overflow-hidden animate-scale-up">
            <div className="px-8 py-6 border-b border-white/5 flex items-center justify-between bg-white/5">
              <div>
                <h2 className="text-2xl font-light text-white">{editingId ? 'Refine Event' : 'New Timeline Item'}</h2>
                <p className="text-slate-400 text-sm font-light mt-1">Configure your academic event details</p>
              </div>
              <button
                onClick={() => setShowEventModal(false)}
                className="p-2 hover:bg-white/10 rounded-xl transition-all text-slate-400 hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-slate-500 uppercase tracking-widest mb-3">Event Identity *</label>
                  <input
                    type="text"
                    required
                    value={eventData.title}
                    onChange={(e) => setEventData({ ...eventData, title: e.target.value })}
                    className="w-full px-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white font-light transition-all"
                    placeholder="e.g., Creative Coding Workshop"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 uppercase tracking-widest mb-3">Category</label>
                  <select
                    value={eventData.event_type}
                    onChange={(e) => setEventData({ ...eventData, event_type: e.target.value })}
                    className="w-full px-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 text-white font-light appearance-none"
                  >
                    <option value="class">Class Session</option>
                    <option value="office_hours">Office Hours</option>
                    <option value="workshop">Workshop</option>
                    <option value="meeting">General Meeting</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 uppercase tracking-widest mb-3">Age Group</label>
                  <select
                    value={eventData.age_group}
                    onChange={(e) => setEventData({ ...eventData, age_group: e.target.value })}
                    className="w-full px-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 text-white font-light appearance-none"
                  >
                    <option value="6-9">Elementary (6-9)</option>
                    <option value="10-13">Middle (10-13)</option>
                    <option value="14-17">Senior (14-17)</option>
                    <option value="all">Universal (All)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase tracking-widest mb-3">Narrative / Agenda</label>
                <textarea
                  value={eventData.description}
                  onChange={(e) => setEventData({ ...eventData, description: e.target.value })}
                  rows={3}
                  className="w-full px-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 text-white font-light transition-all resize-none leading-relaxed"
                  placeholder="What will we achieve in this session?"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-medium text-slate-500 uppercase tracking-widest mb-3">Commencement *</label>
                  <input
                    type="datetime-local"
                    required
                    value={eventData.start_time}
                    onChange={(e) => setEventData({ ...eventData, start_time: e.target.value })}
                    className="w-full px-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 text-white font-light [color-scheme:dark]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 uppercase tracking-widest mb-3">Conclusion *</label>
                  <input
                    type="datetime-local"
                    required
                    value={eventData.end_time}
                    onChange={(e) => setEventData({ ...eventData, end_time: e.target.value })}
                    className="w-full px-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 text-white font-light [color-scheme:dark]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase tracking-widest mb-3">Meeting Coordination (URL)</label>
                <input
                  type="url"
                  value={eventData.meeting_link}
                  onChange={(e) => setEventData({ ...eventData, meeting_link: e.target.value })}
                  className="w-full px-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 text-white font-light transition-all"
                  placeholder="https://meet.google.com/..."
                />
              </div>

              <div className="flex items-center gap-6 p-4 bg-white/5 rounded-2xl border border-white/5">
                <label className="flex items-center cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={eventData.is_recurring}
                    onChange={(e) => setEventData({ ...eventData, is_recurring: e.target.checked })}
                    className="w-5 h-5 rounded border-white/10 bg-slate-800 text-blue-600 focus:ring-blue-500/50 transition-all mr-3"
                  />
                  <span className="text-sm font-light text-slate-300 group-hover:text-white transition-colors">Recursive Policy</span>
                </label>

                {eventData.is_recurring && (
                  <select
                    value={eventData.recurrence_pattern}
                    onChange={(e) => setEventData({ ...eventData, recurrence_pattern: e.target.value })}
                    className="flex-1 px-4 py-2 bg-slate-800/50 border border-white/10 rounded-xl text-white text-sm font-light appearance-none"
                  >
                    <option value="daily">Daily Loop</option>
                    <option value="weekly">Weekly Loop</option>
                    <option value="monthly">Monthly Loop</option>
                  </select>
                )}
              </div>

              <div className="flex justify-end gap-4 pt-4 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setShowEventModal(false)}
                  className="px-8 py-4 bg-white/5 border border-white/10 text-slate-400 rounded-2xl hover:bg-white/10 hover:text-white transition-all font-light"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-10 py-4 bg-blue-600 text-white rounded-2xl hover:bg-blue-500 transition-all duration-300 shadow-lg shadow-blue-900/40 font-medium border border-blue-400/20 flex items-center gap-3"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Syncing...</span>
                    </>
                  ) : (
                    <span>{editingId ? 'Update Timeline' : 'Commit to Schedule'}</span>
                  )}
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
        .animation-delay-4000 { animation-delay: 6s; }
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes scale-up { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        .animate-fade-in { animation: fade-in 0.2s ease-out; }
        .animate-scale-up { animation: scale-up 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.1); border-radius: 10px; }
      `}</style>
    </div>
  )
}
