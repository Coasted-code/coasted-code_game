'use client'

import { motion } from 'framer-motion'

interface GameTimerProps {
  timeLeft: number
  totalTime: number
  className?: string
}

export default function GameTimer({ timeLeft, totalTime, className = '' }: GameTimerProps) {
  const pct = totalTime > 0 ? (timeLeft / totalTime) * 100 : 0
  const color = pct > 60 ? '#22c55e' : pct > 30 ? '#f59e0b' : '#ef4444'
  const urgent = pct <= 30

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Numeric countdown */}
      <motion.span
        key={Math.ceil(timeLeft)}
        initial={{ scale: 1.3, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={`text-2xl font-black tabular-nums w-10 text-center ${
          urgent ? 'text-red-400' : 'text-white'
        }`}
        style={{ textShadow: urgent ? `0 0 12px ${color}` : undefined }}
      >
        {Math.ceil(timeLeft)}
      </motion.span>

      {/* Bar */}
      <div className="flex-1 h-3 rounded-full bg-white/10 overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color, width: `${pct}%` }}
          animate={{ width: `${pct}%`, backgroundColor: color }}
          transition={{ duration: 0.2 }}
        />
      </div>

      {/* Pulse dot when urgent */}
      {urgent && (
        <motion.div
          className="w-2.5 h-2.5 rounded-full bg-red-500 flex-shrink-0"
          animate={{ opacity: [1, 0.2, 1] }}
          transition={{ duration: 0.6, repeat: Infinity }}
        />
      )}
    </div>
  )
}
