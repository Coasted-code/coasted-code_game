import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import path from 'path'
import fs from 'fs'

export async function POST(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const subject = searchParams.get('subject') as 'ai' | 'coding' | null

    if (!subject || !['ai', 'coding'].includes(subject)) {
      return NextResponse.json({ error: 'Invalid subject' }, { status: 400 })
    }

    // Check if already seeded
    const { count } = await supabaseAdmin
      .from('tow_questions')
      .select('*', { count: 'exact', head: true })
      .eq('subject', subject)

    if ((count ?? 0) >= 20) {
      return NextResponse.json({ message: `${subject} questions already seeded`, count })
    }

    // Load JSON file
    const filePath = path.join(process.cwd(), 'data', `${subject}-questions.json`)
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'Seed file not found' }, { status: 404 })
    }

    const questions = JSON.parse(fs.readFileSync(filePath, 'utf-8'))

    // Insert in batches of 20
    const BATCH = 20
    let inserted = 0
    for (let i = 0; i < questions.length; i += BATCH) {
      const batch = questions.slice(i, i + BATCH)
      const { error } = await supabaseAdmin.from('tow_questions').insert(batch)
      if (!error) inserted += batch.length
    }

    return NextResponse.json({ success: true, inserted })
  } catch (err: any) {
    console.error('TOW seed error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
