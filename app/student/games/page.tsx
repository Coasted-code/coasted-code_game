'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Gamepad2, Play, Users, Zap, Star,
  Hash, Brain, ArrowRight, Lock, ChevronRight, Code2, Swords
} from 'lucide-react'

// ─── Game data ────────────────────────────────────────────────────────────────
const FEATURED = {
  id: 'quiz',
  title: 'Coasted Quiz',
  tagline: 'Live Class Showdown',
  description:
    'Join a real-time quiz battle hosted by your instructor. Enter the 6-digit PIN and compete live against your classmates for the top spot on the leaderboard.',
  icon: Gamepad2,
  from: '#2563EB',
  to: '#4F46E5',
  tag: 'Live',
  tagLight: 'bg-white/20 text-white border-white/25',
  stats: [
    { label: 'Players', value: 'Up to 30' },
    { label: 'Format',  value: 'PIN to join' },
    { label: 'Mode',    value: 'Live quiz' },
  ],
  cta: 'Join Game',
  locked: false,
}

const GAMES = [
  {
    id: 'quest',
    title: 'Code Quest',
    tagline: 'Solo Adventure',
    description: 'Help CODI the robot navigate alien planets using code blocks. Unlock worlds and master programming logic.',
    icon: Brain,
    from: '#7C3AED',
    to: '#DB2777',
    tag: 'Adventure',
    tagColor: 'bg-purple-500/15 text-purple-400 border-purple-500/25',
    ctaColor: 'text-purple-500',
    stats: [
      { label: 'Worlds', value: '4 Planets' },
      { label: 'Style',  value: 'Block code' },
    ],
    cta: 'Start Quest',
    locked: false,
  },
  {
    id: 'relay',
    title: 'Code Relay',
    tagline: 'Team Challenge',
    description: 'Two teams race to arrange scrambled algorithms in the correct order. Fastest correct solution wins the round.',
    icon: Users,
    from: '#059669',
    to: '#0891B2',
    tag: 'New',
    tagColor: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
    ctaColor: 'text-emerald-500',
    stats: [
      { label: 'Teams',  value: '2 teams' },
      { label: 'Rounds', value: '5 rounds' },
    ],
    cta: 'Play Together',
    locked: false,
  },
  {
    id: 'math',
    title: 'Maths Challenge',
    tagline: 'AI Adaptive Race',
    description: '7 questions that get harder as you go. Beat the clock, earn badges and get your AI performance report.',
    icon: Hash,
    from: '#EA580C',
    to: '#DC2626',
    tag: 'Free',
    tagColor: 'bg-orange-500/15 text-orange-400 border-orange-500/25',
    ctaColor: 'text-orange-500',
    stats: [
      { label: 'Questions', value: '7 per game' },
      { label: 'Ages',      value: '6 – 17' },
    ],
    cta: 'Take Challenge',
    locked: false,
  },
  {
    id: 'codelingo',
    title: 'CodeLingo',
    tagline: 'Python Learning Path',
    description: 'Master Python through 15 progressive levels. Write real code, earn badges, and track your streak from Hello World to advanced concepts.',
    icon: Code2,
    from: '#0EA5E9',
    to: '#6366F1',
    tag: 'Python',
    tagColor: 'bg-sky-500/15 text-sky-400 border-sky-500/25',
    ctaColor: 'text-sky-500',
    stats: [
      { label: 'Levels',  value: '15 levels' },
      { label: 'Language', value: 'Python' },
    ],
    cta: 'Start Coding',
    locked: false,
  },
  {
    id: 'tug-of-war',
    title: 'Tug of Code',
    tagline: 'Team Quiz Battle',
    description: 'Two teams battle it out in a live quiz showdown. Buzz in first, answer correctly, and pull the rope to your side. First to the target score wins!',
    icon: Swords,
    from: '#F59E0B',
    to: '#EF4444',
    tag: 'Live',
    tagColor: 'bg-orange-500/15 text-orange-400 border-orange-500/25',
    ctaColor: 'text-orange-500',
    stats: [
      { label: 'Teams', value: '2 teams' },
      { label: 'Mode',  value: 'Live buzz' },
    ],
    cta: 'Join Battle',
    locked: false,
  },
]

