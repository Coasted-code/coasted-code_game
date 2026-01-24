'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Gamepad2, Play } from 'lucide-react'

export default function GamesPage() {
  const router = useRouter()
  const [pin, setPin] = useState('')

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault()
    if (pin.length === 6) {
      router.push(`/play/${pin}`)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F1A] font-plus-jakarta p-8 flex flex-col items-center justify-center">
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
