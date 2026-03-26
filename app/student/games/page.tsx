'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Gamepad2, Play, Trophy, ArrowRight, Users, Zap,
  Star, Lock, ChevronRight, Hash, Brain
} from 'lucide-react'

const games = [
  {
    id: 'quiz',
    title: 'Coasted Quiz',
    tagline: 'Live class showdown',
    description: 'Join a real-time quiz battle hosted by your instructor. Enter the PIN and compete for the top spot on the leaderboard.',
    icon: Gamepad2,
    gradient: 'from-blue-600 to-indigo-600',
    glow: 'shadow-blue-500/25',
    border: 'hover:border-blue-500/50',
    tag: 'Live',
    tagColor: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
    ctaColor: 'text-blue-500',
    stats: [
      { label: 'Players', value: 'Up to 30' },
      { label: 'Format', value: 'PIN to join' },
      { label: 'Type', value: 'Live quiz' },
    ],
    cta: 'Join Game',
    locked: false,
  },
  {
    id: 'quest',
    title: 'Code Quest',
    tagline: 'Solo coding adventure',
    description: 'Help CODI the robot navigate alien planets using code blocks. Unlock worlds, collect stars, and master programming logic.',
    icon: Brain,
    gradient: 'from-purple-600 to-pink-600',
    glow: 'shadow-purple-500/25',
    border: 'hover:border-purple-500/50',
    tag: 'Adventure',
    tagColor: 'bg-purple-500/15 text-purple-400 border-purple-500/20',
    ctaColor: 'text-purple-500',
    stats: [
      { label: 'Worlds', value: '4 Planets' },
      { label: 'Style', value: 'Block code' },
      { label: 'Type', value: 'Solo' },
    ],
    cta: 'Start Quest',
    locked: false,
  },
  {
    id: 'relay',
    title: 'Code Relay',
    tagline: 'Team pair-programming challenge',
    description: 'Two teams race to arrange scrambled algorithms in the correct order. The fastest team with the right solution wins each round.',
    icon: Users,
    gradient: 'from-emerald-600 to-teal-600',
    glow: 'shadow-emerald-500/25',
    border: 'hover:border-emerald-500/50',
    tag: 'New',
    tagColor: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
    ctaColor: 'text-emerald-500',
    stats: [
      { label: 'Teams', value: '2 teams' },
      { label: 'Rounds', value: '5 rounds' },
      { label: 'Type', value: 'Pass & play' },
    ],
    cta: 'Play Together',
    locked: false,
  },
  {
    id: 'math',
    title: 'Maths Challenge',
    tagline: 'AI adaptive maths race',
    description: '7 questions that get harder as you go. Beat the clock, earn badges and get your AI performance report.',
    icon: Hash,
    gradient: 'from-orange-500 to-red-600',
    glow: 'shadow-orange-500/25',
    border: 'hover:border-orange-500/50',
    tag: 'Free',
    tagColor: 'bg-orange-500/15 text-orange-400 border-orange-500/20',
    ctaColor: 'text-orange-500',
    stats: [
      { label: 'Questions', value: '7 per game' },
      { label: 'Ages', value: '6–17' },
      { label: 'Type', value: 'Solo timed' },
    ],
    cta: 'Take Challenge',
    locked: false,
  },
]

