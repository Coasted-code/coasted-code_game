'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Swords } from 'lucide-react'

interface StealBannerProps {
  visible: boolean
  stealingTeamName?: string
  stolen?: boolean
}

export default function StealBanner({ visible, stealingTeamName, stolen = false }: StealBannerProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ scale: 0, rotate: -5 }}
          animate={{ scale: 1, rotate: 0 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className="fixed top-1/3 left-1/2 -translate-x-1/2 z-50 pointer-events-none text-center"
        >
          <div
            className="px-8 py-4 rounded-2xl shadow-2xl"
            style={{
              background: stolen
                ? 'linear-gradient(135deg, #7c3aed, #db2777)'
                : 'linear-gradient(135deg, #0ea5e9, #6366f1)',
              boxShadow: stolen
                ? '0 0 60px rgba(124,58,237,0.7)'
                : '0 0 60px rgba(99,102,241,0.7)',
            }}
          >
            <div className="flex items-center gap-3 justify-center mb-1">
              <Swords className="w-7 h-7 text-white" />
              <span className="text-3xl font-black text-white">
                {stolen ? 'STOLEN!' : 'STEAL TIME!'}
              </span>
              <Swords className="w-7 h-7 text-white" />
            </div>
            {stealingTeamName && !stolen && (
              <p className="text-white/80 text-sm font-bold">
                {stealingTeamName} has a chance to steal!
              </p>
            )}
            {stolen && (
              <p className="text-white/90 text-sm font-bold">
                {stealingTeamName} stole the point! 🎉
              </p>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
