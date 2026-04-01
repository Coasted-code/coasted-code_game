'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Lightbulb, Pause, Star, X, Zap } from 'lucide-react'
import { useGameStore } from '../../store'
import { WORLD_1_LEVELS } from '../../../../../../lib/code-quest/levels'
import { useGameExecutor } from '../../../../../../hooks/useGameExecutor'
import GridDisplay from '../../../../../../components/code-quest/GridDisplay'
import BlockTray from '../../../../../../components/code-quest/BlockTray'
import SequencePanel from '../../../../../../components/code-quest/SequencePanel'
import SuccessModal from '../../../../../../components/code-quest/SuccessModal'
import FailModal from '../../../../../../components/code-quest/FailModal'
import PauseModal from '../../../../../../components/code-quest/PauseModal'
import HintModal from '../../../../../../components/code-quest/HintModal'

export default function CodeQuestPlay() {
    const { id } = useParams()
    const router = useRouter()
    const {
        currentLevel,
        isExecuting,
        starsCollected,
        gameState,
        sequence,
        setShowHintModal,
        setShowPauseModal
    } = useGameStore()
    const [showExitModal, setShowExitModal] = useState(false)

    useGameExecutor()

    useEffect(() => {
        const level = WORLD_1_LEVELS.find(l => l.id === id)
        if (level) {
            useGameStore.setState({
                currentLevel: level,
                playerPos: level.startPos,
                playerDir: 'right',
                starsCollected: 0,
                collectedStars: [],
                sequence: [],
                gameState: 'idle',
                isExecuting: false,
                currentStep: -1
            })
        }
    }, [id])

    if (!currentLevel) return null

    const efficiency = sequence.length > 0
        ? Math.min(Math.round((currentLevel.minBlocks / sequence.length) * 100), 100)
        : 100

    return (
        <div className="owns-bg min-h-screen bg-[#0B0F2E] text-white font-plus-jakarta flex flex-col overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 bg-black/20 backdrop-blur-md flex items-center justify-between border-b border-white/5 relative z-50">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setShowExitModal(true)}
                        className="p-3 bg-white/5 rounded-xl hover:bg-white/10 transition"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h2 className="text-[10px] font-black text-purple-400 uppercase tracking-widest">
                            World 0{currentLevel.world} · Level {currentLevel.level}
                        </h2>
                        <h1 className="text-lg font-black tracking-tight">{currentLevel.title}</h1>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {currentLevel.starsRequired > 0 && (
                        <div className="bg-yellow-400/10 px-4 py-2 rounded-xl flex items-center gap-2 border border-yellow-400/20">
                            <Star className="text-yellow-400 fill-yellow-400" size={18} />
                            <span className="font-black text-yellow-500 text-sm">{starsCollected}/{currentLevel.starsRequired}</span>
                        </div>
                    )}
                    <div className="hidden sm:flex bg-white/5 px-3 py-2 rounded-xl items-center gap-1.5 border border-white/10">
                        <Zap size={14} className="text-blue-400" />
                        <span className="text-xs font-black text-white/50">{efficiency}%</span>
                    </div>
                    <button
                        onClick={() => setShowHintModal(true)}
                        className="p-3 bg-white/5 rounded-xl hover:bg-white/10 transition text-yellow-400"
                    >
                        <Lightbulb size={20} />
                    </button>
                    <button
                        onClick={() => setShowPauseModal(true)}
                        className="p-3 bg-white/5 rounded-xl hover:bg-white/10 transition"
                    >
                        <Pause size={20} />
                    </button>
                </div>
            </div>

            {/* Main Layout */}
            <div className="flex-1 grid lg:grid-cols-[1fr_480px] overflow-hidden">
                {/* Game Grid Zone */}
                <div className="relative flex items-center justify-center p-6 bg-gradient-to-b from-[#0B0F2E] to-[#0d1235]">
                    <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(circle,rgba(139,92,246,0.4)_0%,transparent_70%)]" />

                    {/* Stars background */}
                    <div className="absolute inset-0 overflow-hidden">
                        {[...Array(16)].map((_, i) => (
                            <motion.div
                                key={i}
                                animate={{ opacity: [0.1, 0.4, 0.1] }}
                                transition={{ duration: 2 + Math.random() * 3, repeat: Infinity, delay: Math.random() * 3 }}
                                className="absolute w-1 h-1 bg-white rounded-full"
                                style={{ top: `${Math.random() * 100}%`, left: `${Math.random() * 100}%` }}
                            />
                        ))}
                    </div>

                    <GridDisplay />

                    {/* Executing pulse border */}
                    <AnimatePresence>
                        {isExecuting && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: [0, 1, 0] }}
                                transition={{ duration: 1, repeat: Infinity }}
                                className="absolute inset-0 pointer-events-none border-[12px] border-blue-500/20 rounded-none"
                            />
                        )}
                    </AnimatePresence>
                </div>

                {/* Coding Zone */}
                <div className="bg-black/30 backdrop-blur-xl border-l border-white/5 p-6 flex flex-col gap-6 overflow-y-auto">
                    <BlockTray />
                    <SequencePanel />

                    <div className="mt-auto pt-6 border-t border-white/5 flex items-center justify-between text-white/25 font-bold text-xs uppercase tracking-widest">
                        <span>Blocks: {sequence.length}/{currentLevel.maxBlocks}</span>
                        <span>Efficiency: {efficiency}%</span>
                    </div>
                </div>
            </div>

            {/* Exit Modal */}
            <AnimatePresence>
                {showExitModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-8">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/80 backdrop-blur-md"
                            onClick={() => setShowExitModal(false)}
                        />
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="bg-[#151b3d] p-10 rounded-[3.5rem] relative z-10 max-w-sm w-full text-center border border-white/10"
                        >
                            <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                                <X className="text-red-500" size={40} />
                            </div>
                            <h2 className="text-3xl font-black mb-3">Quit Mission?</h2>
                            <p className="text-purple-300 font-bold mb-10 text-sm">Your code sequence will be lost.</p>

                            <div className="flex flex-col gap-3">
                                <button
                                    onClick={() => router.push('/student/games/code-quest/dashboard')}
                                    className="w-full py-4 bg-red-500 text-white rounded-2xl font-black text-lg hover:bg-red-400 transition"
                                >
                                    YES, QUIT
                                </button>
                                <button
                                    onClick={() => setShowExitModal(false)}
                                    className="w-full py-4 bg-white/5 text-white rounded-2xl font-black text-lg hover:bg-white/10 transition"
                                >
                                    KEEP CODING
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <SuccessModal />
            <FailModal />
            <PauseModal />
            <HintModal />
        </div>
    )
}
