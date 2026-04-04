'use client'

import { use, useEffect, useRef, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '@/lib/supabase/client'
import { TowGame, TowTeam, TowPlayer, TEAM_COLORS, AVATAR_OPTIONS } from '@/types/tug-of-war'
import {
  Users, Play, Copy, Check, CheckCircle2, Clock,
  ArrowLeftRight, Swords, Settings, Link as LinkIcon,
} from 'lucide-react'

export default function InstructorHostPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params)
  const router   = useRouter()

  const [game, setGame]       = useState<TowGame | null>(null)
  const [teams, setTeams]     = useState<[TowTeam, TowTeam] | null>(null)
  const [players, setPlayers] = useState<TowPlayer[]>([])
  const [loading, setLoading] = useState(true)
  const [copiedCode, setCopiedCode] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const lobbyChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null)

  // Guard — only instructors can access this page
  useEffect(() => {
    if (!localStorage.getItem('instructorToken')) {
      router.replace('/tug-of-war')
    }
  }, [router])

  // ── Initial load ──────────────────────────────────────────────────────────

  useEffect(() => {
    const load = async () => {
      const { data: g } = await supabase
        .from('tow_games')
        .select('*')
        .eq('room_code', code)
        .single()

      if (!g) { router.push('/tug-of-war'); return }
      if (g.status === 'active') { router.push(`/tug-of-war/play/${code}`); return }
      if (g.status === 'finished') { router.push(`/tug-of-war/results/${code}`); return }

      setGame(g as TowGame)

      const [{ data: t }, { data: pl }] = await Promise.all([
        supabase.from('tow_teams').select('*').eq('game_id', g.id).order('side'),
        supabase.from('tow_players').select('*').eq('game_id', g.id),
      ])

      if (t && t.length === 2) setTeams([t[0], t[1]] as [TowTeam, TowTeam])
      if (pl) setPlayers(pl as TowPlayer[])
      setLoading(false)
    }
    load()
  }, [code, router])

  // ── Realtime: subscribe to the shared lobby channel so we can broadcast ──

  useEffect(() => {
    if (!game) return

    // Subscribe to tow-lobby-{code} — this is the channel students listen on
    // for the game-start event. We must be subscribed to broadcast on it.
    const lobbyChannel = supabase
      .channel(`tow-lobby-${code}`)
      .subscribe()
    lobbyChannelRef.current = lobbyChannel

    // Separate channel for DB change notifications (player joins, game status)
    const dbChannel = supabase
      .channel(`tow-host-${code}`)
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'tow_players',
        filter: `game_id=eq.${game.id}`,
      }, async () => {
        const { data } = await supabase
          .from('tow_players')
          .select('*')
          .eq('game_id', game.id)
        if (data) setPlayers(data as TowPlayer[])
      })
      .on('postgres_changes', {
        event: 'UPDATE', schema: 'public', table: 'tow_games',
        filter: `id=eq.${game.id}`,
      }, ({ new: updated }: any) => {
        if (updated.status === 'active') router.push(`/tug-of-war/play/${code}`)
      })
      .subscribe()

    return () => {
      lobbyChannel.unsubscribe()
      dbChannel.unsubscribe()
      lobbyChannelRef.current = null
    }
  }, [game, code, router])

  // ── Move player between teams ─────────────────────────────────────────────

  const movePlayer = useCallback(async (playerId: string, targetTeamId: string) => {
    await supabase.from('tow_players').update({ team_id: targetTeamId }).eq('id', playerId)
  }, [])

  // ── Kick player ───────────────────────────────────────────────────────────

  const kickPlayer = useCallback(async (playerId: string) => {
    await supabase.from('tow_players').delete().eq('id', playerId)
  }, [])

  // ── Start game ────────────────────────────────────────────────────────────

  const startGame = useCallback(async () => {
    if (!game || !lobbyChannelRef.current) return
    await supabase.from('tow_games').update({ status: 'active' }).eq('id', game.id)
    await lobbyChannelRef.current.send({
      type: 'broadcast',
      event: 'game-start',
      payload: { countdown: true },
    })
    router.push(`/tug-of-war/play/${code}`)
  }, [game, code, router])

  // ── Copy helpers ──────────────────────────────────────────────────────────

  const copyCode = () => {
    navigator.clipboard.writeText(code)
    setCopiedCode(true)
    setTimeout(() => setCopiedCode(false), 2000)
  }

  const copyJoinLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}/tug-of-war/join`)
    setCopiedLink(true)
    setTimeout(() => setCopiedLink(false), 2000)
  }

  // ── Derived ───────────────────────────────────────────────────────────────

  if (loading || !game || !teams) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#07090f' }}>
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500" />
      </div>
    )
  }

  const team0Players = players.filter(p => p.team_id === teams[0].id && !p.is_instructor)
  const team1Players = players.filter(p => p.team_id === teams[1].id && !p.is_instructor)
  const totalPlayers = team0Players.length + team1Players.length
  const canStart     = team0Players.length >= 1 && team1Players.length >= 1

  return (
    <div
      className="min-h-screen"
      style={{ background: 'linear-gradient(180deg, #07090f 0%, #0f172a 100%)' }}
    >
      {/* ── Top bar ────────────────────────────────────────────────────────── */}
      <div className="border-b border-white/10 bg-black/30 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Swords className="w-5 h-5 text-yellow-400" />
          <span className="text-white font-black text-sm">Tug of Code — Instructor Lobby</span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-yellow-400/10 border border-yellow-400/30">
          <div className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
          <span className="text-yellow-400 text-xs font-bold uppercase tracking-wider">Hosting</span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">

        {/* ── Room code + share ──────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/5 border border-white/10 rounded-3xl p-6 text-center"
        >
          <p className="text-white/40 text-xs font-bold uppercase tracking-widest mb-3">
            Share this code with students
          </p>
          <div className="flex items-center justify-center gap-4 mb-4">
            <span
              className="text-6xl sm:text-8xl font-black text-white tracking-[0.25em]"
              style={{ textShadow: '0 0 40px rgba(99,102,241,0.6)' }}
            >
              {code}
            </span>
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              onClick={copyCode}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-bold transition-colors"
            >
              {copiedCode ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
              {copiedCode ? 'Copied!' : 'Copy Code'}
            </button>
            <button
              onClick={copyJoinLink}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-bold transition-colors"
            >
              {copiedLink ? <Check className="w-4 h-4 text-green-400" /> : <LinkIcon className="w-4 h-4" />}
              {copiedLink ? 'Copied!' : 'Copy Join Link'}
            </button>
          </div>

          <p className="text-white/30 text-xs mt-3">
            Students go to <span className="text-white/60 font-mono">/tug-of-war/join</span> and enter this code
          </p>
        </motion.div>

        {/* ── Player count banner ────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex items-center justify-between px-5 py-3 rounded-2xl bg-white/5 border border-white/10"
        >
          <div className="flex items-center gap-2 text-white">
            <Users className="w-5 h-5 text-blue-400" />
            <span className="font-black text-lg">{totalPlayers}</span>
            <span className="text-white/50 text-sm">player{totalPlayers !== 1 ? 's' : ''} joined</span>
          </div>
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="flex items-center gap-1.5 text-green-400 text-xs font-bold"
          >
            <div className="w-2 h-2 rounded-full bg-green-400" />
            Live
          </motion.div>
        </motion.div>

        {/* ── Teams ─────────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <div className="flex items-center gap-2 mb-3">
            <Users className="w-4 h-4 text-white/40" />
            <h2 className="text-sm font-bold text-white/40 uppercase tracking-widest">Teams</h2>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {teams.map((team, idx) => {
              const colors      = TEAM_COLORS[team.color] ?? TEAM_COLORS.blue
              const avatar      = AVATAR_OPTIONS.find(a => a.id === team.avatar)
              const teamPlayers = idx === 0 ? team0Players : team1Players
              const isReady     = teamPlayers.length >= 1
              const otherTeam   = teams.find(t => t.id !== team.id)!

              return (
                <motion.div
                  key={team.id}
                  layout
                  className={`rounded-2xl border-2 p-4 ${colors.border} bg-slate-900/60 backdrop-blur`}
                >
                  {/* Header */}
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-3xl">{avatar?.emoji ?? '🎮'}</span>
                    <div className="flex-1 min-w-0">
                      <h3 className={`font-black text-base truncate ${colors.text}`}>{team.name}</h3>
                      <p className="text-white/40 text-xs">
                        {teamPlayers.length} player{teamPlayers.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                    {/* Ready badge */}
                    <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${
                      isReady
                        ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                        : 'bg-white/5 text-white/30 border border-white/10'
                    }`}>
                      {isReady
                        ? <><CheckCircle2 className="w-3 h-3" /> Ready</>
                        : <><Clock className="w-3 h-3" /> Waiting</>
                      }
                    </div>
                  </div>

                  {/* Player list */}
                  <div className="space-y-1.5 min-h-[64px]">
                    <AnimatePresence>
                      {teamPlayers.map(player => (
                        <motion.div
                          key={player.id}
                          layout
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 10 }}
                          className="flex items-center gap-2 bg-white/5 px-3 py-2 rounded-xl group"
                        >
                          <div className={`w-2 h-2 rounded-full flex-shrink-0 ${colors.bg}`} />
                          <span className="text-white text-sm font-semibold flex-1 truncate">
                            {player.display_name}
                          </span>
                          {/* Move to other team */}
                          <button
                            onClick={() => movePlayer(player.id, otherTeam.id)}
                            title={`Move to ${otherTeam.name}`}
                            className="opacity-0 group-hover:opacity-100 text-white/40 hover:text-white transition-all"
                          >
                            <ArrowLeftRight className="w-3.5 h-3.5" />
                          </button>
                          {/* Kick */}
                          <button
                            onClick={() => kickPlayer(player.id)}
                            title="Remove player"
                            className="opacity-0 group-hover:opacity-100 text-red-400/60 hover:text-red-400 transition-all text-xs font-bold"
                          >
                            ✕
                          </button>
                        </motion.div>
                      ))}
                    </AnimatePresence>

                    {teamPlayers.length === 0 && (
                      <div className="flex items-center justify-center h-14 text-white/25 text-xs gap-1.5 border border-dashed border-white/10 rounded-xl">
                        <Users className="w-3.5 h-3.5" />
                        Waiting for players…
                      </div>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </div>
        </motion.div>

        {/* ── Game config summary ────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white/5 border border-white/10 rounded-2xl p-4"
        >
          <div className="flex items-center gap-2 mb-3">
            <Settings className="w-4 h-4 text-white/40" />
            <p className="text-white/40 text-xs font-bold uppercase tracking-widest">Game Config</p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            {Object.entries({
              Subject:       game.config.subject,
              Difficulty:    game.config.difficulty,
              'Target Score': game.config.target_score,
              'Time / Q':    `${game.config.time_per_question}s`,
              'Age Range':   game.config.age_range,
              Steal:         game.config.steal_on_wrong ? 'On' : 'Off',
            }).map(([k, v]) => (
              <span key={k} className="px-3 py-1.5 rounded-full bg-white/10 text-white/70">
                <span className="text-white/40">{k}: </span>{v}
              </span>
            ))}
          </div>
        </motion.div>

        {/* ── Start button ───────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          {!canStart && (
            <p className="text-center text-white/40 text-sm mb-3">
              Need at least <span className="text-white/70 font-bold">1 player per team</span> to start
            </p>
          )}
          <motion.button
            onClick={startGame}
            disabled={!canStart}
            animate={canStart ? { scale: [1, 1.02, 1] } : { scale: 1 }}
            transition={{ duration: 1.5, repeat: canStart ? Infinity : 0 }}
            className="w-full flex items-center justify-center gap-3 py-5 rounded-2xl font-black text-white text-xl transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            style={{
              background: canStart
                ? 'linear-gradient(135deg, #22c55e, #16a34a)'
                : 'rgba(255,255,255,0.08)',
              boxShadow: canStart ? '0 8px 30px rgba(34,197,94,0.4)' : 'none',
            }}
          >
            <Play className="w-6 h-6" />
            {canStart ? 'START GAME' : 'Waiting for players…'}
          </motion.button>
        </motion.div>

      </div>
    </div>
  )
}