// ─── Component ────────────────────────────────────────────────────────────────
export default function GamesPage() {
  const router = useRouter()
  const [pin, setPin]               = useState('')
  const [showPin, setShowPin]       = useState(false)
  const [pinError, setPinError]     = useState('')

  const go = (id: string) => {
    if (id === 'quiz')  { setShowPin(true); return }
    if (id === 'quest') { router.push('/student/games/code-quest'); return }
    if (id === 'relay') { router.push('/student/games/team-challenge'); return }
    if (id === 'math')       { router.push('/math-challenge'); return }
    if (id === 'codelingo')  { router.push('/student/games/codelingo'); return }
    if (id === 'tug-of-war') { router.push('/tug-of-war/join'); return }
  }

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault()
    if (pin.length !== 6) { setPinError('PIN must be 6 digits'); return }
    router.push(`/play/${pin}`)
  }

  const FeaturedIcon = FEATURED.icon

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-[#07090F] text-slate-900 dark:text-white">
      <style>{`
        @keyframes fadeUp   { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes shimmer  { 0%{transform:translateX(-100%)} 100%{transform:translateX(200%)} }
        .anim-up { animation: fadeUp 0.5s cubic-bezier(.22,1,.36,1) both }
      `}</style>

      {/* ── Page background noise/glow ───────────────────────────────────── */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-60 -left-60 w-[700px] h-[700px] rounded-full bg-blue-600/8 dark:bg-blue-600/6 blur-[140px]" />
        <div className="absolute -bottom-60 -right-60 w-[700px] h-[700px] rounded-full bg-violet-600/8 dark:bg-violet-600/6 blur-[140px]" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-10 pb-16">

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div className="mb-10 anim-up">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-600/10 dark:bg-blue-500/15 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-[11px] font-bold uppercase tracking-widest mb-4">
            <Zap className="w-3 h-3" />
            Game Arena
          </div>
          <div className="flex items-end justify-between">
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-none text-slate-900 dark:text-white">
                Choose Your Game
              </h1>
              <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm sm:text-base">
                Six ways to learn, compete, and grow.
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
              <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
              More coming soon
            </div>
          </div>
        </div>

        {/* ── Featured card (Quiz) ────────────────────────────────────────── */}
        <button
          onClick={() => go(FEATURED.id)}
          className="group relative w-full text-left rounded-3xl overflow-hidden mb-5 anim-up shadow-xl hover:shadow-2xl transition-shadow duration-300"
          style={{ animationDelay: '0.06s' }}
        >
          {/* Gradient banner */}
          <div
            className="relative h-44 sm:h-52 flex items-center px-8 overflow-hidden"
            style={{ background: `linear-gradient(135deg, ${FEATURED.from}, ${FEATURED.to})` }}
          >
            {/* Shimmer sweep */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              style={{ background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.12) 50%, transparent 60%)' }}
            />
            {/* Decorative circles */}
            <div className="absolute -top-10 -right-10 w-52 h-52 rounded-full border border-white/10" />
            <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full border border-white/8" />
            <div className="absolute bottom-0 left-1/2 w-72 h-72 rounded-full border border-white/5 -translate-x-1/2 translate-y-1/2" />

            <div className="relative flex items-center gap-5">
              {/* Icon bubble */}
              <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center flex-shrink-0 shadow-lg group-hover:scale-105 transition-transform duration-300">
                <FeaturedIcon className="w-8 h-8 text-white" />
              </div>
              <div>
                <span className={`inline-block text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border mb-2 ${FEATURED.tagLight}`}>
                  {FEATURED.tag}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white leading-none">{FEATURED.title}</h2>
                <p className="text-white/70 text-sm font-semibold mt-0.5 uppercase tracking-wider">{FEATURED.tagline}</p>
              </div>
            </div>

            {/* Large play button top-right */}
            <div className="absolute right-7 top-1/2 -translate-y-1/2 hidden sm:flex w-12 h-12 rounded-full bg-white/20 border border-white/30 items-center justify-center group-hover:scale-110 group-hover:bg-white/30 transition-all duration-300">
              <Play className="w-5 h-5 text-white fill-white ml-0.5" />
            </div>
          </div>

          {/* Card body */}
          <div className="bg-white dark:bg-[#0f1420] border-x border-b border-slate-200 dark:border-white/8 rounded-b-3xl px-8 py-5 flex flex-col sm:flex-row sm:items-center gap-5">
            <p className="text-slate-500 dark:text-slate-300 text-sm leading-relaxed flex-1">
              {FEATURED.description}
            </p>
            <div className="flex sm:flex-col items-center sm:items-end gap-4 sm:gap-3 flex-shrink-0">
              {/* Stat pills */}
              <div className="flex gap-2 flex-wrap sm:justify-end">
                {FEATURED.stats.map(s => (
                  <div key={s.label} className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/8 text-center">
                    <p className="text-xs font-bold text-slate-900 dark:text-white leading-none">{s.value}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>
              {/* CTA */}
              <div
                className="flex items-center gap-1.5 text-sm font-bold whitespace-nowrap px-5 py-2.5 rounded-xl text-white group-hover:opacity-90 transition-opacity"
                style={{ background: `linear-gradient(135deg, ${FEATURED.from}, ${FEATURED.to})` }}
              >
                {FEATURED.cta}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          </div>
        </button>

        {/* ── Three smaller cards ─────────────────────────────────────────── */}
        <div className="grid sm:grid-cols-3 gap-4">
          {GAMES.map((game, i) => {
            const Icon = game.icon
            return (
              <button
                key={game.id}
                onClick={() => go(game.id)}
                disabled={game.locked}
                className="group relative text-left rounded-3xl overflow-hidden anim-up shadow-md hover:shadow-xl transition-shadow duration-300"
                style={{ animationDelay: `${0.12 + i * 0.07}s` }}
              >
                {/* Gradient top band */}
                <div
                  className="relative h-28 flex items-center justify-center overflow-hidden"
                  style={{ background: `linear-gradient(135deg, ${game.from}, ${game.to})` }}
                >
                  {/* Shimmer */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{ background: 'linear-gradient(105deg, transparent 35%, rgba(255,255,255,0.15) 50%, transparent 65%)' }}
                  />
                  <div className="absolute inset-0 opacity-20"
                    style={{ backgroundImage: 'radial-gradient(circle at 70% 50%, rgba(255,255,255,0.3) 0%, transparent 60%)' }}
                  />
                  {/* Tag */}
                  <span className="absolute top-3 right-3 text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-white/20 text-white border border-white/25">
                    {game.tag}
                  </span>
                  {/* Icon */}
                  <div className="w-14 h-14 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-300">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  {game.locked && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <Lock className="w-6 h-6 text-white/70" />
                    </div>
                  )}
                </div>

                {/* Card body */}
                <div className="bg-white dark:bg-[#0f1420] border-x border-b border-slate-200 dark:border-white/8 rounded-b-3xl px-5 py-4">
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white leading-tight">{game.title}</h3>
                  <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5 mb-2">{game.tagline}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-300 leading-relaxed mb-4 line-clamp-3">{game.description}</p>

                  {/* Stat row */}
                  <div className="flex gap-2 mb-4">
                    {game.stats.map(s => (
                      <div key={s.label} className="flex-1 bg-slate-50 dark:bg-white/5 rounded-xl px-2.5 py-1.5 border border-slate-100 dark:border-white/8">
                        <p className="text-[11px] font-bold text-slate-900 dark:text-white leading-none">{s.value}</p>
                        <p className="text-[9px] text-slate-400 mt-0.5">{s.label}</p>
                      </div>
                    ))}
                  </div>

                  {/* CTA link */}
                  <div className="flex items-center gap-1 text-xs font-bold">
                    <span
                      className="bg-clip-text text-transparent"
                      style={{ backgroundImage: `linear-gradient(135deg, ${game.from}, ${game.to})` }}
                    >
                      {game.locked ? 'Coming soon' : game.cta}
                    </span>
                    {!game.locked && (
                      <ChevronRight
                        className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform"
                        style={{ color: game.from }}
                      />
                    )}
                  </div>
                </div>
              </button>
            )
          })}
        </div>

      </div>

      {/* ── PIN Modal ──────────────────────────────────────────────────────── */}
      {showPin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#0f1420] border border-slate-200 dark:border-white/10 rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden anim-up">
            {/* Modal gradient header */}
            <div
              className="h-24 flex items-center justify-center relative overflow-hidden"
              style={{ background: `linear-gradient(135deg, ${FEATURED.from}, ${FEATURED.to})` }}
            >
              <div className="absolute inset-0 opacity-20"
                style={{ backgroundImage: 'radial-gradient(circle at 60% 40%, rgba(255,255,255,0.4) 0%, transparent 60%)' }}
              />
              <div className="relative w-14 h-14 rounded-2xl bg-white/25 border border-white/35 flex items-center justify-center">
                <Gamepad2 className="w-7 h-7 text-white" />
              </div>
            </div>

            <div className="px-8 py-6">
              <h2 className="text-xl font-extrabold text-center text-slate-900 dark:text-white mb-1">Join Quiz</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm text-center mb-6">
                Enter the 6-digit PIN from your instructor
              </p>

              <form onSubmit={handleJoin} className="space-y-3">
                <input
                  type="text"
                  inputMode="numeric"
                  value={pin}
                  onChange={e => { setPin(e.target.value.replace(/\D/g, '').slice(0, 6)); setPinError('') }}
                  placeholder="000000"
                  autoFocus
                  className="w-full py-4 text-center text-3xl font-bold tracking-[0.5em] rounded-2xl border-2 border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-500 outline-none transition placeholder:tracking-normal placeholder:text-slate-300 placeholder:text-xl"
                />
                {pinError && <p className="text-xs text-red-500 text-center">{pinError}</p>}
                <button
                  type="submit"
                  disabled={pin.length !== 6}
                  className="w-full py-3.5 disabled:opacity-40 text-white font-bold rounded-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                  style={{ background: `linear-gradient(135deg, ${FEATURED.from}, ${FEATURED.to})` }}
                >
                  <Play className="w-4 h-4 fill-white" />
                  Enter Game
                </button>
              </form>

              <button
                onClick={() => { setShowPin(false); setPin(''); setPinError('') }}
                className="w-full mt-3 py-2 text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
