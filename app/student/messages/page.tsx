'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/supabase/auth';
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
  Trash2
} from 'lucide-react';


interface Message {
  id: string;
  sender: string;
  content: string;
  timestamp: string;
  isRead: boolean;
  isInstructor: boolean;
  attachments?: string[];
}

interface Conversation {
  id: string;
  instructor: string;
  instructorId: string;
  instructorBio?: string | null;
  instructorSpecialization?: string[];
  hasMessages?: boolean;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isActive: boolean;
}

export default function MessagesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [deletingMessageId, setDeletingMessageId] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (user?.email) {
      fetchConversations();
    }
  }, [user]);

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages();
      // Poll for new messages every 5 seconds
      const interval = setInterval(fetchMessages, 5000);
      return () => clearInterval(interval);
    }
  }, [selectedConversation]);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setShowClearConfirm(false);
    if (showClearConfirm) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [showClearConfirm]);

  const fetchConversations = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/messages?user_email=${encodeURIComponent(user?.email || '')}&user_type=student`);
      if (!response.ok && response.headers.get('content-type')?.includes('text/html')) throw new Error('Server error')
      const data = await response.json();
      
      if (data.success) {
        const formatted = data.conversations.map((conv: any) => ({
          id: conv.instructorId,
          instructor: conv.instructor?.name || 'Instructor',
          instructorId: conv.instructorId,
          instructorBio: conv.instructor?.bio || null,
          instructorSpecialization: conv.instructor?.specialization || [],
          hasMessages: conv.messages && conv.messages.length > 0,
          lastMessage: conv.lastMessage?.message || (conv.messages && conv.messages.length > 0 ? 'No messages yet' : 'Start a conversation'),
          lastMessageTime: conv.lastMessage?.created_at ? formatTime(conv.lastMessage.created_at) : 'New',
          unreadCount: conv.messages ? conv.messages.filter((m: any) => !m.read && m.sender_type === 'instructor').length : 0,
          isActive: true
        }));
        setConversations(formatted);
        if (formatted.length > 0 && !selectedConversation) {
          setSelectedConversation(formatted[0]);
        }
      }
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    if (!selectedConversation || !user?.email) return;

    try {
      const response = await fetch(`/api/messages?user_email=${encodeURIComponent(user.email)}&user_type=student`);
      if (!response.ok && response.headers.get('content-type')?.includes('text/html')) throw new Error('Server error')
      const data = await response.json();
      
      if (data.success) {
        const conv = data.conversations.find((c: any) => c.instructorId === selectedConversation.instructorId);
        if (conv) {
          const formatted = conv.messages.map((msg: any) => ({
            id: msg.id,
            sender: msg.sender_type === 'instructor' ? (conv.instructor?.name || 'Instructor') : 'You',
            content: msg.message,
            timestamp: msg.created_at, // Store raw timestamp for formatTime
            isRead: msg.read,
            isInstructor: msg.sender_type === 'instructor'
          }));
          setMessages(formatted.reverse()); // Show oldest first
        }
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || !user?.email || sending) return;

    try {
      setSending(true);
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_email: user.email,
          instructor_id: selectedConversation.instructorId,
          message: newMessage.trim(),
          sender_type: 'student'
        })
      });

      const data = await response.json();
      if (data.success) {
        setNewMessage('');
        fetchMessages(); // Refresh messages
        fetchConversations(); // Update conversation list
      }
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setSending(false);
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    if (!confirm('Are you sure you want to delete this message?')) return;

    try {
      setDeletingMessageId(messageId);
      const response = await fetch(`/api/messages?message_id=${messageId}`, {
        method: 'DELETE'
      });

      const data = await response.json();
      if (data.success) {
        fetchMessages();
        fetchConversations();
      } else {
        alert('Failed to delete message');
      }
    } catch (error) {
      console.error('Error deleting message:', error);
      alert('Failed to delete message');
    } finally {
      setDeletingMessageId(null);
    }
  };

  const handleClearConversation = async () => {
    if (!selectedConversation || !user?.email) return;

    try {
      const response = await fetch(
        `/api/messages?conversation_id=${selectedConversation.instructorId}&user_type=student&user_email=${encodeURIComponent(user.email)}`,
        { method: 'DELETE' }
      );

      const data = await response.json();
      if (data.success) {
        setShowClearConfirm(false);
        setSelectedConversation(null);
        fetchConversations();
      } else {
        alert('Failed to clear conversation');
      }
    } catch (error) {
      console.error('Error clearing conversation:', error);
      alert('Failed to clear conversation');
    }
  };

  const formatTime = (timeString: string) => {
    const date = new Date(timeString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const filteredConversations = conversations.filter(conversation =>
    conversation.instructor.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="h-full flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200 dark:border-slate-700">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Messages</h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">Chat with your instructors</p>
          </div>
        </div>

        <div className="flex-1 flex flex-col lg:flex-row">
          {/* Conversations List */}
          <div className="w-full lg:w-80 border-b lg:border-b-0 lg:border-r border-gray-200 dark:border-slate-700 flex flex-col">
            {/* Search */}
            <div className="p-3 sm:p-4 border-b border-gray-200 dark:border-slate-700">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500" />
                <input
                  type="text"
                  placeholder="Search instructors..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-300 text-sm sm:text-base"
                />
              </div>
            </div>

            {/* Conversations */}
            <div className="flex-1 overflow-y-auto max-h-64 lg:max-h-none">
              {loading ? (
                <div className="flex items-center justify-center p-4">
                  <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
                </div>
              ) : filteredConversations.length === 0 ? (
                <div className="p-4 text-center">
                  <MessageSquare className="h-8 w-8 text-gray-400 dark:text-gray-500 mx-auto mb-2" />
                  <p className="text-sm text-gray-600 dark:text-gray-400">No conversations yet</p>
                </div>
              ) : (
                filteredConversations.map((conversation) => (
                  <div
                    key={conversation.id}
                    onClick={() => setSelectedConversation(conversation)}
                    className={`p-3 sm:p-4 border-b border-gray-100 dark:border-slate-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors ${
                      selectedConversation?.id === conversation.id ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-semibold text-gray-900 dark:text-white truncate text-sm sm:text-base">
                            {conversation.instructor}
                          </h3>
                          <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">
                            {conversation.lastMessageTime}
                          </span>
                        </div>
                        <p className={`text-xs sm:text-sm truncate ${
                          conversation.hasMessages 
                            ? 'text-gray-600 dark:text-gray-400' 
                            : 'text-blue-600 dark:text-blue-400 font-medium italic'
                        }`}>
                          {conversation.lastMessage}
                        </p>
                        {!conversation.hasMessages && conversation.instructorSpecialization && conversation.instructorSpecialization.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {conversation.instructorSpecialization.slice(0, 2).map((spec: string, idx: number) => (
                              <span key={idx} className="text-xs px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full">
                                {spec}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      {conversation.unreadCount > 0 && (
                        <div className="ml-2 flex-shrink-0">
                          <span className="inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-blue-600 rounded-full">
                            {conversation.unreadCount}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 flex flex-col min-h-0">
            {selectedConversation ? (
              <>
                {/* Messages Header */}
                <div className="p-3 sm:p-4 border-b border-gray-200 dark:border-slate-700">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-semibold text-sm sm:text-base">
                          {selectedConversation?.instructor.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">
                          {selectedConversation?.instructor}
                        </h3>
                        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Instructor</p>
                      </div>
                    </div>
                    <div className="relative">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowClearConfirm(!showClearConfirm);
                        }}
                        className="p-1 sm:p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                      >
                        <MoreVertical className="h-4 w-4 sm:h-5 sm:w-5 text-gray-500 dark:text-gray-400" />
                      </button>
                      {showClearConfirm && (
                        <div className="absolute right-0 top-full mt-2 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-gray-200 dark:border-slate-700 z-10 min-w-[200px]">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleClearConversation();
                            }}
                            className="w-full px-4 py-2 text-left text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                            Clear Conversation
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 sm:space-y-4">
                  {messages.length === 0 ? (
                    <div className="text-center py-8 px-4">
                      <MessageSquare className="h-12 w-12 text-gray-400 dark:text-gray-500 mx-auto mb-3" />
                      <p className="text-sm font-medium text-gray-900 dark:text-white mb-2">Start a conversation</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">
                        Send a message to {selectedConversation?.instructor} to ask questions or get help
                      </p>
                      {selectedConversation && (selectedConversation as any).instructorBio && (
                        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-left max-w-md mx-auto">
                          <p className="text-xs font-semibold text-blue-900 dark:text-blue-100 mb-1">About {selectedConversation?.instructor}</p>
                          <p className="text-xs text-blue-800 dark:text-blue-200">{(selectedConversation as any).instructorBio}</p>
                          {(selectedConversation as any).instructorSpecialization && (selectedConversation as any).instructorSpecialization.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {(selectedConversation as any).instructorSpecialization.map((spec: string, idx: number) => (
                                <span key={idx} className="text-xs px-2 py-0.5 bg-blue-200 dark:bg-blue-800 text-blue-800 dark:text-blue-200 rounded-full">
                                  {spec}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.isInstructor ? 'justify-start' : 'justify-end'} group`}
                      >
                        <div className={`max-w-[75%] sm:max-w-xs lg:max-w-md px-3 sm:px-4 py-2 rounded-lg relative ${
                          message.isInstructor
                            ? 'bg-gray-100 dark:bg-slate-700 text-gray-900 dark:text-white'
                            : 'bg-blue-600 text-white'
                        }`}>
                          <p className="text-xs sm:text-sm break-words">{message.content}</p>
                          <div className={`flex items-center justify-between mt-1 text-xs ${
                            message.isInstructor ? 'text-gray-500 dark:text-gray-400' : 'text-blue-100'
                          }`}>
                            <span>{formatTime(message.timestamp)}</span>
                            <div className="flex items-center gap-2">
                              {!message.isInstructor && (
                                <div className="flex items-center gap-1">
                                  {message.isRead ? (
                                    <CheckCheck className="h-3 w-3" />
                                  ) : (
                                    <Check className="h-3 w-3" />
                                  )}
                                </div>
                              )}
                              <button
                                onClick={() => handleDeleteMessage(message.id)}
                                disabled={deletingMessageId === message.id}
                                className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-black/10 dark:hover:bg-white/10 rounded"
                                title="Delete message"
                              >
                                {deletingMessageId === message.id ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <Trash2 className="h-3 w-3" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Message Input */}
                <div className="p-3 sm:p-4 border-t border-gray-200 dark:border-slate-700">
                  <div className="flex items-center gap-2">
                    <button className="p-1.5 sm:p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">
                      <Paperclip className="h-4 w-4 sm:h-5 sm:w-5 text-gray-500 dark:text-gray-400" />
                    </button>
                    <div className="flex-1 relative">
                      <input
                        type="text"
                        placeholder="Type your message..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                        className="w-full px-3 sm:px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-300 text-sm sm:text-base"
                      />
                    </div>
                    <button className="p-1.5 sm:p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">
                      <Smile className="h-4 w-4 sm:h-5 sm:w-5 text-gray-500 dark:text-gray-400" />
                    </button>
                    <button
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim() || sending}
                      className="p-1.5 sm:p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {sending ? (
                        <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4 sm:h-5 sm:w-5" />
                      )}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center p-4">
                <div className="text-center">
                  <MessageSquare className="h-12 w-12 sm:h-16 sm:w-16 text-gray-400 dark:text-gray-500 mx-auto mb-3 sm:mb-4" />
                  <h3 className="text-base sm:text-lg font-medium text-gray-900 dark:text-white mb-2">Select a conversation</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Choose an instructor to start messaging
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
  );
}
