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
  PhoneCall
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

  useEffect(() => {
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

  useEffect(() => {
    const handleClickOutside = () => setShowClearConfirm(false)
    if (showClearConfirm) {
      document.addEventListener('click', handleClickOutside)
      return () => document.removeEventListener('click', handleClickOutside)
    }
  }, [showClearConfirm])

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
    if (!confirm('Are you sure you want to delete this message?')) return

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

  return (
    <div className="h-screen flex flex-col relative overflow-hidden transition-colors duration-500 font-plus-jakarta bg-white dark:bg-[#0B0F1A]">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[5%] right-[5%] w-[600px] h-[600px] bg-blue-500/[0.03] rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[5%] left-[5%] w-[500px] h-[500px] bg-indigo-500/[0.03] rounded-full blur-[100px]"></div>
      </div>

      {/* Main Container */}
      <div className="flex-1 flex overflow-hidden relative z-10">
        {/* Left Sidebar: Threads */}
        <div className="w-[400px] border-r border-slate-100 dark:border-white/[0.05] flex flex-col bg-slate-50/50 dark:bg-black/10 backdrop-blur-xl">
          <div className="p-8 space-y-8">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white uppercase tracking-tight">Messages</h1>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Instructor Comms</p>
              </div>
              <button className="p-3 bg-white dark:bg-white/[0.05] border border-slate-200 dark:border-white/10 rounded-2xl shadow-sm text-slate-400 hover:text-blue-500 transition-all">
                <Zap className="w-5 h-5" />
              </button>
            </div>

            <div className="relative group">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
              <input
                type="text"
                placeholder="Lookup constituent..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="cc-input w-full pl-14 pr-6 py-4 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl text-sm font-medium"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar px-4 space-y-2">
            {loading ? (
              <div className="flex flex-col items-center justify-center h-48 space-y-4 opacity-50">
                <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Syncing Threads...</span>
              </div>
            ) : filteredConversations.map((conv) => (
              <div
                key={conv.studentEmail}
                onClick={() => setSelectedConversation(conv)}
                className={`p-6 rounded-[2rem] cursor-pointer transition-all duration-300 relative group flex items-start gap-4 border ${selectedConversation?.studentEmail === conv.studentEmail
                  ? 'bg-blue-600 text-white shadow-2xl shadow-blue-900/30 border-blue-500'
                  : 'bg-white/40 dark:bg-white/[0.02] border-slate-100 dark:border-white/5 hover:border-blue-500/30'}`}
              >
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border transition-all ${selectedConversation?.studentEmail === conv.studentEmail ? 'bg-white/10 border-white/20' : 'bg-slate-100 dark:bg-white/[0.05] border-slate-200 dark:border-white/10'}`}>
                  <User className={`w-7 h-7 ${selectedConversation?.studentEmail === conv.studentEmail ? 'text-white' : 'text-slate-400'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-bold text-sm truncate uppercase tracking-tight">{conv.studentEmail.split('@')[0]}</h4>
                    <span className={`text-[9px] font-black uppercase tracking-widest opacity-60`}>
                      {conv.lastMessage ? formatRelativeTime(conv.lastMessage.created_at) : ''}
                    </span>
                  </div>
                  <p className={`text-xs truncate italic font-light ${selectedConversation?.studentEmail === conv.studentEmail ? 'text-blue-100' : 'text-slate-500'}`}>
                    {conv.lastMessage?.message || 'New session authorized...'}
                  </p>
                </div>
                {conv.unreadCount > 0 && (
                  <div className="absolute top-4 right-4 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-4 ring-white dark:ring-[#0B0F1A]"></div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right Section: Chat Workspace */}
        <div className="flex-1 flex flex-col bg-white/20 dark:bg-black/20 backdrop-blur-md">
          {selectedConversation ? (
            <>
              {/* Workspace Header */}
              <div className="p-8 lg:px-12 border-b border-slate-100 dark:border-white/[0.05] flex items-center justify-between bg-white/50 dark:bg-white/[0.02]">
                <div className="flex items-center gap-6">
                  <div className="relative">
                    <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center border border-emerald-500/20">
                      <User className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 border-4 border-white dark:border-[#0B0F1A] rounded-full"></div>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white uppercase tracking-tight">{selectedConversation.studentEmail}</h3>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-3 h-3 text-emerald-500" />
                      <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Secured Audio-Visual Feedback</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <button className="p-4 bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 rounded-2xl text-slate-400 hover:text-blue-500 transition-all active:scale-90">
                    <PhoneCall className="w-5 h-5" />
                  </button>
                  <div className="relative">
                    <button
                      onClick={(e) => { e.stopPropagation(); setShowClearConfirm(!showClearConfirm); }}
                      className="p-4 bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 rounded-2xl text-slate-400 hover:text-red-500 transition-all active:scale-90"
                    >
                      <MoreVertical className="w-5 h-5" />
                    </button>
                    {showClearConfirm && (
                      <div className="absolute right-0 top-full mt-4 cc-glass p-2 border shadow-2xl z-[100] min-w-[220px] rounded-[1.5rem] animate-in zoom-in-95 duration-300">
                        <button
                          onClick={handleClearConversation}
                          className="w-full px-6 py-4 text-left text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest transition-colors"
                        >
                          <Trash className="w-4 h-4" />
                          Purge Narrative
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Message Thread */}
              <div className="flex-1 overflow-y-auto p-12 space-y-10 custom-scrollbar">
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center space-y-6 opacity-40">
                    <div className="w-24 h-24 bg-slate-50 dark:bg-white/[0.03] rounded-[2.5rem] flex items-center justify-center border border-slate-200 dark:border-white/10">
                      <MessageSquare className="w-12 h-12" />
                    </div>
                    <p className="text-lg font-light italic text-slate-500">Initialization confirmed. Begin transmission.</p>
                  </div>
                ) : messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.isStudent ? 'justify-start' : 'justify-end'} group animate-in slide-in-from-bottom-4 duration-500`}>
                    <div className={`max-w-[70%] space-y-3`}>
                      <div className={`p-8 lg:p-10 rounded-[2.5rem] shadow-2xl transition-all duration-500 hover:shadow-3xl ${msg.isStudent
                        ? 'cc-glass border border-slate-100 dark:border-white/5 text-slate-800 dark:text-slate-200 rounded-bl-none'
                        : 'bg-blue-600 text-white rounded-br-none shadow-blue-900/30'
                        }`}>
                        <p className="text-lg font-light leading-relaxed">{msg.content}</p>
                        <div className="flex items-center justify-between mt-6 gap-6">
                          <span className={`text-[9px] font-bold uppercase tracking-[0.2em] opacity-50`}>{msg.timestamp}</span>
                          <div className="flex items-center gap-4">
                            {!msg.isStudent && (
                              <div className="flex items-center">
                                {msg.isRead ? <CheckCheck className="w-4 h-4 text-white opacity-80" /> : <Check className="w-4 h-4 text-white opacity-40" />}
                              </div>
                            )}
                            <button
                              onClick={() => handleDeleteMessage(msg.id)}
                              className="opacity-0 group-hover:opacity-100 p-2 hover:bg-black/10 rounded-xl transition-all"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Input Workspace */}
              <div className="p-8 lg:p-12 border-t border-slate-100 dark:border-white/[0.05] bg-white/80 dark:bg-white/[0.02] backdrop-blur-2xl">
                <div className="max-w-5xl mx-auto space-y-6">
                  <div className="cc-glass rounded-[3rem] p-6 lg:p-8 border shadow-inner flex items-end gap-6 focus-within:ring-2 focus-within:ring-blue-500/30 transition-all bg-white/40 dark:bg-black/40">
                    <button className="p-4 bg-slate-100 dark:bg-white/[0.05] rounded-2xl text-slate-400 hover:text-blue-500 transition-all active:scale-90">
                      <Paperclip className="w-6 h-6" />
                    </button>
                    <textarea
                      rows={1}
                      value={newMessage}
                      placeholder="Compose operational feedback..."
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
                      className="flex-1 bg-transparent border-none focus:ring-0 text-slate-900 dark:text-white placeholder-slate-400 font-light py-4 resize-none max-h-48 text-lg"
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim() || sending}
                      className={`p-6 rounded-[2rem] transition-all relative active:scale-95 shadow-2xl ${wasSent ? 'bg-emerald-500 shadow-emerald-900/40' : 'cc-btn-primary shadow-blue-900/40'} disabled:opacity-50`}
                    >
                      {sending ? (
                        <Loader2 className="w-7 h-7 animate-spin" />
                      ) : wasSent ? (
                        <CheckCheck className="w-7 h-7 text-white animate-in zoom-in duration-500" />
                      ) : (
                        <Send className="w-7 h-7" />
                      )}
                    </button>
                  </div>
                  <div className="flex items-center justify-center gap-8 text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] opacity-60">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div> Unified Encryption
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div> Real-time Registry
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center space-y-10">
              <div className="relative">
                <div className="w-32 h-32 bg-slate-50 dark:bg-white/[0.03] rounded-[3rem] flex items-center justify-center border border-slate-200 dark:border-white/10 shadow-2xl">
                  <MessageSquare className="w-14 h-14 text-slate-300 dark:text-slate-700" />
                </div>
                <Sparkles className="absolute -top-4 -right-4 w-10 h-10 text-blue-500 animate-pulse" />
              </div>
              <div className="text-center space-y-4">
                <h3 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight uppercase">Workspace Idle</h3>
                <p className="text-slate-500 dark:text-slate-500 text-lg font-light italic max-w-sm mx-auto">Select a prioritized thread from the registry to initialize communications.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0, 0, 0, 0.05); border-radius: 10px; }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.05); }
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(20px, -30px) scale(1.05); }
        }
        .animate-blob { animation: blob 15s infinite; }
      `}</style>
    </div>
  )
}
