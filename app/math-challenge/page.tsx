'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import {
  Brain, Trophy, Clock, Target, Zap, ChevronRight,
  CheckCircle2, XCircle, RotateCcw, Mail, Shield, ArrowRight,
  Sparkles, Award, Flame, Star, TrendingUp, BarChart3,
  Percent, Hash, Divide, Plus, BookOpen
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────

type AgeBand = '6-9' | '10-13' | '14-17'
type Difficulty = 'easy' | 'medium' | 'hard'
type Screen = 'hero' | 'age-select' | 'game' | 'results' | 'thankyou'

interface Question {
  text: string
  answer: number
  options: number[]
  difficulty: Difficulty
}

interface AnswerRecord {
  correct: boolean
  timeMs: number
}

// ─── Constants ────────────────────────────────────────────────────────────────

const TOTAL_QUESTIONS = 7
const QUESTION_TIME   = 20

// ─── Helpers ─────────────────────────────────────────────────────────────────

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function shuffleOptions(correct: number, distractors: number[]): number[] {
  return [correct, ...distractors.slice(0, 3)].sort(() => Math.random() - 0.5)
}

function generateQuestion(ageBand: AgeBand, difficulty: Difficulty): Question {
  let text = '', answer = 0

  if (ageBand === '6-9') {
    if (difficulty === 'easy') {
      const a = rand(1, 10), b = rand(1, 10)
      if (Math.random() > 0.5) { text = `${a} + ${b} = ?`; answer = a + b }
      else { const [big, small] = [Math.max(a, b), Math.min(a, b)]; text = `${big} − ${small} = ?`; answer = big - small }
    } else if (difficulty === 'medium') {
      const a = rand(2, 5), b = rand(2, 10)
      text = `${a} × ${b} = ?`; answer = a * b
    } else {
      const a = rand(10, 50), b = rand(1, 9)
      text = `${a} + ${b} = ?`; answer = a + b
    }
  } else if (ageBand === '10-13') {
    if (difficulty === 'easy') {
      const a = rand(5, 20), b = rand(5, 20)
      text = `${a} × ${b} = ?`; answer = a * b
    } else if (difficulty === 'medium') {
      const a = rand(2, 12), b = rand(2, 12)
      text = `${a * b} ÷ ${a} = ?`; answer = b
    } else {
      const a = rand(10, 30), b = rand(10, 30)
      text = `${a} × ${b} = ?`; answer = a * b
    }
  } else {
    if (difficulty === 'easy') {
      const a = rand(10, 50), b = rand(10, 50)
      text = `${a} × ${b} = ?`; answer = a * b
    } else if (difficulty === 'medium') {
      const base = rand(2, 12)
      text = `${base}² = ?`; answer = base * base
    } else {
      const pct = [10, 20, 25, 50][rand(0, 3)]
      const total = rand(100, 500)
      text = `${pct}% of ${total} = ?`; answer = Math.round((pct / 100) * total)
    }
  }

  const spread = Math.max(3, Math.round(answer * 0.2))
  const distractors: number[] = []
  while (distractors.length < 3) {
    const d = answer + rand(-spread, spread)
    if (d !== answer && d >= 0 && !distractors.includes(d)) distractors.push(d)
  }

  return { text, answer, options: shuffleOptions(answer, distractors), difficulty }
}

// ─── Adaptive difficulty ──────────────────────────────────────────────────────

const SPEED_THRESHOLDS: Record<AgeBand, number> = { '6-9': 8000, '10-13': 6000, '14-17': 5000 }

function nextDifficulty(history: AnswerRecord[], current: Difficulty, ageBand: AgeBand): Difficulty {
  if (history.length < 2) return current
  const recent = history.slice(-3)
  const correctCount = recent.filter(r => r.correct).length
  const avgTime = recent.reduce((s, r) => s + r.timeMs, 0) / recent.length
  if (correctCount >= 2 && avgTime < SPEED_THRESHOLDS[ageBand]) return current === 'easy' ? 'medium' : 'hard'
  if (correctCount === 0) return current === 'hard' ? 'medium' : 'easy'
  return current
}

// ─── Performance summary ──────────────────────────────────────────────────────

function generateSummary(score: number, total: number, accuracy: number, ageBand: AgeBand): string {
  const name = ageBand === '6-9' ? 'young learner' : ageBand === '10-13' ? 'student' : 'scholar'
  if (accuracy === 100) return `Perfect score! This ${name} answered every question correctly. Exceptional mental agility — they're ready for the next level.`
  if (accuracy >= 80)  return `Outstanding performance. ${score} out of ${total} correct shows strong mental maths skills. A perfect score is within reach with continued practice.`
  if (accuracy >= 60)  return `Solid effort. Getting ${score} out of ${total} right is a strong foundation. Regular practice will sharpen both speed and accuracy.`
  if (accuracy >= 40)  return `Good start. ${score} out of ${total} shows real potential. Focused practice on the tricky areas will unlock faster improvement.`
  return `Every expert starts somewhere. ${score} out of ${total} — the effort is what counts. With structured learning, progress will come quickly.`
}

