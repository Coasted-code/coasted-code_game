import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

// GET - Fetch conversations for a user (student or instructor)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userEmail = searchParams.get('user_email')
    const userType = searchParams.get('user_type') // 'student' or 'instructor'

    if (!userEmail) {
      return NextResponse.json({ error: 'User email is required' }, { status: 400 })
    }

    if (userType === 'instructor') {
      // First, get instructor ID from email
      const { data: instructorData, error: instructorError } = await supabaseAdmin
        .from('instructors')
        .select('id')
        .eq('email', userEmail)
        .single()

      if (instructorError || !instructorData) {
        return NextResponse.json({ error: 'Instructor not found' }, { status: 404 })
      }

      // Fetch all messages for this instructor (both sent and received)
      const { data: messages, error: messagesError } = await supabaseAdmin
        .from('messages')
        .select('*')
        .eq('instructor_id', instructorData.id)
        .order('created_at', { ascending: false })

      if (messagesError) {
        console.error('Failed to fetch messages:', messagesError)
        return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 })
      }

      // Get all unique student emails who have messaged this instructor
      const studentEmails = [...new Set(messages?.map((msg: any) => msg.student_email).filter(Boolean) || [])]

      // Fetch ALL students who might message this instructor (for future conversations)
      // For now, we'll just show students who have already messaged
      const conversations: any[] = []

      // Group messages by student email
      studentEmails.forEach((studentEmail: string) => {
        const studentMessages = messages?.filter((msg: any) => msg.student_email === studentEmail) || []
        const sortedMessages = studentMessages.sort((a: any, b: any) => 
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        )
        
        const lastMessage = sortedMessages[sortedMessages.length - 1]
        const unreadCount = sortedMessages.filter((msg: any) => !msg.read && msg.sender_type === 'student').length

        conversations.push({
          studentEmail: studentEmail,
          messages: sortedMessages,
          lastMessage: lastMessage,
          unreadCount: unreadCount
        })
      })

      // Sort by last message time (most recent first)
      conversations.sort((a, b) => {
        if (!a.lastMessage && !b.lastMessage) return 0
        if (!a.lastMessage) return 1
        if (!b.lastMessage) return -1
        return new Date(b.lastMessage.created_at).getTime() - new Date(a.lastMessage.created_at).getTime()
      })

      return NextResponse.json({ success: true, conversations })
    } else {
      // Fetch conversations for student
      // First, get all messages for this student
      const { data: messages, error: messagesError } = await supabaseAdmin
        .from('messages')
        .select(`
          *,
          instructor:instructor_id(id, name, email, bio, specialization)
        `)
        .eq('student_email', userEmail)
        .order('created_at', { ascending: false })

      if (messagesError) {
        console.error('Failed to fetch messages:', messagesError)
        return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 })
      }

      // Group messages by instructor
      const conversationsWithMessages: any = {}
      if (messages) {
        messages.forEach((msg: any) => {
          const instructorId = msg.instructor_id
          if (!conversationsWithMessages[instructorId]) {
            conversationsWithMessages[instructorId] = {
              instructorId: instructorId,
              instructor: msg.instructor,
              messages: [],
              lastMessage: null
            }
          }
          conversationsWithMessages[instructorId].messages.push(msg)
          if (!conversationsWithMessages[instructorId].lastMessage || 
              new Date(msg.created_at) > new Date(conversationsWithMessages[instructorId].lastMessage.created_at)) {
            conversationsWithMessages[instructorId].lastMessage = msg
          }
        })
      }

      // Fetch ALL active instructors so students can see and message them
      const { data: allInstructors, error: instructorsError } = await supabaseAdmin
        .from('instructors')
        .select('id, name, email, bio, specialization, status')
        .eq('status', 'active')
        .order('name', { ascending: true })

      if (instructorsError) {
        console.error('Failed to fetch instructors:', instructorsError)
        return NextResponse.json({ error: 'Failed to fetch instructors' }, { status: 500 })
      }

      // Combine: Add instructors with existing conversations + instructors without conversations
      const allConversations: any[] = []

      // Add instructors with existing conversations (sorted by last message time)
      Object.values(conversationsWithMessages).forEach((conv: any) => {
        allConversations.push(conv)
      })

      // Add instructors without conversations yet
      allInstructors?.forEach((instructor: any) => {
        if (!conversationsWithMessages[instructor.id]) {
          allConversations.push({
            instructorId: instructor.id,
            instructor: {
              id: instructor.id,
              name: instructor.name,
              email: instructor.email,
              bio: instructor.bio,
              specialization: instructor.specialization
            },
            messages: [],
            lastMessage: null
          })
        }
      })

      // Sort: conversations with messages first (by last message time), then new instructors alphabetically
      allConversations.sort((a, b) => {
        if (a.lastMessage && !b.lastMessage) return -1
        if (!a.lastMessage && b.lastMessage) return 1
        if (a.lastMessage && b.lastMessage) {
          return new Date(b.lastMessage.created_at).getTime() - new Date(a.lastMessage.created_at).getTime()
        }
        // Both have no messages, sort alphabetically
        return (a.instructor?.name || '').localeCompare(b.instructor?.name || '')
      })

      return NextResponse.json({ success: true, conversations: allConversations })
    }

  } catch (error) {
    console.error('Messages fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST - Send a message
export async function POST(request: NextRequest) {
  try {
    const messageData = await request.json()
    const {
      student_email,
      instructor_id,
      message,
      sender_type // 'student' or 'instructor'
    } = messageData

    if (!message || !sender_type) {
      return NextResponse.json({ error: 'Message and sender type are required' }, { status: 400 })
    }

    if (sender_type === 'student' && !student_email) {
      return NextResponse.json({ error: 'Student email is required' }, { status: 400 })
    }

    if (sender_type === 'instructor' && !instructor_id) {
      return NextResponse.json({ error: 'Instructor ID is required' }, { status: 400 })
    }

    const { data: newMessage, error } = await supabaseAdmin
      .from('messages')
      .insert({
        student_email: student_email || null,
        instructor_id: instructor_id || null,
        message,
        sender_type,
        read: false
      })
      .select()
      .single()

    if (error) {
      console.error('Failed to create message:', error)
      return NextResponse.json({ error: 'Failed to send message' }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: newMessage })

  } catch (error) {
    console.error('Message creation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PATCH - Mark messages as read
export async function PATCH(request: NextRequest) {
  try {
    const { instructor_id, student_email } = await request.json()

    if (!instructor_id || !student_email) {
      return NextResponse.json({ error: 'instructor_id and student_email are required' }, { status: 400 })
    }

    // Mark all student messages in this conversation as read
    const { error } = await supabaseAdmin
      .from('messages')
      .update({ read: true })
      .eq('instructor_id', instructor_id)
      .eq('student_email', student_email)
      .eq('sender_type', 'student')
      .eq('read', false)

    if (error) {
      console.error('Failed to mark messages as read:', error)
      return NextResponse.json({ error: 'Failed to mark as read' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE - Delete a message or clear conversation
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const messageId = searchParams.get('message_id')
    const conversationId = searchParams.get('conversation_id') // For clearing entire conversation
    const userType = searchParams.get('user_type') // 'student' or 'instructor'
    const userEmail = searchParams.get('user_email')

    if (!messageId && !conversationId) {
      return NextResponse.json({ error: 'Message ID or conversation ID is required' }, { status: 400 })
    }

    if (messageId) {
      // Delete a single message
      const { error } = await supabaseAdmin
        .from('messages')
        .delete()
        .eq('id', messageId)

      if (error) {
        console.error('Failed to delete message:', error)
        return NextResponse.json({ error: 'Failed to delete message' }, { status: 500 })
      }

      return NextResponse.json({ success: true, message: 'Message deleted successfully' })
    }

    // Clear entire conversation
    if (conversationId && userType && userEmail) {
      if (userType === 'instructor') {
        // Get instructor ID
        const { data: instructorData, error: instructorError } = await supabaseAdmin
          .from('instructors')
          .select('id')
          .eq('email', userEmail)
          .single()

        if (instructorError || !instructorData) {
          return NextResponse.json({ error: 'Instructor not found' }, { status: 404 })
        }

        // Delete all messages in this conversation (instructor with specific student)
        const { error } = await supabaseAdmin
          .from('messages')
          .delete()
          .eq('instructor_id', instructorData.id)
          .eq('student_email', conversationId) // conversationId is student email here

        if (error) {
          console.error('Failed to clear conversation:', error)
          return NextResponse.json({ error: 'Failed to clear conversation' }, { status: 500 })
        }
      } else {
        // Student clearing conversation with instructor
        const { error } = await supabaseAdmin
          .from('messages')
          .delete()
          .eq('student_email', userEmail)
          .eq('instructor_id', conversationId) // conversationId is instructor ID here

        if (error) {
          console.error('Failed to clear conversation:', error)
          return NextResponse.json({ error: 'Failed to clear conversation' }, { status: 500 })
        }
      }

      return NextResponse.json({ success: true, message: 'Conversation cleared successfully' })
    }

    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })

  } catch (error) {
    console.error('Message deletion error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

