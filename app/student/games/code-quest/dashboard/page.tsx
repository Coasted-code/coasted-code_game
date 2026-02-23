'use client'

import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { Bot, Trophy, Star, Settings, Play, ArrowLeft, Lock, Rocket, Sparkles } from 'lucide-react'
import { useGameStore } from '../store'
import { WORLD_1_LEVELS } from '../../../../../lib/code-quest/levels'

export default function CodeQuestDashboard() {
    const router = useRouter()
    // Mock data for now, will connect to Supabase later
    const stats = {
        stars: 12,
        streak: 3,
        completedLevels: 5
    }

    const worlds = [
        { id: 1, name: 'Planet Start', status: 'current', color: 'from-blue-500 to-cyan-500', levels: 5 },
        { id: 2, name: 'Asteroid Belt', status: 'locked', color: 'from-slate-500 to-slate-700', levels: 5 },
        { id: 3, name: 'Cyber City', status: 'locked', color: 'from-purple-500 to-pink-500', levels: 6 },
        { id: 4, name: 'The Code Core', status: 'locked', color: 'from-red-500 to-orange-500', levels: 6 },
    ]

    const { playerNickname, avatarMetadata } = useGameStore()

    return (
        <div className="min-h-screen bg-[#0B0F2E] text-white font-plus-jakarta flex flex-col">
            {/* Top Bar */}
            <div className="p-8 flex items-center justify-between">
                <button
                    onClick={() => router.push('/student/games/code-quest')}
                    className="p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition"
                >
                    <ArrowLeft />
                </button>

                <div className="flex gap-6">
                    <div className="bg-white/5 px-6 py-3 rounded-2xl border border-white/10 flex items-center gap-3">
                        <Star className="text-yellow-400 fill-yellow-400" />
                        <span className="text-xl font-black">{stats.stars}</span>
                    </div>
                    <div className="bg-white/5 px-6 py-3 rounded-2xl border border-white/10 flex items-center gap-3">
                        <Trophy className="text-purple-400" />
                        <span className="text-xl font-black">Lvl {stats.completedLevels}</span>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 px-8 pb-8 max-w-7xl mx-auto w-full grid lg:grid-cols-[1fr_350px] gap-12">
                <div className="space-y-12">
                    <div>
                        <h1 className="text-5xl font-black mb-4 uppercase italic tracking-tighter">HEY {playerNickname}! 👋</h1>
                        <p className="text-purple-300 text-xl font-bold">Ready for your next mission?</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {worlds.map((world) => (
                            <motion.div
                                key={world.id}
                                whileHover={world.status === 'current' ? { scale: 1.02 } : {}}
                                onClick={() => world.status === 'current' && router.push(`/student/games/code-quest/play/${WORLD_1_LEVELS[0].id}`)}
                                className={`p-8 rounded-[3rem] border-2 transition-all cursor-pointer relative overflow-hidden group ${world.status === 'current'
                                    ? `bg-gradient-to-br ${world.color} border-white/20 shadow-xl shadow-blue-500/20`
                                    : 'bg-white/5 border-white/5 opacity-50 cursor-not-allowed'
                                    }`}
                            >
                                <div className="relative z-10">
                                    <div className="flex justify-between items-start mb-8">
                                        <div className="px-4 py-1.5 bg-white/20 rounded-full text-xs font-black uppercase tracking-widest backdrop-blur-md">
                                            {world.status === 'current' ? 'Active World' : 'Locked'}
                                        </div>
                                        {world.status === 'locked' && <Lock className="text-white/40" />}
                                    </div>
                                    <h3 className="text-3xl font-black mb-2 uppercase italic">{world.name}</h3>
                                    <p className="text-white/80 font-bold uppercase tracking-widest text-xs">{world.levels} Levels Available</p>
                                </div>
                                <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                                    <Rocket size={160} className="rotate-12" />
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Right Panel: Avatar Card */}
                <div className="space-y-6">
                    <div className="bg-white/5 rounded-[3.5rem] p-10 border border-white/10 flex flex-col items-center text-center">
                        <motion.div
                            animate={{ y: [0, -10, 0] }}
                            transition={{ duration: 4, repeat: Infinity }}
                            className="relative mb-8"
                        >
                            <div
                                className="w-48 h-48 rounded-[3rem] flex items-center justify-center shadow-2xl relative"
                                style={{ backgroundColor: avatarMetadata.color }}
                            >
                                <Bot size={100} className="text-white" />
                                {avatarMetadata.accessory === 'sparkle' && (
                                    <Sparkles className="absolute -top-2 -right-2 text-yellow-400" size={40} fill="currentColor" />
                                )}
                                {avatarMetadata.accessory === 'rocket' && (
                                    <Rocket size={48} className="absolute -bottom-2 -right-2 text-white/40 rotate-45" />
                                )}
                            </div>
                        </motion.div>
                        <h2 className="text-2xl font-black mb-2 uppercase">{playerNickname}</h2>
                        <p className="text-purple-300 font-bold mb-8 uppercase tracking-widest text-xs">AI Protocol Beta v1.2</p>
                        <button
                            onClick={() => router.push('/student/games/code-quest/customize')}
                            className="w-full py-4 bg-white/10 hover:bg-white/20 text-white rounded-2xl font-black transition-all border border-white/5"
                        >
                            CUSTOMIZE AI
                        </button>
                    </div>

                    <div className="bg-gradient-to-br from-purple-600/20 to-blue-600/20 rounded-[3rem] p-8 border border-purple-500/20">
                        <h3 className="font-black mb-4 flex items-center gap-2">
                            <Trophy size={18} className="text-yellow-400" /> DAILY QUEST
                        </h3>
                        <p className="text-white/80 font-bold mb-6">Collect 5 stars in Asteroid Belt to earn a "Speed Coder" badge!</p>
                        <div className="w-full h-3 bg-white/10 rounded-full">
                            <div className="h-full bg-yellow-400 rounded-full w-[40%]" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
