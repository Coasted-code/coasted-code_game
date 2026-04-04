'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Flame } from 'lucide-react'

interface StreakBannerProps {
  visible: boolean
  count: number
  teamName?: string
}

export default function StreakBanner({ visible, count, teamName }: StreakBannerProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: -80, opacity: 0, scale: 0.8 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -80, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className="fixed top-8 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
        >
          <div
            className="flex items-center gap-3 px-6 py-3 rounded-2xl shadow-2xl"
            style={{
              background: 'linear-gradient(135deg, #f97316, #dc2626)',
              boxShadow: '0 0 40px rgba(249,115,22,0.6)',
            }}
          >
            <Flame className="w-6 h-6 text-white" />
            <div>
              <p className="text-white font-black text-lg leading-none">
                {count}× STREAK!
              </p>
              {teamName && (
                <p className="text-white/80 text-xs font-bold">{teamName} is on fire!</p>
              )}
            </div>
            <Flame className="w-6 h-6 text-white" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
