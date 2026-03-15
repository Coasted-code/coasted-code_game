import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import * as jose from 'jose'

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('Authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Missing or invalid authorization header' }, { status: 401 })
    }

    const token = authHeader.split(' ')[1]
    const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'fallback_secret_key_change_in_production')
    const { payload } = await jose.jwtVerify(token, secret)
    
    if (payload.role !== 'instructor' || !payload.id) {
       return NextResponse.json({ error: 'Unauthorized role' }, { status: 403 })
    }

    const { data: instructor, error } = await supabaseAdmin
      .from('instructors')
      .select('name, email, phone, bio, specialization, experience, education, location, linkedin_url, twitter_url')
      .eq('id', payload.id)
      .single()

    if (error) {
      console.error('Error fetching instructor profile:', error)
      return NextResponse.json({ error: 'Failed to fetch instructor profile' }, { status: 500 })
    }

    return NextResponse.json(instructor)
  } catch (error) {
    console.error('Profile fetch internal error:', error)
    return NextResponse.json({ error: 'Internal server error while fetching profile' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('Authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Missing or invalid authorization header' }, { status: 401 })
    }

    const token = authHeader.split(' ')[1]
    const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'fallback_secret_key_change_in_production')
    const { payload } = await jose.jwtVerify(token, secret)
    
    if (payload.role !== 'instructor' || !payload.id) {
       return NextResponse.json({ error: 'Unauthorized role' }, { status: 403 })
    }

    const body = await request.json()
    
    const updates = {
      name: body.name,
      email: body.email,
      phone: body.phone,
      bio: body.bio,
      specialization: body.specialization,
      experience: body.experience,
      education: body.education,
      location: body.location,
      linkedin_url: body.linkedin,
      twitter_url: body.twitter
    }

    const { data: updatedInstructor, error } = await supabaseAdmin
      .from('instructors')
      .update(updates)
      .eq('id', payload.id)
      .select()
      .single()

    if (error) {
      console.error('Error updating instructor profile:', error)
      return NextResponse.json({ error: 'Failed to update instructor profile' }, { status: 500 })
    }

    return NextResponse.json(updatedInstructor)
  } catch (error) {
    console.error('Profile update internal error:', error)
    return NextResponse.json({ error: 'Internal server error while updating profile' }, { status: 500 })
  }
}
