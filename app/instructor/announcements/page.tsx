'use client'

import { useState, useEffect } from 'react'
import {
    Megaphone,
    Plus,
    Calendar,
    Search,
    Pin,
    MoreVertical,
    Filter,
    User,
    Clock,
    Send
} from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function AnnouncementsPage() {
    const [announcements, setAnnouncements] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [showCreateModal, setShowCreateModal] = useState(false)
    const [newAnnouncement, setNewAnnouncement] = useState({
        title: '',
        content: '',
        targetAudience: 'all',
        isPinned: false
    })
    const [submitting, setSubmitting] = useState(false)
    const router = useRouter()

    useEffect(() => {
        fetchAnnouncements()
    }, [])

    const fetchAnnouncements = async () => {
        try {
            const token = localStorage.getItem('instructorToken')
            if (!token) {
                router.push('/instructor/login')
                return
            }

            const res = await fetch('/api/instructor/announcements', {
                headers: { 'Authorization': `Bearer ${token}` }
            })
            if (res.ok) {
                const data = await res.json()
                setAnnouncements(data.announcements || [])
            }
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    const handleCreate = async () => {
        if (!newAnnouncement.title || !newAnnouncement.content) return
        setSubmitting(true)

        try {
            const token = localStorage.getItem('instructorToken')
            const instructorData = localStorage.getItem('instructorData')
            if (!token || !instructorData) return

            const { id: authorId } = JSON.parse(instructorData)

            const res = await fetch('/api/instructor/announcements', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    ...newAnnouncement,
                    authorId
                })
            })

            if (res.ok) {
                setShowCreateModal(false)
                setNewAnnouncement({ title: '', content: '', targetAudience: 'all', isPinned: false })
                fetchAnnouncements()
            }
        } catch (error) {
            console.error(error)
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F1A] font-plus-jakarta transition-colors duration-300">
            {/* Header */}
            <div className="sticky top-0 z-30 bg-white/80 dark:bg-[#0B0F1A]/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800">
                <div className="max-w-5xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="p-2.5 bg-indigo-600 rounded-xl text-white shadow-lg shadow-indigo-600/20">
                            <Megaphone className="w-5 h-5" strokeWidth={2.5} />
                        </div>
                        <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                            Announcements
                        </h1>
                    </div>

                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="px-5 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 hover:opacity-90 transition-opacity"
                    >
                        <Plus className="w-4 h-4" />
                        <span>New Post</span>
                    </button>
                </div>
            </div>

            <main className="max-w-5xl mx-auto p-6 lg:p-10 space-y-8">
                {loading ? (
                    <div className="space-y-6">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-40 bg-slate-200 dark:bg-white/5 rounded-3xl animate-pulse"></div>
                        ))}
                    </div>
                ) : announcements.length > 0 ? (
                    announcements.map((item) => (
                        <div
                            key={item.id}
                            className="group bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-[2rem] p-8 hover:shadow-xl transition-all duration-300 relative overflow-hidden"
                        >
                            {item.is_pinned && (
                                <div className="absolute top-0 right-0 p-4">
                                    <Pin className="w-5 h-5 text-indigo-500 fill-current rotate-45" />
                                </div>
                            )}

                            <div className="flex items-start justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-500 dark:text-slate-400 font-bold text-sm">
                                        <User className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-900 dark:text-white">Instructor</p>
                                        <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                                            <Clock className="w-3 h-3" />
                                            {new Date(item.created_at).toLocaleDateString()}
                                        </div>
                                    </div>
                                </div>

                                <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${item.target_audience === 'students'
                                        ? 'bg-blue-500/10 border-blue-500/20 text-blue-600'
                                        : item.target_audience === 'instructors'
                                            ? 'bg-purple-500/10 border-purple-500/20 text-purple-600'
                                            : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600'
                                    }`}>
                                    {item.target_audience}
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h3 className="text-2xl font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors">
                                    {item.title}
                                </h3>
                                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                                    {item.content}
                                </p>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-20">
                        <div className="w-20 h-20 bg-slate-100 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
                            <Megaphone className="w-8 h-8" />
                        </div>
                        <p className="text-slate-500 font-medium">No announcements yet.</p>
                    </div>
                )}
            </main>

            {/* Create Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowCreateModal(false)}></div>
                    <div className="relative w-full max-w-lg bg-white dark:bg-[#0B0F1A] rounded-[2rem] shadow-2xl overflow-hidden p-8 space-y-6 animate-in zoom-in-95">
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white">New Announcement</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Title</label>
                                <input
                                    type="text"
                                    value={newAnnouncement.title}
                                    onChange={e => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl font-semibold outline-none focus:ring-2 focus:ring-indigo-500/50"
                                    placeholder="Important Update..."
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Content</label>
                                <textarea
                                    rows={4}
                                    value={newAnnouncement.content}
                                    onChange={e => setNewAnnouncement({ ...newAnnouncement, content: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl font-medium outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none"
                                    placeholder="Details of the announcement..."
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Audience</label>
                                    <select
                                        value={newAnnouncement.targetAudience}
                                        onChange={e => setNewAnnouncement({ ...newAnnouncement, targetAudience: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl font-semibold outline-none"
                                    >
                                        <option value="all">Everyone</option>
                                        <option value="students">Students Only</option>
                                        <option value="instructors">Instructors Only</option>
                                    </select>
                                </div>
                                <div className="flex items-center gap-3 pt-6">
                                    <input
                                        type="checkbox"
                                        checked={newAnnouncement.isPinned}
                                        onChange={e => setNewAnnouncement({ ...newAnnouncement, isPinned: e.target.checked })}
                                        className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                    />
                                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Pin to top</label>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={handleCreate}
                            disabled={submitting}
                            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
                        >
                            {submitting ? 'Posting...' : 'Post Announcement'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
