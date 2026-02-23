'use client'

import { motion } from 'framer-motion'
import { Bot, Star, Flag, Sparkles, Rocket } from 'lucide-react'
import { useGameStore } from '../../app/student/games/code-quest/store'

export default function GridDisplay() {
    const { currentLevel, playerPos, playerDir } = useGameStore()

    if (!currentLevel) return null

    const gridSize = currentLevel.grid_size || 4

    return (
        <div
            className="grid gap-2 bg-white/5 p-4 rounded-3xl border border-white/10"
            style={{
                gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
                width: '100%',
                maxWidth: '500px',
                aspectRatio: '1/1'
            }}
        >
            {currentLevel.grid.map((row, y) => (
                row.map((cell, x) => (
                    <div
                        key={`${x}-${y}`}
                        className="relative bg-white/5 rounded-2xl border border-white/5 flex items-center justify-center overflow-hidden"
                    >
                        {/* Cell Background Pattern */}
                        <div className="absolute inset-0 opacity-5 bg-[linear-gradient(45deg,rgba(255,255,255,0.1)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.1)_50%,rgba(255,255,255,0.1)_75%,transparent_75%,transparent)] bg-[length:20px_20px]" />

                        {/* Start Marker */}
                        {currentLevel.startPos.x === x && currentLevel.startPos.y === y && (
                            <div className="absolute inset-0 bg-blue-500/10 flex items-center justify-center">
                                <span className="text-[10px] font-black uppercase tracking-widest text-blue-400 opacity-50">Start</span>
                            </div>
                        )}

                        {/* Finish Marker */}
                        {cell === 2 && (
                            <motion.div
                                animate={{ scale: [1, 1.1, 1] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className="text-green-400"
                            >
                                <Flag fill="currentColor" size={32} />
                            </motion.div>
                        )}

                        {/* Star Collectible */}
                        {cell === 3 && !useGameStore.getState().collectedStars.includes(`${x}-${y}`) && (
                            <motion.div
                                animate={{ rotate: 360, scale: [1, 1.2, 1] }}
                                transition={{ duration: 4, repeat: Infinity }}
                                className="text-yellow-400"
                            >
                                <Star fill="currentColor" size={28} />
                            </motion.div>
                        )}

                        {/* Obstacle */}
                        {cell === 1 && (
                            <div className="w-4/5 h-4/5 bg-slate-700 rounded-xl shadow-inner shadow-black" />
                        )}

                        {/* CODI Robot */}
                        {playerPos.x === x && playerPos.y === y && (
                            <motion.div
                                layoutId="codi"
                                className="relative z-20 text-white"
                                initial={false}
                                animate={{
                                    rotate: playerDir === 'up' ? -90 : playerDir === 'down' ? 90 : playerDir === 'left' ? 180 : 0,
                                    scale: useGameStore.getState().gameState === 'success' ? [1, 1.2, 1] : 1,
                                    y: useGameStore.getState().gameState === 'success' ? [0, -20, 0] : 0
                                }}
                                transition={{
                                    scale: { duration: 0.5, repeat: useGameStore.getState().gameState === 'success' ? Infinity : 0 },
                                    y: { duration: 0.5, repeat: useGameStore.getState().gameState === 'success' ? Infinity : 0 }
                                }}
                            >
                                <div
                                    className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-xl border-2 border-white/20 relative"
                                    style={{ backgroundColor: useGameStore.getState().avatarMetadata.color }}
                                >
                                    <Bot size={32} />
                                    {useGameStore.getState().avatarMetadata.accessory === 'sparkle' && (
                                        <Sparkles size={16} className="absolute -top-1 -right-1 text-yellow-400" fill="currentColor" />
                                    )}
                                    {useGameStore.getState().avatarMetadata.accessory === 'rocket' && (
                                        <Rocket size={20} className="absolute -bottom-2 -right-2 text-white/40 rotate-45" />
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </div>
                ))
            ))}
        </div>
    )
}
