'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '@/lib/supabase/auth'
import { Swords, Plus, LogIn, Users, Zap, Trophy, Clock } from 'lucide-react'

// Generate stable star positions on the client only
const STAR_COUNT = 15
function useStars() {
  const [stars, setStars] = useState<{ top: number; left: number; duration: number; delay: number }[]>([])
  useEffect(() => {
    setStars(
      Array.from({ length: STAR_COUNT }, () => ({
        top: Math.random() * 100,
        left: Math.random() * 100,
        duration: 2 + Math.random() * 2,
        delay: Math.random() * 3,
      }))
    )
  }, [])
  return stars
}

export default function TugOfWarLandingPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [isInstructor, setIsInstructor] = useState(false)
  const stars = useStars()

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('instructorToken') : null
    setIsInstructor(!!token)
  }, [])

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #07090f 0%, #1e1b4b 60%, #312e81 100%)' }}
    >
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-64 h-64 rounded-full bg-blue-600/10 blur-[80px]" />
        <div className="absolute bottom-0 right-1/4 w-64 h-64 rounded-full bg-purple-600/10 blur-[80px]" />
        {stars.map((s, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full"
            style={{ top: `${s.top}%`, left: `${s.left}%`, opacity: 0.3 }}
            animate={{ opacity: [0.2, 0.7, 0.2] }}
            transition={{ duration: s.duration, repeat: Infinity, delay: s.delay }}
          />
        ))}
      </div>

      <div className="relative z-10 w-full max-w-md text-center">

        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <div className="flex justify-center mb-4">
            <div
              className="w-20 h-20 rounded-3xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)', boxShadow: '0 0 40px rgba(239,68,68,0.4)' }}
            >
              <Swords className="w-10 h-10 text-white" />
            </div>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-white mb-3">
            Tug of Code
          </h1>
          <p className="text-white/60 text-base sm:text-lg">
            Two teams. One rope. Quiz your way to victory.
          </p>
        </motion.div>

        {/* Feature pills */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex justify-center flex-wrap gap-2 mb-10"
        >
          {[
            { icon: Users, label: 'Up to 30 players' },
            { icon: Zap, label: 'Real-time buzz' },
            { icon: Trophy, label: 'Team battle' },
            { icon: Clock, label: 'Live timer' },
          ].map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 border border-white/10 text-white/70 text-xs font-semibold"
            >
              <Icon className="w-3 h-3" />
              {label}
            </div>
          ))}
        </motion.div>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-3"
        >
          {/* Create game — instructors only */}
          {isInstructor && (
            <button
              onClick={() => router.push('/tug-of-war/create')}
              className="group w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-bold text-white transition-all"
              style={{
                background: 'linear-gradient(135deg, #2563eb, #4f46e5)',
                boxShadow: '0 4px 20px rgba(37,99,235,0.4)',
              }}
            >
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                <Plus className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <p className="font-black text-base">Create a Game</p>
                <p className="text-white/70 text-xs font-medium">Set up and host a Tug of Code session</p>
              </div>
            </button>
          )}

          {/* Join game — everyone */}
          <button
            onClick={() => router.push('/tug-of-war/join')}
            className="group w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-bold transition-all border-2 border-white/20 bg-white/5 hover:bg-white/10 hover:border-white/30"
          >
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
              <LogIn className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <p className="font-black text-base text-white">Join a Game</p>
              <p className="text-white/50 text-xs font-medium">Enter the room code from your instructor</p>
            </div>
          </button>
        </motion.div>

        {/* Back to games */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          onClick={() => router.back()}
          className="mt-6 text-white/30 hover:text-white/60 text-sm transition-colors"
        >
          ← Back to Games
        </motion.button>
      </div>
    </div>
  )
}
