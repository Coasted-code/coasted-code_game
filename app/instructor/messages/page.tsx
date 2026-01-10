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
  Info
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
    <div className="h-screen bg-slate-50 dark:bg-slate-900 text-gray-900 dark:text-slate-100 flex flex-col relative overflow-hidden transition-colors duration-500">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
      </div>

      {/* Header */}
      <div className="relative z-10 px-8 py-6 border-b border-gray-200 dark:border-white/10 bg-white/80 dark:bg-white/5 backdrop-blur-xl flex items-center justify-between">
        <div className="flex items-center gap-6">
          <button
            onClick={() => router.push('/instructor/dashboard')}
            className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl transition-all text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-2xl font-light tracking-tight text-gray-900 dark:text-white">Communications Hub</h1>
            <p className="text-gray-500 dark:text-slate-400 text-xs font-light uppercase tracking-widest mt-1">Direct Student Engagement</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {!loading && (
            <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg border border-emerald-500/20 text-xs font-medium">
              <div className="w-2 h-2 bg-emerald-500 dark:bg-emerald-400 rounded-full animate-pulse"></div>
              Live Channel Active
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden relative z-10">
        {/* Sidebar: Conversation List */}
        <div className="w-full lg:w-96 border-r border-gray-200 dark:border-white/10 flex flex-col bg-white/50 dark:bg-slate-900/50 backdrop-blur-md">
          {/* Search Box */}
          <div className="p-6 border-b border-gray-100 dark:border-white/5">
            <div className="relative group">
              <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-slate-500 group-focus-within:text-blue-500 dark:group-focus-within:text-blue-400 transition-colors" />
              <input
                type="text"
                placeholder="Lookup student..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 transition-all font-light text-sm"
              />
            </div>
          </div>

          {/* Conversations Scroll Area */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {loading ? (
              <div className="flex flex-col items-center justify-center h-full gap-4 text-gray-400 dark:text-slate-500 font-light">
                <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                <span className="text-xs uppercase tracking-widest">Loading Threads...</span>
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full p-8 text-center gap-4">
                <div className="p-4 bg-gray-50 dark:bg-white/5 rounded-2xl border border-gray-100 dark:border-white/5">
                  <MessageSquare className="h-8 w-8 text-gray-300 dark:text-slate-600" />
                </div>
                <div>
                  <p className="text-gray-500 dark:text-slate-400 font-light">No historical records</p>
                  <p className="text-[10px] text-gray-400 dark:text-slate-600 uppercase tracking-widest mt-1">Start a new dialog</p>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-white/5">
                {filteredConversations.map((conversation) => (
                  <div
                    key={conversation.studentEmail}
                    onClick={() => setSelectedConversation(conversation)}
                    className={`p-6 cursor-pointer transition-all relative group flex items-start gap-4 ${selectedConversation?.studentEmail === conversation.studentEmail
                        ? 'bg-blue-50 dark:bg-blue-600/10 border-r-2 border-r-blue-500'
                        : 'hover:bg-gray-50 dark:hover:bg-white/5 border-r-2 border-r-transparent'
                      }`}
                  >
                    <div className={`w-12 h-12 ${selectedConversation?.studentEmail === conversation.studentEmail ? 'bg-blue-100 dark:bg-slate-700' : 'bg-gray-100 dark:bg-slate-800'} rounded-xl flex items-center justify-center border border-gray-200 dark:border-white/10 group-hover:scale-105 transition-transform`}>
                      <User className={`w-6 h-6 ${selectedConversation?.studentEmail === conversation.studentEmail ? 'text-blue-600 dark:text-slate-400' : 'text-gray-400 dark:text-slate-500'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className={`font-medium truncate text-sm ${selectedConversation?.studentEmail === conversation.studentEmail ? 'text-gray-900 dark:text-white' : 'text-gray-600 dark:text-slate-300'}`}>
                          {conversation.studentEmail}
                        </h3>
                        <span className="text-[10px] text-gray-400 dark:text-slate-600 font-mono">
                          {conversation.lastMessage ? formatRelativeTime(conversation.lastMessage.created_at) : ''}
                        </span>
                      </div>
                      <p className={`text-xs ${selectedConversation?.studentEmail === conversation.studentEmail ? 'text-blue-600/70 dark:text-slate-500' : 'text-gray-500 dark:text-slate-500'} truncate font-light leading-relaxed`}>
                        {conversation.lastMessage?.message || 'New encryption protocol established...'}
                      </p>
                    </div>
                    {conversation.unreadCount > 0 && (
                      <div className="w-2 h-2 bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.5)] mt-1.5"></div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Main: Chat Workspace */}
        <div className="flex-1 flex flex-col bg-white/30 dark:bg-slate-900/30 backdrop-blur-sm">
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className="px-8 py-4 border-b border-gray-200 dark:border-white/10 bg-white/80 dark:bg-white/5 backdrop-blur-xl flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-emerald-500/10 dark:bg-emerald-500/20 rounded-xl flex items-center justify-center border border-emerald-500/20">
                    <User className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white text-sm">{selectedConversation.studentEmail}</h3>
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-widest">Authorized Student</span>
                    </div>
                  </div>
                </div>

                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setShowClearConfirm(!showClearConfirm)
                    }}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl transition-all text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white"
                  >
                    <MoreVertical className="h-5 w-5" />
                  </button>
                  {showClearConfirm && (
                    <div className="absolute right-0 top-full mt-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-white/10 rounded-2xl shadow-2xl z-20 min-w-[200px] overflow-hidden animate-scale-up">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleClearConversation()
                        }}
                        className="w-full px-5 py-3 text-left text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-white/5 flex items-center gap-3 text-sm transition-colors"
                      >
                        <Trash className="w-4 h-4" />
                        Purge History
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Chat Window */}
              <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center gap-4 opacity-50">
                    <Sparkles className="w-12 h-12 text-gray-300 dark:text-slate-600" />
                    <p className="text-gray-500 dark:text-slate-500 font-light italic">Beginning of communications...</p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.isStudent ? 'justify-start' : 'justify-end'} group`}
                    >
                      <div className={`max-w-[70%] space-y-2`}>
                        <div className={`px-6 py-4 rounded-3xl relative shadow-lg ${message.isStudent
                            ? 'bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-800 dark:text-slate-200 rounded-bl-none shadow-sm'
                            : 'bg-blue-600 text-white rounded-br-none shadow-blue-900/40 shadow-blue-200/50'
                          }`}>
                          <p className="text-sm font-light leading-relaxed">{message.content}</p>
                          <div className={`flex items-center justify-between mt-3 gap-4`}>
                            <span className={`text-[10px] font-mono ${message.isStudent ? 'text-gray-400 dark:text-slate-500' : 'text-blue-100/70'}`}>
                              {message.timestamp}
                            </span>
                            <div className="flex items-center gap-3">
                              {!message.isStudent && (
                                <div className="flex items-center">
                                  {message.isRead ? <CheckCheck className="h-3 w-3 text-white" /> : <Check className="h-3 w-3 text-white/50" />}
                                </div>
                              )}
                              <button
                                onClick={() => handleDeleteMessage(message.id)}
                                disabled={deletingMessageId === message.id}
                                className={`opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-black/10`}
                              >
                                {deletingMessageId === message.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Input Workspace */}
              <div className="p-8 bg-white/80 dark:bg-white/5 backdrop-blur-md border-t border-gray-200 dark:border-white/10">
                <div className="max-w-4xl mx-auto flex items-end gap-4 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-3xl p-4 focus-within:ring-2 focus-within:ring-blue-500/50 transition-all shadow-sm">
                  <button className="p-3 hover:bg-gray-100 dark:hover:bg-white/5 rounded-2xl transition-all text-gray-400 dark:text-slate-500 hover:text-gray-900 dark:hover:text-white">
                    <Paperclip className="h-5 w-5" />
                  </button>
                  <textarea
                    rows={1}
                    placeholder="Compose message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    className="flex-1 bg-transparent border-none focus:ring-0 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 font-light py-3 resize-none custom-scrollbar max-h-32 text-sm"
                  />
                  <button className="p-3 hover:bg-gray-100 dark:hover:bg-white/5 rounded-2xl transition-all text-gray-400 dark:text-slate-500 hover:text-gray-900 dark:hover:text-white">
                    <Smile className="h-5 w-5" />
                  </button>
                  <button
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim() || sending}
                    className={`p-4 ${wasSent ? 'bg-emerald-500' : 'bg-blue-600'} text-white rounded-2xl hover:${wasSent ? 'bg-emerald-600' : 'bg-blue-500'} disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg ${wasSent ? 'shadow-emerald-900/20' : 'shadow-blue-900/40'} border ${wasSent ? 'border-emerald-400/20' : 'border-blue-400/20'} relative active:scale-95`}
                  >
                    {sending ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : wasSent ? (
                      <div className="flex items-center gap-1.5 animate-in fade-in zoom-in duration-300">
                        <CheckCheck className="h-5 w-5" />
                      </div>
                    ) : (
                      <Send className="h-5 w-5" />
                    )}
                  </button>
                </div>
                <div className="max-w-4xl mx-auto px-6 mt-3 flex items-center gap-4 text-[10px] text-gray-400 dark:text-slate-600 uppercase tracking-[0.2em] font-bold">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3 h-3" /> Encrypted Session
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCheck className="w-3 h-3" /> Persistent Logging
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 bg-gray-50/50 dark:bg-slate-900/20">
              <div className="w-64 h-64 bg-blue-500/10 rounded-full absolute mix-blend-overlay filter blur-[120px] opacity-20"></div>
              <div className="relative text-center space-y-6">
                <div className="w-24 h-24 bg-white dark:bg-white/5 rounded-3xl flex items-center justify-center mx-auto border border-gray-200 dark:border-white/5 shadow-2xl">
                  <MessageSquare className="h-10 w-10 text-gray-300 dark:text-slate-600" />
                </div>
                <div>
                  <h3 className="text-2xl font-light text-gray-900 dark:text-white mb-2">Workspace Idle</h3>
                  <p className="text-gray-500 dark:text-slate-500 font-light max-w-xs mx-auto">Select a student thread from the peripheral to initialize communications.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob { animation: blob 15s infinite; }
        .animation-delay-2000 { animation-delay: 3s; }
        @keyframes scale-up { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        .animate-scale-up { animation: scale-up 0.2s cubic-bezier(0.16, 1, 0.3, 1); }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0, 0, 0, 0.05); border-radius: 10px; }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.05); }
      `}</style>
    </div>
  )
}
