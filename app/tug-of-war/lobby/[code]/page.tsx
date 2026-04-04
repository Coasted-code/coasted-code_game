'use client'

import { use, useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/lib/supabase/auth'
import { supabase } from '@/lib/supabase/client'
import { TowGame, TowTeam, TowPlayer, TEAM_COLORS, AVATAR_OPTIONS } from '@/types/tug-of-war'
import { Users, Play, Copy, Check, CheckCircle2, Clock, ArrowLeftRight } from 'lucide-react'

export default function LobbyPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params)
  const router = useRouter()
  const { user } = useAuth()

  const [game, setGame]             = useState<TowGame | null>(null)
  const [teams, setTeams]           = useState<[TowTeam, TowTeam] | null>(null)
  const [players, setPlayers]       = useState<TowPlayer[]>([])
  const [loading, setLoading]       = useState(true)
  const [copied, setCopied]         = useState(false)
  const [isInstructor, setIsInstructor] = useState(false)
  const [joining, setJoining]       = useState(false)
  const [guestPlayerId, setGuestPlayerId] = useState<string | null>(null)

  // Detect instructor via localStorage (not Supabase user id)
  useEffect(() => {
    setIsInstructor(!!localStorage.getItem('instructorToken'))
    setGuestPlayerId(localStorage.getItem('guestPlayerId'))
  }, [])

  const myPlayer = !isInstructor
    ? players.find(p =>
        !p.is_instructor &&
        (user ? p.user_id === user.id : p.id === guestPlayerId)
      ) ?? null
    : null
  const myTeam = myPlayer?.team_id && teams
    ? teams.find(t => t.id === myPlayer.team_id) ?? null
    : null

  const getTeamPlayers = (teamId: string) =>
    players.filter(p => p.team_id === teamId && !p.is_instructor)

  const team0Players = teams ? getTeamPlayers(teams[0].id) : []
  const team1Players = teams ? getTeamPlayers(teams[1].id) : []
  const team0Ready = team0Players.length >= 1
  const team1Ready = team1Players.length >= 1
  const canStart = isInstructor && team0Ready && team1Ready

  // ── Load ─────────────────────────────────────────────────────────────────

  useEffect(() => {
    const load = async () => {
      const { data: g } = await supabase
        .from('tow_games')
        .select('*')
        .eq('room_code', code)
        .single()

      if (!g) { router.push('/tug-of-war'); return }
      if (g.status === 'active') { router.push(`/tug-of-war/play/${code}`); return }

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
  }, [code])

  // ── Realtime ──────────────────────────────────────────────────────────────

  useEffect(() => {
    if (!game) return

    const channel = supabase
      .channel(`tow-lobby-${code}`)
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'tow_players',
        filter: `game_id=eq.${game.id}`,
      }, async () => {
        const { data } = await supabase.from('tow_players').select('*').eq('game_id', game.id)
        if (data) setPlayers(data as TowPlayer[])
      })
      .on('broadcast', { event: 'game-start' }, () => {
        router.push(`/tug-of-war/play/${code}`)
      })
      .subscribe()

    return () => { channel.unsubscribe() }
  }, [game, code, router])

  // ── Move player (instructor drag between teams) ────────────────────────

  const movePlayer = useCallback(async (playerId: string, targetTeamId: string) => {
    await supabase.from('tow_players').update({ team_id: targetTeamId }).eq('id', playerId)
  }, [])

  // ── Start game ────────────────────────────────────────────────────────────

  const startGame = useCallback(async () => {
    if (!game || !canStart) return
    await supabase.from('tow_games').update({ status: 'active' }).eq('id', game.id)
    await supabase.channel(`tow-lobby-${code}`).send({
      type: 'broadcast',
      event: 'game-start',
      payload: { countdown: true },
    })
    router.push(`/tug-of-war/play/${code}`)
  }, [game, code, canStart, router])

  // ── Copy room code ────────────────────────────────────────────────────────

  const copyCode = () => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // ─────────────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#07090f' }}>
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500" />
      </div>
    )
  }

  const nonInstructorCount = players.filter(p => !p.is_instructor).length

  return (
    <div
      className="min-h-screen py-6 px-4"
      style={{ background: 'linear-gradient(180deg, #07090f 0%, #1e1b4b 100%)' }}
    >
      <div className="max-w-2xl mx-auto space-y-6">

        {/* ── Room code display ─────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <p className="text-white/50 text-sm font-bold uppercase tracking-widest mb-2">Room Code</p>
          <div className="flex items-center justify-center gap-3">
            <span
              className="text-5xl sm:text-7xl font-black text-white tracking-[0.25em]"
              style={{ textShadow: '0 0 30px rgba(99,102,241,0.5)' }}
            >
              {code}
            </span>
            <button
              onClick={copyCode}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
              title="Copy code"
            >
              {copied ? <Check className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5" />}
            </button>
          </div>
          <p className="text-white/40 text-sm mt-2">
            {nonInstructorCount} player{nonInstructorCount !== 1 ? 's' : ''} joined
          </p>
        </motion.div>

        {/* ── Teams ────────────────────────────────────────────────────── */}
        {teams && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Users className="w-4 h-4 text-white/50" />
              <h2 className="text-sm font-bold text-white/50 uppercase tracking-widest">Teams</h2>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {teams.map((team, idx) => {
                const colors = TEAM_COLORS[team.color] ?? TEAM_COLORS.blue
                const avatar = AVATAR_OPTIONS.find(a => a.id === team.avatar)
                const teamPlayers = idx === 0 ? team0Players : team1Players
                const isReady = teamPlayers.length >= 1
                const isMyTeam = myTeam?.id === team.id
                const otherTeam = teams.find(t => t.id !== team.id)!

                return (
                  <motion.div
                    key={team.id}
                    layout
                    className={`rounded-2xl border-2 p-4 relative ${
                      isMyTeam ? colors.border : 'border-white/10'
                    } bg-slate-900/60 backdrop-blur`}
                  >
                    {/* Ready badge */}
                    <div className={`absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${
                      isReady
                        ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                        : 'bg-white/5 text-white/30 border border-white/10'
                    }`}>
                      {isReady
                        ? <><CheckCircle2 className="w-3 h-3" /> Ready</>
                        : <><Clock className="w-3 h-3" /> Waiting</>
                      }
                    </div>

                    {/* Team header */}
                    <div className="flex items-center gap-2 mb-3 pr-16">
                      <span className="text-2xl">{avatar?.emoji}</span>
                      <div className="min-w-0">
                        <h3 className={`font-black text-base truncate ${isMyTeam ? colors.text : 'text-white'}`}>
                          {team.name}
                        </h3>
                        <p className="text-white/40 text-xs">
                          {teamPlayers.length} player{teamPlayers.length !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>

                    {/* Your team badge */}
                    {isMyTeam && (
                      <div className={`mb-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${colors.bg} text-white`}>
                        ✓ Your Team
                      </div>
                    )}

                    {/* Player list */}
                    <div className="space-y-1.5 min-h-[48px]">
                      <AnimatePresence>
                        {teamPlayers.map(player => (
                          <motion.div
                            key={player.id}
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 8 }}
                            className={`flex items-center gap-2 px-2 py-1.5 rounded-lg ${
                              player.id === myPlayer?.id ? `${colors.bg} bg-opacity-20` : 'bg-white/5'
                            }`}
                          >
                            <div className={`w-2 h-2 rounded-full flex-shrink-0 ${colors.bg}`} />
                            <span className="text-white text-sm font-medium flex-1 truncate">
                              {player.display_name}
                            </span>
                            {player.id === myPlayer?.id && (
                              <span className="text-[10px] font-bold text-white/50">(you)</span>
                            )}
                            {/* Instructor: move to other team */}
                            {isInstructor && (
                              <button
                                onClick={() => movePlayer(player.id, otherTeam.id)}
                                className="text-white/30 hover:text-white/80 transition-colors"
                                title={`Move to ${otherTeam.name}`}
                              >
                                <ArrowLeftRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </motion.div>
                        ))}
                      </AnimatePresence>

                      {teamPlayers.length === 0 && (
                        <div className="flex items-center justify-center h-10 text-white/25 text-xs gap-1">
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
        )}

        {/* ── Instructor controls ───────────────────────────────────────── */}
        {isInstructor && game && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="space-y-3"
          >
            {/* Config summary */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
              <p className="text-white/50 text-xs font-bold uppercase tracking-widest mb-2">Game Config</p>
              <div className="flex flex-wrap gap-2 text-xs">
                {Object.entries({
                  Subject: game.config.subject,
                  Difficulty: game.config.difficulty,
                  'Target Score': game.config.target_score,
                  'Time/Q': `${game.config.time_per_question}s`,
                  'Age': game.config.age_range,
                  Steal: game.config.steal_on_wrong ? 'On' : 'Off',
                }).map(([k, v]) => (
                  <span key={k} className="px-2.5 py-1 rounded-full bg-white/10 text-white/70">
                    <span className="text-white/40">{k}: </span>{v}
                  </span>
                ))}
              </div>
            </div>

            {/* Team readiness summary */}
            <div className="grid grid-cols-2 gap-3">
              {teams?.map((team, idx) => {
                const count = idx === 0 ? team0Players.length : team1Players.length
                const ready = count >= 1
                const colors = TEAM_COLORS[team.color] ?? TEAM_COLORS.blue
                return (
                  <div
                    key={team.id}
                    className={`flex items-center gap-2 p-3 rounded-xl border ${
                      ready ? 'border-green-500/30 bg-green-500/10' : 'border-white/10 bg-white/5'
                    }`}
                  >
                    {ready
                      ? <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
                      : <Clock className="w-5 h-5 text-white/30 flex-shrink-0" />
                    }
                    <div className="min-w-0">
                      <p className={`text-sm font-bold truncate ${ready ? colors.text : 'text-white/50'}`}>
                        {team.name}
                      </p>
                      <p className="text-xs text-white/40">
                        {ready ? `${count} player${count !== 1 ? 's' : ''} ready` : 'Needs players'}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Start button */}
            <motion.button
              onClick={startGame}
              disabled={!canStart}
              animate={canStart ? { scale: [1, 1.02, 1] } : { scale: 1 }}
              transition={{ duration: 1.5, repeat: canStart ? Infinity : 0 }}
              className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl font-black text-white text-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              style={{
                background: canStart
                  ? 'linear-gradient(135deg, #22c55e, #16a34a)'
                  : 'rgba(255,255,255,0.1)',
                boxShadow: canStart ? '0 4px 20px rgba(34,197,94,0.4)' : 'none',
              }}
            >
              <Play className="w-6 h-6" />
              {canStart ? 'START GAME' : 'Need at least 1 player per team'}
            </motion.button>
          </motion.div>
        )}

        {/* ── Student waiting state ─────────────────────────────────────── */}
        {!isInstructor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            {myTeam ? (
              <div className="text-center py-4 space-y-3">
                <motion.div
                  animate={{ scale: [1, 1.04, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="text-4xl"
                >
                  {AVATAR_OPTIONS.find(a => a.id === myTeam.avatar)?.emoji ?? '🎮'}
                </motion.div>
                <div>
                  <p className={`text-lg font-black ${(TEAM_COLORS[myTeam.color] ?? TEAM_COLORS.blue).text}`}>
                    {myTeam.name}
                  </p>
                  <p className="text-white/50 text-sm mt-1">You're all set! Waiting for the instructor to start…</p>
                </div>
                <motion.div
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="flex items-center justify-center gap-2 text-white/40 text-xs"
                >
                  <div className="w-2 h-2 rounded-full bg-green-400" />
                  Connected
                </motion.div>
              </div>
            ) : (
              /* Player arrived but no team assigned (shouldn't normally happen after new flow) */
              <div className="text-center py-6 text-white/50 text-sm">
                <p>You haven't joined a team yet.</p>
                <button
                  onClick={() => router.push(`/tug-of-war/join`)}
                  className="mt-3 px-4 py-2 rounded-xl bg-blue-600/30 text-blue-400 font-bold text-sm hover:bg-blue-600/50 transition-colors"
                >
                  Go back to join
                </button>
              </div>
            )}
          </motion.div>
        )}

      </div>
    </div>
  )
}
