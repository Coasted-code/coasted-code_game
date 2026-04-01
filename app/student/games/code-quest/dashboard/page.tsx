'use client'

import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { Bot, Trophy, Star, ArrowLeft, Lock, Rocket, Sparkles, CheckCircle2, Zap } from 'lucide-react'
import { useGameStore } from '../store'
import { WORLD_1_LEVELS } from '../../../../../lib/code-quest/levels'

export default function CodeQuestDashboard() {
    const router = useRouter()
    const { playerNickname, avatarMetadata, completedLevels } = useGameStore()

    // Compute real stats
    const totalStars = Object.values(completedLevels).reduce((a, b) => a + b, 0)
    const completedCount = Object.keys(completedLevels).length
    const currentLevelNum = Math.min(completedCount + 1, WORLD_1_LEVELS.length)

    const worlds = [
        { id: 1, name: 'Planet Start', status: 'current', color: 'from-blue-500 to-cyan-500', levels: 8 },
        { id: 2, name: 'Asteroid Belt', status: 'locked', color: 'from-slate-500 to-slate-700', levels: 6 },
        { id: 3, name: 'Cyber City', status: 'locked', color: 'from-purple-500 to-pink-500', levels: 6 },
        { id: 4, name: 'The Code Core', status: 'locked', color: 'from-red-500 to-orange-500', levels: 6 },
    ]

    function getLevelStatus(level: typeof WORLD_1_LEVELS[0]) {
        if (completedLevels[level.id]) return 'done'
        if (level.level === 1) return 'available'
        const prevId = WORLD_1_LEVELS.find(l => l.level === level.level - 1)?.id
        if (prevId && completedLevels[prevId]) return 'available'
        return 'locked'
    }

    return (
        <div className="owns-bg min-h-screen bg-[#0B0F2E] text-white font-plus-jakarta flex flex-col">
            {/* Top Bar */}
            <div className="p-6 flex items-center justify-between border-b border-white/5">
                <button
                    onClick={() => router.push('/student/games/code-quest')}
                    className="p-3 bg-white/5 rounded-2xl hover:bg-white/10 transition"
                >
                    <ArrowLeft />
                </button>

                <div className="flex gap-4">
                    <div className="bg-white/5 px-5 py-2.5 rounded-2xl border border-white/10 flex items-center gap-2">
                        <Star className="text-yellow-400 fill-yellow-400" size={18} />
                        <span className="text-lg font-black">{totalStars}</span>
                        <span className="text-white/30 text-xs font-bold">STARS</span>
                    </div>
                    <div className="bg-white/5 px-5 py-2.5 rounded-2xl border border-white/10 flex items-center gap-2">
                        <Trophy className="text-purple-400" size={18} />
                        <span className="text-lg font-black">{completedCount}</span>
                        <span className="text-white/30 text-xs font-bold">DONE</span>
                    </div>
                </div>
            </div>

            <div className="flex-1 px-6 pb-8 max-w-7xl mx-auto w-full">
                <div className="grid lg:grid-cols-[1fr_320px] gap-10 mt-8">
                    {/* Left: Worlds + Level Grid */}
                    <div className="space-y-10">
                        <div>
                            <h1 className="text-4xl font-black mb-1 uppercase italic tracking-tighter">
                                HEY {playerNickname}! 👋
                            </h1>
                            <p className="text-purple-300 font-bold">
                                {completedCount === 0
                                    ? 'Ready for your first mission?'
                                    : completedCount === WORLD_1_LEVELS.length
                                    ? 'World 1 complete! More worlds coming soon!'
                                    : `Level ${currentLevelNum} awaits — keep going!`}
                            </p>
                        </div>

                        {/* World Cards */}
                        <div className="grid grid-cols-2 gap-4">
                            {worlds.map((world) => (
                                <motion.div
                                    key={world.id}
                                    whileHover={world.status === 'current' ? { scale: 1.02 } : {}}
                                    className={`p-6 rounded-[2.5rem] border-2 relative overflow-hidden ${
                                        world.status === 'current'
                                            ? `bg-gradient-to-br ${world.color} border-white/20 cursor-pointer shadow-xl`
                                            : 'bg-white/5 border-white/5 opacity-40 cursor-not-allowed'
                                    }`}
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-black uppercase tracking-widest backdrop-blur-md">
                                            {world.status === 'current' ? 'Active' : 'Locked'}
                                        </div>
                                        {world.status === 'locked' && <Lock size={16} className="text-white/40" />}
                                    </div>
                                    <h3 className="text-xl font-black uppercase italic">{world.name}</h3>
                                    <p className="text-white/70 font-bold text-xs mt-1 uppercase tracking-widest">{world.levels} Levels</p>
                                    <div className="absolute -right-3 -bottom-3 opacity-10">
                                        <Rocket size={80} className="rotate-12" />
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        {/* Level Selector */}
                        <div>
                            <h2 className="text-lg font-black uppercase tracking-wider text-purple-300 mb-5 flex items-center gap-2">
                                <Zap size={16} /> World 1 Missions
                            </h2>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                {WORLD_1_LEVELS.map((level) => {
                                    const status = getLevelStatus(level)
                                    const stars = completedLevels[level.id] || 0
                                    const isLocked = status === 'locked'
                                    const isDone = status === 'done'

                                    return (
                                        <motion.button
                                            key={level.id}
                                            whileHover={!isLocked ? { scale: 1.04 } : {}}
                                            whileTap={!isLocked ? { scale: 0.96 } : {}}
                                            onClick={() => {
                                                if (!isLocked) {
                                                    useGameStore.setState({ currentLevel: level, playerPos: level.startPos, sequence: [], playerDir: 'right', starsCollected: 0, collectedStars: [], gameState: 'idle', isExecuting: false, currentStep: -1 })
                                                    router.push(`/student/games/code-quest/play/${level.id}`)
                                                }
                                            }}
                                            className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${
                                                isLocked
                                                    ? 'bg-white/3 border-white/5 opacity-30 cursor-not-allowed'
                                                    : isDone
                                                    ? 'bg-green-500/10 border-green-500/30 hover:bg-green-500/20'
                                                    : 'bg-blue-500/10 border-blue-500/30 hover:bg-blue-500/20'
                                            }`}
                                        >
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg ${
                                                isLocked ? 'bg-white/5' : isDone ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-300'
                                            }`}>
                                                {isLocked ? <Lock size={16} className="text-white/20" /> : isDone ? <CheckCircle2 size={20} /> : level.level}
                                            </div>
                                            <span className="text-[10px] font-black text-white/60 uppercase tracking-tight text-center leading-tight">
                                                {level.title}
                                            </span>
                                            {/* Stars */}
                                            {!isLocked && (
                                                <div className="flex gap-0.5">
                                                    {[1, 2, 3].map(s => (
                                                        <Star
                                                            key={s}
                                                            size={10}
                                                            className={s <= stars ? 'text-yellow-400 fill-yellow-400' : 'text-white/10'}
                                                            fill={s <= stars ? 'currentColor' : 'none'}
                                                        />
                                                    ))}
                                                </div>
                                            )}
                                        </motion.button>
                                    )
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Right Panel: Avatar + Daily Quest */}
                    <div className="space-y-6">
                        <div className="bg-white/5 rounded-[3rem] p-8 border border-white/10 flex flex-col items-center text-center">
                            <motion.div
                                animate={{ y: [0, -10, 0] }}
                                transition={{ duration: 4, repeat: Infinity }}
                                className="relative mb-6"
                            >
                                <div
                                    className="w-36 h-36 rounded-[2.5rem] flex items-center justify-center shadow-2xl relative border-4 border-white/10"
                                    style={{ backgroundColor: avatarMetadata.color }}
                                >
                                    <Bot size={72} className="text-white" />
                                    {avatarMetadata.accessory === 'sparkle' && (
                                        <motion.div
                                            animate={{ scale: [1, 1.3, 1], rotate: [0, 360] }}
                                            transition={{ duration: 3, repeat: Infinity }}
                                            className="absolute -top-3 -right-3 text-yellow-400"
                                        >
                                            <Sparkles size={36} fill="currentColor" />
                                        </motion.div>
                                    )}
                                    {avatarMetadata.accessory === 'rocket' && (
                                        <Rocket size={40} className="absolute -bottom-4 -right-4 text-white/30 rotate-45" />
                                    )}
                                </div>
                            </motion.div>

                            <h2 className="text-xl font-black mb-1 uppercase">{playerNickname}</h2>
                            <p className="text-purple-300 font-bold mb-6 uppercase tracking-widest text-[10px]">
                                {completedCount === 0 ? 'Rookie Coder' : completedCount < 4 ? 'Rising Coder' : completedCount < 7 ? 'Space Programmer' : 'Galaxy Master'}
                            </p>

                            <button
                                onClick={() => router.push('/student/games/code-quest/customize')}
                                className="w-full py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-black transition-all border border-white/5 text-sm"
                            >
                                CUSTOMIZE AI
                            </button>
                        </div>

                        {/* Progress card */}
                        <div className="bg-gradient-to-br from-purple-600/20 to-blue-600/20 rounded-[2.5rem] p-7 border border-purple-500/20">
                            <h3 className="font-black mb-4 flex items-center gap-2 text-sm uppercase tracking-widest">
                                <Trophy size={16} className="text-yellow-400" /> World 1 Progress
                            </h3>
                            <div className="w-full h-2.5 bg-white/10 rounded-full mb-3 overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${(completedCount / WORLD_1_LEVELS.length) * 100}%` }}
                                    transition={{ duration: 1, delay: 0.3 }}
                                    className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"
                                />
                            </div>
                            <p className="text-white/50 font-bold text-xs">
                                {completedCount} / {WORLD_1_LEVELS.length} missions complete
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
