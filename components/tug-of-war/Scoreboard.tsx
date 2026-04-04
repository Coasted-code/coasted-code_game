'use client'

import { motion } from 'framer-motion'
import { TowTeam } from '@/types/tug-of-war'
import { TEAM_COLORS } from '@/types/tug-of-war'

interface ScoreboardProps {
  leftTeam: TowTeam
  rightTeam: TowTeam
  targetScore: number
  roundNumber?: number
}

export default function Scoreboard({ leftTeam, rightTeam, targetScore, roundNumber }: ScoreboardProps) {
  const lc = TEAM_COLORS[leftTeam.color]  ?? TEAM_COLORS.blue
  const rc = TEAM_COLORS[rightTeam.color] ?? TEAM_COLORS.red

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="flex items-center justify-center gap-4"
    >
      {/* Left team */}
      <div className="flex flex-col items-center gap-1">
        <span className="text-xs font-bold text-white/60 uppercase tracking-wider truncate max-w-[90px]">
          {leftTeam.name}
        </span>
        <motion.span
          key={leftTeam.score}
          initial={{ scale: 1.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={`text-5xl font-black text-white`}
          style={{ textShadow: `0 0 20px ${lc.glow}` }}
        >
          {leftTeam.score}
        </motion.span>
        <div className={`w-full h-1 rounded-full ${lc.bg}`} />
      </div>

      {/* VS / round */}
      <div className="flex flex-col items-center">
        <span className="text-2xl font-black text-white/30">VS</span>
        {roundNumber && (
          <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest mt-1">
            Round {roundNumber}
          </span>
        )}
        <span className="text-[10px] text-white/30 mt-0.5">First to {targetScore}</span>
      </div>

      {/* Right team */}
      <div className="flex flex-col items-center gap-1">
        <span className="text-xs font-bold text-white/60 uppercase tracking-wider truncate max-w-[90px]">
          {rightTeam.name}
        </span>
        <motion.span
          key={rightTeam.score}
          initial={{ scale: 1.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-5xl font-black text-white"
          style={{ textShadow: `0 0 20px ${rc.glow}` }}
        >
          {rightTeam.score}
        </motion.span>
        <div className={`w-full h-1 rounded-full ${rc.bg}`} />
      </div>
    </motion.div>
  )
}