// ─── Badge ────────────────────────────────────────────────────────────────────

function getBadge(accuracy: number) {
  if (accuracy === 100) return { label: 'Perfect Mind',         from: '#F59E0B', to: '#EF4444', icon: Trophy,     glow: 'shadow-yellow-500/20' }
  if (accuracy >= 80)   return { label: 'Maths Star',           from: '#3B82F6', to: '#8B5CF6', icon: Star,       glow: 'shadow-blue-500/20'   }
  if (accuracy >= 60)   return { label: 'Brain Builder',        from: '#10B981', to: '#06B6D4', icon: Brain,      glow: 'shadow-green-500/20'  }
  if (accuracy >= 40)   return { label: 'Rising Thinker',       from: '#8B5CF6', to: '#EC4899', icon: TrendingUp, glow: 'shadow-purple-500/20' }
  return                { label: 'Champion-in-Training',        from: '#64748B', to: '#475569', icon: Award,      glow: 'shadow-slate-500/10'  }
}

// ─── Analytics ────────────────────────────────────────────────────────────────

type AnalyticsEvent = 'page_viewed' | 'game_started' | 'age_band_selected' | 'question_answered' | 'game_completed' | 'replay_clicked' | 'email_submitted'

function track(event: AnalyticsEvent, props?: Record<string, unknown>) {
  if (typeof window !== 'undefined' && (window as unknown as Record<string, unknown>).__analytics) {
    ;(window as unknown as Record<string, { track: (e: string, p?: unknown) => void }>).__analytics.track(event, props)
  }
}

// ─── Shared page wrapper ──────────────────────────────────────────────────────
// Picks up the site's theme via Tailwind dark: variants — no extra hook needed.

