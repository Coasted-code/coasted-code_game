'use client'

import { motion } from 'framer-motion'
import { Play, RotateCcw, Trash2, Code, Grid2X2 } from 'lucide-react'
import { useGameStore } from '../../app/student/games/code-quest/store'
import { CommandBlock } from './BlockTray'
import CodeEditor from './CodeEditor'

export default function SequencePanel() {
    const { sequence, clearSequence, runSequence, isExecuting, removeFromSequence, resetLevel, toggleCodeMode } = useGameStore()

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between px-2">
                <h3 className="text-sm font-black text-purple-300 uppercase tracking-widest">Your Code Sequence</h3>
                <div className="flex gap-4">
                    <button
                        onClick={toggleCodeMode}
                        className="text-white/40 hover:text-blue-400 transition flex items-center gap-2 text-xs font-bold"
                    >
                        {useGameStore((state) => state.isCodeMode) ? <Grid2X2 size={14} /> : <Code size={14} />}
                        {useGameStore((state) => state.isCodeMode) ? 'Blocks' : 'Code'}
                    </button>
                    <button
                        onClick={clearSequence}
                        disabled={isExecuting || sequence.length === 0}
                        className="text-white/40 hover:text-red-400 transition flex items-center gap-2 text-xs font-bold disabled:opacity-30"
                    >
                        <Trash2 size={14} /> Clear All
                    </button>
                </div>
            </div>

            {useGameStore((state) => state.isCodeMode) ? (
                <CodeEditor />
            ) : (
                <div className="bg-black/20 min-h-[100px] p-6 rounded-[2.5rem] border-4 border-dashed border-white/5 flex flex-wrap gap-4 items-center">
                    {sequence.length === 0 ? (
                        <div className="w-full text-center text-white/20 font-bold italic py-4">
                            Drag or click blocks to start coding!
                        </div>
                    ) : (
                        sequence.map((type, idx) => (
                            <motion.div
                                key={`${type}-${idx}`}
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="relative group"
                            >
                                <CommandBlock type={type} isSmall />
                                <button
                                    onClick={() => !isExecuting && removeFromSequence(idx)}
                                    className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow-lg"
                                >
                                    <Trash2 size={10} />
                                </button>
                                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] font-black text-white/20">
                                    {idx + 1}
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            )}

            <div className="grid grid-cols-[1fr_auto] gap-4">
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={runSequence}
                    disabled={isExecuting || sequence.length === 0}
                    className="bg-green-500 hover:bg-green-400 disabled:bg-slate-700 text-white py-5 rounded-2xl font-black text-2xl flex items-center justify-center gap-4 shadow-xl transition-all"
                >
                    {isExecuting ? 'EXECUTING...' : 'RUN CODE'} <Play fill="currentColor" />
                </motion.button>

                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={resetLevel}
                    className="bg-white/10 hover:bg-white/20 p-5 rounded-2xl transition-all"
                >
                    <RotateCcw size={32} />
                </motion.button>
            </div>
        </div>
    )
}
