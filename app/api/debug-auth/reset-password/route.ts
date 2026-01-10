import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import bcrypt from 'bcryptjs'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
    try {
        const { email } = await request.json()
        const normalizedEmail = email?.toLowerCase()

        if (!normalizedEmail) {
            return NextResponse.json({ error: 'Email is required' }, { status: 400 })
        }

        console.log('[Debug] Resetting password for:', normalizedEmail)

        // Check if user exists
        const { data: instructor, error: findError } = await supabaseAdmin
            .from('instructors')
            .select('*')
            .eq('email', normalizedEmail)
            .single()

        if (findError || !instructor) {
            console.log('[Debug] Instructor not found:', findError?.message)
            return NextResponse.json({ error: 'Instructor not found. Please create a new account.' }, { status: 404 })
        }

        // Determine status
        console.log('[Debug] Found instructor:', { id: instructor.id, status: instructor.status })

        // Hash "password123"
        const newPassword = 'password123'
        const passwordHash = await bcrypt.hash(newPassword, 10)

        // Update password
        const { error: updateError } = await supabaseAdmin
            .from('instructors')
            .update({
                password_hash: passwordHash,
                status: 'active', // Force active
                updated_at: new Date().toISOString()
            })
            .eq('id', instructor.id)

        if (updateError) {
            console.error('[Debug] Update failed:', updateError)
            return NextResponse.json({ error: 'Failed to update password' }, { status: 500 })
        }

        console.log('[Debug] Password reset successful')

        return NextResponse.json({
            success: true,
            message: 'Password reset to: password123',
            email: normalizedEmail
        })

    } catch (error) {
        console.error('[Debug] Reset error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
