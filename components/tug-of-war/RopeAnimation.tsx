'use client'

import { motion, useSpring, useTransform } from 'framer-motion'
import { useEffect } from 'react'
import { TEAM_COLORS } from '@/types/tug-of-war'

interface RopeAnimationProps {
  leftScore: number
  rightScore: number
  targetScore: number
  leftColor: string
  rightColor: string
}

export default function RopeAnimation({
  leftScore,
  rightScore,
  targetScore,
  leftColor,
  rightColor,
}: RopeAnimationProps) {
  const total = leftScore + rightScore
  // Offset: -50% = fully left, +50% = fully right
  // 0 = center
  const rawOffset = total === 0 ? 0 : ((leftScore - rightScore) / (targetScore)) * 40

  const springOffset = useSpring(rawOffset, { stiffness: 120, damping: 20 })

  useEffect(() => {
    springOffset.set(-rawOffset) // negative = left team winning = rope pulls right
  }, [rawOffset, springOffset])

  const leftCol  = TEAM_COLORS[leftColor]?.glow  ?? '#2563eb'
  const rightCol = TEAM_COLORS[rightColor]?.glow ?? '#dc2626'

  return (
    <div className="relative w-full flex items-center justify-center" style={{ height: 56 }}>
      {/* Rope */}
      <motion.div
        className="absolute left-0 right-0 top-1/2 -translate-y-1/2"
        style={{ x: springOffset }}
      >
        {/* Rope body */}
        <div className="relative mx-16 h-4 flex items-center">
          {/* Left half gradient */}
          <div
            className="flex-1 h-3 rounded-l-full"
            style={{
              background: `linear-gradient(to right, ${leftCol}88, #c8a87a)`,
            }}
          />
          {/* Center flag */}
          <div className="relative z-10 flex flex-col items-center mx-0.5">
            <div className="w-0.5 h-5 bg-white/70" />
            <motion.div
              className="w-4 h-3 bg-white/90 -mt-5"
              animate={{ skewX: [0, -5, 0, 5, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          </div>
          {/* Right half gradient */}
          <div
            className="flex-1 h-3 rounded-r-full"
            style={{
              background: `linear-gradient(to left, ${rightCol}88, #c8a87a)`,
            }}
          />
        </div>

        {/* Rope texture lines */}
        <div className="absolute inset-0 mx-16 flex items-center pointer-events-none">
          {Array.from({ length: 18 }).map((_, i) => (
            <div
              key={i}
              className="flex-1 border-r border-black/10"
              style={{ height: 12 }}
            />
          ))}
        </div>
      </motion.div>

      {/* Mud pit indicator */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2">
        <div className="w-10 h-2 rounded-full bg-amber-900/60 blur-sm" />
      </div>
    </div>
  )
}
