'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { HelpCircle, X, ArrowRight, MousePointer2, Magnet, RotateCw, Flag, Code } from 'lucide-react'

export default function InstructionsModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
    if (!isOpen) return null

    const steps = [
        { icon: MousePointer2, title: "Pick Blocks", desc: "Select movement and action blocks from your tray." },
        { icon: ArrowRight, title: "Build Sequence", desc: "Arrange your blocks in the panel to create code." },
        { icon: Flag, title: "Run Mission", desc: "Click RUN CODE to watch CODI execute your instructions!" },
        { icon: Code, title: "Code Mode", desc: "Switch to CODE view to see and edit your program directly as Javascript!" }
    ]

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
                className="bg-[#151b3d] p-10 rounded-[4rem] relative z-10 max-w-lg w-full text-center border border-white/10 shadow-3xl"
            >
                <button
                    onClick={onClose}
                    className="absolute top-8 right-8 text-white/20 hover:text-white transition"
                >
                    <X size={24} />
                </button>

                <div className="w-20 h-20 bg-purple-500/20 rounded-3xl flex items-center justify-center mx-auto mb-6 text-purple-400">
                    <HelpCircle size={40} />
                </div>

                <h2 className="text-4xl font-black mb-2 uppercase italic tracking-tighter text-white">How to Play</h2>
                <p className="text-purple-300 font-bold mb-10 uppercase tracking-widest text-xs">Mission Protocol Briefing</p>

                <div className="space-y-6 text-left mb-10">
                    {steps.map((step, i) => {
                        const Icon = step.icon
                        return (
                            <div key={i} className="flex gap-6 items-center bg-white/5 p-4 rounded-3xl border border-white/5">
                                <div className="w-12 h-12 bg-purple-600/20 rounded-2xl flex items-center justify-center text-purple-400 shrink-0">
                                    <Icon size={24} />
                                </div>
                                <div>
                                    <h4 className="font-black text-white uppercase text-sm tracking-tight">{step.title}</h4>
                                    <p className="text-purple-300/60 text-xs font-bold">{step.desc}</p>
                                </div>
                            </div>
                        )
                    })}
                </div>

                <button
                    onClick={onClose}
                    className="w-full py-5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-2xl font-black text-xl shadow-xl shadow-purple-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all uppercase"
                >
                    Got it, Commander!
                </button>
            </motion.div>
        </div>
    )
}
