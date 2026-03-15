'use client'

import { useState, useEffect } from 'react'
import { Send, User, Search, MoreVertical, Phone, Video } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function MessagesPage() {
  const [conversations, setConversations] = useState<any[]>([])
  const [activeChat, setActiveChat] = useState<any>(null)
  const [messageInput, setMessageInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetchContacts()
  }, [])

  const fetchContacts = async () => {
    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) {
        router.push('/instructor/login')
        return
      }

      const response = await fetch('/api/instructor/messages/contacts', {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (response.ok) {
        const data = await response.json()
        const formattedContacts = (data.contacts || []).map((contact: any) => ({
          id: `${contact.type}-${contact.id}`,
          name: contact.name,
          email: contact.email,
          type: contact.type, // 'student' or 'instructor'
          lastMessage: `Start chatting with ${contact.name.split(' ')[0]}`,
          time: 'New',
          unread: 0,
          messages: []
        }))
        setConversations(formattedContacts)
      }
    } catch (error) {
      console.error('Failed to fetch contacts:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!messageInput.trim() || !activeChat) return

    // Optimistic update
    const newMessage = {
      id: Date.now(),
      text: messageInput,
      sender: 'me',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    const updatedChat = { ...activeChat, messages: [...(activeChat.messages || []), newMessage] }
    setActiveChat(updatedChat)
    setMessageInput('')

    // Call API here
  }

  const openChat = (conv: any) => {
    setActiveChat({
      ...conv,
      messages: conv.messages && conv.messages.length > 0 ? conv.messages : [
        { id: Date.now(), text: `You are now interacting with ${conv.name}. Start exchanging updates!`, sender: 'system', time: 'Just now' }
      ]
    })
  }

  const filteredConversations = conversations.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="h-[calc(100vh-80px)] p-6 lg:p-10 font-plus-jakarta bg-slate-50 dark:bg-[#0B0F1A] flex gap-8">
      {/* Contacts List */}
      <div className="w-80 lg:w-96 flex flex-col bg-white dark:bg-white/[0.02] rounded-[2.5rem] border border-slate-200 dark:border-white/5 shadow-xl overflow-hidden">
        <div className="p-8 border-b border-slate-100 dark:border-white/5 space-y-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Messages</h2>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search contacts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
          {loading ? (
            <div className="text-center text-sm font-bold text-slate-400 mt-10">Loading contacts...</div>
          ) : filteredConversations.length === 0 ? (
            <div className="text-center text-sm font-bold text-slate-400 mt-10">No contacts found.</div>
          ) : (
            filteredConversations.map(conv => (
              <div
                key={conv.id}
                onClick={() => openChat(conv)}
                className={`p-4 rounded-2xl cursor-pointer transition-all ${activeChat?.id === conv.id ? 'bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20' : 'hover:bg-slate-50 dark:hover:bg-white/5 border border-transparent'}`}
              >
                <div className="flex justify-between mb-1 items-start">
                  <div>
                    <span className={`font-bold text-sm block ${activeChat?.id === conv.id ? 'text-blue-700 dark:text-blue-400' : 'text-slate-900 dark:text-white'}`}>{conv.name}</span>
                    <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded flex items-center w-fit mt-1 ${conv.type === 'instructor' ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400' : 'bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-400'}`}>
                      {conv.type}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-bold">{conv.time}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chat Window */}
      <div className="flex-1 bg-white dark:bg-white/[0.02] rounded-[2.5rem] border border-slate-200 dark:border-white/5 shadow-xl overflow-hidden flex flex-col relative">
        {activeChat ? (
          <>
            <div className="p-6 border-b border-slate-100 dark:border-white/5 flex items-center justify-between bg-white/50 dark:bg-white/[0.02] backdrop-blur-xl absolute top-0 w-full z-10">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center">
                  <span className="font-bold text-slate-500 dark:text-slate-300">{activeChat.name.charAt(0)}</span>
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    {activeChat.name}
                    <span className={`text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded ${activeChat.type === 'instructor' ? 'bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400 border border-purple-200 dark:border-purple-500/20' : 'bg-slate-50 text-slate-500 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700'}`}>
                      {activeChat.type}
                    </span>
                  </h3>
                  <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider flex items-center gap-1 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    Online
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="p-2 hover:bg-slate-100 dark:hover:bg-white/5 rounded-full text-slate-400 hover:text-blue-600 transition-colors">
                  <Phone className="w-5 h-5" />
                </button>
                <button className="p-2 hover:bg-slate-100 dark:hover:bg-white/5 rounded-full text-slate-400 hover:text-blue-600 transition-colors">
                  <Video className="w-5 h-5" />
                </button>
                <button className="p-2 hover:bg-slate-100 dark:hover:bg-white/5 rounded-full text-slate-400 hover:text-blue-600 transition-colors">
                  <MoreVertical className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 pt-24 space-y-6 custom-scrollbar bg-slate-50/50 dark:bg-black/20">
              {activeChat.messages?.map((msg: any) => (
                <div key={msg.id} className={`flex ${msg.sender === 'system' ? 'justify-center' : msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                  {msg.sender === 'system' ? (
                    <div className="px-4 py-2 bg-slate-100 dark:bg-white/5 rounded-full text-xs font-bold text-slate-500 dark:text-slate-400 tracking-wide">
                      {msg.text}
                    </div>
                  ) : (
                    <div className={`max-w-[70%] p-4 rounded-2xl text-sm leading-relaxed shadow-lg ${msg.sender === 'me'
                        ? 'bg-blue-600 text-white rounded-tr-none'
                        : 'bg-white dark:bg-white/5 text-slate-700 dark:text-slate-200 rounded-tl-none border border-slate-100 dark:border-white/5'
                      }`}>
                      <p>{msg.text}</p>
                      <p className={`text-[10px] mt-2 font-bold opacity-60 flex justify-end`}>{msg.time}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <form onSubmit={handleSendMessage} className="p-6 bg-white dark:bg-white/[0.02] border-t border-slate-100 dark:border-white/5">
              <div className="flex gap-4">
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 px-6 py-4 bg-slate-50 dark:bg-white/5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/20 font-medium transition-all"
                />
                <button
                  className="p-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl shadow-lg active:scale-95 transition-all w-14 flex items-center justify-center"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 space-y-6 opacity-40">
            <div className="w-24 h-24 bg-slate-100 dark:bg-white/5 rounded-full flex items-center justify-center">
              <Send className="w-8 h-8 rotate-12" />
            </div>
            <p className="text-lg font-bold uppercase tracking-widest">Select a conversation</p>
          </div>
        )}
      </div>

      <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0, 0, 0, 0.1); border-radius: 10px; }
                .dark .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.1); }
            `}</style>
    </div>
  )
}
