'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Lightbulb, Pause, Star, X } from 'lucide-react'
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
        resetLevel,
        currentLevel,
        isExecuting,
        starsCollected,
        gameState,
        sequence,
        showHintModal,
        showPauseModal,
        setShowHintModal,
        setShowPauseModal
    } = useGameStore()
    const [showExitModal, setShowExitModal] = useState(false)

    // Run the game executor
    useGameExecutor()

    useEffect(() => {
        const level = WORLD_1_LEVELS.find(l => l.id === id)
        if (level) {
            useGameStore.setState({ currentLevel: level, playerPos: level.startPos })
        }
    }, [id])

    if (!currentLevel) return null

    return (
        <div className="min-h-screen bg-[#0B0F2E] text-white font-plus-jakarta flex flex-col overflow-hidden">
            {/* Header */}
            <div className="p-6 bg-black/20 backdrop-blur-md flex items-center justify-between border-b border-white/5 relative z-50">
                <div className="flex items-center gap-6">
                    <button
                        onClick={() => setShowExitModal(true)}
                        className="p-3 bg-white/5 rounded-xl hover:bg-white/10 transition"
                    >
                        <ArrowLeft />
                    </button>
                    <div>
                        <h2 className="text-sm font-black text-purple-400 uppercase tracking-widest">World 0{currentLevel.world} - Level {currentLevel.level}</h2>
                        <h1 className="text-xl font-black">Codi's First Mission</h1>
                    </div>
                </div>

                <div className="flex gap-4">
                    <div className="bg-yellow-400/10 px-4 py-2 rounded-xl flex items-center gap-2 border border-yellow-400/20">
                        <Star className="text-yellow-400 fill-yellow-400" size={20} />
                        <span className="font-black text-yellow-500">{starsCollected}/{currentLevel.starsRequired || 0}</span>
                    </div>
                    <button
                        onClick={() => setShowHintModal(true)}
                        className="p-3 bg-white/5 rounded-xl hover:bg-white/10 transition text-purple-400"
                    >
                        <Lightbulb size={24} />
                    </button>
                    <button
                        onClick={() => setShowPauseModal(true)}
                        className="p-3 bg-white/5 rounded-xl hover:bg-white/10 transition"
                    >
                        <Pause size={24} />
                    </button>
                </div>
            </div>

            {/* Main Layout */}
            <div className="flex-1 grid lg:grid-cols-[1fr_500px] overflow-hidden">
                {/* Game Grid Zone */}
                <div className="relative flex items-center justify-center p-8 bg-[url('https://www.transparenttextures.com/patterns/micro-carbon.png')]">
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F2E] via-transparent to-transparent opacity-50" />
                    <GridDisplay />

                    {/* Animated Overlay for running state */}
                    <AnimatePresence>
                        {isExecuting && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="absolute inset-0 bg-blue-500/5 pointer-events-none border-[16px] border-blue-500/20 animate-pulse"
                            />
                        )}
                    </AnimatePresence>
                </div>

                {/* Coding Zone */}
                <div className="bg-black/30 backdrop-blur-xl border-l border-white/5 p-8 flex flex-col gap-8 overflow-y-auto">
                    <BlockTray />
                    <SequencePanel />

                    <div className="mt-auto pt-8 border-t border-white/5 flex items-center justify-between text-white/30 font-bold text-sm uppercase tracking-widest">
                        <span>Level Efficiency: 100%</span>
                        <span>Blocks: {sequence.length}/{currentLevel.maxBlocks}</span>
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
                            className="bg-[#151b3d] p-12 rounded-[3.5rem] relative z-10 max-w-md w-full text-center border border-white/10 shadow-3xl"
                        >
                            <div className="w-24 h-24 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-8">
                                <X className="text-red-500" size={48} />
                            </div>
                            <h2 className="text-3xl font-black mb-4">Quit Mission?</h2>
                            <p className="text-purple-300 font-bold mb-12">Don't worry, your progress will be saved!</p>

                            <div className="flex flex-col gap-4">
                                <button
                                    onClick={() => router.push('/student/games/code-quest/dashboard')}
                                    className="w-full py-4 bg-red-500 text-white rounded-2xl font-black text-xl hover:bg-red-400 transition"
                                >
                                    YES, QUIT
                                </button>
                                <button
                                    onClick={() => setShowExitModal(false)}
                                    className="w-full py-4 bg-white/5 text-white rounded-2xl font-black text-xl hover:bg-white/10 transition"
                                >
                                    NO, KEEP CODING
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Modals */}
            <SuccessModal />
            <FailModal />
            <PauseModal />
            <HintModal />
        </div>
    )
}
