import { NextResponse } from 'next/server'
import { sendMail } from '@/lib/mailer'

export const runtime = 'nodejs'

export async function GET() {
  const config = {
    SMTP_HOST: process.env.SMTP_HOST || '❌ NOT SET',
    SMTP_PORT: process.env.SMTP_PORT || '❌ NOT SET',
    SMTP_USER: process.env.SMTP_USER || '❌ NOT SET',
    SMTP_PASS: process.env.SMTP_PASS ? '✅ SET' : '❌ NOT SET',
    SMTP_SECURE: process.env.SMTP_SECURE || '❌ NOT SET',
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || '❌ NOT SET',
  }

  try {
    await sendMail({
      from: `Coasted Code <${process.env.SMTP_USER}>`,
      to: process.env.SMTP_USER!, // send test to yourself
      subject: 'Coasted Code — SMTP test email',
      html: '<p>SMTP is working correctly.</p>',
      text: 'SMTP is working correctly.',
    })

    return NextResponse.json({ success: true, config, message: 'Test email sent successfully' })
  } catch (error: unknown) {
    const err = error as { message?: string; code?: string; response?: string }
    return NextResponse.json({
      success: false,
      config,
      error: err?.message || 'Unknown error',
      code: err?.code,
      smtp_response: err?.response,
    }, { status: 500 })
  }
}
