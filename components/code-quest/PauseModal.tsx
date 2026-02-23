'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { Play, RotateCcw, Home, Settings, X } from 'lucide-react'
import { useGameStore } from '../../app/student/games/code-quest/store'

export default function PauseModal() {
    const router = useRouter()
    const { resetLevel, showPauseModal, setShowPauseModal } = useGameStore()

    if (!showPauseModal) return null

    const onClose = () => setShowPauseModal(false)

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-8">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/80 backdrop-blur-xl"
                onClick={onClose}
            />

            <motion.div
                initial={{ scale: 0.8, y: 50, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.8, y: 50, opacity: 0 }}
                className="bg-[#151b3d] p-12 rounded-[4rem] relative z-10 max-w-sm w-full text-center border border-white/10 shadow-[0_0_100px_rgba(139,92,246,0.3)]"
            >
                <button
                    onClick={onClose}
                    className="absolute top-8 right-8 text-white/20 hover:text-white transition"
                >
                    <X size={32} />
                </button>

                <h2 className="text-5xl font-black mb-12 italic tracking-tighter text-white">PAUSED</h2>

                <div className="space-y-4">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={onClose}
                        className="w-full py-6 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-[2rem] font-black text-2xl flex items-center justify-center gap-4 shadow-xl shadow-purple-600/30 transition-all uppercase"
                    >
                        Resume <Play fill="currentColor" size={28} />
                    </motion.button>

                    <button
                        onClick={() => { resetLevel(); onClose(); }}
                        className="w-full py-4 bg-white/5 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition border border-white/5"
                    >
                        <RotateCcw size={20} /> RESTART MISSION
                    </button>

                    <div className="grid grid-cols-2 gap-4">
                        <button
                            className="py-4 bg-white/5 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition border border-white/5 opacity-50 cursor-not-allowed"
                        >
                            <Settings size={18} /> SETTINGS
                        </button>
                        <button
                            onClick={() => router.push('/student/games/code-quest/dashboard')}
                            className="py-4 bg-white/5 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition border border-white/5"
                        >
                            <Home size={18} /> MISSION HUB
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    )
}
