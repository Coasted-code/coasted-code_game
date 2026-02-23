'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Lightbulb, CheckCircle2, X } from 'lucide-react'
import { useGameStore } from '../../app/student/games/code-quest/store'

export default function HintModal() {
    const { showHintModal, setShowHintModal } = useGameStore()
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
                className="bg-[#151b3d] p-10 rounded-[3.5rem] relative z-10 max-w-sm w-full text-center border border-white/10 shadow-[0_0_100px_rgba(34,197,94,0.1)]"
            >
                <button
                    onClick={onClose}
                    className="absolute top-6 right-6 text-white/20 hover:text-white transition"
                >
                    <X size={24} />
                </button>

                <div className="w-20 h-20 bg-yellow-400/20 rounded-3xl flex items-center justify-center mx-auto mb-6 text-yellow-400">
                    <Lightbulb size={40} />
                </div>

                <h2 className="text-3xl font-black mb-4 uppercase italic tracking-tighter text-white">CODI's Hint</h2>

                <div className="bg-white/5 p-6 rounded-2xl border border-white/5 text-left mb-8">
                    <p className="text-purple-200 font-medium leading-relaxed">
                        "To reach the flag, try using the <span className="text-blue-400 font-black">MOVE</span> blocks in a sequence. Watch out for the obstacles!"
                    </p>
                </div>

                <button
                    onClick={onClose}
                    className="w-full py-4 bg-white/10 text-white rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-white/20 transition border border-white/5"
                >
                    <CheckCircle2 size={20} /> GOT IT!
                </button>
            </motion.div>
        </div>
    )
}
