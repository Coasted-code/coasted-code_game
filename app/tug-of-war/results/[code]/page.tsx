'use client'

import { use, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/supabase/auth'
import { supabase } from '@/lib/supabase/client'
import CelebrationScreen from '@/components/tug-of-war/CelebrationScreen'
import { TowGame, TowTeam, TowPlayer, GameStats } from '@/types/tug-of-war'

export default function ResultsPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params)
  const router = useRouter()
  const { user } = useAuth()

  const [game, setGame]       = useState<TowGame | null>(null)
  const [teams, setTeams]     = useState<[TowTeam, TowTeam] | null>(null)
  const [players, setPlayers] = useState<TowPlayer[]>([])
  const [stats, setStats]     = useState<GameStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const { data: g } = await supabase
        .from('tow_games')
        .select('*')
        .eq('room_code', code)
        .single()

      if (!g) { router.push('/tug-of-war'); return }
      setGame(g as TowGame)

      const [{ data: t }, { data: pl }, { data: rounds }] = await Promise.all([
        supabase.from('tow_teams').select('*').eq('game_id', g.id).order('side'),
        supabase.from('tow_players').select('*').eq('game_id', g.id),
        supabase.from('tow_rounds').select('*').eq('game_id', g.id),
      ])

      const teamsList = t as TowTeam[] ?? []
      const playersList = pl as TowPlayer[] ?? []
      const roundsList = rounds ?? []

      if (teamsList.length === 2) setTeams([teamsList[0], teamsList[1]])
      setPlayers(playersList)

      // Build stats
      const playerMap = new Map<string, { display_name: string; team_id: string; correct: number; total: number; fastest: number | null }>()
      roundsList.forEach((r: any) => {
        if (!r.buzzed_player_id) return
        const player = playersList.find(p => p.id === r.buzzed_player_id)
        if (!player) return
        const existing = playerMap.get(r.buzzed_player_id)
        if (!existing) {
          playerMap.set(r.buzzed_player_id, {
            display_name: player.display_name,
            team_id: r.buzzed_team_id ?? '',
            correct: r.is_correct ? 1 : 0,
            total: 1,
            fastest: r.buzz_time_ms ?? null,
          })
        } else {
          existing.correct += r.is_correct ? 1 : 0
          existing.total += 1
          if (r.buzz_time_ms && (!existing.fastest || r.buzz_time_ms < existing.fastest)) {
            existing.fastest = r.buzz_time_ms
          }
        }
      })

      const ps = [...playerMap.entries()].map(([player_id, v]) => ({
        player_id,
        display_name: v.display_name,
        team_id: v.team_id,
        correct: v.correct,
        total: v.total,
        fastest_buzz_ms: v.fastest,
      }))

      const mvp = ps.reduce<(typeof ps)[0] | null>((b, s) => !b || s.correct > b.correct ? s : b, null)
      const allMs = roundsList.filter((r: any) => r.buzz_time_ms).map((r: any) => r.buzz_time_ms as number)
      const fastestMs = allMs.length ? Math.min(...allMs) : null
      const fastestR = fastestMs ? roundsList.find((r: any) => r.buzz_time_ms === fastestMs) : null
      const fastestP = fastestR
        ? playersList.find(p => p.id === (fastestR as any).buzzed_player_id)?.display_name ?? null
        : null

      const leftRounds  = roundsList.filter((r: any) => teamsList[0]?.id === r.buzzed_team_id)
      const rightRounds = roundsList.filter((r: any) => teamsList[1]?.id === r.buzzed_team_id)

      setStats({
        total_rounds: roundsList.length,
        team_accuracy: {
          left:  leftRounds.length  ? leftRounds.filter((r: any)  => r.is_correct).length  / leftRounds.length  : 0,
          right: rightRounds.length ? rightRounds.filter((r: any) => r.is_correct).length / rightRounds.length : 0,
        },
        fastest_buzz_ms: fastestMs,
        fastest_buzz_player: fastestP,
        mvp_player_id: mvp?.player_id ?? null,
        mvp_display_name: mvp?.display_name ?? null,
        player_stats: ps,
      })

      setLoading(false)
    }
    load()
  }, [code])

  const handlePlayAgain = async () => {
    if (!game) return
    // New game with same config — go to create page with prefilled config
    router.push('/tug-of-war/create')
  }

  const handleDashboard = () => {
    router.push('/student/games')
  }

  if (loading || !game || !teams || !stats) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#07090f' }}>
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500" />
      </div>
    )
  }

  const winner = game.winner_team_id
    ? (teams.find(t => t.id === game.winner_team_id) ?? teams[0])
    : (teams[0].score > teams[1].score ? teams[0] : teams[1])
  const loser  = teams.find(t => t.id !== winner.id) ?? teams[1]

  return (
    <CelebrationScreen
      winnerTeam={winner}
      loserTeam={loser}
      stats={stats}
      players={players}
      onPlayAgain={handlePlayAgain}
      onDashboard={handleDashboard}
    />
  )
}
