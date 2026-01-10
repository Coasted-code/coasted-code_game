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
  Monitor
} from 'lucide-react'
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
      <div className="p-10 lg:p-16 space-y-12 animate-in fade-in duration-700">
        <div className="h-48 bg-slate-200 dark:bg-white/[0.03] rounded-[3rem] animate-pulse"></div>
        <div className="space-y-6">
          {[1, 2, 3].map(i => <div key={i} className="h-32 bg-slate-200 dark:bg-white/[0.03] rounded-[2.5rem] animate-pulse"></div>)}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-24 space-y-12 relative overflow-hidden transition-colors duration-500 font-plus-jakarta">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[5%] right-[5%] w-[600px] h-[600px] bg-blue-500/[0.03] rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[5%] left-[5%] w-[500px] h-[500px] bg-purple-500/[0.03] rounded-full blur-[100px]"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto space-y-12">
        {/* Header Section */}
        <div className="cc-glass rounded-[3.5rem] p-10 lg:p-16 border shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/[0.05] dark:bg-blue-400/[0.02] rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-12 relative z-10">
            <div className="space-y-4 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-4">
                <span className="px-4 py-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-bold rounded-full border border-blue-500/20 uppercase tracking-[0.3em]">
                  Temporal Grid
                </span>
              </div>
              <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight uppercase tracking-tight">
                Schedule <span className="text-blue-600 dark:text-blue-400">Hub</span>
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-xl font-light leading-relaxed max-w-2xl italic">
                Manage the operational timeline of instructional broadcasts and coordinate curriculum delivery across the distributed network.
              </p>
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
              className="cc-btn-primary px-10 py-6 rounded-[2rem] flex items-center gap-4 shadow-[0_25px_60px_rgba(37,99,235,0.35)] active:scale-95 group"
            >
              <Plus className="w-6 h-6 group-hover:rotate-90 transition-transform duration-500" />
              <span className="font-bold text-sm uppercase tracking-widest whitespace-nowrap">Initialize Event</span>
            </button>
          </div>
        </div>

        {/* Schedule Grid */}
        <div className="max-w-5xl mx-auto space-y-10">
          {schedule.length === 0 ? (
            <div className="py-32 text-center space-y-10 cc-glass rounded-[4rem] border shadow-2xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-blue-500/[0.02] pointer-events-none"></div>
              <div className="w-28 h-28 bg-slate-100 dark:bg-white/[0.03] rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 border border-slate-200 dark:border-white/10 shadow-inner group-hover:scale-110 transition-transform duration-700">
                <CalendarIcon className="w-14 h-14 text-slate-300 dark:text-slate-700" />
              </div>
              <div className="space-y-4">
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white italic uppercase tracking-tight">Temporal Grid Offline</h2>
                <p className="text-slate-500 dark:text-slate-400 text-lg font-light max-w-sm mx-auto italic leading-relaxed">No instructional events detected in the registry. Initialize a new transmission window to begin.</p>
              </div>
              <button
                onClick={() => setShowEventModal(true)}
                className="cc-btn-primary px-12 py-5 rounded-[2rem] font-bold text-sm uppercase tracking-widest shadow-2xl shadow-blue-900/30 active:scale-95"
              >
                Launch First Broadcast
              </button>
            </div>
          ) : (
            <div className="relative space-y-12 before:absolute before:left-[2.75rem] before:top-8 before:bottom-8 before:w-px before:bg-slate-200 dark:before:bg-white/10 before:hidden md:before:block">
              {schedule.map((event: any, index) => {
                const dt = formatDateTime(event.start_time)
                return (
                  <div key={event.id} className="group relative flex flex-col md:flex-row gap-10 items-start md:items-center animate-in slide-in-from-left-4 duration-500" style={{ animationDelay: `${index * 100}ms` }}>
                    {/* Date Marker */}
                    <div className="z-10 bg-[#0B0F1A] p-1 rounded-[1.75rem] hidden md:block">
                      <div className="w-20 h-20 bg-white dark:bg-white/[0.05] rounded-[1.5rem] border border-slate-200 dark:border-white/10 shadow-xl flex flex-col items-center justify-center transition-all duration-500 group-hover:bg-blue-600 group-hover:border-blue-500 group-hover:scale-110">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 group-hover:text-blue-100 leading-none mb-1">{dt.month}</span>
                        <span className="text-2xl font-bold text-slate-900 dark:text-white group-hover:text-white leading-none">{dt.day}</span>
                      </div>
                    </div>

                    {/* Event Card */}
                    <div className="flex-1 cc-glass group/card rounded-[3.5rem] border border-slate-200 dark:border-white/5 p-10 lg:p-12 shadow-xl hover:shadow-2xl transition-all duration-500 relative overflow-hidden bg-white/40 dark:bg-white/[0.02]">
                      <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/[0.03] rounded-full blur-[60px] -translate-y-1/2 translate-x-1/2 opacity-0 group-hover/card:opacity-100 transition-opacity"></div>

                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10 relative z-10">
                        <div className="space-y-6">
                          <div className="flex items-center gap-4">
                            <span className={`px-4 py-1.5 ${event.event_type === 'class' ? 'bg-blue-600/10 text-blue-600 dark:text-blue-400 border-blue-500/20' : 'bg-purple-600/10 text-purple-600 dark:text-purple-400 border-purple-500/20'} text-[10px] font-bold rounded-full border uppercase tracking-[0.2em] leading-none`}>
                              {event.event_type}
                            </span>
                            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                              <Clock className="w-4 h-4" />
                              {dt.time}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <h3 className="text-2xl lg:text-3xl font-bold text-slate-900 dark:text-white tracking-tight uppercase tracking-tight leading-tight group-hover/card:text-blue-600 dark:group-hover/card:text-blue-400 transition-colors">
                              {event.title}
                            </h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400 italic font-light line-clamp-2 max-w-2xl leading-relaxed opacity-80">
                              {event.description || 'No descriptive metadata provided for this temporal node...'}
                            </p>
                          </div>

                          {event.meeting_link && (
                            <div className="flex items-center gap-3 py-2 px-5 bg-blue-600/5 dark:bg-blue-500/5 rounded-2xl border border-blue-500/10 w-fit">
                              <Monitor className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                              <a href={event.meeting_link} target="_blank" className="text-[11px] font-bold text-blue-700 dark:text-blue-400 uppercase tracking-widest hover:underline">Launch Stream</a>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-4 bg-slate-50/50 dark:bg-white/[0.03] p-4 rounded-3xl border border-slate-100 dark:border-white/5">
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
                            className="p-5 bg-white dark:bg-white/[0.05] border border-slate-200 dark:border-white/10 rounded-2xl text-slate-400 hover:text-blue-500 transition-all active:scale-90 shadow-sm"
                          >
                            <Edit2 className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDeleteEvent(event.id)}
                            className="p-5 bg-white dark:bg-white/[0.05] border border-slate-200 dark:border-white/10 rounded-2xl text-slate-400 hover:text-red-500 transition-all active:scale-90 shadow-sm"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                          <div className="w-12 h-12 flex items-center justify-center text-slate-300 dark:text-slate-600">
                            <ChevronRight className="w-6 h-6 group-hover/card:translate-x-1 transition-transform" />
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

      {/* Event Initialization Modal */}
      {showEventModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 lg:p-20 transition-all duration-700">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-2xl animate-in fade-in duration-700" onClick={() => setShowEventModal(false)}></div>
          <div className="relative w-full max-w-4xl bg-white dark:bg-[#0B0F1A] rounded-[4rem] border border-slate-200 dark:border-white/[0.05] shadow-[0_60px_150px_rgba(0,0,0,0.6)] overflow-hidden flex flex-col h-[90vh] animate-in zoom-in duration-500">
            <div className="p-10 lg:p-14 border-b border-slate-100 dark:border-white/[0.03] flex items-center justify-between bg-white/50 dark:bg-white/[0.02]">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em]">Temporal Registry</span>
                </div>
                <h3 className="text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white tracking-tight uppercase tracking-tight">Event <span className="text-blue-600">{editingId ? 'Revision' : 'Registry'}</span></h3>
              </div>
              <button
                onClick={() => setShowEventModal(false)}
                className="p-5 hover:bg-slate-100 dark:hover:bg-white/10 rounded-3xl transition-all text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-100 dark:border-white/10 active:scale-90"
              >
                <X className="w-7 h-7" />
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="flex-1 overflow-y-auto p-12 lg:p-16 space-y-12 custom-scrollbar bg-slate-50/30 dark:bg-black/20">
              <div className="space-y-12">
                <div className="space-y-4">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] ml-2 block">Event Title</label>
                  <input
                    type="text"
                    required
                    value={eventData.title}
                    onChange={(e) => setEventData({ ...eventData, title: e.target.value })}
                    className="cc-input w-full px-10 py-6 bg-white dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-[2rem] text-2xl font-bold shadow-sm"
                    placeholder="e.g. Masterclass: Quantum Dynamics..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-4">
                    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] ml-2 block">Sequence Start</label>
                    <div className="relative">
                      <Clock className="absolute left-8 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="datetime-local"
                        required
                        value={eventData.start_time}
                        onChange={(e) => setEventData({ ...eventData, start_time: e.target.value })}
                        className="cc-input w-full pl-16 pr-8 py-6 bg-white dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl text-lg font-bold"
                      />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] ml-2 block">Sequence Termination</label>
                    <div className="relative">
                      <Clock className="absolute left-8 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="datetime-local"
                        required
                        value={eventData.end_time}
                        onChange={(e) => setEventData({ ...eventData, end_time: e.target.value })}
                        className="cc-input w-full pl-16 pr-8 py-6 bg-white dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl text-lg font-bold"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-4">
                    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] ml-2 block">Classification</label>
                    <select
                      value={eventData.event_type}
                      onChange={(e) => setEventData({ ...eventData, event_type: e.target.value })}
                      className="cc-input w-full px-10 py-6 bg-white dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl text-lg font-bold cursor-pointer appearance-none"
                    >
                      <option value="class">Instructional Module</option>
                      <option value="meeting">Collaborative Sync</option>
                      <option value="workshop">Applied Laboratory</option>
                      <option value="other">Miscellaneous Node</option>
                    </select>
                  </div>
                  <div className="space-y-4">
                    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] ml-2 block">Constituent Cap</label>
                    <div className="relative">
                      <Users className="absolute left-8 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="number"
                        value={eventData.max_students}
                        onChange={(e) => setEventData({ ...eventData, max_students: parseInt(e.target.value) || 20 })}
                        className="cc-input w-full pl-16 pr-8 py-6 bg-white dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl text-lg font-bold"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] ml-2 block">Digital Broadcast URL</label>
                  <div className="relative group">
                    <Video className="absolute left-8 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 transition-colors group-focus-within:text-blue-500" />
                    <input
                      type="url"
                      value={eventData.meeting_link}
                      onChange={(e) => setEventData({ ...eventData, meeting_link: e.target.value })}
                      className="cc-input w-full pl-16 pr-10 py-6 bg-white dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl text-lg font-medium italic shadow-sm"
                      placeholder="https://broadcast-node.io/j/..."
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] ml-2 block">Operational Abstract</label>
                  <textarea
                    rows={6}
                    value={eventData.description}
                    onChange={(e) => setEventData({ ...eventData, description: e.target.value })}
                    className="cc-input w-full px-10 py-8 bg-white dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-[3rem] text-lg font-light leading-relaxed resize-none italic"
                    placeholder="Define the primary pedagogical objectives and technical requirements for this temporal node..."
                  />
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-6 pt-12 border-t border-slate-100 dark:border-white/5">
                <button
                  type="button"
                  onClick={() => setShowEventModal(false)}
                  className="flex-1 py-6 bg-white dark:bg-white/[0.03] text-slate-400 border border-slate-200 dark:border-white/10 rounded-3xl font-bold text-[11px] uppercase tracking-[0.3em] hover:text-red-500 transition-all active:scale-95"
                >
                  Terminate Action
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-[2] py-6 cc-btn-primary rounded-3xl font-bold text-[11px] uppercase tracking-[0.3em] shadow-2xl shadow-blue-900/30 active:scale-95 transition-all flex items-center justify-center gap-4 group"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <>
                      <span>Commit {editingId ? 'Revision' : 'Registry'}</span>
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0, 0, 0, 0.05); border-radius: 10px; }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.05); }
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob { animation: blob 15s infinite; }
      `}</style>
    </div>
  )
}

function Trash2(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
  )
}
