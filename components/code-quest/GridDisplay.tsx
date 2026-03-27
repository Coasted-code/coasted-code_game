'use client'

import { motion } from 'framer-motion'
import { Bot, Star, Flag, Sparkles, Rocket, Zap } from 'lucide-react'
import { useGameStore } from '../../app/student/games/code-quest/store'

export default function GridDisplay() {
    const { currentLevel, playerPos, playerDir, collectedStars, avatarMetadata, gameState, currentStep, sequence } = useGameStore()

    if (!currentLevel) return null

    const gridSize = currentLevel.grid_size || 4
    const isSuccess = gameState === 'success'
    const isFail = gameState === 'fail'

    return (
        <div
            className="grid gap-2 bg-white/5 p-4 rounded-3xl border border-white/10 shadow-2xl"
            style={{
                gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
                width: '100%',
                maxWidth: gridSize === 5 ? '520px' : '460px',
                aspectRatio: '1/1'
            }}
        >
            {currentLevel.grid.map((row, y) => (
                row.map((cell, x) => {
                    const isPlayer = playerPos.x === x && playerPos.y === y
                    const isStart = currentLevel.startPos.x === x && currentLevel.startPos.y === y
                    const isFinish = cell === 2
                    const isStar = cell === 3
                    const isObstacle = cell === 1
                    const starCollected = collectedStars.includes(`${x}-${y}`)

                    return (
                        <div
                            key={`${x}-${y}`}
                            className={`relative rounded-2xl border flex items-center justify-center overflow-hidden transition-all duration-200 ${
                                isObstacle
                                    ? 'bg-slate-700/80 border-slate-600/50'
                                    : isFinish
                                    ? 'bg-green-500/10 border-green-500/30'
                                    : 'bg-white/5 border-white/5'
                            }`}
                        >
                            {/* Grid texture */}
                            <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(45deg,rgba(255,255,255,0.1)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.1)_50%,rgba(255,255,255,0.1)_75%,transparent_75%,transparent)] bg-[length:16px_16px]" />

                            {/* Start marker */}
                            {isStart && !isPlayer && (
                                <div className="absolute inset-0 bg-blue-500/5 flex items-center justify-center">
                                    <span className="text-[9px] font-black uppercase tracking-widest text-blue-400/40">START</span>
                                </div>
                            )}

                            {/* Obstacle rock */}
                            {isObstacle && (
                                <div className="w-4/5 h-4/5 bg-gradient-to-br from-slate-600 to-slate-800 rounded-xl shadow-inner shadow-black/50 flex items-center justify-center">
                                    <div className="w-2 h-2 bg-slate-500 rounded-full" />
                                </div>
                            )}

                            {/* Finish flag */}
                            {isFinish && !isPlayer && (
                                <motion.div
                                    animate={{ scale: [1, 1.1, 1], rotate: [0, 3, -3, 0] }}
                                    transition={{ duration: 2, repeat: Infinity }}
                                    className="text-green-400 drop-shadow-lg"
                                >
                                    <Flag fill="currentColor" size={gridSize === 5 ? 26 : 30} />
                                </motion.div>
                            )}

                            {/* Star collectible */}
                            {isStar && !starCollected && !isPlayer && (
                                <motion.div
                                    animate={{ rotate: 360, scale: [1, 1.25, 1] }}
                                    transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                                    className="text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.8)]"
                                >
                                    <Star fill="currentColor" size={gridSize === 5 ? 22 : 26} />
                                </motion.div>
                            )}

                            {/* Collected star sparkle */}
                            {isStar && starCollected && !isPlayer && (
                                <motion.div
                                    initial={{ scale: 1.5, opacity: 1 }}
                                    animate={{ scale: 0, opacity: 0 }}
                                    transition={{ duration: 0.5 }}
                                    className="text-yellow-400/40"
                                >
                                    <Sparkles size={20} />
                                </motion.div>
                            )}

                            {/* CODI Robot */}
                            {isPlayer && (
                                <motion.div
                                    layout
                                    layoutId="codi"
                                    className="relative z-20"
                                    animate={{
                                        rotate:
                                            playerDir === 'up' ? -90 :
                                            playerDir === 'down' ? 90 :
                                            playerDir === 'left' ? 180 : 0,
                                        scale: isSuccess ? [1, 1.3, 1] : isFail ? [1, 0.8, 1] : 1,
                                    }}
                                    transition={{
                                        layout: { type: 'spring', stiffness: 300, damping: 28 },
                                        scale: {
                                            duration: 0.4,
                                            repeat: isSuccess || isFail ? Infinity : 0
                                        }
                                    }}
                                >
                                    <div
                                        className={`rounded-2xl flex items-center justify-center shadow-2xl border-2 relative ${
                                            isFail ? 'border-red-400/60' : 'border-white/20'
                                        }`}
                                        style={{
                                            backgroundColor: avatarMetadata.color,
                                            width: gridSize === 5 ? '48px' : '56px',
                                            height: gridSize === 5 ? '48px' : '56px'
                                        }}
                                    >
                                        <Bot size={gridSize === 5 ? 26 : 30} className="text-white" />
                                        {avatarMetadata.accessory === 'sparkle' && (
                                            <motion.div
                                                animate={{ scale: [1, 1.3, 1] }}
                                                transition={{ duration: 1, repeat: Infinity }}
                                            >
                                                <Sparkles size={14} className="absolute -top-1 -right-1 text-yellow-400" fill="currentColor" />
                                            </motion.div>
                                        )}
                                        {avatarMetadata.accessory === 'rocket' && (
                                            <Rocket size={16} className="absolute -bottom-1 -right-1 text-white/50 rotate-45" />
                                        )}
                                        {/* Fail indicator */}
                                        {isFail && (
                                            <motion.div
                                                animate={{ opacity: [1, 0, 1] }}
                                                transition={{ duration: 0.5, repeat: Infinity }}
                                                className="absolute inset-0 rounded-2xl bg-red-500/30"
                                            />
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    )
                })
            ))}
        </div>
    )
}
