'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useAuth } from '@/lib/supabase/auth'
import { supabase } from '@/lib/supabase/client'
import GameSetupForm from '@/components/tug-of-war/GameSetupForm'
import type { GameConfig } from '@/types/tug-of-war'
import { ArrowLeft, Swords } from 'lucide-react'

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)]
  return code
}

interface TeamSetup { name: string; color: string; avatar: string }

export default function CreateGamePage() {
  const router = useRouter()
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Only instructors can access this page
  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('instructorToken') : null
    if (!token) router.replace('/tug-of-war/join')
  }, [])

  const handleCreate = async (config: GameConfig, teamA: TeamSetup, teamB: TeamSetup) => {
    if (!user) { setError('You must be logged in to create a game.'); return }

    setLoading(true)
    setError('')

    try {
      // Try room codes until unique
      let roomCode = ''
      for (let i = 0; i < 5; i++) {
        roomCode = generateRoomCode()
        const { data } = await supabase
          .from('tow_games')
          .select('id')
          .eq('room_code', roomCode)
          .maybeSingle()
        if (!data) break
      }

      // Create game
      const { data: game, error: gameErr } = await supabase
        .from('tow_games')
        .insert({
          room_code: roomCode,
          created_by: user.id,
          instructor_name: user.user_metadata?.full_name ?? user.email?.split('@')[0] ?? 'Instructor',
          status: 'lobby',
          config,
        })
        .select()
        .single()

      if (gameErr || !game) throw gameErr ?? new Error('Failed to create game')

      // Create teams
      const teamData = [
        { game_id: game.id, name: teamA.name, color: teamA.color, avatar: teamA.avatar, score: 0, side: 'left' },
        { game_id: game.id, name: teamB.name, color: teamB.color, avatar: teamB.avatar, score: 0, side: 'right' },
      ]
      const { error: teamErr } = await supabase.from('tow_teams').insert(teamData)
      if (teamErr) throw teamErr

      // Register instructor as player (for broadcasting)
      await supabase.from('tow_players').insert({
        game_id: game.id,
        team_id: null,
        user_id: user.id,
        display_name: user.user_metadata?.full_name ?? 'Instructor',
        is_instructor: true,
      })

      // Seed question bank if needed
      await seedQuestionsIfNeeded(config)

      router.push(`/tug-of-war/lobby/${roomCode}`)
    } catch (err: any) {
      setError(err?.message ?? 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen py-8 px-4"
      style={{ background: 'linear-gradient(180deg, #07090f 0%, #1e1b4b 100%)' }}
    >
      <div className="max-w-xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 mb-6"
        >
          <button
            onClick={() => router.back()}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <Swords className="w-6 h-6 text-blue-400" />
            <h1 className="text-xl font-black text-white">Tug of Code — Create Game</h1>
          </div>
        </motion.div>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/20 border border-red-500/30 text-red-300 text-sm">
            {error}
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <GameSetupForm onSubmit={handleCreate} loading={loading} />
        </motion.div>
      </div>
    </div>
  )
}

async function seedQuestionsIfNeeded(config: GameConfig) {
  const subjects = config.subject === 'mixed' ? ['ai', 'coding'] : config.subject === 'math' ? [] : [config.subject]
  if (subjects.length === 0) return

  for (const subject of subjects) {
    const { count } = await supabase
      .from('tow_questions')
      .select('*', { count: 'exact', head: true })
      .eq('subject', subject)

    if ((count ?? 0) >= 10) continue

    // Load from local JSON and seed
    try {
      const file = subject === 'ai' ? '/api/tow/seed?subject=ai' : '/api/tow/seed?subject=coding'
      await fetch(file, { method: 'POST' })
    } catch {}
  }
}
