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
      // Fetch conversations where instructor is the sender
      const { data: conversations, error } = await supabaseAdmin
        .from('messages')
        .select(`
          *,
          student:student_email(email),
          instructor:instructor_id(id, name, email)
        `)
        .eq('instructor_id', userEmail)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Failed to fetch conversations:', error)
        return NextResponse.json({ error: 'Failed to fetch conversations' }, { status: 500 })
      }

      // Group by student email
      const grouped = conversations?.reduce((acc: any, msg: any) => {
        const key = msg.student_email
        if (!acc[key]) {
          acc[key] = {
            studentEmail: key,
            messages: [],
            lastMessage: msg
          }
        }
        acc[key].messages.push(msg)
        if (new Date(msg.created_at) > new Date(acc[key].lastMessage.created_at)) {
          acc[key].lastMessage = msg
        }
        return acc
      }, {})

      return NextResponse.json({ success: true, conversations: Object.values(grouped || {}) })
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

