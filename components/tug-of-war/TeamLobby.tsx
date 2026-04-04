'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Users, Crown } from 'lucide-react'
import { TowTeam, TowPlayer, TEAM_COLORS, AVATAR_OPTIONS } from '@/types/tug-of-war'

interface TeamLobbyProps {
  teams: [TowTeam, TowTeam]
  players: TowPlayer[]
  myPlayerId?: string
  isInstructor?: boolean
  onJoinTeam?: (teamId: string) => void
  onMovePlayer?: (playerId: string, teamId: string) => void
}

export default function TeamLobby({
  teams,
  players,
  myPlayerId,
  isInstructor,
  onJoinTeam,
  onMovePlayer,
}: TeamLobbyProps) {
  const getTeamPlayers = (teamId: string) =>
    players.filter(p => p.team_id === teamId && !p.is_instructor)

  const unassigned = players.filter(p => !p.team_id && !p.is_instructor)

  return (
    <div className="grid grid-cols-2 gap-4">
      {teams.map(team => {
        const teamPlayers = getTeamPlayers(team.id)
        const colors = TEAM_COLORS[team.color] ?? TEAM_COLORS.blue
        const avatar = AVATAR_OPTIONS.find(a => a.id === team.avatar)
        const myPlayer = players.find(p => p.id === myPlayerId)
        const onMyTeam = myPlayer?.team_id === team.id
        const canJoin = !isInstructor && myPlayer?.team_id !== team.id

        return (
          <motion.div
            key={team.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-2xl border-2 p-4 ${colors.border} bg-slate-900/60 backdrop-blur`}
          >
            {/* Team header */}
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">{avatar?.emoji}</span>
              <div className="flex-1 min-w-0">
                <h3 className={`font-black text-base truncate ${colors.text}`}>{team.name}</h3>
                <p className="text-white/40 text-xs">{teamPlayers.length} player{teamPlayers.length !== 1 ? 's' : ''}</p>
              </div>
            </div>

            {/* Player list */}
            <div className="space-y-1.5 min-h-[60px]">
              <AnimatePresence>
                {teamPlayers.map(player => (
                  <motion.div
                    key={player.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className={`flex items-center gap-2 px-2 py-1.5 rounded-lg ${
                      player.id === myPlayerId ? `${colors.bg} bg-opacity-20` : 'bg-white/5'
                    }`}
                  >
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${colors.bg}`} />
                    <span className="text-white text-sm font-medium flex-1 truncate">
                      {player.display_name}
                    </span>
                    {player.id === myPlayerId && (
                      <span className="text-[10px] font-bold text-white/50">(you)</span>
                    )}
                    {/* Instructor move control */}
                    {isInstructor && onMovePlayer && (
                      <button
                        onClick={() => {
                          const otherTeam = teams.find(t => t.id !== team.id)
                          if (otherTeam) onMovePlayer(player.id, otherTeam.id)
                        }}
                        className="text-white/30 hover:text-white/80 text-xs transition-colors"
                        title="Move to other team"
                      >
                        ⇄
                      </button>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>

              {teamPlayers.length === 0 && (
                <div className="flex items-center justify-center h-12 text-white/30 text-xs">
                  <Users className="w-4 h-4 mr-1" />
                  Waiting for players…
                </div>
              )}
            </div>

            {/* Join button */}
            {canJoin && onJoinTeam && (
              <button
                onClick={() => onJoinTeam(team.id)}
                className={`mt-3 w-full py-2 rounded-xl text-sm font-bold text-white transition-all ${
                  onMyTeam
                    ? `${colors.bg} opacity-80 cursor-default`
                    : `border-2 ${colors.border} hover:${colors.bg} hover:border-transparent`
                }`}
              >
                {onMyTeam ? '✓ Your Team' : 'Join Team'}
              </button>
            )}
          </motion.div>
        )
      })}

      {/* Unassigned players (instructor view) */}
      {isInstructor && unassigned.length > 0 && (
        <div className="col-span-2 mt-2">
          <p className="text-white/50 text-xs font-bold uppercase tracking-widest mb-2">
            Not yet on a team
          </p>
          <div className="flex flex-wrap gap-2">
            {unassigned.map(p => (
              <span
                key={p.id}
                className="text-xs bg-white/10 text-white/70 px-2.5 py-1 rounded-full"
              >
                {p.display_name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
