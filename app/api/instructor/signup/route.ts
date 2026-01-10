import { NextRequest, NextResponse } from 'next/server'
import { hashPassword, createInstructorSession } from '@/lib/instructor-auth'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { password, name, bio, specialization } = body
    const email = body.email?.toLowerCase()

    // Validate required fields
    if (!email || !password || !name) {
      return NextResponse.json(
        { error: 'Email, password, and name are required' },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      )
    }

    // Validate password strength
    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long' },
        { status: 400 }
      )
    }

    // Check if instructor already exists
    const { data: existingInstructor, error: checkError } = await supabaseAdmin
      .from('instructors')
      .select('email')
      .eq('email', email)
      .single()

    if (existingInstructor) {
      return NextResponse.json(
        { error: 'An instructor with this email already exists' },
        { status: 409 }
      )
    }

    // Hash password
    const passwordHash = await hashPassword(password)

    // Create instructor record
    const { data: instructor, error: createError } = await supabaseAdmin
      .from('instructors')
      .insert({
        email,
        password_hash: passwordHash,
        name,
        bio: bio || null,
        specialization: specialization || [],
        status: 'active'
      })
      .select()
      .single()

    if (createError) {
      console.error('Error creating instructor:', createError)
      return NextResponse.json(
        { error: 'Failed to create instructor account' },
        { status: 500 }
      )
    }

    // Create session
    const session = createInstructorSession(instructor)

    console.log('Instructor signup successful:', { email, id: instructor.id })

    return NextResponse.json(session, { status: 201 })

  } catch (error) {
    console.error('Instructor signup error:', error)
    return NextResponse.json(
      { error: 'Failed to create instructor account' },
      { status: 500 }
    )
  }
}

