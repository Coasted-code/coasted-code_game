'use client'

import { useState, useEffect, useRef } from 'react'
import { Send, Search, MessageSquare, Loader2, Check, CheckCheck, Trash2 } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'

interface Message {
  id: string
  message: string
  sender_type: 'student' | 'instructor'
  read: boolean
  created_at: string
}

interface Conversation {
  studentEmail: string
  messages: Message[]
  lastMessage: Message | null
  unreadCount: number
}

export default function InstructorMessagesPage() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [active, setActive] = useState<Conversation | null>(null)
  const [input, setInput] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [instructorId, setInstructorId] = useState<string>('')
  const [instructorEmail, setInstructorEmail] = useState<string>('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const token = localStorage.getItem('instructorToken')
    if (!token) { router.push('/instructor/login'); return }
    const data = localStorage.getItem('instructorData')
    if (data) {
      const parsed = JSON.parse(data)
      setInstructorId(parsed.id)
      setInstructorEmail(parsed.email)
    }
  }, [])

  useEffect(() => {
    if (instructorEmail) {
      const toEmail = searchParams.get('to') || undefined
      fetchConversations(toEmail)
    }
  }, [instructorEmail])

  // Poll for new messages every 5 seconds
  useEffect(() => {
    if (!instructorEmail) return
    const interval = setInterval(fetchConversations, 5000)
    return () => clearInterval(interval)
  }, [instructorEmail, active])

  // Scroll to bottom when messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [active?.messages])

  const fetchConversations = async (toEmail?: string) => {
    try {
      const res = await fetch(`/api/messages?user_email=${encodeURIComponent(instructorEmail)}&user_type=instructor`)
      if (!res.ok && res.headers.get('content-type')?.includes('text/html')) throw new Error('Server error')
      const data = await res.json()
      if (data.success) {
        const convs: Conversation[] = data.conversations

        // If opening from students page, ensure that student is in the list
        const targetEmail = toEmail || searchParams.get('to')
        if (targetEmail) {
          const exists = convs.find(c => c.studentEmail === targetEmail)
          if (!exists) {
            // Add a blank conversation for this student so instructor can message first
            convs.unshift({ studentEmail: targetEmail, messages: [], lastMessage: null, unreadCount: 0 })
          }
          // Auto-select
          const target = convs.find(c => c.studentEmail === targetEmail)
          if (target) setActive(target)
        }

        setConversations(convs)
        // Keep active chat in sync (messages update)
        if (active && !toEmail) {
          const updated = convs.find(c => c.studentEmail === active.studentEmail)
          if (updated) setActive(updated)
        }
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const openConversation = async (conv: Conversation) => {
    setActive(conv)
    // Mark student messages as read
    if (conv.unreadCount > 0 && instructorId) {
      try {
        await fetch('/api/messages', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ instructor_id: instructorId, student_email: conv.studentEmail })
        })
        // Update local unread count
        setConversations(prev => prev.map(c =>
          c.studentEmail === conv.studentEmail ? { ...c, unreadCount: 0 } : c
        ))
      } catch (e) {
        console.error(e)
      }
    }
  }

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || !active || !instructorId || sending) return

    const text = input.trim()
    setInput('')
    setSending(true)

    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_email: active.studentEmail,
          instructor_id: instructorId,
          message: text,
          sender_type: 'instructor'
        })
      })
      const data = await res.json()
      if (data.success) {
        // Optimistic: add to UI immediately, then re-fetch
        const newMsg: Message = {
          id: data.message.id,
          message: text,
          sender_type: 'instructor',
          read: false,
          created_at: new Date().toISOString()
        }
        setActive(prev => prev ? { ...prev, messages: [...prev.messages, newMsg] } : prev)
        fetchConversations()
      }
    } catch (e) {
      console.error(e)
    } finally {
      setSending(false)
    }
  }

  const deleteMessage = async (messageId: string) => {
    if (!confirm('Delete this message?')) return
    try {
      await fetch(`/api/messages?message_id=${messageId}`, { method: 'DELETE' })
      setActive(prev => prev ? { ...prev, messages: prev.messages.filter(m => m.id !== messageId) } : prev)
      fetchConversations()
    } catch (e) {
      console.error(e)
    }
  }

  const formatTime = (ts: string) => {
    const d = new Date(ts), now = new Date()
    const diff = now.getTime() - d.getTime()
    const mins = Math.floor(diff / 60000)
    const hrs = Math.floor(mins / 60)
    const days = Math.floor(hrs / 24)
    if (mins < 1) return 'Just now'
    if (mins < 60) return `${mins}m ago`
    if (hrs < 24) return `${hrs}h ago`
    if (days < 7) return `${days}d ago`
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  const getInitials = (email: string) =>
    email?.split('@')[0]?.slice(0, 2).toUpperCase() || '??'

  const filtered = conversations.filter(c =>
    c.studentEmail.toLowerCase().includes(search.toLowerCase())
  )

  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0)

  return (
    <div className="h-[calc(100vh-80px)] flex bg-slate-50 dark:bg-slate-950 overflow-hidden">

      {/* ── Sidebar ── */}
      <div className="w-72 lg:w-80 flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex-shrink-0">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Messages</h2>
            {totalUnread > 0 && (
              <span className="px-2 py-0.5 bg-blue-600 text-white text-xs font-bold rounded-full">
                {totalUnread}
              </span>
            )}
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search students..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>
        </div>

        {/* Conversation list */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-6 text-center">
              <MessageSquare className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-500">No messages yet</p>
              <p className="text-xs text-slate-400 mt-1">Students who message you will appear here.</p>
            </div>
          ) : (
            filtered.map(conv => {
              const isActive = active?.studentEmail === conv.studentEmail
              return (
                <div
                  key={conv.studentEmail}
                  onClick={() => openConversation(conv)}
                  className={`flex items-center gap-3 px-4 py-3.5 cursor-pointer border-b border-slate-50 dark:border-slate-800 transition-colors ${
                    isActive
                      ? 'bg-blue-50 dark:bg-blue-900/20'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold ${
                    isActive ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}>
                    {getInitials(conv.studentEmail)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {conv.studentEmail.split('@')[0]}
                      </span>
                      <span className="text-[10px] text-slate-400 flex-shrink-0 ml-2">
                        {conv.lastMessage ? formatTime(conv.lastMessage.created_at) : ''}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className={`text-xs truncate ${
                        conv.unreadCount > 0 ? 'font-semibold text-slate-800 dark:text-slate-200' : 'text-slate-500 dark:text-slate-400'
                      }`}>
                        {conv.lastMessage
                          ? (conv.lastMessage.sender_type === 'instructor' ? 'You: ' : '') + conv.lastMessage.message
                          : 'No messages yet'}
                      </p>
                      {conv.unreadCount > 0 && (
                        <span className="ml-2 w-5 h-5 bg-blue-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center flex-shrink-0">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* ── Chat area ── */}
      <div className="flex-1 flex flex-col min-w-0">
        {active ? (
          <>
            {/* Chat header */}
            <div className="flex items-center gap-3 px-6 py-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex-shrink-0">
              <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold">
                {getInitials(active.studentEmail)}
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white text-sm">
                  {active.studentEmail.split('@')[0]}
                </h3>
                <p className="text-xs text-slate-400">{active.studentEmail}</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-slate-50 dark:bg-slate-950">
              {active.messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center pb-10">
                  <div className="w-14 h-14 bg-slate-200 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
                    <MessageSquare className="w-7 h-7 text-slate-400" />
                  </div>
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No messages yet</p>
                  <p className="text-xs text-slate-400 mt-1">Wait for {active.studentEmail.split('@')[0]} to send the first message, or say hi!</p>
                </div>
              ) : (
                active.messages.map(msg => {
                  const isMe = msg.sender_type === 'instructor'
                  return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} group`}>
                      {!isMe && (
                        <div className="w-7 h-7 rounded-full bg-slate-300 dark:bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-300 mr-2 flex-shrink-0 self-end mb-1">
                          {getInitials(active.studentEmail)}
                        </div>
                      )}
                      <div className={`max-w-[65%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                        <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                          isMe
                            ? 'bg-blue-600 text-white rounded-br-sm'
                            : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-bl-sm'
                        }`}>
                          {msg.message}
                        </div>
                        <div className={`flex items-center gap-2 mt-1 px-1 ${isMe ? 'flex-row-reverse' : ''}`}>
                          <span className="text-[10px] text-slate-400">{formatTime(msg.created_at)}</span>
                          {isMe && (
                            msg.read
                              ? <CheckCheck className="w-3 h-3 text-blue-500" />
                              : <Check className="w-3 h-3 text-slate-400" />
                          )}
                          <button
                            onClick={() => deleteMessage(msg.id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-500"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <form onSubmit={sendMessage} className="flex items-center gap-3 px-5 py-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex-shrink-0">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder={`Reply to ${active.studentEmail.split('@')[0]}...`}
                className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
              />
              <button
                type="submit"
                disabled={!input.trim() || sending}
                className="w-11 h-11 flex items-center justify-center bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-xl transition-all active:scale-95 flex-shrink-0"
              >
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="w-16 h-16 bg-slate-200 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-5">
              <MessageSquare className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Your messages</h3>
            <p className="text-sm text-slate-500 max-w-xs">
              {conversations.length === 0
                ? 'No messages yet. When students send you a message, it will appear here.'
                : 'Select a conversation from the left to start chatting.'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
