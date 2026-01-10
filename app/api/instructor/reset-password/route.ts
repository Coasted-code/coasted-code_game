import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import bcrypt from 'bcryptjs'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
    try {
        const { token, password } = await request.json()

        if (!token || !password) {
            return NextResponse.json({ error: 'Token and password are required' }, { status: 400 })
        }

        if (password.length < 6) {
            return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 })
        }

        // Verify token expiration
        const now = new Date().toISOString()
        const { data: instructor, error: findError } = await supabaseAdmin
            .from('instructors')
            .select('id')
            .eq('reset_token', token)
            .gt('reset_token_expires_at', now)
            .single()

        if (findError || !instructor) {
            return NextResponse.json({ error: 'Invalid or expired reset token' }, { status: 400 })
        }

        // Hash new password
        const passwordHash = await bcrypt.hash(password, 10)

        // Update password and clear token
        const { error: updateError } = await supabaseAdmin
            .from('instructors')
            .update({
                password_hash: passwordHash,
                reset_token: null,
                reset_token_expires_at: null,
                updated_at: now
            })
            .eq('id', instructor.id)

        if (updateError) {
            console.error('Failed to update password:', updateError)
            return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
        }

        return NextResponse.json({ success: true })

    } catch (error) {
        console.error('Reset password error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
