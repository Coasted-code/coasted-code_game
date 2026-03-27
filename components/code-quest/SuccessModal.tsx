'use client'

import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { Star, Trophy, ArrowRight, RotateCcw, Home, Zap } from 'lucide-react'
import { useGameStore } from '../../app/student/games/code-quest/store'
import { WORLD_1_LEVELS } from '../../lib/code-quest/levels'
import { useEffect, useState } from 'react'

function calcStars(blocksUsed: number, minBlocks: number): number {
    if (blocksUsed <= minBlocks) return 3
    if (blocksUsed <= Math.ceil(minBlocks * 1.6)) return 2
    return 1
}

export default function SuccessModal() {
    const router = useRouter()
    const { gameState, starsCollected, currentLevel, resetLevel, clearSequence, sequence, setLevelComplete } = useGameStore()
    const [saved, setSaved] = useState(false)

    const starsEarned = currentLevel
        ? calcStars(sequence.length, currentLevel.minBlocks)
        : 1

    useEffect(() => {
        if (gameState === 'success' && currentLevel && !saved) {
            setLevelComplete(currentLevel.id, starsEarned)
            setSaved(true)
        }
        if (gameState !== 'success') setSaved(false)
    }, [gameState, currentLevel?.id])

    if (gameState !== 'success') return null

    const nextLevel = WORLD_1_LEVELS.find(l =>
        l.world === currentLevel?.world && l.level === (currentLevel?.level ?? 0) + 1
    )

    const efficiency = currentLevel
        ? Math.round((currentLevel.minBlocks / Math.max(sequence.length, 1)) * 100)
        : 100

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
                className="bg-[#151b3d] p-10 rounded-[4rem] relative z-10 max-w-lg w-full text-center border border-white/10 shadow-[0_0_100px_rgba(139,92,246,0.3)]"
            >
                {/* Confetti stars */}
                <div className="absolute inset-0 overflow-hidden rounded-[4rem] pointer-events-none">
                    {[...Array(14)].map((_, i) => (
                        <motion.div
                            key={i}
                            animate={{
                                y: [-20, 500],
                                x: [(Math.random() - 0.5) * 300, (Math.random() - 0.5) * 300],
                                rotate: [0, 360 * (Math.random() > 0.5 ? 1 : -1)],
                                opacity: [1, 0]
                            }}
                            transition={{ duration: 2.5 + Math.random() * 1.5, repeat: Infinity, delay: Math.random() * 2 }}
                            className="absolute text-yellow-400"
                            style={{ top: -10, left: `${20 + Math.random() * 60}%` }}
                        >
                            <Star fill="currentColor" size={Math.random() * 14 + 8} />
                        </motion.div>
                    ))}
                </div>

                <motion.div
                    animate={{ rotate: [0, -8, 8, 0], scale: [1, 1.05, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="w-28 h-28 bg-yellow-400 rounded-[2.5rem] flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-yellow-400/30"
                >
                    <Trophy className="text-slate-900" size={56} />
                </motion.div>

                <h2 className="text-5xl font-black mb-2 italic tracking-tighter text-white">MISSION SUCCESS!</h2>
                <p className="text-purple-300 font-bold mb-8 text-lg">CODI reached the destination!</p>

                {/* Stars */}
                <div className="flex justify-center gap-4 mb-4">
                    {[1, 2, 3].map((i) => (
                        <motion.div
                            key={i}
                            initial={{ scale: 0, rotate: -30 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ delay: 0.15 + i * 0.12, type: 'spring', stiffness: 200 }}
                        >
                            <Star
                                size={56}
                                className={i <= starsEarned ? 'text-yellow-400 fill-yellow-400 drop-shadow-[0_0_12px_rgba(250,204,21,0.8)]' : 'text-white/10'}
                                fill={i <= starsEarned ? 'currentColor' : 'none'}
                            />
                        </motion.div>
                    ))}
                </div>

                {/* Efficiency badge */}
                <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-full mb-8">
                    <Zap size={14} className="text-blue-400" />
                    <span className="text-xs font-black text-white/60 uppercase tracking-widest">
                        Efficiency: <span className={efficiency >= 100 ? 'text-green-400' : efficiency >= 70 ? 'text-yellow-400' : 'text-white/40'}>{Math.min(efficiency, 100)}%</span>
                    </span>
                    <span className="text-xs text-white/30 font-bold">· {sequence.length} blocks used</span>
                </div>

                <div className="space-y-4">
                    {nextLevel ? (
                        <motion.button
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.96 }}
                            onClick={() => {
                                resetLevel()
                                clearSequence()
                                router.push(`/student/games/code-quest/play/${nextLevel.id}`)
                            }}
                            className="w-full py-5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-[2rem] font-black text-xl flex items-center justify-center gap-4 shadow-xl shadow-purple-600/30"
                        >
                            NEXT MISSION <ArrowRight size={26} />
                        </motion.button>
                    ) : (
                        <motion.button
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.96 }}
                            onClick={() => {
                                resetLevel()
                                clearSequence()
                                router.push('/student/games/code-quest/dashboard')
                            }}
                            className="w-full py-5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-[2rem] font-black text-xl flex items-center justify-center gap-4 shadow-xl shadow-green-600/30"
                        >
                            WORLD COMPLETE! <Trophy size={26} />
                        </motion.button>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                        <button
                            onClick={() => { resetLevel(); clearSequence() }}
                            className="py-4 bg-white/5 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition"
                        >
                            <RotateCcw size={18} /> REPLAY
                        </button>
                        <button
                            onClick={() => {
                                resetLevel()
                                clearSequence()
                                router.push('/student/games/code-quest/dashboard')
                            }}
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
