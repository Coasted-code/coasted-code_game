'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Rocket, Bot, Sparkles, Play } from 'lucide-react'

export default function CodeQuestSplash() {
    const router = useRouter()
    const [loading, setLoading] = useState(true)
    const [progress, setProgress] = useState(0)

    useEffect(() => {
        const timer = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 100) {
                    clearInterval(timer)
                    setTimeout(() => setLoading(false), 500)
                    return 100
                }
                return prev + 2
            })
        }, 50)
        return () => clearInterval(timer)
    }, [])

    if (loading) {
        return (
            <div className="h-screen bg-[#0B0F2E] flex flex-col items-center justify-center p-8 overflow-hidden font-plus-jakarta">
                <motion.div
                    animate={{ y: [0, -20, 0], rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                    className="relative mb-12"
                >
                    <div className="w-32 h-32 bg-gradient-to-br from-purple-500 to-blue-600 rounded-[2.5rem] flex items-center justify-center shadow-2xl shadow-purple-500/40">
                        <Bot size={64} className="text-white" />
                    </div>
                    <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute -top-4 -right-4"
                    >
                        <Sparkles className="text-yellow-400 w-10 h-10" />
                    </motion.div>
                </motion.div>

                <h1 className="text-4xl font-black text-white mb-8 tracking-tight">Initializing CODI...</h1>

                <div className="w-full max-w-md h-4 bg-white/10 rounded-full overflow-hidden border border-white/5 backdrop-blur-sm">
                    <motion.div
                        className="h-full bg-gradient-to-r from-purple-600 to-blue-500"
                        style={{ width: `${progress}%` }}
                    />
                </div>
                <p className="text-purple-300 mt-4 font-bold">{progress}% Loaded</p>
            </div>
        )
    }

    return (
        <div className="h-screen bg-[#0B0F2E] flex flex-col items-center justify-center p-8 overflow-hidden font-plus-jakarta relative">
            {/* Background Stars */}
            <div className="absolute inset-0 z-0">
                {[...Array(20)].map((_, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0.1 }}
                        animate={{ opacity: [0.1, 0.5, 0.1] }}
                        transition={{ duration: Math.random() * 3 + 2, repeat: Infinity }}
                        className="absolute w-1 h-1 bg-white rounded-full"
                        style={{
                            top: `${Math.random() * 100}%`,
                            left: `${Math.random() * 100}%`
                        }}
                    />
                ))}
            </div>

            <div className="relative z-10 text-center max-w-2xl">
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", damping: 12 }}
                >
                    <h1 className="text-7xl font-black text-white mb-2 italic tracking-tighter">
                        CODE <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">QUEST</span>
                    </h1>
                    <p className="text-2xl text-purple-300 font-bold mb-12 uppercase tracking-[0.2em]">Interstellar Logic Adventure</p>
                </motion.div>

                <div className="flex flex-col gap-4">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => router.push('/student/games/code-quest/dashboard')}
                        className="px-12 py-5 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-2xl font-black rounded-[2rem] shadow-xl shadow-purple-600/30 flex items-center justify-center gap-4 transition-all"
                    >
                        PLAY NOW <Play fill="currentColor" />
                    </motion.button>

                    <button
                        onClick={() => router.push('/student/games')}
                        className="text-white/40 hover:text-white font-bold transition-colors"
                    >
                        ← Back to Hub
                    </button>
                </div>
            </div>

            <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute bottom-12 right-12 opacity-50 hidden lg:block"
            >
                <Rocket size={120} className="text-purple-500 rotate-12" />
            </motion.div>
        </div>
    )
}
