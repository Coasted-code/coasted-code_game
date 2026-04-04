'use client'

import { motion, AnimatePresence } from 'framer-motion'

interface CountdownOverlayProps {
  value: number | 'GO!' | null
}

export default function CountdownOverlay({ value }: CountdownOverlayProps) {
  const isGo = value === 'GO!'

  return (
    <AnimatePresence>
      {value !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={String(value)}
              initial={{ scale: 2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'backOut' }}
              className="flex flex-col items-center gap-4"
            >
              <span
                className="font-black select-none"
                style={{
                  fontSize: isGo ? '8rem' : '10rem',
                  lineHeight: 1,
                  color: isGo ? '#22c55e' : '#ffffff',
                  textShadow: isGo
                    ? '0 0 40px #22c55e, 0 0 80px #22c55e88'
                    : '0 0 40px rgba(255,255,255,0.5)',
                }}
              >
                {value}
              </span>

              {isGo && (
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-white/70 text-xl font-bold tracking-widest uppercase"
                >
                  Let the battle begin!
                </motion.p>
              )}

              {/* Pulse rings */}
              {!isGo && (
                <>
                  {[1, 2, 3].map(i => (
                    <motion.div
                      key={i}
                      className="absolute rounded-full border border-white/20"
                      initial={{ width: 100, height: 100, opacity: 0.8 }}
                      animate={{ width: 400, height: 400, opacity: 0 }}
                      transition={{ duration: 0.8, delay: i * 0.15, ease: 'easeOut' }}
                    />
                  ))}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
