'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { Star, Trophy, ArrowRight, RotateCcw, Home } from 'lucide-react'
import { useGameStore } from '../../app/student/games/code-quest/store'
import { WORLD_1_LEVELS } from '../../lib/code-quest/levels'

export default function SuccessModal() {
    const router = useRouter()
    const { gameState, starsCollected, currentLevel, resetLevel } = useGameStore()

    if (gameState !== 'success') return null

    const nextLevel = WORLD_1_LEVELS.find(l =>
        l.world === currentLevel?.world && l.level === (currentLevel?.level ?? 0) + 1
    )

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-8">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            />

            <motion.div
                initial={{ scale: 0.8, y: 50, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                className="bg-[#151b3d] p-12 rounded-[4rem] relative z-10 max-w-lg w-full text-center border border-white/10 shadow-[0_0_100px_rgba(139,92,246,0.3)]"
            >
                {/* Confetti-like stars in background */}
                <div className="absolute inset-0 overflow-hidden rounded-[4rem] pointer-events-none">
                    {[...Array(12)].map((_, i) => (
                        <motion.div
                            key={i}
                            animate={{
                                y: [-20, 400],
                                x: [Math.random() * 400 - 200, Math.random() * 400 - 200],
                                rotate: 360
                            }}
                            transition={{ duration: 2 + Math.random() * 2, repeat: Infinity, ease: "linear" }}
                            className="absolute text-yellow-500 opacity-20"
                            style={{ top: -20, left: '50%' }}
                        >
                            <Star fill="currentColor" size={Math.random() * 20 + 10} />
                        </motion.div>
                    ))}
                </div>

                <div className="w-32 h-32 bg-yellow-400 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-yellow-400/20 rotate-12">
                    <Trophy className="text-slate-900" size={64} />
                </div>

                <h2 className="text-5xl font-black mb-4 italic tracking-tighter text-white">MISSION SUCCESS!</h2>
                <p className="text-purple-300 font-bold mb-12 text-xl">CODI reached the destination!</p>

                {/* Stars Collected */}
                <div className="flex justify-center gap-6 mb-12">
                    {[1, 2, 3].map((i) => (
                        <motion.div
                            key={i}
                            initial={{ scale: 0, rotate: -20 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ delay: 0.2 + i * 0.1, type: "spring" }}
                        >
                            <Star
                                size={60}
                                className={`${i <= (starsCollected ?? 0) ? 'text-yellow-400 fill-yellow-400' : 'text-white/10'}`}
                            />
                        </motion.div>
                    ))}
                </div>

                <div className="space-y-4">
                    {nextLevel ? (
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                                resetLevel()
                                router.push(`/student/games/code-quest/play/${nextLevel.id}`)
                            }}
                            className="w-full py-6 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-[2rem] font-black text-2xl flex items-center justify-center gap-4 shadow-xl shadow-purple-600/30 transition-all"
                        >
                            NEXT MISSION <ArrowRight size={28} />
                        </motion.button>
                    ) : (
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => router.push('/student/games/code-quest/dashboard')}
                            className="w-full py-6 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-[2rem] font-black text-2xl flex items-center justify-center gap-4 shadow-xl shadow-green-600/30 transition-all"
                        >
                            WORLD COMPLETE! <Home size={28} />
                        </motion.button>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                        <button
                            onClick={() => resetLevel()}
                            className="py-4 bg-white/5 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition"
                        >
                            <RotateCcw size={18} /> REPLAY
                        </button>
                        <button
                            onClick={() => router.push('/student/games/code-quest/dashboard')}
                            className="py-4 bg-white/5 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition"
                        >
                            <Home size={18} /> HUB
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    )
}
