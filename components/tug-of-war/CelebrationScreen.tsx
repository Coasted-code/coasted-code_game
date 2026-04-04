'use client'

import { motion } from 'framer-motion'
import ReactConfetti from 'react-confetti'
import { useEffect, useState } from 'react'
import { TowTeam, TowPlayer, GameStats, TEAM_COLORS, AVATAR_OPTIONS } from '@/types/tug-of-war'
import Avatar from './Avatar'
import { Trophy, Zap, Target, Clock, Star } from 'lucide-react'

interface CelebrationScreenProps {
  winnerTeam: TowTeam
  loserTeam: TowTeam
  stats: GameStats
  players: TowPlayer[]
  onPlayAgain: () => void
  onDashboard: () => void
}

export default function CelebrationScreen({
  winnerTeam,
  loserTeam,
  stats,
  players,
  onPlayAgain,
  onDashboard,
}: CelebrationScreenProps) {
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 })

  useEffect(() => {
    setDimensions({ width: window.innerWidth, height: window.innerHeight })
  }, [])

  const wc = TEAM_COLORS[winnerTeam.color] ?? TEAM_COLORS.blue
  const lc = TEAM_COLORS[loserTeam.color]  ?? TEAM_COLORS.red
  const winnerAvatar = AVATAR_OPTIONS.find(a => a.id === winnerTeam.avatar)
  const loserAvatar  = AVATAR_OPTIONS.find(a => a.id === loserTeam.avatar)

  const mvp = stats.mvp_display_name
  const fastestMs = stats.fastest_buzz_ms

  return (
    <div
      className="fixed inset-0 z-[100] overflow-auto flex flex-col items-center justify-start py-8 px-4"
      style={{ background: 'linear-gradient(180deg, #07090f 0%, #1e1b4b 100%)' }}
    >
      <ReactConfetti
        width={dimensions.width}
        height={dimensions.height}
        recycle={false}
        numberOfPieces={400}
        gravity={0.15}
      />

      {/* Winner announcement */}
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        className="text-center mb-8"
      >
        <p className="text-white/50 text-sm font-bold uppercase tracking-widest mb-2">Winner!</p>
        <h1
          className="text-5xl sm:text-6xl font-black text-white mb-2"
          style={{ textShadow: `0 0 40px ${wc.glow}` }}
        >
          {winnerTeam.name}
        </h1>
        <motion.div
          animate={{ rotate: [0, -10, 10, -5, 5, 0] }}
          transition={{ duration: 1, delay: 0.5 }}
          className="text-6xl mt-2"
        >
          🏆
        </motion.div>
      </motion.div>

      {/* Avatars battle scene */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="flex items-end gap-8 mb-8"
      >
        {/* Winner */}
        <div className="flex flex-col items-center gap-2">
          <Avatar
            avatarId={winnerTeam.avatar}
            color={winnerTeam.color}
            side={winnerTeam.side}
            state="win"
            size="lg"
          />
          <span className={`text-sm font-black ${wc.text}`}>{winnerTeam.name}</span>
          <span className="text-3xl font-black text-white">{winnerTeam.score}</span>
        </div>

        <span className="text-4xl font-black text-white/30 mb-6">VS</span>

        {/* Loser (in mud pit) */}
        <div className="flex flex-col items-center gap-2 opacity-60">
          <div className="relative">
            <Avatar
              avatarId={loserTeam.avatar}
              color={loserTeam.color}
              side={loserTeam.side}
              state="lose"
              size="lg"
            />
            {/* Mud splatter */}
            <div
              className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-20 h-4 rounded-full blur-sm"
              style={{ background: 'radial-gradient(ellipse, #6b4226, #3d2410)' }}
            />
          </div>
          <span className={`text-sm font-black ${lc.text}`}>{loserTeam.name}</span>
          <span className="text-3xl font-black text-white/60">{loserTeam.score}</span>
        </div>
      </motion.div>

      {/* Stats grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="w-full max-w-lg grid grid-cols-2 gap-3 mb-6"
      >
        {/* Accuracy */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-bold text-white/50 uppercase tracking-wide">Accuracy</span>
          </div>
          <div className="flex justify-between">
            <div>
              <p className={`text-lg font-black ${wc.text}`}>
                {Math.round(stats.team_accuracy.left * 100)}%
              </p>
              <p className="text-[10px] text-white/40">{winnerTeam.side === 'left' ? winnerTeam.name : loserTeam.name}</p>
            </div>
            <div className="text-right">
              <p className={`text-lg font-black ${lc.text}`}>
                {Math.round(stats.team_accuracy.right * 100)}%
              </p>
              <p className="text-[10px] text-white/40">{winnerTeam.side === 'right' ? winnerTeam.name : loserTeam.name}</p>
            </div>
          </div>
        </div>

        {/* Total rounds */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-yellow-400" />
            <span className="text-xs font-bold text-white/50 uppercase tracking-wide">Rounds</span>
          </div>
          <p className="text-2xl font-black text-white">{stats.total_rounds}</p>
          <p className="text-[10px] text-white/40">questions answered</p>
        </div>

        {/* Fastest buzz */}
        {fastestMs && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-green-400" />
              <span className="text-xs font-bold text-white/50 uppercase tracking-wide">Fastest Buzz</span>
            </div>
            <p className="text-2xl font-black text-white">{fastestMs}ms</p>
            <p className="text-[10px] text-white/40 truncate">{stats.fastest_buzz_player}</p>
          </div>
        )}

        {/* MVP */}
        {mvp && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Star className="w-4 h-4 text-yellow-400" />
              <span className="text-xs font-bold text-white/50 uppercase tracking-wide">MVP</span>
            </div>
            <p className="text-base font-black text-yellow-300 truncate">{mvp}</p>
            <p className="text-[10px] text-white/40">Most correct answers</p>
          </div>
        )}
      </motion.div>

      {/* Player breakdown */}
      {stats.player_stats.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="w-full max-w-lg mb-6"
        >
          <p className="text-xs font-bold text-white/50 uppercase tracking-widest mb-2 text-center">
            Player Stats
          </p>
          <div className="space-y-1.5">
            {stats.player_stats
              .sort((a, b) => b.correct - a.correct)
              .slice(0, 8)
              .map((ps, i) => {
                const player = players.find(p => p.id === ps.player_id)
                const team = player?.team_id === winnerTeam.id ? winnerTeam : loserTeam
                const colors = TEAM_COLORS[team.color] ?? TEAM_COLORS.blue
                return (
                  <div
                    key={ps.player_id}
                    className="flex items-center gap-3 bg-white/5 rounded-xl px-3 py-2"
                  >
                    <span className="text-white/30 text-xs font-bold w-4">{i + 1}</span>
                    <div className={`w-2 h-2 rounded-full ${colors.bg} flex-shrink-0`} />
                    <span className="text-white text-sm font-medium flex-1 truncate">{ps.display_name}</span>
                    <span className="text-white/70 text-xs font-bold">
                      {ps.correct}/{ps.total}
                    </span>
                    {ps.player_id === stats.mvp_player_id && (
                      <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400 flex-shrink-0" />
                    )}
                  </div>
                )
              })}
          </div>
        </motion.div>
      )}

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        className="flex gap-3 w-full max-w-lg"
      >
        <button
          onClick={onPlayAgain}
          className="flex-1 py-3.5 rounded-2xl font-black text-white text-base transition-all"
          style={{ background: 'linear-gradient(135deg, #2563eb, #4f46e5)' }}
        >
          🎮 Play Again
        </button>
        <button
          onClick={onDashboard}
          className="flex-1 py-3.5 rounded-2xl font-black text-white/70 text-base border border-white/10 hover:bg-white/10 transition-all"
        >
          🏠 Dashboard
        </button>
      </motion.div>
    </div>
  )
}
