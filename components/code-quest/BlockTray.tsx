'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, MousePointer2, Magnet, RotateCw, HelpCircle } from 'lucide-react'
import { CommandType, useGameStore } from '../../app/student/games/code-quest/store'
import InstructionsModal from './InstructionsModal'

const COMMAND_ICONS: Record<CommandType, any> = {
    up: { icon: ArrowUp, color: 'bg-blue-500', label: 'MOVE UP' },
    down: { icon: ArrowDown, color: 'bg-blue-500', label: 'MOVE DOWN' },
    left: { icon: ArrowLeft, color: 'bg-blue-500', label: 'MOVE LEFT' },
    right: { icon: ArrowRight, color: 'bg-blue-500', label: 'MOVE RIGHT' },
    jump: { icon: MousePointer2, color: 'bg-green-500', label: 'JUMP' },
    collect: { icon: Magnet, color: 'bg-yellow-500', label: 'COLLECT' },
    repeat2: { icon: RotateCw, color: 'bg-purple-500', label: 'REPEAT x2' },
    repeat3: { icon: RotateCw, color: 'bg-purple-500', label: 'REPEAT x3' },
}

export function CommandBlock({ type, onClick, isSmall = false }: { type: CommandType, onClick?: () => void, isSmall?: boolean }) {
    const cfg = COMMAND_ICONS[type]
    const Icon = cfg.icon

    return (
        <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onClick}
            className={`
        ${cfg.color} text-white rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-black/20 font-black
        ${isSmall ? 'p-2 w-12 h-12' : 'px-4 py-3 min-w-[120px]'}
      `}
        >
            <Icon size={isSmall ? 20 : 24} />
            {!isSmall && <span className="text-xs">{cfg.label}</span>}
        </motion.button>
    )
}

export default function BlockTray() {
    const { currentLevel, addToSequence, isExecuting } = useGameStore()
    const [showInstructions, setShowInstructions] = useState(false)

    if (!currentLevel) return null

    return (
        <div className="bg-white/5 p-6 rounded-[2rem] border border-white/10">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-black text-purple-300 uppercase tracking-widest flex items-center gap-2">
                    <HelpCircle size={16} /> Available Blocks
                </h3>
                <button
                    onClick={() => setShowInstructions(true)}
                    className="text-[10px] font-black uppercase text-white/30 hover:text-white transition"
                >
                    HOW TO PLAY?
                </button>
            </div>

            <InstructionsModal isOpen={showInstructions} onClose={() => setShowInstructions(false)} />
            <div className="flex flex-wrap gap-3">
                {currentLevel.availableBlocks.map((type) => (
                    <CommandBlock
                        key={type}
                        type={type}
                        onClick={() => !isExecuting && addToSequence(type)}
                    />
                ))}
            </div>
        </div>
    )
}
