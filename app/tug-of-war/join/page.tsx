'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/lib/supabase/auth'
import { supabase } from '@/lib/supabase/client'
import { ArrowLeft, Swords, Users, Check } from 'lucide-react'
import { TowGame, TowTeam, TowPlayer, TEAM_COLORS, AVATAR_OPTIONS } from '@/types/tug-of-war'

type Step = 'code' | 'team'

export default function JoinGamePage() {
  const router = useRouter()
  const { user } = useAuth()

  const [step, setStep]           = useState<Step>('code')
  const [code, setCode]           = useState('')
  const [error, setError]         = useState('')
  const [loading, setLoading]     = useState(false)

  // Step 2 state
  const [game, setGame]           = useState<TowGame | null>(null)
  const [teams, setTeams]         = useState<[TowTeam, TowTeam] | null>(null)
  const [players, setPlayers]     = useState<TowPlayer[]>([])
  const [displayName, setDisplayName] = useState('')
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null)
  const [joining, setJoining]     = useState(false)

  // Pre-fill name from auth
  useEffect(() => {
    if (user) {
      const name = user.user_metadata?.full_name ?? user.email?.split('@')[0] ?? ''
      setDisplayName(name)
    }
  }, [user])

  // Live player count in step 2
  useEffect(() => {
    if (!game) return
    const channel = supabase
      .channel(`tow-join-preview-${game.id}`)
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'tow_players',
        filter: `game_id=eq.${game.id}`,
      }, async () => {
        const { data } = await supabase.from('tow_players').select('*').eq('game_id', game.id)
        if (data) setPlayers(data as TowPlayer[])
      })
      .subscribe()
    return () => { channel.unsubscribe() }
  }, [game])

  // ── Step 1: validate code ─────────────────────────────────────────────────

  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (code.length !== 6) { setError('Room code must be 6 characters'); return }
    setLoading(true)
    setError('')

    const { data: g } = await supabase
      .from('tow_games')
      .select('*')
      .eq('room_code', code.toUpperCase())
      .maybeSingle()

    if (!g) {
      setError('Game not found. Check the room code and try again.')
      setLoading(false)
      return
    }
    if (g.status === 'finished') {
      setError('This game has already ended.')
      setLoading(false)
      return
    }
    if (g.status === 'active') {
      router.push(`/tug-of-war/play/${code.toUpperCase()}`)
      return
    }

    const [{ data: t }, { data: pl }] = await Promise.all([
      supabase.from('tow_teams').select('*').eq('game_id', g.id).order('side'),
      supabase.from('tow_players').select('*').eq('game_id', g.id),
    ])

    setGame(g as TowGame)
    if (t && t.length === 2) setTeams([t[0], t[1]] as [TowTeam, TowTeam])
    if (pl) setPlayers(pl as TowPlayer[])
    setLoading(false)
    setStep('team')
  }

  // ── Step 2: join team ─────────────────────────────────────────────────────

  const handleJoinTeam = async () => {
    if (!game || !selectedTeam || !displayName.trim()) return
    setJoining(true)
    setError('')

    try {
      const existing = user
        ? players.find(p => p.user_id === user.id && !p.is_instructor)
        : null

      if (existing) {
        const { error: updateError } = await supabase
          .from('tow_players')
          .update({ team_id: selectedTeam, display_name: displayName.trim() })
          .eq('id', existing.id)

        if (updateError) throw updateError
      } else {
        const { data: inserted, error: insertError } = await supabase
          .from('tow_players')
          .insert({
            game_id: game.id,
            team_id: selectedTeam,
            user_id: user?.id ?? null,
            display_name: displayName.trim(),
            is_instructor: false,
          })
          .select('id')
          .single()

        if (insertError) throw insertError

        // For guest players (no Supabase auth), store their player row ID so the
        // lobby and play page can identify them across navigation.
        if (!user && inserted?.id) {
          localStorage.setItem('guestPlayerId', inserted.id)
        }
      }

      router.push(`/tug-of-war/lobby/${code.toUpperCase()}`)
    } catch (err: any) {
      console.error('Failed to join team:', err)
      setError(err?.message ?? 'Failed to join team. Please try again.')
      setJoining(false)
    }
  }

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-6"
      style={{ background: 'linear-gradient(180deg, #07090f 0%, #1e1b4b 100%)' }}
    >
      <div className="w-full max-w-lg">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 mb-8"
        >
          <button
            onClick={() => step === 'team' ? setStep('code') : router.back()}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <Swords className="w-6 h-6 text-yellow-400" />
            <h1 className="text-xl font-black text-white">Tug of Code — Join Game</h1>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">

          {/* ── STEP 1: Enter code ─────────────────────────────────────── */}
          {step === 'code' && (
            <motion.div
              key="step-code"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white/5 border border-white/10 rounded-3xl p-8"
            >
              <div className="flex justify-center mb-6">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)' }}
                >
                  <Swords className="w-8 h-8 text-white" />
                </div>
              </div>

              <h2 className="text-2xl font-black text-white text-center mb-1">Enter Room Code</h2>
              <p className="text-white/50 text-sm text-center mb-6">
                Ask your instructor for the 6-character code
              </p>

              <form onSubmit={handleCodeSubmit} className="space-y-4">
                <input
                  type="text"
                  value={code}
                  onChange={e => { setCode(e.target.value.toUpperCase().slice(0, 6)); setError('') }}
                  placeholder="ABCD12"
                  maxLength={6}
                  autoFocus
                  className="w-full py-4 text-center text-3xl font-black tracking-[0.5em] rounded-2xl border-2 border-white/20 bg-white/5 text-white focus:border-yellow-400 outline-none transition uppercase placeholder:tracking-normal placeholder:text-white/20 placeholder:text-xl"
                />
                {error && <p className="text-red-400 text-sm text-center">{error}</p>}
                <button
                  type="submit"
                  disabled={code.length !== 6 || loading}
                  className="w-full py-4 rounded-2xl font-black text-white text-lg disabled:opacity-40 transition-all"
                  style={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)' }}
                >
                  {loading ? 'Checking…' : '⚡ Join Game'}
                </button>
              </form>
            </motion.div>
          )}

          {/* ── STEP 2: Pick name + team ────────────────────────────────── */}
          {step === 'team' && teams && (
            <motion.div
              key="step-team"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-5"
            >
              {/* Room code badge */}
              <div className="text-center">
                <p className="text-white/40 text-xs font-bold uppercase tracking-widest mb-1">Joining room</p>
                <span className="text-4xl font-black text-white tracking-[0.3em]">{code.toUpperCase()}</span>
              </div>

              {/* Name input */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                <label className="block text-sm font-bold text-white/70 mb-2">Your Display Name</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={e => setDisplayName(e.target.value.slice(0, 50))}
                  placeholder="Enter your name"
                  maxLength={50}
                  autoFocus
                  className="w-full bg-white/10 border border-white/15 rounded-xl px-4 py-3 text-white text-base font-semibold focus:outline-none focus:border-blue-500 transition"
                />
              </div>

              {/* Team selection */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Users className="w-4 h-4 text-white/40" />
                  <p className="text-sm font-bold text-white/50 uppercase tracking-widest">Choose Your Team</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {teams.map(team => {
                    const colors = TEAM_COLORS[team.color] ?? TEAM_COLORS.blue
                    const avatar = AVATAR_OPTIONS.find(a => a.id === team.avatar)
                    const teamPlayers = players.filter(p => p.team_id === team.id && !p.is_instructor)
                    const isSelected = selectedTeam === team.id

                    return (
                      <motion.button
                        key={team.id}
                        type="button"
                        onClick={() => setSelectedTeam(team.id)}
                        whileTap={{ scale: 0.97 }}
                        className={`relative rounded-2xl border-2 p-4 text-left transition-all ${
                          isSelected
                            ? `${colors.border} bg-white/10`
                            : 'border-white/10 bg-white/5 hover:border-white/20'
                        }`}
                      >
                        {/* Selected check */}
                        {isSelected && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className={`absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center ${colors.bg}`}
                          >
                            <Check className="w-3.5 h-3.5 text-white" />
                          </motion.div>
                        )}

                        {/* Avatar + name */}
                        <div className="text-3xl mb-2">{avatar?.emoji ?? '🎮'}</div>
                        <h3 className={`font-black text-sm leading-tight mb-1 ${isSelected ? colors.text : 'text-white'}`}>
                          {team.name}
                        </h3>

                        {/* Player list */}
                        <div className="mt-2 space-y-1 min-h-[32px]">
                          {teamPlayers.length === 0 ? (
                            <p className="text-white/30 text-xs">No players yet</p>
                          ) : (
                            teamPlayers.slice(0, 5).map(p => (
                              <div key={p.id} className="flex items-center gap-1.5">
                                <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${colors.bg}`} />
                                <span className="text-white/70 text-xs truncate">{p.display_name}</span>
                              </div>
                            ))
                          )}
                          {teamPlayers.length > 5 && (
                            <p className="text-white/30 text-xs">+{teamPlayers.length - 5} more</p>
                          )}
                        </div>

                        {/* Count badge */}
                        <div className={`mt-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${
                          isSelected ? `${colors.bg} text-white` : 'bg-white/10 text-white/50'
                        }`}>
                          <Users className="w-3 h-3" />
                          {teamPlayers.length} player{teamPlayers.length !== 1 ? 's' : ''}
                        </div>
                      </motion.button>
                    )
                  })}
                </div>
              </div>

              {/* Error */}
              {error && (
                <p className="text-red-400 text-sm text-center bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2">
                  {error}
                </p>
              )}

              {/* Confirm button */}
              <button
                onClick={handleJoinTeam}
                disabled={!selectedTeam || !displayName.trim() || joining}
                className="w-full py-4 rounded-2xl font-black text-white text-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  background: selectedTeam && displayName.trim()
                    ? 'linear-gradient(135deg, #2563eb, #4f46e5)'
                    : 'rgba(255,255,255,0.1)',
                  boxShadow: selectedTeam && displayName.trim()
                    ? '0 4px 20px rgba(37,99,235,0.4)'
                    : 'none',
                }}
              >
                {joining
                  ? 'Joining…'
                  : !displayName.trim()
                    ? 'Enter your name first'
                    : !selectedTeam
                      ? 'Pick a team'
                      : '🎮 Join Team & Enter Lobby'}
              </button>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  )
}
