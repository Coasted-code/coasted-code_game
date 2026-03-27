'use client'

import { motion } from 'framer-motion'
import { Lightbulb, CheckCircle2, X, Map } from 'lucide-react'
import { useGameStore } from '../../app/student/games/code-quest/store'

export default function HintModal() {
    const { showHintModal, setShowHintModal, currentLevel } = useGameStore()
    if (!showHintModal) return null

    const onClose = () => setShowHintModal(false)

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
                className="bg-[#151b3d] p-10 rounded-[3.5rem] relative z-10 max-w-sm w-full text-center border border-white/10 shadow-[0_0_80px_rgba(250,204,21,0.15)]"
            >
                <button
                    onClick={onClose}
                    className="absolute top-6 right-6 text-white/20 hover:text-white transition"
                >
                    <X size={24} />
                </button>

                <div className="w-20 h-20 bg-yellow-400/20 rounded-3xl flex items-center justify-center mx-auto mb-6 text-yellow-400">
                    <Lightbulb size={40} fill="currentColor" className="opacity-80" />
                </div>

                <h2 className="text-2xl font-black mb-1 uppercase italic tracking-tighter text-white">CODI's Hint</h2>
                {currentLevel && (
                    <p className="text-purple-400 text-xs font-black uppercase tracking-widest mb-6">
                        Level {currentLevel.level} — {currentLevel.title}
                    </p>
                )}

                <div className="bg-white/5 p-6 rounded-2xl border border-yellow-400/10 text-left mb-8">
                    <div className="flex gap-3 items-start">
                        <Map size={18} className="text-yellow-400 mt-0.5 shrink-0" />
                        <p className="text-purple-100 font-medium leading-relaxed text-sm">
                            {currentLevel?.hint || "Think step by step — try to plan your route before placing blocks!"}
                        </p>
                    </div>
                </div>

                {currentLevel && currentLevel.starsRequired > 0 && (
                    <p className="text-yellow-400/60 text-xs font-bold mb-6">
                        ⭐ You need to collect {currentLevel.starsRequired} star{currentLevel.starsRequired > 1 ? 's' : ''} to complete this level!
                    </p>
                )}

                <button
                    onClick={onClose}
                    className="w-full py-4 bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-300 rounded-2xl font-black flex items-center justify-center gap-2 transition border border-yellow-400/20"
                >
                    <CheckCircle2 size={20} /> GOT IT!
                </button>
            </motion.div>
        </div>
    )
}
