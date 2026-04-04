'use client'

import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import Avatar from './Avatar'
import RopeAnimation from './RopeAnimation'
import { TowTeam } from '@/types/tug-of-war'

type AvatarState = 'idle' | 'pulling' | 'win' | 'lose' | 'scoring' | 'stumble'

interface TugOfWarSceneProps {
  leftTeam: TowTeam
  rightTeam: TowTeam
  targetScore: number
  leftState?: AvatarState
  rightState?: AvatarState
  compact?: boolean
}

const SCENE_STARS = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  top: ((i * 37 + 11) % 100).toFixed(2),
  left: ((i * 53 + 7) % 100).toFixed(2),
  opacity: 0.3 + ((i * 17) % 5) / 10,
  duration: 1 + ((i * 13) % 20) / 10,
  delay: ((i * 7) % 20) / 10,
}))

export default function TugOfWarScene({
  leftTeam,
  rightTeam,
  targetScore,
  leftState = 'pulling',
  rightState = 'pulling',
  compact = false,
}: TugOfWarSceneProps) {
  const avatarSize = compact ? 'sm' : 'lg'

  return (
    <div className="relative w-full overflow-hidden rounded-2xl select-none"
      style={{ background: 'linear-gradient(180deg, #0f1629 0%, #1e1b4b 50%, #312e81 100%)' }}
    >
      {/* Stadium background decoration */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Spotlights */}
        <div className="absolute top-0 left-1/4 w-32 h-full opacity-10"
          style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.8) 0%, transparent 60%)', transform: 'skewX(-10deg)' }}
        />
        <div className="absolute top-0 right-1/4 w-32 h-full opacity-10"
          style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.8) 0%, transparent 60%)', transform: 'skewX(10deg)' }}
        />
        {/* Ground */}
        <div className="absolute bottom-0 left-0 right-0 h-6"
          style={{ background: 'linear-gradient(180deg, transparent, rgba(139,90,43,0.4))' }}
        />
        {/* Stars */}
        {SCENE_STARS.map(s => (
          <motion.div
            key={s.id}
            className="absolute w-1 h-1 bg-white rounded-full"
            style={{ top: `${s.top}%`, left: `${s.left}%`, opacity: s.opacity }}
            animate={{ opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: s.duration, repeat: Infinity, delay: s.delay }}
          />
        ))}
      </div>

      {/* Main scene */}
      <div className={`relative z-10 flex items-center justify-between ${compact ? 'px-2 py-3 gap-1' : 'px-6 py-6 gap-4'}`}>
        {/* Left team */}
        <div className="flex flex-col items-center gap-1 flex-shrink-0">
          <Avatar
            avatarId={leftTeam.avatar}
            color={leftTeam.color}
            side="left"
            state={leftState}
            size={avatarSize}
            score={leftTeam.score}
            label={compact ? undefined : leftTeam.name}
          />
          {!compact && (
            <span className="text-xs font-bold text-white/70 mt-1 truncate max-w-[80px] text-center">
              {leftTeam.name}
            </span>
          )}
        </div>

        {/* Rope */}
        <div className="flex-1 min-w-0">
          <RopeAnimation
            leftScore={leftTeam.score}
            rightScore={rightTeam.score}
            targetScore={targetScore}
            leftColor={leftTeam.color}
            rightColor={rightTeam.color}
          />
          {/* Mud pit */}
          {!compact && (
            <div className="flex justify-center mt-1">
              <div className="flex flex-col items-center">
                <div
                  className="w-16 h-3 rounded-full"
                  style={{ background: 'radial-gradient(ellipse, #6b4226 0%, #3d2410 100%)' }}
                />
                <span className="text-[10px] text-amber-700/70 font-bold mt-0.5">MUD PIT</span>
              </div>
            </div>
          )}
        </div>

        {/* Right team */}
        <div className="flex flex-col items-center gap-1 flex-shrink-0">
          <Avatar
            avatarId={rightTeam.avatar}
            color={rightTeam.color}
            side="right"
            state={rightState}
            size={avatarSize}
            score={rightTeam.score}
            label={compact ? undefined : rightTeam.name}
          />
          {!compact && (
            <span className="text-xs font-bold text-white/70 mt-1 truncate max-w-[80px] text-center">
              {rightTeam.name}
            </span>
          )}
        </div>
      </div>

      {/* Score bar at bottom */}
      {!compact && (
        <div className="relative z-10 px-6 pb-4">
          <div className="flex items-center gap-2">
            <span className="text-lg font-black text-white w-8 text-center">{leftTeam.score}</span>
            <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: `linear-gradient(to right, var(--left-glow), var(--right-glow))`,
                  width: `${targetScore > 0 ? Math.min((leftTeam.score / targetScore) * 100, 100) : 0}%`,
                } as any}
                animate={{ width: `${targetScore > 0 ? Math.min((leftTeam.score / targetScore) * 100, 100) : 0}%` }}
                transition={{ type: 'spring', stiffness: 100 }}
              />
            </div>
            <span className="text-lg font-black text-white w-8 text-center">{rightTeam.score}</span>
          </div>
          <div className="flex justify-between text-[10px] text-white/40 mt-1 px-1">
            <span>{leftTeam.name}</span>
            <span>First to {targetScore}</span>
            <span>{rightTeam.name}</span>
          </div>
        </div>
      )}
    </div>
  )
}