export default function GamesPage() {
  const router = useRouter()
  const [pin, setPin] = useState('')
  const [showPinModal, setShowPinModal] = useState(false)
  const [pinError, setPinError] = useState('')

  const handleCardClick = (id: string) => {
    if (id === 'quiz')  { setShowPinModal(true); return }
    if (id === 'quest') { router.push('/student/games/code-quest'); return }
    if (id === 'relay') { router.push('/student/games/team-challenge'); return }
    if (id === 'math')  { router.push('/math-challenge'); return }
  }

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault()
    if (pin.length !== 6) { setPinError('PIN must be 6 digits'); return }
    router.push(`/play/${pin}`)
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-white">
      <style>{`
        @keyframes floatUp { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        @keyframes fadeIn  { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        .float  { animation: floatUp 4s ease-in-out infinite }
        .fade-in{ animation: fadeIn 0.5s cubic-bezier(0.22,1,0.36,1) both }
      `}</style>

      {/* Ambient glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-blue-500/5 dark:bg-blue-700/6 blur-[120px]" />
        <div className="absolute -bottom-40 -right-40 w-[600px] h-[600px] rounded-full bg-purple-500/5 dark:bg-purple-700/6 blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-12">

        {/* Header */}
        <div className="text-center mb-14 fade-in">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-semibold uppercase tracking-wider mb-6">
            <Zap className="w-3 h-3" />
            Game Arena
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-3">
            Choose Your Challenge
          </h1>
          <p className="text-slate-500 dark:text-slate-300 text-lg max-w-md mx-auto">
            Four ways to learn, compete, and grow. Pick your game.
          </p>
        </div>

        {/* Game grid */}
        <div className="grid md:grid-cols-2 gap-5">
          {games.map((game, i) => {
            const Icon = game.icon
            return (
              <button
                key={game.id}
                onClick={() => handleCardClick(game.id)}
                disabled={game.locked}
                className={`group relative text-left bg-white dark:bg-white/3 border border-slate-200 dark:border-white/6 ${game.border} rounded-3xl p-7 transition-all duration-300 hover:scale-[1.01] hover:shadow-2xl ${game.glow} active:scale-[0.99] overflow-hidden fade-in`}
                style={{ animationDelay: `${i * 0.08}s` }}
              >
                {/* Background gradient splash */}
                <div className={`absolute top-0 right-0 w-48 h-48 rounded-full bg-gradient-to-br ${game.gradient} opacity-0 group-hover:opacity-5 dark:group-hover:opacity-8 blur-3xl transition-opacity duration-500 -translate-y-1/2 translate-x-1/2`} />

                {/* Top row */}
                <div className="flex items-start justify-between mb-5">
                  <div className={`w-13 h-13 rounded-2xl bg-gradient-to-br ${game.gradient} p-3 shadow-lg ${game.glow} flex-shrink-0`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex items-center gap-2">
                    {game.locked && <Lock className="w-4 h-4 text-slate-400" />}
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border uppercase tracking-wider ${game.tagColor}`}>
                      {game.tag}
                    </span>
                  </div>
                </div>

                {/* Title */}
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-0.5">{game.title}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider mb-3">{game.tagline}</p>
                <p className="text-sm text-slate-500 dark:text-slate-300 leading-relaxed mb-6">{game.description}</p>

                {/* Stats */}
                <div className="flex gap-3 mb-6">
                  {game.stats.map(s => (
                    <div key={s.label} className="flex-1 bg-slate-50 dark:bg-white/4 rounded-xl px-3 py-2 border border-slate-100 dark:border-white/8">
                      <p className="text-xs font-bold text-slate-900 dark:text-white leading-none">{s.value}</p>
                      <p className="text-[10px] text-slate-400 dark:text-slate-400 mt-0.5">{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* CTA */}
                <div className="flex items-center gap-2 text-sm font-bold">
                  <span className={`bg-gradient-to-r ${game.gradient} bg-clip-text text-transparent`}>
                    {game.locked ? 'Coming soon' : game.cta}
                  </span>
                  {!game.locked && <ChevronRight className={`w-4 h-4 group-hover:translate-x-0.5 transition-transform ${game.ctaColor}`} />}
                </div>
              </button>
            )
          })}
        </div>

        {/* Bottom note */}
        <div className="text-center mt-10">
          <div className="inline-flex items-center gap-2 text-xs text-slate-400">
            <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            More games coming soon — suggest one to your instructor
          </div>
        </div>
      </div>

      {/* PIN Modal */}
      {showPinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-3xl p-8 w-full max-w-sm shadow-2xl fade-in">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center mb-5 mx-auto">
              <Gamepad2 className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-2xl font-extrabold text-center text-slate-900 dark:text-white mb-1">Join Quiz</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm text-center mb-6">Enter the 6-digit PIN from your instructor</p>

            <form onSubmit={handleJoin} className="space-y-4">
              <input
                type="text"
                value={pin}
                onChange={e => { setPin(e.target.value.replace(/\D/g, '').slice(0, 6)); setPinError('') }}
                placeholder="000000"
                autoFocus
                className="w-full py-4 text-center text-3xl font-bold tracking-[0.5em] rounded-2xl border-2 border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-400 outline-none transition placeholder:tracking-normal placeholder:text-slate-300 placeholder:text-xl"
              />
              {pinError && <p className="text-xs text-red-500 text-center">{pinError}</p>}
              <button
                type="submit"
                disabled={pin.length !== 6}
                className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white font-bold rounded-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 fill-white" />
                Enter Game
              </button>
            </form>

            <button
              onClick={() => { setShowPinModal(false); setPin(''); setPinError('') }}
              className="w-full mt-3 py-2 text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