function PageBg({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-slate-50 dark:bg-[#06090F] text-slate-900 dark:text-white overflow-hidden transition-colors duration-300">
      <style>{`
        @keyframes fadeSlideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes scaleIn     { from{opacity:0;transform:scale(0.92)} to{opacity:1;transform:scale(1)} }
        @keyframes pop         { 0%{transform:scale(1)} 45%{transform:scale(1.1)} 100%{transform:scale(1)} }
        @keyframes confettiFall{ 0%{transform:translateY(-20px) rotate(0deg);opacity:1} 100%{transform:translateY(100vh) rotate(720deg);opacity:0} }
        @keyframes floatA      { 0%,100%{transform:translateY(0) rotate(0deg)} 50%{transform:translateY(-16px) rotate(5deg)} }
        @keyframes floatB      { 0%,100%{transform:translateY(0) rotate(0deg)} 50%{transform:translateY(12px) rotate(-4deg)} }
        @keyframes floatC      { 0%,100%{transform:translateY(0) rotate(0deg)} 50%{transform:translateY(-10px) rotate(7deg)} }
        .anim-fade  { animation: fadeSlideUp 0.45s cubic-bezier(0.22,1,0.36,1) both }
        .anim-scale { animation: scaleIn 0.38s cubic-bezier(0.22,1,0.36,1) both }
        .anim-pop   { animation: pop 0.32s ease-out }
      `}</style>

      {/* Ambient glow — subtle in light, rich in dark */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-48 -left-48 w-[700px] h-[700px] rounded-full bg-blue-500/5 dark:bg-blue-700/8 blur-[140px]" />
        <div className="absolute -bottom-48 -right-48 w-[700px] h-[700px] rounded-full bg-indigo-500/5 dark:bg-indigo-700/8 blur-[140px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-cyan-500/3 dark:bg-cyan-700/4 blur-[120px]" />

        {/* Floating maths symbols */}
        {(['÷', '+', '×', '−', '%', '²', '='] as const).map((sym, i) => (
          <span
            key={sym}
            className="absolute font-bold select-none text-slate-200 dark:text-white/5"
            style={{
              fontSize: `${28 + (i % 3) * 10}px`,
              left: `${(i * 13) + 4}%`,
              top: `${15 + (i % 4) * 20}%`,
              animation: `float${['A','B','C'][i % 3]} ${7 + i}s ease-in-out infinite`,
            }}
          >
            {sym}
          </span>
        ))}
      </div>

      <div className="relative z-10">{children}</div>
    </div>
  )
}

// ─── Confetti ─────────────────────────────────────────────────────────────────

function Confetti() {
  const pieces = Array.from({ length: 52 }, (_, i) => ({
    id: i,
    left: `${rand(0, 100)}%`,
    color: ['#3B82F6','#F59E0B','#10B981','#8B5CF6','#06B6D4','#F97316'][i % 6],
    delay: `${(i * 0.065).toFixed(2)}s`,
    duration: `${(1.9 + i * 0.055).toFixed(2)}s`,
    size: rand(5, 11),
    rotate: rand(0, 360),
  }))
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-50">
      {pieces.map(p => (
        <div key={p.id} style={{
          position: 'absolute', left: p.left, top: '-20px',
          width: p.size, height: p.size, background: p.color,
          borderRadius: p.id % 3 === 0 ? '50%' : '2px',
          transform: `rotate(${p.rotate}deg)`,
          animation: `confettiFall ${p.duration} ${p.delay} ease-in forwards`,
        }} />
      ))}
    </div>
  )
}

// ─── Circular progress ring ───────────────────────────────────────────────────

function CircleProgress({ value, max, size = 96, stroke = 7, color = '#3B82F6', children }: {
  value: number; max: number; size?: number; stroke?: number; color?: string; children?: React.ReactNode
}) {
  const r    = (size - stroke * 2) / 2
  const circ = 2 * Math.PI * r
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} strokeWidth={stroke} fill="none" className="stroke-slate-200 dark:stroke-white/6" />
        <circle cx={size/2} cy={size/2} r={r} stroke={color} strokeWidth={stroke} fill="none"
          strokeDasharray={circ} strokeDashoffset={circ - (value / max) * circ}
          strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1.1s cubic-bezier(0.22,1,0.36,1)' }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function MathChallengePage() {
  const [screen, setScreen]               = useState<Screen>('hero')
  const [ageBand, setAgeBand]             = useState<AgeBand | null>(null)
  const [difficulty, setDifficulty]       = useState<Difficulty>('easy')
  const [question, setQuestion]           = useState<Question | null>(null)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selected, setSelected]           = useState<number | null>(null)
  const [answerHistory, setAnswerHistory] = useState<AnswerRecord[]>([])
  const [score, setScore]                 = useState(0)
  const [questionStartTime, setQST]       = useState(0)
  const [totalTimer, setTotalTimer]       = useState(0)
  const [qTimer, setQTimer]               = useState(QUESTION_TIME)
  const [timerActive, setTimerActive]     = useState(false)
  const [questionKey, setQuestionKey]     = useState(0)
  const [showConfetti, setShowConfetti]   = useState(false)
  const [streak, setStreak]               = useState(0)
  const [email, setEmail]                 = useState('')
  const [consent, setConsent]             = useState(false)
  const [submitting, setSubmitting]       = useState(false)
  const [submitError, setSubmitError]     = useState('')
  const [submitted, setSubmitted]         = useState(false)

  const totalTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const qTimerRef     = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => { track('page_viewed') }, [])

  useEffect(() => {
    if (timerActive) {
      totalTimerRef.current = setInterval(() => setTotalTimer(t => t + 1), 1000)
    } else {
      if (totalTimerRef.current) clearInterval(totalTimerRef.current)
    }
    return () => { if (totalTimerRef.current) clearInterval(totalTimerRef.current) }
  }, [timerActive])

  useEffect(() => {
    if (timerActive && selected === null) {
      setQTimer(QUESTION_TIME)
      qTimerRef.current = setInterval(() => {
        setQTimer(t => {
          if (t <= 1) { clearInterval(qTimerRef.current!); handleAnswer(-1); return 0 }
          return t - 1
        })
      }, 1000)
    } else {
      if (qTimerRef.current) clearInterval(qTimerRef.current)
    }
    return () => { if (qTimerRef.current) clearInterval(qTimerRef.current) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionKey, timerActive])

  const startGame = useCallback((band: AgeBand) => {
    setAgeBand(band); setDifficulty('easy'); setAnswerHistory([])
    setScore(0); setQuestionIndex(0); setSelected(null); setTotalTimer(0); setStreak(0)
    const q = generateQuestion(band, 'easy')
    setQuestion(q); setQST(Date.now()); setTimerActive(true)
    setQuestionKey(k => k + 1); setScreen('game')
    track('game_started', { age_band: band })
  }, [])

  const handleSelectAge = (band: AgeBand) => {
    track('age_band_selected', { age_band: band })
    startGame(band)
  }

  const handleAnswer = useCallback((option: number) => {
    if (selected !== null || !question || !ageBand) return
    if (qTimerRef.current) clearInterval(qTimerRef.current)

    const timeMs   = Date.now() - questionStartTime
    const correct  = option === question.answer
    setSelected(option)
    const newStreak  = correct ? streak + 1 : 0
    setStreak(newStreak)
    const newHistory = [...answerHistory, { correct, timeMs }]
    const newScore   = correct ? score + 1 : score
    track('question_answered', { question_index: questionIndex, correct, time_ms: timeMs, difficulty: question.difficulty })

    setTimeout(() => {
      const nextIndex = questionIndex + 1
      if (nextIndex >= TOTAL_QUESTIONS) {
        setTimerActive(false); setScore(newScore); setAnswerHistory(newHistory); setScreen('results')
        const acc = Math.round((newScore / TOTAL_QUESTIONS) * 100)
        if (acc >= 60) { setShowConfetti(true); setTimeout(() => setShowConfetti(false), 4500) }
        track('game_completed', { score: newScore, total: TOTAL_QUESTIONS, age_band: ageBand })
        return
      }
      const nextDiff = nextDifficulty(newHistory, difficulty, ageBand)
      setDifficulty(nextDiff); setScore(newScore); setAnswerHistory(newHistory)
      setQuestionIndex(nextIndex); setSelected(null)
      setQuestion(generateQuestion(ageBand, nextDiff)); setQST(Date.now())
      setQuestionKey(k => k + 1)
    }, 950)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, question, ageBand, questionStartTime, answerHistory, score, questionIndex, difficulty, streak])

  const handleReplay = () => {
    track('replay_clicked', { age_band: ageBand })
    setSubmitted(false); setEmail(''); setConsent(false); setScreen('age-select')
  }

  const handleSubmitLead = async (e: React.FormEvent) => {
    e.preventDefault(); setSubmitError('')
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setSubmitError('Please enter a valid email address.'); return }
    if (!consent) { setSubmitError('Please check the consent box to continue.'); return }
    setSubmitting(true)
    const accuracy  = answerHistory.length > 0 ? Math.round((answerHistory.filter(r => r.correct).length / answerHistory.length) * 100) : 0
    const avgTimeMs = answerHistory.length > 0 ? Math.round(answerHistory.reduce((s, r) => s + r.timeMs, 0) / answerHistory.length) : 0
    try {
      const res = await fetch('/api/math-challenge/leads', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, age_band: ageBand, score, total_questions: TOTAL_QUESTIONS, accuracy, avg_time_ms: avgTimeMs, consent_checked: true }),
      })
      if (!res.ok) { const d = await res.json().catch(() => ({})); setSubmitError(d.error || 'Something went wrong.'); return }
      setSubmitted(true); setScreen('thankyou')
      track('email_submitted', { age_band: ageBand, score, accuracy })
    } catch { setSubmitError('Network error. Please try again.') }
    finally { setSubmitting(false) }
  }

  const accuracy  = answerHistory.length > 0 ? Math.round((answerHistory.filter(r => r.correct).length / answerHistory.length) * 100) : 0
  const badge     = getBadge(accuracy)
  const summary   = generateSummary(score, TOTAL_QUESTIONS, accuracy, ageBand || '10-13')
  const BadgeIcon = badge.icon

  // ── HERO ──────────────────────────────────────────────────────────────────
  if (screen === 'hero') {
    return (
      <PageBg>
        {/* Top bar */}
        <div className="flex justify-end px-8 py-5 max-w-6xl mx-auto">
          <Link href="/enroll" className="text-xs font-semibold text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 border border-slate-200 dark:border-white/8 hover:border-slate-300 dark:hover:border-white/15 px-4 py-2 rounded-lg transition-all">
            Enrol at Coasted Code →
          </Link>
        </div>

        <div className="max-w-4xl mx-auto px-6 pt-10 pb-28 text-center anim-fade">
          {/* Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-semibold tracking-wide uppercase mb-10">
            <Sparkles className="w-3 h-3" />
            Free · No login required · 2 minutes
          </div>

          <h1 className="text-5xl md:text-[4.5rem] font-extrabold mb-5 leading-[1.06] tracking-tight text-slate-900 dark:text-white">
            AI Mental Maths
            <span className="block mt-1 bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-400 bg-clip-text text-transparent">
              Challenge
            </span>
          </h1>

          <p className="text-base md:text-lg text-slate-500 dark:text-slate-400 mb-10 max-w-lg mx-auto leading-relaxed">
            7 adaptive questions calibrated in real time to your child&apos;s speed and accuracy.
            A personalised performance report is generated at the end — completely free.
          </p>

          <button
            onClick={() => setScreen('age-select')}
            className="group inline-flex items-center gap-3 px-10 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl transition-all active:scale-[0.97] shadow-xl shadow-blue-600/20 text-base"
          >
            Begin Challenge
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>

          <p className="mt-3.5 text-xs text-slate-400 dark:text-slate-500">Ages 6–17 · Works on any device · No account needed</p>

          {/* Feature pills */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-14">
            {([
              { Icon: TrendingUp, label: 'Adaptive difficulty'    },
              { Icon: Clock,      label: 'Per-question countdown' },
              { Icon: BarChart3,  label: 'AI performance report'  },
              { Icon: Award,      label: 'Badge & level awarded'  },
            ] as { Icon: React.FC<{ className?: string }>; label: string }[]).map(({ Icon, label }) => (
              <div key={label} className="flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-white/4 border border-slate-200 dark:border-white/8 text-xs text-slate-500 dark:text-slate-400 font-medium shadow-sm dark:shadow-none">
                <Icon className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                {label}
              </div>
            ))}
          </div>

          {/* Live preview card */}
          <div className="mt-16 mx-auto max-w-xs">
            <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 font-semibold">Preview</p>
            <div className="bg-white dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-3xl p-6 text-left shadow-lg dark:shadow-2xl">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] text-slate-400 dark:text-slate-600 font-semibold uppercase tracking-wider">Q4 of 7</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20 font-semibold">Medium</span>
              </div>
              <div className="h-1 rounded-full bg-slate-100 dark:bg-white/5 mb-5 overflow-hidden">
                <div className="h-full w-[57%] bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full" />
              </div>
              <div className="bg-slate-50 dark:bg-white/4 rounded-2xl py-5 text-center mb-4 border border-slate-100 dark:border-white/6">
                <p className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">12 × 8 = ?</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[{ v: '96', correct: true }, { v: '88', correct: false }, { v: '84', correct: false }, { v: '102', correct: false }].map(({ v, correct }) => (
                  <div key={v} className={`flex items-center justify-between px-3 py-2.5 rounded-xl border text-sm font-bold ${correct ? 'bg-green-50 dark:bg-green-500/15 border-green-300 dark:border-green-500/50 text-green-700 dark:text-green-300' : 'bg-slate-50 dark:bg-white/4 border-slate-200 dark:border-white/8 text-slate-400 dark:text-slate-500'}`}>
                    {v}
                    {correct && <CheckCircle2 className="w-3.5 h-3.5 text-green-500 dark:text-green-400" />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </PageBg>
    )
  }

  // ── AGE SELECT ────────────────────────────────────────────────────────────
  if (screen === 'age-select') {
    return (
      <PageBg>
        <div className="min-h-screen flex flex-col items-center justify-center px-6 py-16 anim-fade">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-600/15 border border-blue-200 dark:border-blue-500/20 flex items-center justify-center mb-6">
            <Brain className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold mb-2 text-center tracking-tight text-slate-900 dark:text-white">Select age group</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-12 text-center text-sm max-w-xs">
            Questions, timing, and difficulty are calibrated to each age band.
          </p>

          <div className="grid md:grid-cols-3 gap-4 w-full max-w-2xl">
            {([
              {
                band: '6-9' as AgeBand, Icon: Plus, range: '6 – 9',
                desc: 'Addition, subtraction & early multiplication',
                topics: ['Counting', 'Addition', 'Subtraction'],
                from: '#10B981', to: '#059669',
                light: 'border-emerald-200 bg-white hover:border-emerald-300',
                dark:  'dark:border-emerald-500/20 dark:bg-white/3 dark:hover:border-emerald-500/40',
                accent: 'text-emerald-600 dark:text-emerald-400',
              },
              {
                band: '10-13' as AgeBand, Icon: Divide, range: '10 – 13',
                desc: 'Times tables, division & number patterns',
                topics: ['Multiplication', 'Division', 'Patterns'],
                from: '#3B82F6', to: '#4F46E5',
                light: 'border-blue-200 bg-white hover:border-blue-300',
                dark:  'dark:border-blue-500/20 dark:bg-white/3 dark:hover:border-blue-500/40',
                accent: 'text-blue-600 dark:text-blue-400',
              },
              {
                band: '14-17' as AgeBand, Icon: Percent, range: '14 – 17',
                desc: 'Powers, percentages & rapid-fire calculations',
                topics: ['Squares', 'Percentages', 'Speed maths'],
                from: '#8B5CF6', to: '#EC4899',
                light: 'border-purple-200 bg-white hover:border-purple-300',
                dark:  'dark:border-purple-500/20 dark:bg-white/3 dark:hover:border-purple-500/40',
                accent: 'text-purple-600 dark:text-purple-400',
              },
            ]).map(({ band, Icon, range, desc, topics, from, to, light, dark: dk, accent }) => (
              <button
                key={band}
                onClick={() => handleSelectAge(band)}
                className={`group relative p-6 rounded-2xl border text-left hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 shadow-sm hover:shadow-lg ${light} ${dk}`}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-5"
                  style={{ background: `linear-gradient(135deg, ${from}18, ${to}18)`, border: `1px solid ${from}30` }}>
                  <Icon className={`w-5 h-5 ${accent}`} />
                </div>
                <p className="text-xl font-extrabold text-slate-900 dark:text-white mb-0.5">Ages {range}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug mb-5">{desc}</p>
                <div className="flex flex-wrap gap-1.5">
                  {topics.map(t => (
                    <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/8 text-slate-500 dark:text-slate-400 font-medium">{t}</span>
                  ))}
                </div>
                <div className="absolute top-5 right-5 w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-0.5"
                  style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}>
                  <ChevronRight className="w-3.5 h-3.5 text-white" />
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-[2px] rounded-b-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: `linear-gradient(90deg, ${from}, ${to})` }} />
              </button>
            ))}
          </div>

          <button onClick={() => setScreen('hero')} className="mt-10 text-xs text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors">
            ← Back
          </button>
        </div>
      </PageBg>
    )
  }

  // ── GAME ─────────────────────────────────────────────────────────────────
  if (screen === 'game' && question) {
    const progress    = (questionIndex / TOTAL_QUESTIONS) * 100
    const qTimerPct   = (qTimer / QUESTION_TIME) * 100
    const timerDanger = qTimer <= 5
    const LABELS      = ['A', 'B', 'C', 'D']

    return (
      <PageBg>
        <div className="min-h-screen flex flex-col items-center px-4 py-10 md:py-14">

          {/* Header */}
          <div className="w-full max-w-lg mb-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-widest text-slate-400 dark:text-slate-600 font-semibold">Question</span>
                <span className="text-sm font-bold text-slate-900 dark:text-white">{questionIndex + 1}</span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500">/ {TOTAL_QUESTIONS}</span>
              </div>

              {streak >= 2 && (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-50 dark:bg-orange-500/10 border border-orange-200 dark:border-orange-500/20 text-orange-600 dark:text-orange-400 text-[10px] font-bold anim-pop">
                  <Flame className="w-3 h-3" />
                  {streak} in a row
                </div>
              )}

              <div className="flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                <span className="text-sm font-bold text-slate-900 dark:text-white">{score}</span>
              </div>
            </div>

            {/* Progress bar */}
            <div className="h-1 rounded-full bg-slate-200 dark:bg-white/5 overflow-hidden mb-3">
              <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full transition-all duration-700" style={{ width: `${progress}%` }} />
            </div>

            {/* Dot track + difficulty */}
            <div className="flex items-center justify-between">
              <div className="flex gap-1.5">
                {Array.from({ length: TOTAL_QUESTIONS }).map((_, i) => {
                  const h = answerHistory[i]
                  return (
                    <div key={i} className={`rounded-full transition-all duration-300 ${
                      h
                        ? h.correct ? 'w-3 h-3 bg-green-500 shadow-sm shadow-green-500/40' : 'w-3 h-3 bg-red-500 shadow-sm shadow-red-500/40'
                        : i === questionIndex ? 'w-3 h-3 bg-blue-500 animate-pulse' : 'w-2.5 h-2.5 bg-slate-200 dark:bg-white/8'
                    }`} />
                  )
                })}
              </div>
              <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-semibold border ${
                difficulty === 'easy'
                  ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20'
                  : difficulty === 'medium'
                  ? 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/20'
                  : 'bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 border-red-200 dark:border-red-500/20'
              }`}>
                {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
              </span>
            </div>
          </div>

          {/* Countdown bar */}
          <div className="w-full max-w-lg mb-6">
            <div className="flex justify-between mb-1">
              <span className="text-[10px] uppercase tracking-widest text-slate-400 dark:text-slate-500 font-semibold">Time</span>
              <span className={`text-[10px] font-bold font-mono transition-colors ${timerDanger ? 'text-red-500' : 'text-slate-400 dark:text-slate-600'}`}>{qTimer}s</span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/5 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-1000 ease-linear ${timerDanger ? 'bg-red-500' : 'bg-gradient-to-r from-blue-500 to-cyan-400'}`}
                style={{ width: `${qTimerPct}%` }}
              />
            </div>
          </div>

          {/* Question card */}
          <div key={questionKey} className="w-full max-w-lg anim-scale">
            <div className="relative bg-white dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-3xl px-8 py-10 text-center mb-5 shadow-md dark:shadow-2xl overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/3 dark:from-blue-600/4 to-transparent pointer-events-none" />
              <p className="relative text-5xl md:text-6xl font-extrabold tracking-tight leading-none text-slate-900 dark:text-white">
                {question.text}
              </p>
            </div>

            {/* Answer options */}
            <div className="grid grid-cols-2 gap-3">
              {question.options.map((opt, i) => {
                const isCorrect  = opt === question.answer
                const isSelected = opt === selected
                const isWrong    = isSelected && !isCorrect
                const dimmed     = selected !== null && !isCorrect && !isSelected

                return (
                  <button
                    key={opt}
                    onClick={() => handleAnswer(opt)}
                    disabled={selected !== null}
                    className={`group flex items-center gap-3 px-5 py-4 rounded-2xl border font-bold transition-all duration-200 text-left ${
                      dimmed
                        ? 'bg-slate-50 dark:bg-white/2 border-slate-100 dark:border-white/4 text-slate-400 dark:text-slate-500 cursor-default'
                        : selected !== null && isCorrect
                        ? 'bg-green-50 dark:bg-green-500/12 border-green-300 dark:border-green-500/60 text-green-700 dark:text-green-300 shadow-md shadow-green-500/10'
                        : isWrong
                        ? 'bg-red-50 dark:bg-red-500/12 border-red-300 dark:border-red-500/60 text-red-700 dark:text-red-300'
                        : 'bg-white dark:bg-white/4 border-slate-200 dark:border-white/8 text-slate-800 dark:text-white hover:bg-slate-50 dark:hover:bg-white/7 hover:border-slate-300 dark:hover:border-white/15 hover:scale-[1.01] active:scale-[0.99] shadow-sm dark:shadow-none'
                    }`}
                  >
                    <span className={`flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold transition-colors ${
                      dimmed
                        ? 'bg-slate-100 dark:bg-white/4 text-slate-400 dark:text-slate-500'
                        : selected !== null && isCorrect
                        ? 'bg-green-100 dark:bg-green-500/25 text-green-600 dark:text-green-400'
                        : isWrong
                        ? 'bg-red-100 dark:bg-red-500/25 text-red-600 dark:text-red-400'
                        : 'bg-slate-100 dark:bg-white/6 text-slate-500 dark:text-slate-500 group-hover:bg-blue-50 dark:group-hover:bg-blue-500/15 group-hover:text-blue-600 dark:group-hover:text-blue-400'
                    }`}>
                      {LABELS[i]}
                    </span>
                    <span className="flex-1 text-xl">{opt}</span>
                    {selected !== null && isCorrect && <CheckCircle2 className="w-4.5 h-4.5 text-green-500 dark:text-green-400 flex-shrink-0" />}
                    {isWrong && <XCircle className="w-4.5 h-4.5 text-red-500 dark:text-red-400 flex-shrink-0" />}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-8 flex items-center gap-1.5 text-slate-400 dark:text-slate-500 text-[10px]">
            <Clock className="w-3 h-3" />
            <span className="font-mono">Total elapsed: {totalTimer}s</span>
          </div>
        </div>
      </PageBg>
    )
  }

  // ── RESULTS ───────────────────────────────────────────────────────────────
  if (screen === 'results') {
    return (
      <PageBg>
        {showConfetti && <Confetti />}
        <div className="min-h-screen px-4 py-12 md:py-16">
          <div className="max-w-lg mx-auto anim-fade">

            {/* Badge */}
            <div className="text-center mb-10">
              <div
                className={`inline-flex items-center justify-center w-24 h-24 rounded-3xl mb-5 shadow-2xl ${badge.glow}`}
                style={{ background: `linear-gradient(135deg, ${badge.from}, ${badge.to})` }}
              >
                <BadgeIcon className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">{badge.label}</h2>
              <p className="text-slate-400 text-xs mt-1 uppercase tracking-wider font-medium">Age group: {ageBand}</p>
            </div>

            {/* Score ring + stats */}
            <div className="flex items-center justify-center gap-5 mb-8">
              <CircleProgress value={score} max={TOTAL_QUESTIONS} size={104} stroke={9} color="#3B82F6">
                <div className="text-center">
                  <p className="text-3xl font-extrabold text-slate-900 dark:text-white leading-none">{score}</p>
                  <p className="text-[9px] text-slate-400 dark:text-slate-600 uppercase tracking-wider mt-1">Score</p>
                </div>
              </CircleProgress>

              <div className="flex-1 space-y-2.5">
                {[
                  { Icon: Target, label: 'Accuracy',  value: `${accuracy}%`,              from: '#10B981', to: '#06B6D4' },
                  { Icon: Clock,  label: 'Total time', value: `${totalTimer}s`,            from: '#3B82F6', to: '#8B5CF6' },
                  { Icon: Hash,   label: 'Correct',    value: `${score} / ${TOTAL_QUESTIONS}`, from: '#F59E0B', to: '#EF4444' },
                ].map(({ Icon, label, value, from, to }) => (
                  <div key={label} className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white dark:bg-white/3 border border-slate-200 dark:border-white/6 shadow-sm dark:shadow-none">
                    <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: `linear-gradient(135deg, ${from}20, ${to}20)` }}>
                      <Icon className="w-3.5 h-3.5" style={{ color: from }} />
                    </div>
                    <div>
                      <p className="text-slate-900 dark:text-white font-bold text-sm leading-none">{value}</p>
                      <p className="text-slate-400 dark:text-slate-600 text-[10px] mt-0.5">{label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Answer breakdown */}
            <div className="bg-white dark:bg-white/2 border border-slate-200 dark:border-white/6 rounded-2xl p-4 mb-5 shadow-sm dark:shadow-none">
              <p className="text-[10px] text-slate-400 dark:text-slate-600 uppercase tracking-widest font-semibold mb-3">Question breakdown</p>
              <div className="flex gap-1.5">
                {answerHistory.map((r, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div className={`w-full h-7 rounded-lg flex items-center justify-center ${r.correct ? 'bg-green-50 dark:bg-green-500/12 border border-green-200 dark:border-green-500/25' : 'bg-red-50 dark:bg-red-500/12 border border-red-200 dark:border-red-500/25'}`}>
                      {r.correct
                        ? <CheckCircle2 className="w-3.5 h-3.5 text-green-500 dark:text-green-400" />
                        : <XCircle className="w-3.5 h-3.5 text-red-500 dark:text-red-400" />}
                    </div>
                    <span className="text-[9px] text-slate-400 dark:text-slate-500">{i + 1}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Summary */}
            <div className="bg-blue-50 dark:bg-blue-500/6 border border-blue-200 dark:border-blue-500/12 rounded-2xl p-5 mb-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-5 h-5 rounded-md bg-blue-100 dark:bg-blue-500/15 border border-blue-200 dark:border-blue-500/20 flex items-center justify-center">
                  <Sparkles className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                </div>
                <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">AI Performance Summary</span>
              </div>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">{summary}</p>
            </div>

            {/* Lead capture */}
            {!submitted ? (
              <div className="bg-white dark:bg-white/2 border border-slate-200 dark:border-white/6 rounded-2xl p-5 mb-5 shadow-sm dark:shadow-none">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-600/12 border border-blue-200 dark:border-blue-500/15 flex items-center justify-center flex-shrink-0">
                    <Mail className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm leading-none">Receive the Full Report</h3>
                    <p className="text-slate-400 text-[11px] mt-0.5">For parent or guardian only</p>
                  </div>
                </div>
                <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                  Enter a parent or guardian email address to receive a detailed breakdown of performance and personalised next-step recommendations.
                </p>
                <form onSubmit={handleSubmitLead} className="space-y-3">
                  <input
                    type="email"
                    placeholder="Parent / guardian email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/8 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 dark:focus:border-blue-500/30 transition-all"
                  />
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <button
                      type="button"
                      onClick={() => setConsent(c => !c)}
                      className={`mt-0.5 w-4 h-4 rounded flex-shrink-0 border flex items-center justify-center transition-all ${consent ? 'bg-blue-600 border-blue-600' : 'bg-white dark:bg-white/5 border-slate-300 dark:border-white/15 group-hover:border-slate-400 dark:group-hover:border-white/25'}`}
                    >
                      {consent && <CheckCircle2 className="w-3 h-3 text-white" />}
                    </button>
                    <span className="text-[11px] text-slate-500 leading-relaxed">
                      I am a parent/guardian and consent to Coasted Code contacting me with educational updates. I can unsubscribe at any time.
                    </span>
                  </label>
                  {submitError && (
                    <div className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/8 border border-red-200 dark:border-red-500/15 rounded-lg px-3 py-2">
                      <XCircle className="w-3.5 h-3.5 flex-shrink-0" />
                      {submitError}
                    </div>
                  )}
                  <button
                    type="submit" disabled={submitting}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white font-bold rounded-xl transition-all active:scale-[0.98] flex items-center justify-center gap-2 text-sm"
                  >
                    {submitting
                      ? <span className="w-4 h-4 border-2 border-white/25 border-t-white rounded-full animate-spin" />
                      : <><Shield className="w-3.5 h-3.5" /> Send My Report</>}
                  </button>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center">
                    Parent/guardian use only · We never collect children&apos;s personal data · GDPR compliant
                  </p>
                </form>
              </div>
            ) : (
              <div className="bg-green-50 dark:bg-green-500/6 border border-green-200 dark:border-green-500/15 rounded-2xl p-5 mb-5 text-center">
                <CheckCircle2 className="w-7 h-7 text-green-500 dark:text-green-400 mx-auto mb-2" />
                <p className="font-semibold text-green-700 dark:text-green-300 text-sm">Report sent successfully</p>
                <p className="text-xs text-slate-500 mt-1">Check your inbox for the performance breakdown.</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleReplay}
                className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl border border-slate-200 dark:border-white/8 text-slate-600 dark:text-slate-300 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-white/4 hover:border-slate-300 dark:hover:border-white/15 transition-all shadow-sm dark:shadow-none"
              >
                <RotateCcw className="w-4 h-4" />
                Play Again
              </button>
              <Link
                href="/enroll"
                className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold transition-all shadow-lg shadow-blue-600/20"
              >
                Join Coasted Code
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </PageBg>
    )
  }

  // ── THANK YOU ─────────────────────────────────────────────────────────────
  if (screen === 'thankyou') {
    return (
      <PageBg>
        <div className="min-h-screen flex flex-col items-center justify-center px-6 py-16 text-center anim-fade">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center mb-7 shadow-2xl shadow-blue-600/20">
            <CheckCircle2 className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold mb-3 tracking-tight text-slate-900 dark:text-white">You&apos;re all set</h2>
          <p className="text-slate-500 mb-10 max-w-xs text-sm leading-relaxed">
            The performance report is on its way to your inbox, with personalised recommendations based on today&apos;s results.
          </p>

          <div className="bg-white dark:bg-white/3 border border-slate-200 dark:border-white/6 rounded-2xl p-6 max-w-sm w-full mb-8 text-left shadow-sm dark:shadow-none">
            <div className="flex items-center gap-2 mb-3">
              <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">What&apos;s next</p>
            </div>
            <p className="text-sm text-slate-500 mb-4 leading-relaxed">
              Coasted Code offers structured live classes in maths and coding for ages 6–17, online and across Ghana.
            </p>
            <Link href="/enroll" className="flex items-center justify-center gap-2 w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all text-sm">
              View Course Plans <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-400">
            <button onClick={handleReplay} className="flex items-center gap-1.5 hover:text-slate-600 dark:hover:text-slate-300 transition-colors">
              <RotateCcw className="w-3.5 h-3.5" />
              Play another round
            </button>
            <span className="text-slate-200 dark:text-slate-500">·</span>
            <Link href="/" className="hover:text-slate-600 dark:hover:text-slate-300 transition-colors">Back to home</Link>
          </div>
        </div>
      </PageBg>
    )
  }

  return null
}
