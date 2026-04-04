// ============================================================
// Tug of Code — TypeScript Types
// ============================================================

export type GameStatus = 'lobby' | 'active' | 'paused' | 'finished'
export type Subject    = 'math' | 'ai' | 'coding' | 'mixed'
export type Difficulty = 'easy' | 'medium' | 'hard' | 'progressive'
export type AgeRange   = '6-9' | '10-13' | '14-17'
export type TeamSide   = 'left' | 'right'

export const MATH_DOMAINS = [
  'Arithmetic & Number Sense',
  'Algebra & Equations',
  'Geometry & Spatial Reasoning',
  'Logic & Patterns / Sequences',
  'Probability & Statistics',
  'Word Problems & Applied Math',
  'Mental Math & Speed Calculations',
  'Fractions, Decimals & Percentages',
] as const

export const AVATAR_OPTIONS = [
  { id: 'robot',      label: 'Robot',      emoji: '🤖' },
  { id: 'ninja',      label: 'Ninja',      emoji: '🥷' },
  { id: 'astronaut',  label: 'Astronaut',  emoji: '👨‍🚀' },
  { id: 'dragon',     label: 'Dragon',     emoji: '🐉' },
  { id: 'wizard',     label: 'Wizard',     emoji: '🧙' },
  { id: 'pirate',     label: 'Pirate',     emoji: '🏴‍☠️' },
  { id: 'alien',      label: 'Alien',      emoji: '👽' },
  { id: 'samurai',    label: 'Samurai',    emoji: '⚔️' },
  { id: 'phoenix',    label: 'Phoenix',    emoji: '🔥' },
  { id: 'yeti',       label: 'Yeti',       emoji: '🦣' },
] as const

export type AvatarId = typeof AVATAR_OPTIONS[number]['id']

export const TEAM_COLORS: Record<string, { bg: string; text: string; border: string; glow: string }> = {
  blue:   { bg: 'bg-blue-600',    text: 'text-blue-400',    border: 'border-blue-500',    glow: '#2563eb' },
  red:    { bg: 'bg-red-600',     text: 'text-red-400',     border: 'border-red-500',     glow: '#dc2626' },
  green:  { bg: 'bg-emerald-600', text: 'text-emerald-400', border: 'border-emerald-500', glow: '#059669' },
  orange: { bg: 'bg-orange-500',  text: 'text-orange-400',  border: 'border-orange-500',  glow: '#f97316' },
  purple: { bg: 'bg-purple-600',  text: 'text-purple-400',  border: 'border-purple-500',  glow: '#9333ea' },
  gold:   { bg: 'bg-yellow-500',  text: 'text-yellow-400',  border: 'border-yellow-500',  glow: '#eab308' },
  pink:   { bg: 'bg-pink-600',    text: 'text-pink-400',    border: 'border-pink-500',    glow: '#db2777' },
  cyan:   { bg: 'bg-cyan-500',    text: 'text-cyan-400',    border: 'border-cyan-500',    glow: '#06b6d4' },
}

export interface GameConfig {
  subject: Subject
  math_domains: string[]
  age_range: AgeRange
  difficulty: Difficulty
  target_score: number
  time_per_question: number
  total_time: number | null
  steal_on_wrong: boolean
  points_per_correct: number
  streak_bonus: boolean
  team_join_mode: 'choose' | 'auto'
}

export const DEFAULT_CONFIG: GameConfig = {
  subject: 'math',
  math_domains: [...MATH_DOMAINS],
  age_range: '10-13',
  difficulty: 'medium',
  target_score: 10,
  time_per_question: 30,
  total_time: null,
  steal_on_wrong: true,
  points_per_correct: 1,
  streak_bonus: false,
  team_join_mode: 'choose',
}

export interface TowGame {
  id: string
  room_code: string
  created_by: string
  instructor_name?: string
  status: GameStatus
  config: GameConfig
  winner_team_id?: string | null
  created_at: string
  finished_at?: string | null
}

export interface TowTeam {
  id: string
  game_id: string
  name: string
  color: string
  avatar: string
  score: number
  side: TeamSide
}

export interface TowPlayer {
  id: string
  game_id: string
  team_id: string | null
  user_id: string | null
  display_name: string
  is_instructor: boolean
  joined_at: string
}

export interface TowQuestion {
  id: string
  subject: Subject
  domain?: string
  difficulty: Difficulty
  age_range?: string
  question_text: string
  options: string[]
  correct_index: number
  explanation?: string
  hint?: string
  created_at: string
}

export interface TowRound {
  id: string
  game_id: string
  question_id?: string
  round_number: number
  buzzed_team_id?: string | null
  buzzed_player_id?: string | null
  buzzed_user_id?: string | null
  answer_given?: number | null
  is_correct?: boolean | null
  buzz_time_ms?: number | null
  was_stolen: boolean
  steal_team_id?: string | null
  steal_correct?: boolean | null
  points_awarded: number
  created_at: string
}

// ─── Realtime event payloads ─────────────────────────────────────────────────

export interface BuzzPayload {
  player_id: string
  team_id: string
  display_name: string
  timestamp: number
}

export interface AnswerResultPayload {
  correct: boolean
  team_id: string
  player_id: string
  new_scores: { left: number; right: number }
  steal: boolean
  points_awarded: number
  streak_count?: number
}

export interface QuestionShowPayload {
  question: TowQuestion
  round_number: number
  time_limit: number
}

export interface GameEndPayload {
  winner_team_id: string
  final_scores: { left: number; right: number }
  stats: GameStats
}

export interface StealPayload {
  team_id: string
  remaining_time: number
}

// ─── Stats ───────────────────────────────────────────────────────────────────

export interface PlayerStat {
  player_id: string
  display_name: string
  team_id: string
  correct: number
  total: number
  fastest_buzz_ms: number | null
}

export interface GameStats {
  total_rounds: number
  team_accuracy: { left: number; right: number }
  fastest_buzz_ms: number | null
  fastest_buzz_player: string | null
  mvp_player_id: string | null
  mvp_display_name: string | null
  player_stats: PlayerStat[]
}

// ─── Client-side game state ──────────────────────────────────────────────────

export type GamePhase =
  | 'loading'
  | 'lobby'
  | 'countdown'
  | 'question'
  | 'buzz_winner'
  | 'answering'
  | 'steal'
  | 'result'
  | 'between_rounds'
  | 'finished'

export interface ClientGameState {
  game: TowGame | null
  teams: [TowTeam, TowTeam] | null
  players: TowPlayer[]
  currentQuestion: TowQuestion | null
  phase: GamePhase
  roundNumber: number
  countdown: number
  timeLeft: number
  buzzWinner: { team_id: string; player_id: string; display_name: string } | null
  lastResult: AnswerResultPayload | null
  streakCount: { left: number; right: number }
  isInstructor: boolean
  myPlayer: TowPlayer | null
  myTeamSide: TeamSide | null
  canBuzz: boolean
  canAnswer: boolean
  usedQuestionIds: Set<string>
}
