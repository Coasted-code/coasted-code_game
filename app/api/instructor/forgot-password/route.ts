import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { sendMail } from '@/lib/mailer'
import { v4 as uuidv4 } from 'uuid'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
    try {
        const { email } = await request.json()
        const normalizedEmail = email?.toLowerCase()

        if (!normalizedEmail) {
            return NextResponse.json({ error: 'Email is required' }, { status: 400 })
        }

        // Check if instructor exists
        const { data: instructor, error: findError } = await supabaseAdmin
            .from('instructors')
            .select('id, name')
            .eq('email', normalizedEmail)
            .single()

        if (findError || !instructor) {
            // Return success even if not found to prevent email enumeration
            return NextResponse.json({ success: true })
        }

        // Generate token
        const resetToken = uuidv4()
        const expiresAt = new Date(Date.now() + 3600000).toISOString() // 1 hour from now

        // Save token to DB
        const { error: updateError } = await supabaseAdmin
            .from('instructors')
            .update({
                reset_token: resetToken,
                reset_token_expires_at: expiresAt
            })
            .eq('id', instructor.id)

        if (updateError) {
            console.error('Failed to save reset token:', updateError)
            return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
        }

        // Send email
        const resetLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/instructor/reset-password?token=${resetToken}`

        try {
            await sendMail({
                to: normalizedEmail,
                subject: 'Reset Your Instructor Password - Coasted Code',
                html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #2563eb;">Reset Your Password</h2>
              <p>Hi ${instructor.name},</p>
              <p>We received a request to reset your password for your Coasted Code instructor account.</p>
              <p>Click the button below to reset it. This link will expire in 1 hour.</p>
              <div style="margin: 30px 0;">
                <a href="${resetLink}" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Reset Password</a>
              </div>
              <p>If you didn't request this, you can safely ignore this email.</p>
              <p>Best regards,<br>The Coasted Code Team</p>
            </div>
          `
            })
        } catch (mailError) {
            console.error('Failed to send email (likely no SMTP configured):', mailError)
            console.log('---------------------------------------------------')
            console.log('DEV MODE - RESET LINK:', resetLink)
            console.log('---------------------------------------------------')
            // Don't fail the request, just let the user know to check "email" (which in this case is the console for dev)
        }

        return NextResponse.json({ success: true })

    } catch (error) {
        console.error('Forgot password error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
