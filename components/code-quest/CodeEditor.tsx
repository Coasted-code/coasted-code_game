'use client'

import { useState, useEffect } from 'react'
import { Terminal, Copy, Check } from 'lucide-react'
import { useGameStore, CommandType } from '../../app/student/games/code-quest/store'

const TYPE_TO_CODE: Record<string, string> = {
    up: 'moveUp();',
    down: 'moveDown();',
    left: 'moveLeft();',
    right: 'moveRight();',
    jump: 'jump();',
    collect: 'collect();',
    repeat2: 'repeat(2) {',
    repeat3: 'repeat(3) {',
}

const CODE_TO_TYPE: Record<string, CommandType> = {
    'moveUp();': 'up',
    'moveDown();': 'down',
    'moveLeft();': 'left',
    'moveRight();': 'right',
    'jump();': 'jump',
    'collect();': 'collect',
}

export default function CodeEditor() {
    const { sequence, setSequence, isExecuting } = useGameStore()
    const [code, setCode] = useState('')
    const [copied, setCopied] = useState(false)

    // Sync sequence -> code
    useEffect(() => {
        const codeLines = sequence.map(type => TYPE_TO_CODE[type] || '').filter(Boolean)
        setCode(codeLines.join('\n'))
    }, [sequence])

    const handleCodeChange = (newCode: string) => {
        setCode(newCode)
        const lines = newCode.split('\n').map(l => l.trim()).filter(Boolean)
        const newSequence: CommandType[] = lines
            .map(l => CODE_TO_TYPE[l])
            .filter((t): t is CommandType => !!t)

        setSequence(newSequence)
    }

    const handleCopy = () => {
        navigator.clipboard.writeText(code)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <div className="flex flex-col h-full bg-[#1e1e1e] rounded-3xl border border-white/10 overflow-hidden font-mono">
            <div className="bg-black/40 px-6 py-3 flex items-center justify-between border-b border-white/5">
                <div className="flex items-center gap-2 text-white/40">
                    <Terminal size={14} />
                    <span className="text-[10px] font-black uppercase tracking-widest">program.js</span>
                </div>
                <button
                    onClick={handleCopy}
                    className="text-white/20 hover:text-white transition"
                >
                    {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                </button>
            </div>

            <div className="relative flex-1 p-6">
                <div className="absolute left-0 top-0 bottom-0 w-12 bg-black/20 flex flex-col items-center pt-6 text-white/10 text-xs">
                    {code.split('\n').map((_, i) => (
                        <div key={i} className="h-6 leading-6">{i + 1}</div>
                    ))}
                </div>
                <textarea
                    value={code}
                    onChange={(e) => handleCodeChange(e.target.value)}
                    disabled={isExecuting}
                    className="w-full h-full bg-transparent pl-10 text-blue-400 leading-6 focus:outline-none resize-none spellcheck-false"
                    placeholder="// Start coding here..."
                />
            </div>

            <div className="p-4 bg-blue-500/5 text-[10px] text-blue-400/60 font-bold italic">
                // Tip: Try typing "moveUp();" directly!
            </div>
        </div>
    )
}
