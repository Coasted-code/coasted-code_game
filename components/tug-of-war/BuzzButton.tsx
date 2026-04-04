'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Zap } from 'lucide-react'

interface BuzzButtonProps {
  onBuzz: () => void
  disabled?: boolean
  buzzed?: boolean
  buzzedByMe?: boolean
  buzzedTeamName?: string
  teamColor?: string
}

export default function BuzzButton({
  onBuzz,
  disabled = false,
  buzzed = false,
  buzzedByMe = false,
  buzzedTeamName,
  teamColor = '#2563eb',
}: BuzzButtonProps) {
  const handleClick = () => {
    if (disabled || buzzed) return
    // Haptic feedback on mobile
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(100)
    }
    onBuzz()
  }

  return (
    <div className="relative flex flex-col items-center gap-4">
      <AnimatePresence mode="wait">
        {buzzed ? (
          <motion.div
            key="buzzed"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center gap-3"
          >
            <div
              className="w-48 h-48 sm:w-56 sm:h-56 rounded-full flex flex-col items-center justify-center border-4"
              style={{
                borderColor: teamColor,
                background: `${teamColor}22`,
                boxShadow: `0 0 40px ${teamColor}55`,
              }}
            >
              <Zap className="w-12 h-12 mb-2" style={{ color: teamColor }} />
              <span className="text-white font-black text-lg text-center leading-tight px-4">
                {buzzedByMe ? 'YOU BUZZED!' : `${buzzedTeamName ?? 'Team'} buzzed!`}
              </span>
            </div>
          </motion.div>
        ) : (
          <motion.button
            key="idle"
            onClick={handleClick}
            disabled={disabled}
            whileTap={{ scale: 0.93 }}
            className="relative w-48 h-48 sm:w-56 sm:h-56 rounded-full flex flex-col items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              background: disabled
                ? 'rgba(255,255,255,0.05)'
                : 'linear-gradient(145deg, #f59e0b, #ef4444)',
              boxShadow: disabled
                ? 'none'
                : '0 8px 32px rgba(239,68,68,0.5), 0 0 0 4px rgba(245,158,11,0.2)',
            }}
          >
            {/* Pulse ring */}
            {!disabled && (
              <motion.div
                className="absolute inset-0 rounded-full border-4 border-yellow-400/40"
                animate={{ scale: [1, 1.15, 1], opacity: [0.6, 0, 0.6] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            )}
            <Zap className="w-14 h-14 text-white mb-2 drop-shadow-lg" fill="white" />
            <span className="text-white font-black text-2xl tracking-wide drop-shadow-lg">
              BUZZ!
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Status label */}
      <p className="text-white/50 text-sm font-medium text-center">
        {disabled
          ? 'Wait for the question…'
          : buzzed
          ? 'Waiting for answer…'
          : 'Tap to buzz in first!'}
      </p>
    </div>
  )
}
