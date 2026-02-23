'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { XCircle, RotateCcw, Home, Lightbulb } from 'lucide-react'
import { useGameStore } from '../../app/student/games/code-quest/store'

export default function FailModal() {
    const router = useRouter()
    const { gameState, resetLevel } = useGameStore()

    if (gameState !== 'fail') return null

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
                className="bg-[#151b3d] p-12 rounded-[4rem] relative z-10 max-w-sm w-full text-center border border-white/10 shadow-[0_0_100px_rgba(239,68,68,0.2)]"
            >
                <div className="w-32 h-32 bg-red-500 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-red-500/20">
                    <XCircle className="text-white" size={64} />
                </div>

                <h2 className="text-5xl font-black mb-4 italic tracking-tighter text-white">MISSION FAILED</h2>
                <p className="text-red-400 font-bold mb-12 text-xl">CODI got stuck!</p>

                <div className="space-y-4">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => resetLevel()}
                        className="w-full py-6 bg-white/10 text-white rounded-[2rem] font-black text-2xl flex items-center justify-center gap-4 hover:bg-white/20 transition-all border border-white/10"
                    >
                        TRY AGAIN <RotateCcw size={28} />
                    </motion.button>

                    <div className="grid grid-cols-2 gap-4">
                        <button
                            onClick={() => useGameStore.setState({ showHintModal: true })}
                            className="py-4 bg-purple-500/20 text-purple-300 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-purple-500/30 transition border border-purple-500/20"
                        >
                            <Lightbulb size={18} /> HINT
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
