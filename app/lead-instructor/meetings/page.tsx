'use client'

import { useState, useEffect } from 'react'
import { Calendar, Clock, Plus, Video, X, Users as UsersIcon } from 'lucide-react'

export default function MeetingsPage() {
    const [meetings, setMeetings] = useState<any[]>([])
    const [instructors, setInstructors] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)

    // Form State
    const [title, setTitle] = useState('')
    const [date, setDate] = useState('')
    const [time, setTime] = useState('')
    const [duration, setDuration] = useState('60')
    const [link, setLink] = useState('')
    const [selectedParticipants, setSelectedParticipants] = useState<string[]>([])
    const [submitting, setSubmitting] = useState(false)

    const fetchData = async () => {
        const token = localStorage.getItem('instructorToken')
        try {
            const [meetingsRes, instRes] = await Promise.all([
                fetch('/api/lead/meetings', { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch('/api/lead/instructors', { headers: { 'Authorization': `Bearer ${token}` } })
            ])

            if (meetingsRes.ok) {
                const data = await meetingsRes.json()
                setMeetings(data.meetings || [])
            }
            if (instRes.ok) {
                const data = await instRes.json()
                setInstructors(data.instructors || data) // Fallback if API structure differs
            }
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        setSubmitting(true)
        const token = localStorage.getItem('instructorToken')

        // Calculate start/end ISO strings
        const startDateTime = new Date(`${date}T${time}`)
        const endDateTime = new Date(startDateTime.getTime() + parseInt(duration) * 60000)

        try {
            const res = await fetch('/api/lead/meetings', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    title,
                    startTime: startDateTime.toISOString(),
                    endTime: endDateTime.toISOString(),
                    meetingLink: link,
                    participants: selectedParticipants,
                    agenda: 'General Sync' // Add field if needed
                })
            })

            if (res.ok) {
                setIsModalOpen(false)
                fetchData()
                // Reset form
                setTitle('')
                setDate('')
                setTime('')
                setSelectedParticipants([])
            }
        } catch (e) {
            console.error(e)
        } finally {
            setSubmitting(false)
        }
    }

    const toggleParticipant = (id: string) => {
        setSelectedParticipants(prev =>
            prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
        )
    }

    if (loading) return <div className="p-10 text-slate-400">Loading meetings...</div>

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Meetings & Syncs</h1>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg hover:shadow-blue-500/25 transition-all"
                >
                    <Plus className="w-5 h-5" /> Schedule Meeting
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {meetings.map(meeting => (
                    <div key={meeting.id} className="bg-white dark:bg-[#0F1424] p-6 rounded-[2rem] border border-slate-200 dark:border-white/5 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500/10 to-transparent rounded-bl-[4rem]"></div>

                        <div className="relative z-10">
                            <div className="flex items-start justify-between mb-6">
                                <div className="p-3 rounded-2xl bg-blue-50 dark:bg-white/5 text-blue-600 dark:text-blue-400">
                                    <Video className="w-6 h-6" />
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${new Date(meeting.start_time) < new Date() ? 'bg-slate-100 text-slate-400' : 'bg-emerald-500/10 text-emerald-600'
                                    }`}>
                                    {new Date(meeting.start_time) < new Date() ? 'Completed' : 'Upcoming'}
                                </span>
                            </div>

                            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{meeting.title}</h3>

                            <div className="space-y-2 mb-6">
                                <div className="flex items-center gap-2 text-sm text-slate-500">
                                    <Calendar className="w-4 h-4" />
                                    {new Date(meeting.start_time).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
                                </div>
                                <div className="flex items-center gap-2 text-sm text-slate-500">
                                    <Clock className="w-4 h-4" />
                                    {new Date(meeting.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    -
                                    {new Date(meeting.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-6 border-t border-slate-100 dark:border-white/5">
                                <div className="flex -space-x-3">
                                    {meeting.participants?.map((p: any, i: number) => (
                                        <div key={i} className="w-8 h-8 rounded-full border-2 border-white dark:border-[#0F1424] bg-slate-200 flex items-center justify-center text-xs font-bold" title={p.instructor?.name}>
                                            {p.instructor?.name?.charAt(0)}
                                        </div>
                                    ))}
                                    {(!meeting.participants || meeting.participants.length === 0) && <span className="text-sm text-slate-400">No participants</span>}
                                </div>
                                {meeting.meeting_link && (
                                    <a href={meeting.meeting_link} target="_blank" rel="noreferrer" className="text-xs font-bold text-blue-600 hover:underline">
                                        Join Link &rarr;
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
                {meetings.length === 0 && <div className="col-span-2 text-center py-12 text-slate-400">No meetings scheduled.</div>}
            </div>

            {/* Create Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-[#1E293B] rounded-2xl w-full max-w-lg p-8 shadow-2xl border border-slate-200 dark:border-white/10 overflow-y-auto max-h-[90vh]">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Schedule Meeting</h3>
                            <button onClick={() => setIsModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
                        </div>

                        <form onSubmit={handleCreate} className="space-y-6">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Title</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g., Weekly Sync"
                                    value={title}
                                    onChange={e => setTitle(e.target.value)}
                                    className="w-full p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Date</label>
                                    <input
                                        type="date"
                                        required
                                        value={date}
                                        onChange={e => setDate(e.target.value)}
                                        className="w-full p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Time</label>
                                    <input
                                        type="time"
                                        required
                                        value={time}
                                        onChange={e => setTime(e.target.value)}
                                        className="w-full p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Duration (Minutes)</label>
                                <select
                                    value={duration}
                                    onChange={e => setDuration(e.target.value)}
                                    className="w-full p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10"
                                >
                                    <option value="30">30 Minutes</option>
                                    <option value="60">1 Hour</option>
                                    <option value="90">1.5 Hours</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Meeting Link</label>
                                <input
                                    type="text"
                                    placeholder="Zoom / Google Meet URL"
                                    value={link}
                                    onChange={e => setLink(e.target.value)}
                                    className="w-full p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Invite Instructors</label>
                                <div className="space-y-2 max-h-40 overflow-y-auto border border-slate-200 dark:border-white/10 rounded-xl p-2">
                                    {instructors.map(inst => (
                                        <label key={inst.id} className="flex items-center gap-3 p-2 hover:bg-slate-50 dark:hover:bg-white/5 rounded-lg cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={selectedParticipants.includes(inst.id)}
                                                onChange={() => toggleParticipant(inst.id)}
                                                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                            />
                                            <span className="text-sm">{inst.name}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-blue-500/25"
                            >
                                {submitting ? 'Scheduling...' : 'Schedule Meeting'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
