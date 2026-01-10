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
  ArrowLeft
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

      <div className="relative z-10 max-w-7xl mx-auto space-y-20">
        {/* Header Section */}
        <div className="cc-glass rounded-[4rem] p-12 lg:p-20 border-none shadow-2xl relative overflow-hidden group bg-white/40 dark:bg-white/[0.01]">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/[0.02] dark:bg-blue-400/[0.01] rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-16 relative z-10">
            <div className="space-y-6 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-4">
                <span className="px-4 py-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-bold rounded-full border border-blue-500/20 uppercase tracking-[0.4em]">
                  Temporal Matrix
                </span>
              </div>
              <h1 className="text-6xl lg:text-7xl font-semibold tracking-tight text-slate-900 dark:text-white leading-none uppercase tracking-tight">
                Schedule
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-2xl font-light leading-relaxed max-w-2xl italic opacity-80">
                Manage the operational timeline of instructional broadcasts and coordinate curriculum delivery.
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
              className="cc-btn-primary px-12 py-6 rounded-[2.5rem] flex items-center gap-6 shadow-2xl active:scale-95 group text-[11px] font-bold uppercase tracking-[0.3em] transition-all"
            >
              <Plus strokeWidth={2.5} className="w-5 h-5 group-hover:rotate-90 transition-transform duration-500" />
              <span>Initialize Node</span>
            </button>
          </div>
        </div>

        {/* Schedule Grid */}
        <div className="max-w-5xl mx-auto space-y-16">
          {schedule.length === 0 ? (
            <div className="py-40 text-center space-y-12 cc-glass rounded-[5rem] border-none shadow-2xl relative overflow-hidden group bg-white/40 dark:bg-white/[0.01]">
              <div className="absolute inset-0 bg-blue-500/[0.01] pointer-events-none"></div>
              <div className="w-32 h-32 bg-slate-50/50 dark:bg-white/[0.02] rounded-[3rem] flex items-center justify-center mx-auto mb-12 border border-slate-100 dark:border-white/5 shadow-inner group-hover:scale-110 transition-transform duration-1000">
                <CalendarIcon strokeWidth={0.5} className="w-16 h-16 text-slate-200 dark:text-slate-800" />
              </div>
              <div className="space-y-6">
                <h2 className="text-4xl font-semibold text-slate-900 dark:text-white uppercase tracking-widest leading-none">Grid Offline</h2>
                <p className="text-slate-500 dark:text-slate-400 text-2xl font-light max-w-md mx-auto italic leading-relaxed opacity-60">No instructional events detected in the registry. Initialize a new transmission window.</p>
              </div>
              <button
                onClick={() => setShowEventModal(true)}
                className="cc-btn-primary px-16 py-6 rounded-[2.5rem] font-bold text-[11px] uppercase tracking-[0.4em] shadow-2xl active:scale-95 transition-all"
              >
                Launch First Broadcast
              </button>
            </div>
          ) : (
            <div className="relative space-y-16 before:absolute before:left-[3.5rem] before:top-12 before:bottom-12 before:w-px before:bg-slate-100 dark:before:bg-white/[0.05] before:hidden md:before:block">
              {schedule.map((event: any, index) => {
                const dt = formatDateTime(event.start_time)
                return (
                  <div key={event.id} className="group relative flex flex-col md:flex-row gap-12 items-start md:items-center animate-in slide-in-from-left-8 duration-700" style={{ animationDelay: `${index * 150}ms` }}>
                    {/* Date Marker */}
                    <div className="z-10 bg-white/10 dark:bg-[#0B0F1A] p-2 rounded-[2.5rem] hidden md:block">
                      <div className="w-24 h-24 bg-white dark:bg-white/[0.03] rounded-[2rem] border border-slate-100 dark:border-white/5 shadow-2xl flex flex-col items-center justify-center transition-all duration-700 group-hover:bg-slate-900 group-hover:dark:bg-white group-hover:scale-110 group-hover:rotate-6">
                        <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-slate-400 group-hover:text-white dark:group-hover:text-slate-900 leading-none mb-2 opacity-60">{dt.month}</span>
                        <span className="text-3xl font-semibold text-slate-900 dark:text-white group-hover:text-white dark:group-hover:text-slate-900 leading-none">{dt.day}</span>
                      </div>
                    </div>

                    {/* Event Card */}
                    <div className="flex-1 cc-glass group/card rounded-[4.5rem] border-none p-12 lg:p-14 shadow-2xl hover:scale-[1.005] transition-all duration-700 relative overflow-hidden bg-white/40 dark:bg-white/[0.01] backdrop-blur-md">
                      <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/[0.02] rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 opacity-0 group-hover/card:opacity-100 transition-opacity duration-1000"></div>

                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-12 relative z-10">
                        <div className="space-y-8">
                          <div className="flex items-center gap-6">
                            <span className={`px-5 py-2 ${event.event_type === 'class' ? 'bg-blue-600/10 text-blue-600 dark:text-blue-400 border-blue-500/10' : 'bg-purple-600/10 text-purple-600 dark:text-purple-400 border-purple-500/10'} text-[9px] font-bold rounded-xl border uppercase tracking-[0.4em] leading-none`}>
                              {event.event_type}
                            </span>
                            <div className="flex items-center gap-2.5 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] opacity-80">
                              <Clock strokeWidth={1.5} className="w-4.5 h-4.5" />
                              {dt.time}
                            </div>
                          </div>

                          <div className="space-y-3">
                            <h3 className="text-3xl lg:text-4xl font-semibold text-slate-900 dark:text-white tracking-tight uppercase leading-none group-hover/card:text-blue-600 dark:group-hover/card:text-blue-400 transition-colors duration-500">
                              {event.title}
                            </h3>
                            <p className="text-[15px] text-slate-500 dark:text-slate-400 italic font-light line-clamp-2 max-w-2xl leading-relaxed opacity-80">
                              "{event.description || 'No descriptive metadata provided for this temporal node...'}"
                            </p>
                          </div>

                          {event.meeting_link && (
                            <div className="flex items-center gap-4 py-3 px-6 bg-blue-600/[0.03] dark:bg-white/[0.03] rounded-2xl border border-blue-500/10 w-fit group/link hover:bg-slate-900 transition-all duration-500">
                              <Monitor strokeWidth={1.5} className="w-5 h-5 text-blue-600 dark:text-blue-400 group-hover/link:text-white" />
                              <a href={event.meeting_link} target="_blank" className="text-[10px] font-bold text-blue-700 dark:text-blue-400 uppercase tracking-[0.2em] group-hover/link:text-white transition-colors">Launch Broadcast</a>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-6 bg-white/40 dark:bg-white/[0.02] p-6 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-inner backdrop-blur-sm">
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
                            className="p-6 bg-white dark:bg-white/[0.05] border border-slate-100 dark:border-white/5 rounded-[1.5rem] text-slate-400 hover:text-blue-500 transition-all active:scale-90 shadow-sm"
                          >
                            <Edit2 strokeWidth={1.5} className="w-6 h-6" />
                          </button>
                          <button
                            onClick={() => handleDeleteEvent(event.id)}
                            className="p-6 bg-white dark:bg-white/[0.05] border border-slate-100 dark:border-white/5 rounded-[1.5rem] text-slate-400 hover:text-red-500 transition-all active:scale-90 shadow-sm"
                          >
                            <Trash2 strokeWidth={1.5} className="w-6 h-6" />
                          </button>
                          <div className="w-12 h-12 flex items-center justify-center text-slate-200 dark:text-slate-800">
                            <ChevronRight strokeWidth={1.5} className="w-8 h-8 group-hover/card:translate-x-2 transition-transform duration-700" />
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
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-8 lg:p-24 transition-all duration-1000">
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl animate-in fade-in duration-1000" onClick={() => setShowEventModal(false)}></div>
          <div className="relative w-full max-w-5xl bg-white dark:bg-[#0B0F1A] rounded-[5rem] shadow-[0_80px_160px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col h-[90vh] animate-in zoom-in duration-700 border border-white/5">
            <div className="p-12 lg:p-16 border-b border-slate-100 dark:border-white/[0.03] flex items-center justify-between bg-white dark:bg-[#0B0F1A] relative z-20">
              <div className="space-y-3">
                <div className="flex items-center gap-4">
                  <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.6)] animate-pulse"></div>
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-[0.4em] leading-none">Chrono Protocol</span>
                </div>
                <h3 className="text-4xl lg:text-6xl font-semibold text-slate-900 dark:text-white tracking-tight leading-none uppercase">{editingId ? 'Revision' : 'Registry'}</h3>
              </div>
              <button
                onClick={() => setShowEventModal(false)}
                className="p-6 hover:bg-slate-50 dark:hover:bg-white/[0.03] rounded-[2rem] transition-all text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-100 dark:border-white/5 group shadow-sm active:scale-90"
              >
                <X strokeWidth={1.5} className="w-8 h-8 group-hover:rotate-90 transition-transform duration-500" />
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="flex-1 overflow-y-auto p-16 lg:p-20 space-y-16 custom-scrollbar bg-slate-50/30 dark:bg-[#0B0F1A]/30 relative z-10">
              <div className="space-y-16 max-w-4xl mx-auto">
                <div className="space-y-4">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] ml-4 block opacity-60">Event Identifier</label>
                  <input
                    type="text"
                    required
                    value={eventData.title}
                    onChange={(e) => setEventData({ ...eventData, title: e.target.value })}
                    className="w-full px-12 py-8 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2.5rem] text-3xl font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:opacity-20 shadow-inner"
                    placeholder="e.g. Masterclass: Quantum..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="space-y-4">
                    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] ml-4 block opacity-60">Sequence Start</label>
                    <div className="relative">
                      <Clock strokeWidth={1.5} className="absolute left-10 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400" />
                      <input
                        type="datetime-local"
                        required
                        value={eventData.start_time}
                        onChange={(e) => setEventData({ ...eventData, start_time: e.target.value })}
                        className="w-full pl-20 pr-10 py-7 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-lg font-bold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner"
                      />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] ml-4 block opacity-60">Termination</label>
                    <div className="relative">
                      <Clock strokeWidth={1.5} className="absolute left-10 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400" />
                      <input
                        type="datetime-local"
                        required
                        value={eventData.end_time}
                        onChange={(e) => setEventData({ ...eventData, end_time: e.target.value })}
                        className="w-full pl-20 pr-10 py-7 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-lg font-bold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="space-y-4">
                    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] ml-4 block opacity-60">Classification</label>
                    <select
                      value={eventData.event_type}
                      onChange={(e) => setEventData({ ...eventData, event_type: e.target.value })}
                      className="w-full px-12 py-7 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-[15px] font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all appearance-none cursor-pointer shadow-inner pr-16"
                    >
                      <option value="class">Instructional Module</option>
                      <option value="meeting">Collaborative Sync</option>
                      <option value="workshop">Applied Laboratory</option>
                    </select>
                  </div>
                  <div className="space-y-4">
                    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] ml-4 block opacity-60">Cap</label>
                    <div className="relative">
                      <Users strokeWidth={1.5} className="absolute left-10 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400" />
                      <input
                        type="number"
                        value={eventData.max_students}
                        onChange={(e) => setEventData({ ...eventData, max_students: parseInt(e.target.value) || 20 })}
                        className="w-full pl-20 pr-10 py-7 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-lg font-bold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] ml-4 block opacity-60">Broadcast Node URL</label>
                  <div className="relative group/input">
                    <Video strokeWidth={1.5} className="absolute left-10 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400 transition-colors group-focus-within/input:text-blue-500" />
                    <input
                      type="url"
                      value={eventData.meeting_link}
                      onChange={(e) => setEventData({ ...eventData, meeting_link: e.target.value })}
                      className="w-full pl-20 pr-10 py-7 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2.5rem] text-lg font-medium italic outline-none focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:opacity-20 shadow-inner"
                      placeholder="https://broadcast-node.io/j/..."
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] ml-4 block opacity-60">Abstract</label>
                  <textarea
                    rows={6}
                    value={eventData.description}
                    onChange={(e) => setEventData({ ...eventData, description: e.target.value })}
                    className="w-full px-12 py-10 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[3.5rem] text-xl font-light leading-relaxed outline-none focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:italic shadow-inner resize-none opacity-80"
                    placeholder="Define primary pedagogical objectives..."
                  />
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-10 pt-16 border-t border-slate-100 dark:border-white/[0.03] max-w-4xl mx-auto">
                <button
                  type="button"
                  onClick={() => setShowEventModal(false)}
                  className="flex-1 py-7 bg-white/60 dark:bg-white/[0.03] text-slate-400 border border-slate-100 dark:border-white/5 rounded-[2.5rem] font-bold text-[11px] uppercase tracking-[0.4em] hover:bg-slate-900 hover:text-white transition-all active:scale-90 shadow-sm"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-[2] py-7 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2.5rem] font-bold text-[11px] uppercase tracking-[0.4em] shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-6 group"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-8 h-8 animate-spin" />
                  ) : (
                    <>
                      <span>Commit {editingId ? 'Revision' : 'Registry'}</span>
                      <ArrowRight strokeWidth={2.5} className="w-6 h-6 group-hover:translate-x-3 transition-transform duration-700" />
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
