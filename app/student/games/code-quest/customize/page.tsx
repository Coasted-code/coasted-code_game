'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { Bot, ArrowLeft, Check, Sparkles, Paintbrush, Palette, User, Rocket } from 'lucide-react'
import { useGameStore } from '../store'

const COLORS = [
    { name: 'Purple', hex: '#8B5CF6' },
    { name: 'Blue', hex: '#3B82F6' },
    { name: 'Green', hex: '#10B981' },
    { name: 'Pink', hex: '#EC4899' },
    { name: 'Orange', hex: '#F59E0B' },
    { name: 'Red', hex: '#EF4444' }
]

const ACCESSORIES = [
    { id: 'none', label: 'Classic', icon: Bot },
    { id: 'sparkle', label: 'Sparkle', icon: Sparkles },
    { id: 'rocket', label: 'Pilot', icon: Rocket },
]

export default function AvatarCustomization() {
    const router = useRouter()
    const { playerNickname, avatarMetadata, setNickname, updateAvatar } = useGameStore()
    const [name, setName] = useState(playerNickname)

    const handleSave = () => {
        setNickname(name || 'CODI')
        router.push('/student/games/code-quest/dashboard')
    }

    return (
        <div className="owns-bg min-h-screen bg-[#0B0F2E] text-white font-plus-jakarta flex flex-col items-center p-8">
            <div className="max-w-4xl w-full">
                {/* Header */}
                <div className="flex items-center justify-between mb-12">
                    <button
                        onClick={() => router.push('/student/games/code-quest/dashboard')}
                        className="p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition"
                    >
                        <ArrowLeft />
                    </button>
                    <h1 className="text-3xl font-black italic tracking-tighter uppercase">Customize your AI</h1>
                    <div className="w-12 h-12" /> {/* Spacer */}
                </div>

                <div className="grid lg:grid-cols-[400px_1fr] gap-12 items-start">
                    {/* Preview Zone */}
                    <div className="space-y-8 flex flex-col items-center">
                        <motion.div
                            animate={{ y: [0, -10, 0] }}
                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                            className="relative"
                        >
                            <div
                                className="w-64 h-64 rounded-[4rem] flex items-center justify-center shadow-2xl relative z-10 border-4 border-white/20"
                                style={{ backgroundColor: avatarMetadata.color }}
                            >
                                <Bot size={120} className="text-white" />
                                {avatarMetadata.accessory === 'sparkle' && (
                                    <motion.div
                                        animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 180, 270, 360] }}
                                        transition={{ duration: 3, repeat: Infinity }}
                                        className="absolute -top-4 -right-4 text-yellow-400"
                                    >
                                        <Sparkles size={64} fill="currentColor" />
                                    </motion.div>
                                )}
                                {avatarMetadata.accessory === 'rocket' && (
                                    <motion.div
                                        animate={{ x: [-2, 2, -2] }}
                                        transition={{ duration: 0.2, repeat: Infinity }}
                                        className="absolute -bottom-8 -right-8 text-white/50"
                                    >
                                        <Rocket size={80} className="rotate-45" />
                                    </motion.div>
                                )}
                            </div>
                            {/* Reflection/Shadow */}
                            <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 w-32 h-6 bg-black/40 blur-xl rounded-full" />
                        </motion.div>

                        <div className="text-center">
                            <h2 className="text-4xl font-black mb-2 uppercase tracking-tight">{name || 'CODI'}</h2>
                            <p className="text-purple-300 font-bold uppercase tracking-widest text-sm">System Ready for Deployment</p>
                        </div>
                    </div>

                    {/* Controls Zone */}
                    <div className="bg-white/5 rounded-[3.5rem] p-10 border border-white/10 space-y-10">
                        {/* Name Input */}
                        <div className="space-y-4">
                            <label className="text-xs font-black text-white/40 uppercase tracking-widest flex items-center gap-2">
                                <User size={14} /> AI Designation
                            </label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value.toUpperCase().slice(0, 12))}
                                placeholder="ENTER NAME..."
                                className="w-full bg-black/40 border-2 border-white/10 rounded-2xl px-6 py-4 text-xl font-bold focus:border-purple-500 outline-none transition uppercase"
                            />
                        </div>

                        {/* Color Selection */}
                        <div className="space-y-4">
                            <label className="text-xs font-black text-white/40 uppercase tracking-widest flex items-center gap-2">
                                <Palette size={14} /> Primary Hull Color
                            </label>
                            <div className="flex flex-wrap gap-4">
                                {COLORS.map((c) => (
                                    <button
                                        key={c.hex}
                                        onClick={() => updateAvatar({ color: c.hex })}
                                        className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${avatarMetadata.color === c.hex ? 'scale-110 ring-4 ring-white/20' : 'hover:scale-105 opacity-60'
                                            }`}
                                        style={{ backgroundColor: c.hex }}
                                    >
                                        {avatarMetadata.color === c.hex && <Check size={20} />}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Accessory Selection */}
                        <div className="space-y-4">
                            <label className="text-xs font-black text-white/40 uppercase tracking-widest flex items-center gap-2">
                                <Paintbrush size={14} /> Accessory Modules
                            </label>
                            <div className="grid grid-cols-3 gap-4">
                                {ACCESSORIES.map((acc) => {
                                    const Icon = acc.icon
                                    return (
                                        <button
                                            key={acc.id}
                                            onClick={() => updateAvatar({ accessory: acc.id })}
                                            className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${avatarMetadata.accessory === acc.id
                                                    ? 'bg-purple-600/20 border-purple-500 text-white'
                                                    : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/10'
                                                }`}
                                        >
                                            <Icon size={24} />
                                            <span className="text-[10px] font-black uppercase">{acc.label}</span>
                                        </button>
                                    )
                                })}
                            </div>
                        </div>

                        <button
                            onClick={handleSave}
                            className="w-full py-5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-2xl font-black text-xl shadow-xl shadow-purple-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all uppercase"
                        >
                            Deploy AI Avatar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
