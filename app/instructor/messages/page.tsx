'use client'

import { useState, useEffect } from 'react'
import {
  MessageSquare,
  Send,
  Search,
  MoreVertical,
  Paperclip,
  Smile,
  Clock,
  Check,
  CheckCheck,
  Loader2,
  User,
  Trash2,
  X,
  ChevronLeft,
  Sparkles,
  SearchIcon,
  Trash,
  Layout,
  Info,
  ArrowRight,
  ShieldCheck,
  Zap,
  PhoneCall,
  Activity,
  Cpu,
  Monitor,
  ArrowLeft
} from 'lucide-react'
import { useRouter } from 'next/navigation'

interface Message {
  id: string
  sender: string
  content: string
  timestamp: string
  isRead: boolean
  isStudent: boolean
}

interface Conversation {
  studentEmail: string
  lastMessage: any
  unreadCount: number
  messages: any[]
}

export default function InstructorMessagesPage() {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)
  const [newMessage, setNewMessage] = useState('')
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [wasSent, setWasSent] = useState(false)
  const [instructorEmail, setInstructorEmail] = useState('')
  const [deletingMessageId, setDeletingMessageId] = useState<string | null>(null)
  const [showClearConfirm, setShowClearConfirm] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const instructorData = localStorage.getItem('instructorData')
    if (instructorData) {
      const parsed = JSON.parse(instructorData)
      setInstructorEmail(parsed.email || '')
    }
    fetchConversations()
  }, [])

  useEffect(() => {
    if (selectedConversation && instructorEmail) {
      fetchMessages()
      const interval = setInterval(fetchMessages, 5000)
      return () => clearInterval(interval)
    }
  }, [selectedConversation, instructorEmail])

  const fetchConversations = async () => {
    try {
      setLoading(true)
      const instructorData = localStorage.getItem('instructorData')
      if (!instructorData) return

      const parsed = JSON.parse(instructorData)
      const email = parsed.email

      const response = await fetch(`/api/messages?user_email=${encodeURIComponent(email)}&user_type=instructor`)
      const data = await response.json()

      if (data.success) {
        setConversations(data.conversations || [])
        if (data.conversations && data.conversations.length > 0 && !selectedConversation) {
          setSelectedConversation(data.conversations[0])
        }
      }
    } catch (error) {
      console.error('Error fetching conversations:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchMessages = async () => {
    if (!selectedConversation || !instructorEmail) return

    try {
      const instructorData = localStorage.getItem('instructorData')
      if (!instructorData) return

      const parsed = JSON.parse(instructorData)
      const email = parsed.email

      const response = await fetch(`/api/messages?user_email=${encodeURIComponent(email)}&user_type=instructor`)
      const data = await response.json()

      if (data.success) {
        const conv = data.conversations.find((c: any) => c.studentEmail === selectedConversation.studentEmail)
        if (conv) {
          const formatted = conv.messages.map((msg: any) => ({
            id: msg.id,
            sender: msg.sender_type === 'student' ? 'Student' : 'You',
            content: msg.message,
            timestamp: formatTimestamp(msg.created_at),
            isRead: msg.read,
            isStudent: msg.sender_type === 'student'
          }))
          setMessages(formatted.reverse())
        }
      }
    } catch (error) {
      console.error('Error fetching messages:', error)
    }
  }

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || !instructorEmail || sending) return

    try {
      setSending(true)
      const instructorData = localStorage.getItem('instructorData')
      if (!instructorData) return

      const parsed = JSON.parse(instructorData)
      const instructorId = parsed.id

      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_email: selectedConversation.studentEmail,
          instructor_id: instructorId,
          message: newMessage.trim(),
          sender_type: 'instructor'
        })
      })

      const data = await response.json()
      if (data.success) {
        setNewMessage('')
        setWasSent(true)
        setTimeout(() => setWasSent(false), 3000)
        fetchMessages()
        fetchConversations()
      }
    } catch (error) {
      console.error('Error sending message:', error)
    } finally {
      setSending(false)
    }
  }

  const handleDeleteMessage = async (messageId: string) => {
    if (!confirm('Purge this transmission from the registry?')) return

    try {
      setDeletingMessageId(messageId)
      const response = await fetch(`/api/messages?message_id=${messageId}`, {
        method: 'DELETE'
      })

      const data = await response.json()
      if (data.success) {
        fetchMessages()
        fetchConversations()
      }
    } catch (error) {
      console.error('Error deleting message:', error)
    } finally {
      setDeletingMessageId(null)
    }
  }

  const handleClearConversation = async () => {
    if (!selectedConversation || !instructorEmail) return

    try {
      const instructorData = localStorage.getItem('instructorData')
      if (!instructorData) return

      const parsed = JSON.parse(instructorData)
      const email = parsed.email

      const response = await fetch(
        `/api/messages?conversation_id=${encodeURIComponent(selectedConversation.studentEmail)}&user_type=instructor&user_email=${encodeURIComponent(email)}`,
        { method: 'DELETE' }
      )

      const data = await response.json()
      if (data.success) {
        setShowClearConfirm(false)
        setSelectedConversation(null)
        fetchConversations()
      }
    } catch (error) {
      console.error('Error clearing conversation:', error)
    }
  }

  const formatTimestamp = (timeString: string) => {
    const date = new Date(timeString)
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }

  const formatRelativeTime = (timeString: string) => {
    const date = new Date(timeString)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes}m`
    if (hours < 24) return `${hours}h`
    if (days < 7) return `${days}d`
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  const filteredConversations = conversations.filter(conversation =>
    conversation.studentEmail.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (!mounted) return null

  return (
    <div className="h-screen flex flex-col relative overflow-hidden transition-colors duration-700 font-plus-jakarta bg-white dark:bg-[#0B0F1A]">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[5%] right-[5%] w-[800px] h-[800px] bg-blue-500/[0.02] rounded-full blur-[140px]"></div>
        <div className="absolute bottom-[5%] left-[5%] w-[600px] h-[600px] bg-purple-500/[0.02] rounded-full blur-[140px]"></div>
      </div>

      <div className="flex-1 flex overflow-hidden relative z-10">
        {/* Left Sidebar: Threads */}
        <div className="w-[450px] border-r border-slate-100 dark:border-white/[0.03] flex flex-col bg-slate-50/10 dark:bg-black/20 backdrop-blur-3xl">
          <div className="p-12 lg:p-14 space-y-12">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)] animate-pulse"></div>
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-[0.4em] leading-none">Network Hub</span>
                </div>
                <h1 className="text-5xl font-semibold text-slate-900 dark:text-white tracking-tighter uppercase leading-none">Threads</h1>
              </div>
              <div className="w-16 h-16 rounded-[2rem] bg-slate-900 dark:bg-white flex items-center justify-center text-white dark:text-slate-900 shadow-2xl border border-white/5 transition-transform hover:rotate-6 duration-700">
                <MessageSquare strokeWidth={1.5} className="w-8 h-8" />
              </div>
            </div>

            <div className="relative group/search">
              <Search strokeWidth={1.5} className="absolute left-8 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within/search:text-blue-500 transition-colors" />
              <input
                type="text"
                placeholder="Lookup endpoint..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-20 pr-10 py-6 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2.5rem] text-lg font-medium outline-none transition-all placeholder:opacity-20 shadow-inner"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar px-8 space-y-6 pb-12">
            {loading ? (
              <div className="flex flex-col items-center justify-center h-64 space-y-8 animate-in fade-in duration-1000">
                <div className="relative">
                  <div className="absolute inset-0 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
                  <Loader2 strokeWidth={1.5} className="w-12 h-12 text-slate-300 animate-spin relative z-10" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[0.5em] text-slate-400 animate-pulse">Syncing Narrative...</span>
              </div>
            ) : filteredConversations.length > 0 ? (
              filteredConversations.map((conv, idx) => (
                <div
                  key={conv.studentEmail}
                  onClick={() => setSelectedConversation(conv)}
                  className={`p-8 lg:p-10 rounded-[3.5rem] cursor-pointer transition-all duration-700 relative group flex items-start gap-8 border-none animate-in slide-in-from-left-8 ${selectedConversation?.studentEmail === conv.studentEmail
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-2xl scale-[1.02]'
                    : 'bg-white/40 dark:bg-white/[0.01] hover:bg-white dark:hover:bg-white/[0.03] shadow-sm'}`}
                  style={{ animationDelay: `${idx * 100}ms` }}
                >
                  <div className={`w-20 h-20 rounded-[1.75rem] flex items-center justify-center border transition-all duration-700 shrink-0 ${selectedConversation?.studentEmail === conv.studentEmail ? 'bg-white/10 border-white/20' : 'bg-slate-50 dark:bg-white/[0.03] border-slate-100 dark:border-white/5 shadow-inner'}`}>
                    <User strokeWidth={1.5} className={`w-10 h-10 ${selectedConversation?.studentEmail === conv.studentEmail ? 'text-white dark:text-slate-900' : 'text-slate-400'}`} />
                  </div>
                  <div className="flex-1 min-w-0 space-y-3 pt-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-xl truncate uppercase tracking-tight">{conv.studentEmail.split('@')[0]}</h4>
                      <span className={`text-[10px] font-bold uppercase tracking-widest opacity-40`}>
                        {conv.lastMessage ? formatRelativeTime(conv.lastMessage.created_at) : ''}
                      </span>
                    </div>
                    <p className={`text-[15px] truncate italic font-light leading-relaxed opacity-80 ${selectedConversation?.studentEmail === conv.studentEmail ? 'text-blue-100 dark:text-slate-500' : 'text-slate-500'}`}>
                      {conv.lastMessage?.message || 'New session authorized...'}
                    </p>
                  </div>
                  {conv.unreadCount > 0 && (
                    <div className="absolute top-10 right-10 w-3 h-3 bg-blue-500 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.8)] ring-4 ring-white dark:ring-[#0B0F1A] animate-pulse"></div>
                  )}
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-64 space-y-8 opacity-20">
                <div className="w-24 h-24 bg-slate-50 dark:bg-white/[0.02] rounded-[2.5rem] flex items-center justify-center border border-slate-100 dark:border-white/5 shadow-inner">
                  <MessageSquare strokeWidth={0.5} className="w-12 h-12" />
                </div>
                <p className="text-[11px] font-bold uppercase tracking-[0.5em]">Registry Offline</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Section: Chat Workspace */}
        <div className="flex-1 flex flex-col bg-white/20 dark:bg-black/10 backdrop-blur-md relative overflow-hidden">
          {selectedConversation ? (
            <>
              {/* Workspace Header */}
              <div className="p-12 lg:px-20 border-b border-slate-100 dark:border-white/[0.03] flex items-center justify-between bg-white/40 dark:bg-white/[0.01] backdrop-blur-3xl relative z-20">
                <div className="flex items-center gap-10">
                  <div className="relative">
                    <div className="w-24 h-24 bg-slate-900 dark:bg-white rounded-[2.5rem] flex items-center justify-center text-white dark:text-slate-900 shadow-2xl transition-transform hover:rotate-6 duration-1000 border border-white/5">
                      <User strokeWidth={1} className="w-12 h-12" />
                    </div>
                    <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-emerald-500 border-[7px] border-white dark:border-[#0B0F1A] rounded-full shadow-lg"></div>
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-4xl font-semibold text-slate-900 dark:text-white tracking-tighter uppercase leading-none">{selectedConversation.studentEmail}</h3>
                    <div className="flex items-center gap-10">
                      <div className="flex items-center gap-3 px-4 py-1.5 bg-emerald-500/10 text-emerald-500 rounded-xl border border-emerald-500/10 backdrop-blur-md">
                        <ShieldCheck strokeWidth={2.5} className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase tracking-widest leading-none">Secured Node</span>
                      </div>
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800"></div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest opacity-60 leading-none">Transmission Session v2.9</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-8">
                  <button className="p-6 bg-white/60 dark:bg-white/[0.03] border border-slate-100 dark:border-white/5 rounded-[2rem] text-slate-400 hover:text-blue-500 transition-all active:scale-90 shadow-sm">
                    <PhoneCall strokeWidth={1.5} className="w-7 h-7" />
                  </button>
                  <div className="relative">
                    <button
                      onClick={(e) => { e.stopPropagation(); setShowClearConfirm(!showClearConfirm); }}
                      className="p-6 bg-white/60 dark:bg-white/[0.03] border border-slate-100 dark:border-white/5 rounded-[2rem] text-slate-400 hover:text-red-500 transition-all active:scale-90 shadow-sm"
                    >
                      <MoreVertical strokeWidth={1.5} className="w-7 h-7" />
                    </button>
                    {showClearConfirm && (
                      <div className="absolute right-0 top-full mt-8 cc-glass p-3 border shadow-[0_40px_100px_rgba(0,0,0,0.5)] z-[100] min-w-[320px] rounded-[2.5rem] animate-in zoom-in-95 duration-700 bg-white/80 dark:bg-[#0B0F1A]/80 backdrop-blur-3xl">
                        <button
                          onClick={handleClearConversation}
                          className="w-full px-10 py-6 text-left text-red-500 hover:bg-red-500/10 rounded-[1.75rem] flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.4em] transition-all group"
                        >
                          Purge Session
                          <Trash strokeWidth={2} className="w-6 h-6 group-hover:rotate-12 transition-transform duration-500" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Message Thread */}
              <div className="flex-1 overflow-y-auto p-12 lg:p-24 space-y-16 custom-scrollbar relative z-10 bg-slate-50/20 dark:bg-[#0B0F1A]/20">
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center space-y-12 opacity-20">
                    <div className="w-40 h-40 bg-white/40 dark:bg-white/[0.01] rounded-[4rem] flex items-center justify-center border border-slate-100 dark:border-white/5 shadow-inner">
                      <MessageSquare strokeWidth={0.5} className="w-20 h-20" />
                    </div>
                    <div className="text-center space-y-6">
                      <p className="text-3xl font-light italic max-w-sm uppercase tracking-widest leading-relaxed">Transmission initialized. <br />Awaiting operational data.</p>
                      <Sparkles className="w-10 h-10 text-blue-500 mx-auto animate-pulse" />
                    </div>
                  </div>
                ) : (
                  <div className="max-w-4xl mx-auto space-y-16">
                    {messages.map((msg, midx) => (
                      <div key={msg.id} className={`flex ${msg.isStudent ? 'justify-start' : 'justify-end'} group animate-in slide-in-from-bottom-8 duration-700`} style={{ animationDelay: `${midx * 50}ms` }}>
                        <div className={`max-w-[80%] space-y-4`}>
                          <div className={`p-12 lg:p-14 rounded-[4.5rem] shadow-2xl transition-all duration-1000 group-hover:scale-[1.01] ${msg.isStudent
                            ? 'bg-white/80 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 text-slate-800 dark:text-slate-200 rounded-bl-none backdrop-blur-md'
                            : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-br-none shadow-blue-500/5 backdrop-blur-md'
                            }`}>
                            <p className="text-xl lg:text-2xl font-light leading-relaxed tracking-tight">{msg.content}</p>
                            <div className="flex items-center justify-between mt-12 gap-12 border-t border-current opacity-10 pt-8">
                              <span className="text-[10px] font-bold uppercase tracking-[0.5em]">{msg.timestamp}</span>
                              <div className="flex items-center gap-8">
                                {!msg.isStudent && (
                                  <div className="flex items-center gap-3 px-4 py-1.5 bg-white/10 dark:bg-black/10 rounded-full border border-white/10 dark:border-black/10">
                                    <div className="flex items-center gap-1.5">
                                      {msg.isRead ? <CheckCheck strokeWidth={3} className="w-4 h-4 text-emerald-400" /> : <Check strokeWidth={3} className="w-4 h-4 opacity-40 text-blue-400" />}
                                    </div>
                                    <span className="text-[9px] font-bold uppercase tracking-widest opacity-60">{msg.isRead ? 'Synchronized' : 'Transmitting'}</span>
                                  </div>
                                )}
                                <button
                                  onClick={() => handleDeleteMessage(msg.id)}
                                  className="opacity-0 group-hover:opacity-100 p-4 hover:bg-red-500/10 rounded-[1.5rem] transition-all active:scale-90 group/trash"
                                >
                                  <Trash2 strokeWidth={1.5} className="w-6 h-6 text-red-500 group-hover/trash:scale-110 transition-transform" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Input Workspace */}
              <div className="p-12 lg:p-20 border-t border-slate-100 dark:border-white/[0.03] bg-white/95 dark:bg-[#0B0F1A]/95 backdrop-blur-3xl relative z-20">
                <div className="max-w-5xl mx-auto space-y-12">
                  <div className="cc-glass rounded-[4.5rem] p-10 lg:p-12 border-none shadow-2xl flex items-end gap-10 focus-within:ring-4 focus-within:ring-blue-500/5 transition-all bg-white/60 dark:bg-white/[0.01] backdrop-blur-md border border-white/5">
                    <button className="p-7 bg-slate-50 dark:bg-white/[0.05] rounded-[2rem] text-slate-400 hover:text-blue-500 transition-all active:scale-90 shadow-sm group">
                      <Paperclip strokeWidth={1.5} className="w-9 h-9 group-hover:rotate-12 transition-transform" />
                    </button>
                    <textarea
                      rows={1}
                      value={newMessage}
                      placeholder="Compose pedagogical directive..."
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
                      className="flex-1 bg-transparent border-none focus:ring-0 text-slate-900 dark:text-white placeholder:text-slate-300 dark:placeholder:text-slate-700 font-light py-8 resize-none max-h-72 text-2xl lg:text-3xl tracking-tight"
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim() || sending}
                      className={`p-10 rounded-[3rem] transition-all relative active:scale-95 shadow-[0_30px_60px_rgba(0,0,0,0.3)] group ${wasSent ? 'bg-emerald-500 scale-[1.05]' : 'bg-slate-900 dark:bg-white'} disabled:opacity-20`}
                    >
                      {sending ? (
                        <Loader2 className="w-12 h-12 animate-spin text-white dark:text-slate-900" />
                      ) : wasSent ? (
                        <CheckCheck strokeWidth={3} className="w-12 h-12 text-white animate-in zoom-in duration-700" />
                      ) : (
                        <Send strokeWidth={2.5} className="w-10 h-10 text-white dark:text-slate-900 group-hover:translate-x-3 group-hover:-translate-y-3 transition-transform duration-700" />
                      )}
                    </button>
                  </div>
                  <div className="flex items-center justify-center gap-16 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.6em] opacity-40">
                    <div className="flex items-center gap-4">
                      <ShieldCheck strokeWidth={2} className="w-4 h-4 text-blue-500" /> Unified Cryptographic Shield
                    </div>
                    <div className="flex items-center gap-4">
                      <Cpu strokeWidth={2} className="w-4 h-4 text-emerald-500" /> Real-time Node Sync
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center space-y-20 animate-in fade-in duration-1000">
              <div className="relative">
                <div className="absolute inset-0 bg-blue-500/10 blur-[140px] rounded-full scale-150 animate-pulse"></div>
                <div className="w-56 h-56 bg-white/40 dark:bg-white/[0.01] rounded-[6rem] flex items-center justify-center border border-slate-100 dark:border-white/5 shadow-inner relative z-10 transition-transform hover:scale-105 duration-[3s] backdrop-blur-md">
                  <MessageSquare strokeWidth={0.5} className="w-28 h-28 text-slate-200 dark:text-slate-800" />
                </div>
                <div className="absolute top-0 right-0 p-8">
                  <Sparkles className="w-20 h-20 text-blue-500 animate-pulse opacity-10" />
                </div>
              </div>
              <div className="text-center space-y-8 relative z-10 px-12">
                <h3 className="text-6xl font-semibold text-slate-900 dark:text-white tracking-widest uppercase leading-none">Console Idle</h3>
                <p className="text-slate-500 dark:text-slate-500 text-3xl font-light italic max-w-2xl mx-auto leading-relaxed opacity-60">Authorize a communication thread from the network registry to initialize pedagogical transmission.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0, 0, 0, 0.05); border-radius: 10px; }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.05); }
      `}</style>
    </div>
  )
}
