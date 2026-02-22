'use client'

import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { Bot, Trophy, Star, Settings, Play, ArrowLeft, Lock } from 'lucide-react'
import { useGameStore } from '../store'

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
                        <h1 className="text-5xl font-black mb-4">Hey Coder! 👋</h1>
                        <p className="text-purple-300 text-xl font-bold">Ready for your next mission?</p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        {worlds.map((world) => (
                            <motion.button
                                key={world.id}
                                whileHover={world.status !== 'locked' ? { scale: 1.02 } : {}}
                                whileTap={world.status !== 'locked' ? { scale: 0.98 } : {}}
                                onClick={() => world.id === 1 && router.push('/student/games/code-quest/play/w1-l1')}
                                className={`relative p-8 rounded-[3rem] text-left overflow-hidden group ${world.status === 'locked' ? 'opacity-50 grayscale' : 'shadow-2xl shadow-purple-500/10'
                                    }`}
                            >
                                <div className={`absolute inset-0 bg-gradient-to-br ${world.color} opacity-20`} />

                                <div className="relative z-10">
                                    <div className="flex items-center justify-between mb-8">
                                        <span className="text-sm font-black uppercase tracking-widest text-white/50">World 0{world.id}</span>
                                        {world.status === 'locked' && <Lock size={20} />}
                                    </div>
                                    <h3 className="text-3xl font-black mb-2">{world.name}</h3>
                                    <div className="flex items-center gap-2">
                                        <div className="flex-1 h-2 bg-white/10 rounded-full">
                                            <div className="h-full bg-white/40 rounded-full w-1/3" />
                                        </div>
                                        <span className="text-xs font-bold text-white/50">1/{world.levels}</span>
                                    </div>
                                </div>

                                {world.status === 'current' && (
                                    <div className="absolute bottom-6 right-6">
                                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-900 shadow-xl">
                                            <Play fill="currentColor" size={20} />
                                        </div>
                                    </div>
                                )}
                            </motion.button>
                        ))}
                    </div>
                </div>

                {/* Side Panel: CODI */}
                <div className="space-y-8">
                    <div className="bg-white/5 rounded-[3rem] p-8 border border-white/10 flex flex-col items-center text-center">
                        <div className="mb-8 relative">
                            <div className="w-48 h-48 bg-gradient-to-br from-purple-500 to-blue-600 rounded-[3rem] flex items-center justify-center shadow-2xl">
                                <Bot size={96} />
                            </div>
                            <div className="absolute -bottom-4 -right-4 w-12 h-12 bg-yellow-400 rounded-2xl flex items-center justify-center text-slate-900 shadow-xl border-4 border-[#0B0F2E]">
                                <Star size={20} fill="currentColor" />
                            </div>
                        </div>
                        <h2 className="text-2xl font-black mb-2">CODI</h2>
                        <p className="text-purple-300 font-bold mb-8">Level 5 Explorer</p>

                        <button className="w-full py-4 bg-white/10 rounded-2xl font-bold hover:bg-white/20 transition">
                            Customize CODI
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
