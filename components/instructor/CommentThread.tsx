'use client'

import { useState, useEffect } from 'react'
import { Send, User } from 'lucide-react'

export default function CommentThread({ reportId }: { reportId: string }) {
    const [comments, setComments] = useState<any[]>([])
    const [newComment, setNewComment] = useState('')
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        fetchComments()
    }, [reportId])

    const fetchComments = async () => {
        try {
            const res = await fetch(`/api/reports/${reportId}/comments`)
            if (res.ok) {
                const data = await res.json()
                setComments(data.comments || [])
            }
        } catch (error) {
            console.error(error)
        }
    }

    const postComment = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newComment.trim()) return

        setSubmitting(true)
        const instructorData = localStorage.getItem('instructorData')
        if (!instructorData) return

        const { id: authorId, role } = JSON.parse(instructorData)

        try {
            const res = await fetch(`/api/reports/${reportId}/comments`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ authorId, role: role || 'instructor', content: newComment })
            })

            if (res.ok) {
                setNewComment('')
                fetchComments()
            }
        } catch (error) {
            console.error(error)
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="mt-8 border-t border-slate-100 dark:border-white/5 pt-6">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4">Discussion</h4>

            <div className="space-y-4 mb-6 max-h-60 overflow-y-auto custom-scrollbar">
                {comments.length === 0 && <p className="text-xs text-slate-400">No comments yet.</p>}
                {comments.map((comment) => (
                    <div key={comment.id} className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center text-xs font-bold text-slate-500">
                            {comment.author_instructor?.profile_image ? (
                                <img src={comment.author_instructor.profile_image} alt="" className="w-full h-full rounded-full object-cover" />
                            ) : (
                                <User className="w-4 h-4" />
                            )}
                        </div>
                        <div className="flex-1 bg-slate-50 dark:bg-white/5 rounded-2xl rounded-tl-none p-3 text-sm">
                            <div className="flex justify-between items-center mb-1">
                                <span className="font-bold text-slate-700 dark:text-slate-300 text-xs">
                                    {comment.role === 'lead_instructor' ? 'Lead Instructor' : 'Instructor'}
                                </span>
                                <span className="text-[10px] text-slate-400">{new Date(comment.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            <p className="text-slate-600 dark:text-slate-400">{comment.content}</p>
                        </div>
                    </div>
                ))}
            </div>

            <form onSubmit={postComment} className="flex gap-2">
                <input
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Type a comment..."
                    className="flex-1 px-4 py-2 bg-slate-100 dark:bg-white/5 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <button
                    disabled={submitting}
                    className="p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50"
                >
                    <Send className="w-4 h-4" />
                </button>
            </form>
        </div>
    )
}
