'use client'

import { motion, AnimatePresence } from 'framer-motion'

interface ScorePopupProps {
  message: string
  visible: boolean
  color?: string
}

export default function ScorePopup({ message, visible, color = '#22c55e' }: ScorePopupProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 0, opacity: 1, scale: 0.8 }}
          animate={{ y: -60, opacity: 0, scale: 1.3 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="absolute pointer-events-none z-50 font-black text-2xl select-none"
          style={{ color, textShadow: `0 0 12px ${color}` }}
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
