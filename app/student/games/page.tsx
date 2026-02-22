'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Gamepad2, Play, Trophy, ArrowRight } from 'lucide-react'

export default function GamesPage() {
  const router = useRouter()
  const [pin, setPin] = useState('')
  const [activeGame, setActiveGame] = useState<'quiz' | 'quest' | null>(null)

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault()
    if (pin.length === 6) {
      router.push(`/play/${pin}`)
    }
  }

  if (activeGame === 'quiz') {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F1A] font-plus-jakarta p-8 flex flex-col items-center justify-center">
        <button
          onClick={() => setActiveGame(null)}
          className="absolute top-8 left-8 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white flex items-center gap-2 font-bold"
        >
          &larr; Back
        </button>

        <div className="max-w-md w-full text-center space-y-8">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl mx-auto flex items-center justify-center shadow-xl shadow-blue-600/20 transform rotate-3">
            <Gamepad2 className="w-12 h-12 text-white" />
          </div>

          <div>
            <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">Coasted Quiz</h1>
            <p className="text-slate-500 mt-2 text-lg">Enter your game PIN to join the fun!</p>
          </div>

          <form onSubmit={handleJoin} className="space-y-4">
            <input
              type="text"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="Game PIN"
              className="w-full py-4 text-center text-3xl font-bold tracking-[0.5em] rounded-2xl border-2 border-slate-200 dark:border-white/10 focus:border-blue-500 outline-none transition uppercase placeholder:normal-case placeholder:tracking-normal placeholder:text-slate-300 placeholder:font-medium"
            />
            <button
              type="submit"
              disabled={pin.length !== 6}
              className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xl font-bold rounded-2xl hover:scale-[1.02] active:scale-95 transition disabled:opacity-50 disabled:hover:scale-100"
            >
              Enter Game
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F1A] font-plus-jakarta p-8 flex flex-col items-center justify-center">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-black text-slate-900 dark:text-white tracking-tight mb-4">Choose Your Adventure</h1>
          <p className="text-slate-500 text-xl">What are we playing today?</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Quiz Card */}
          <button
            onClick={() => setActiveGame('quiz')}
            className="group relative bg-white dark:bg-slate-900/50 p-8 rounded-[2.5rem] border-2 border-slate-200 dark:border-white/5 hover:border-blue-500 transition-all duration-300 text-left overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-8 opacity-10 transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform">
              <Gamepad2 size={120} />
            </div>
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Gamepad2 className="text-blue-600 dark:text-blue-400" />
            </div>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-2">Coasted Quiz</h2>
            <p className="text-slate-500 text-lg mb-6">Join a live game with your instructor using a PIN.</p>
            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold">
              Join Now <Play size={16} fill="currentColor" />
            </div>
          </button>

          {/* Code Quest Card */}
          <button
            onClick={() => router.push('/student/games/code-quest')}
            className="group relative bg-white dark:bg-slate-900/50 p-8 rounded-[2.5rem] border-2 border-slate-200 dark:border-white/5 hover:border-purple-500 transition-all duration-300 text-left overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-8 opacity-10 transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform text-purple-600">
              <Play size={120} />
            </div>
            <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Trophy className="text-purple-600 dark:text-purple-400" />
            </div>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-2">Code Quest</h2>
            <p className="text-slate-500 text-lg mb-6">Help CODI navigate planets using code blocks!</p>
            <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 font-bold">
              Start Adventure <ArrowRight size={16} />
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}
