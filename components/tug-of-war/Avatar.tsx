'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { AVATAR_OPTIONS, TEAM_COLORS } from '@/types/tug-of-war'

type AvatarState = 'idle' | 'pulling' | 'win' | 'lose' | 'scoring' | 'stumble'

interface AvatarProps {
  avatarId: string
  color: string
  side: 'left' | 'right'
  state?: AvatarState
  size?: 'sm' | 'md' | 'lg'
  label?: string
  score?: number
}

const SIZE_MAP = { sm: 40, md: 64, lg: 96 }
const FONT_MAP = { sm: 'text-xl', md: 'text-3xl', lg: 'text-5xl' }

export default function Avatar({
  avatarId,
  color,
  side,
  state = 'idle',
  size = 'md',
  label,
  score,
}: AvatarProps) {
  const avatar = AVATAR_OPTIONS.find(a => a.id === avatarId) ?? AVATAR_OPTIONS[0]
  const colors = TEAM_COLORS[color] ?? TEAM_COLORS.blue
  const px = SIZE_MAP[size]
  const emojiSize = FONT_MAP[size]
  const flip = side === 'right' ? -1 : 1

  // Animation variants per state
  const variants = {
    idle: {
      y: [0, -4, 0],
      rotate: [0, flip * 1, 0],
      transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
    },
    pulling: {
      y: [0, -2, 0],
      x: [0, flip * -3, 0],
      rotate: [0, flip * 8, 0],
      transition: { duration: 0.6, repeat: Infinity, ease: 'easeInOut' },
    },
    scoring: {
      y: [0, -20, 0],
      scale: [1, 1.2, 1],
      transition: { duration: 0.5, ease: 'easeOut' },
    },
    win: {
      y: [0, -16, 0, -12, 0],
      rotate: [0, flip * 15, flip * -10, flip * 15, 0],
      scale: [1, 1.15, 1],
      transition: { duration: 0.8, repeat: Infinity, ease: 'easeInOut' },
    },
    lose: {
      y: [0, 4, 0],
      rotate: [0, flip * -5, 0],
      scale: [1, 0.9, 1],
      transition: { duration: 1.2, repeat: Infinity, ease: 'easeInOut' },
    },
    stumble: {
      x: [0, flip * 6, flip * -4, 0],
      rotate: [0, flip * -12, flip * 8, 0],
      transition: { duration: 0.4, ease: 'easeOut' },
    },
  }

  const glowColor = colors.glow

  return (
    <div
      className="flex flex-col items-center gap-1 select-none"
      style={{ minWidth: px }}
    >
      {/* Score badge */}
      {score !== undefined && (
        <motion.div
          key={score}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={`text-xs font-black px-2 py-0.5 rounded-full text-white ${colors.bg}`}
        >
          {score}
        </motion.div>
      )}

      {/* Avatar circle */}
      <motion.div
        animate={variants[state]}
        style={{ width: px, height: px }}
        className="relative flex items-center justify-center rounded-full"
      >
        {/* Glow ring */}
        {(state === 'win' || state === 'scoring') && (
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{ boxShadow: `0 0 20px 6px ${glowColor}99` }}
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 0.8, repeat: Infinity }}
          />
        )}

        <div
          className={`flex items-center justify-center rounded-full border-2 ${colors.border} bg-slate-800/80`}
          style={{ width: px, height: px }}
        >
          <span className={emojiSize} role="img" aria-label={avatar.label}>
            {avatar.emoji}
          </span>
        </div>
      </motion.div>

      {/* Label */}
      {label && (
        <span
          className={`text-xs font-bold truncate max-w-[80px] text-center ${colors.text}`}
        >
          {label}
        </span>
      )}
    </div>
  )
}
