import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { sendMathChallengeConfirmation } from '@/lib/email'

export const runtime = 'nodejs'

const TOTAL_QUESTIONS = 7

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, age_band, score, total_questions, accuracy, avg_time_ms, consent_checked } = body

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!email || !emailRegex.test(email)) {
      return NextResponse.json({ error: 'A valid parent/guardian email is required.' }, { status: 400 })
    }
    if (!consent_checked) {
      return NextResponse.json({ error: 'Consent is required.' }, { status: 400 })
    }

    const { error } = await supabaseAdmin.from('math_challenge_leads').insert({
      email: email.toLowerCase().trim(),
      age_band: age_band || null,
      score: score ?? null,
      total_questions: total_questions ?? null,
      accuracy: accuracy ?? null,
      avg_time_ms: avg_time_ms ?? null,
      consent_checked: true,
      created_at: new Date().toISOString(),
    })

    if (error) {
      // Duplicate — still send confirmation, just don't re-insert
      if (error.code === '23505') {
        await sendMathChallengeConfirmation(email.toLowerCase().trim(), {
          age_band: age_band || 'N/A',
          score: score ?? 0,
          total: total_questions ?? TOTAL_QUESTIONS,
          accuracy: accuracy ?? 0,
        })
        return NextResponse.json({ success: true, duplicate: true })
      }
      console.error('math_challenge_leads insert error:', error)
      return NextResponse.json({ error: 'Failed to save. Please try again.' }, { status: 500 })
    }

    // Fire confirmation email — non-blocking (errors caught inside the function)
    await sendMathChallengeConfirmation(email.toLowerCase().trim(), {
      age_band: age_band || 'N/A',
      score: score ?? 0,
      total: total_questions ?? TOTAL_QUESTIONS,
      accuracy: accuracy ?? 0,
    })

    return NextResponse.json({ success: true })
  } catch (e) {
    console.error('math-challenge leads route error:', e)
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 })
  }
}
