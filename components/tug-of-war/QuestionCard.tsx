'use client'

import { motion } from 'framer-motion'
import { TowQuestion } from '@/types/tug-of-war'
import { Lightbulb } from 'lucide-react'
import { useState } from 'react'

interface QuestionCardProps {
  question: TowQuestion
  onAnswer?: (index: number) => void
  selectedIndex?: number | null
  correctIndex?: number | null
  disabled?: boolean
  showHint?: boolean
  roundNumber?: number
}

const OPTION_LABELS = ['A', 'B', 'C', 'D']

export default function QuestionCard({
  question,
  onAnswer,
  selectedIndex,
  correctIndex,
  disabled = false,
  showHint = false,
  roundNumber,
}: QuestionCardProps) {
  const [hintVisible, setHintVisible] = useState(false)
  const revealed = correctIndex !== null && correctIndex !== undefined

  const getOptionStyle = (i: number) => {
    if (!revealed) {
      return selectedIndex === i
        ? 'bg-blue-600 border-blue-400 text-white scale-[1.02]'
        : 'bg-white/5 border-white/10 text-white hover:bg-white/10 hover:border-white/20'
    }
    if (i === correctIndex) return 'bg-emerald-600/30 border-emerald-400 text-emerald-200'
    if (i === selectedIndex && i !== correctIndex) return 'bg-red-600/30 border-red-400 text-red-200'
    return 'bg-white/5 border-white/10 text-white/40'
  }

  return (
    <div className="w-full space-y-4">
      {/* Round badge + domain */}
      <div className="flex items-center justify-between">
        {roundNumber && (
          <span className="text-xs font-bold text-white/50 uppercase tracking-widest">
            Round {roundNumber}
          </span>
        )}
        <div className="flex items-center gap-2">
          {question.domain && (
            <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-white/10 text-white/60">
              {question.domain}
            </span>
          )}
          <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-white/10 text-white/60">
            {question.difficulty}
          </span>
        </div>
      </div>

      {/* Question text */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        key={question.id}
        className="bg-white/5 border border-white/10 rounded-2xl p-4"
      >
        <pre className="text-white text-lg sm:text-xl font-bold leading-snug whitespace-pre-wrap font-sans">
          {question.question_text}
        </pre>
      </motion.div>

      {/* Options */}
      <div className="grid grid-cols-1 gap-2">
        {question.options.map((opt, i) => (
          <motion.button
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
            onClick={() => !disabled && !revealed && onAnswer?.(i)}
            disabled={disabled || revealed}
            className={`flex items-center gap-3 w-full text-left px-4 py-3.5 rounded-xl border-2 transition-all font-semibold text-sm sm:text-base ${getOptionStyle(i)}`}
          >
            <span
              className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black flex-shrink-0 ${
                revealed && i === correctIndex
                  ? 'bg-emerald-500 text-white'
                  : revealed && i === selectedIndex
                  ? 'bg-red-500 text-white'
                  : 'bg-white/10 text-white/70'
              }`}
            >
              {OPTION_LABELS[i]}
            </span>
            <span className="flex-1">{opt}</span>
          </motion.button>
        ))}
      </div>

      {/* Hint */}
      {showHint && question.hint && (
        <div>
          <button
            onClick={() => setHintVisible(v => !v)}
            className="flex items-center gap-1.5 text-xs text-yellow-400/80 hover:text-yellow-400 transition-colors"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            {hintVisible ? 'Hide hint' : 'Show hint'}
          </button>
          {hintVisible && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-2 text-sm text-yellow-300/80 bg-yellow-500/10 border border-yellow-500/20 rounded-xl px-3 py-2"
            >
              💡 {question.hint}
            </motion.p>
          )}
        </div>
      )}

      {/* Explanation after reveal */}
      {revealed && question.explanation && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="text-sm text-white/70 bg-white/5 border border-white/10 rounded-xl px-4 py-3"
        >
          <span className="font-bold text-white/90">Explanation: </span>
          {question.explanation}
        </motion.div>
      )}
    </div>
  )
}
