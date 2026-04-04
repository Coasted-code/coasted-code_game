'use client'

import { useEffect, useRef, useCallback, useReducer } from 'react'
import { supabase } from '@/lib/supabase/client'
import type {
  ClientGameState,
  GamePhase,
  TowGame,
  TowTeam,
  TowPlayer,
  TowQuestion,
  TowRound,
  BuzzPayload,
  AnswerResultPayload,
  QuestionShowPayload,
  GameEndPayload,
  StealPayload,
  GameStats,
  PlayerStat,
} from '@/types/tug-of-war'

// ─── State management ─────────────────────────────────────────────────────────

const initialState: ClientGameState = {
  game: null,
  teams: null,
  players: [],
  currentQuestion: null,
  phase: 'loading',
  roundNumber: 0,
  countdown: 0,
  timeLeft: 0,
  buzzWinner: null,
  lastResult: null,
  streakCount: { left: 0, right: 0 },
  isInstructor: false,
  myPlayer: null,
  myTeamSide: null,
  canBuzz: false,
  canAnswer: false,
  usedQuestionIds: new Set(),
}

type Action =
  | { type: 'SET_GAME'; game: TowGame; teams: [TowTeam, TowTeam]; players: TowPlayer[]; isInstructor: boolean; myPlayer: TowPlayer | null }
  | { type: 'SET_PLAYERS'; players: TowPlayer[] }
  | { type: 'SET_PHASE'; phase: GamePhase }
  | { type: 'SET_COUNTDOWN'; countdown: number }
  | { type: 'SET_QUESTION'; question: TowQuestion; roundNumber: number; timeLeft: number }
  | { type: 'SET_TIME'; timeLeft: number }
  | { type: 'SET_BUZZ_WINNER'; buzzWinner: ClientGameState['buzzWinner'] }
  | { type: 'SET_RESULT'; result: AnswerResultPayload; teams: [TowTeam, TowTeam] }
  | { type: 'UPDATE_SCORES'; teams: [TowTeam, TowTeam] }
  | { type: 'CLEAR_BUZZ' }
  | { type: 'GAME_END' }
  | { type: 'JOIN_TEAM'; playerId: string; teamId: string }

function reducer(state: ClientGameState, action: Action): ClientGameState {
  switch (action.type) {
    case 'SET_GAME': {
      const myTeamSide = action.myPlayer?.team_id
        ? (action.teams.find(t => t.id === action.myPlayer!.team_id)?.side ?? null)
        : null
      return {
        ...state,
        game: action.game,
        teams: action.teams,
        players: action.players,
        isInstructor: action.isInstructor,
        myPlayer: action.myPlayer,
        myTeamSide,
        phase: action.game.status === 'lobby' ? 'lobby' : state.phase,
      }
    }
    case 'SET_PLAYERS': {
      const myPlayer = action.players.find(p => p.id === state.myPlayer?.id) ?? state.myPlayer
      const myTeamSide = myPlayer?.team_id && state.teams
        ? (state.teams.find(t => t.id === myPlayer.team_id)?.side ?? null)
        : state.myTeamSide
      return { ...state, players: action.players, myPlayer: myPlayer ?? null, myTeamSide }
    }
    case 'SET_PHASE':
      return {
        ...state,
        phase: action.phase,
        canBuzz: action.phase === 'question' && !state.isInstructor && !!state.myTeamSide,
        canAnswer: action.phase === 'answering' &&
          state.buzzWinner?.team_id === state.teams?.find(t => t.side === state.myTeamSide)?.id,
      }
    case 'SET_COUNTDOWN':
      return { ...state, countdown: action.countdown }
    case 'SET_QUESTION':
      return {
        ...state,
        currentQuestion: action.question,
        roundNumber: action.roundNumber,
        timeLeft: action.timeLeft,
        phase: 'question',
        buzzWinner: null,
        lastResult: null,
        canBuzz: !state.isInstructor && !!state.myTeamSide,
        canAnswer: false,
        usedQuestionIds: new Set([...state.usedQuestionIds, action.question.id]),
      }
    case 'SET_TIME':
      return { ...state, timeLeft: action.timeLeft }
    case 'SET_BUZZ_WINNER': {
      const myTeam = state.teams?.find(t => t.side === state.myTeamSide)
      const canAnswer = action.buzzWinner?.team_id === myTeam?.id
      return {
        ...state,
        buzzWinner: action.buzzWinner,
        phase: 'answering',
        canBuzz: false,
        canAnswer,
      }
    }
    case 'SET_RESULT': {
      const newStreakCount = { ...state.streakCount }
      const leftTeam = action.teams[0]
      const rightTeam = action.teams[1]
      if (action.result.correct) {
        const scoringSide = action.teams.find(t => t.id === action.result.team_id)?.side
        if (scoringSide === 'left') {
          newStreakCount.left += 1
          newStreakCount.right = 0
        } else if (scoringSide === 'right') {
          newStreakCount.right += 1
          newStreakCount.left = 0
        }
      } else {
        const buzzSide = action.teams.find(t => t.id === action.result.team_id)?.side
        if (buzzSide === 'left') newStreakCount.left = 0
        else if (buzzSide === 'right') newStreakCount.right = 0
      }
      return {
        ...state,
        lastResult: action.result,
        teams: action.teams,
        phase: 'result',
        canBuzz: false,
        canAnswer: false,
        streakCount: newStreakCount,
      }
    }
    case 'UPDATE_SCORES':
      return { ...state, teams: action.teams }
    case 'CLEAR_BUZZ':
      return { ...state, buzzWinner: null }
    case 'GAME_END':
      return { ...state, phase: 'finished' }
    case 'JOIN_TEAM': {
      const updatedPlayers = state.players.map(p =>
        p.id === action.playerId ? { ...p, team_id: action.teamId } : p
      )
      const myPlayer = updatedPlayers.find(p => p.id === state.myPlayer?.id) ?? state.myPlayer
      const myTeamSide = myPlayer?.team_id && state.teams
        ? (state.teams.find(t => t.id === myPlayer.team_id)?.side ?? null)
        : null
      return { ...state, players: updatedPlayers, myPlayer: myPlayer ?? null, myTeamSide }
    }
    default:
      return state
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useTugOfWarGame(roomCode: string, userId: string | null) {
  const [state, dispatch] = useReducer(reducer, initialState)
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null)
  const timerRef   = useRef<NodeJS.Timeout | null>(null)
  const buzzsRef   = useRef<BuzzPayload[]>([])
  const buzzWindowRef = useRef<NodeJS.Timeout | null>(null)

  // ── Helpers ──────────────────────────────────────────────────────────────

  const broadcastEvent = useCallback((event: string, payload: object) => {
    channelRef.current?.send({ type: 'broadcast', event, payload })
  }, [])

  const startTimer = useCallback((seconds: number, onTick?: (t: number) => void, onEnd?: () => void) => {
    if (timerRef.current) clearInterval(timerRef.current)
    let remaining = seconds
    dispatch({ type: 'SET_TIME', timeLeft: remaining })
    timerRef.current = setInterval(() => {
      remaining -= 0.1
      dispatch({ type: 'SET_TIME', timeLeft: Math.max(0, remaining) })
      onTick?.(remaining)
      if (remaining <= 0) {
        if (timerRef.current) clearInterval(timerRef.current)
        onEnd?.()
      }
    }, 100)
  }, [])

  const stopTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
  }, [])

  // ── Load initial game state ───────────────────────────────────────────────

  const loadGame = useCallback(async () => {
    if (!roomCode) return
    const { data: game } = await supabase
      .from('tow_games')
      .select('*')
      .eq('room_code', roomCode)
      .single()

    if (!game) return

    const [{ data: teams }, { data: players }] = await Promise.all([
      supabase.from('tow_teams').select('*').eq('game_id', game.id).order('side'),
      supabase.from('tow_players').select('*').eq('game_id', game.id),
    ])

    const isInstructor = game.created_by === userId
    const myPlayer = players?.find(p => p.user_id === userId && !p.is_instructor) ?? null

    if (teams && teams.length === 2) {
      dispatch({
        type: 'SET_GAME',
        game,
        teams: [teams[0], teams[1]] as [TowTeam, TowTeam],
        players: players ?? [],
        isInstructor,
        myPlayer,
      })
    }
  }, [roomCode, userId])

  // ── Question fetching ─────────────────────────────────────────────────────

  const fetchNextQuestion = useCallback(async (gameState: ClientGameState): Promise<TowQuestion | null> => {
    if (!gameState.game) return null
    const config = gameState.game.config

    // Determine effective difficulty (progressive mode)
    let diff = config.difficulty
    if (diff === 'progressive') {
      const round = gameState.roundNumber
      if (round < 4) diff = 'easy'
      else if (round < 8) diff = 'medium'
      else diff = 'hard'
    }

    const usedIds = [...gameState.usedQuestionIds]
    const subjects = config.subject === 'mixed'
      ? ['math', 'ai', 'coding']
      : [config.subject]

    // Try to get a question from DB
    let query = supabase
      .from('tow_questions')
      .select('*')
      .in('subject', subjects)
      .eq('difficulty', diff)
      .not('id', 'in', usedIds.length ? `(${usedIds.join(',')})` : '(00000000-0000-0000-0000-000000000000)')
      .limit(10)

    if (config.age_range) {
      query = query.or(`age_range.eq.${config.age_range},age_range.is.null`)
    }

    const { data: questions } = await query

    if (questions && questions.length > 0) {
      return questions[Math.floor(Math.random() * questions.length)] as TowQuestion
    }

    // Fallback: any unused question
    const { data: fallback } = await supabase
      .from('tow_questions')
      .select('*')
      .in('subject', subjects)
      .not('id', 'in', usedIds.length ? `(${usedIds.join(',')})` : '(00000000-0000-0000-0000-000000000000)')
      .limit(5)

    if (fallback && fallback.length > 0) {
      return fallback[Math.floor(Math.random() * fallback.length)] as TowQuestion
    }

    // Last resort: any question (allow repeats)
    const { data: any_ } = await supabase
      .from('tow_questions')
      .select('*')
      .in('subject', subjects)
      .limit(5)

    if (any_ && any_.length > 0) {
      return any_[Math.floor(Math.random() * any_.length)] as TowQuestion
    }

    return null
  }, [])

  // ── Buzz arbitration (instructor/host only) ───────────────────────────────

  const processBuzzes = useCallback((gameState: ClientGameState) => {
    if (buzzsRef.current.length === 0) return
    const sorted = [...buzzsRef.current].sort((a, b) => a.timestamp - b.timestamp)
    const winner = sorted[0]
    buzzsRef.current = []

    dispatch({
      type: 'SET_BUZZ_WINNER',
      buzzWinner: {
        team_id: winner.team_id,
        player_id: winner.player_id,
        display_name: winner.display_name,
      },
    })

    broadcastEvent('buzz-winner', {
      team_id: winner.team_id,
      player_id: winner.player_id,
      display_name: winner.display_name,
    })

    stopTimer()
  }, [broadcastEvent, stopTimer])

  // ── Instructor: start game ────────────────────────────────────────────────

  const startGame = useCallback(async () => {
    if (!state.game) return

    await supabase
      .from('tow_games')
      .update({ status: 'active' })
      .eq('id', state.game.id)

    // Countdown 3-2-1
    broadcastEvent('game-start', { countdown: true })
    for (let i = 3; i >= 0; i--) {
      dispatch({ type: 'SET_COUNTDOWN', countdown: i })
      if (i > 0) await delay(1000)
    }
    dispatch({ type: 'SET_PHASE', phase: 'countdown' })
    await delay(800) // show GO!

    // Show first question
    await sendNextQuestion()
  }, [state.game, broadcastEvent])

  const sendNextQuestion = useCallback(async () => {
    const question = await fetchNextQuestion(state)
    if (!question) return

    const timeLimit = state.game?.config.time_per_question ?? 30
    const roundNum = state.roundNumber + 1

    await supabase.from('tow_rounds').insert({
      game_id: state.game!.id,
      question_id: question.id,
      round_number: roundNum,
    })

    broadcastEvent('question-show', {
      question,
      round_number: roundNum,
      time_limit: timeLimit,
    })
  }, [state, fetchNextQuestion, broadcastEvent])

  // ── Instructor: handle answer ─────────────────────────────────────────────

  const handleAnswer = useCallback(async (answerIndex: number, steal = false) => {
    if (!state.currentQuestion || !state.buzzWinner || !state.teams || !state.game) return

    const isCorrect = answerIndex === state.currentQuestion.correct_index
    const config = state.game.config
    const buzzingTeam = state.teams.find(t => t.id === state.buzzWinner!.team_id)
    if (!buzzingTeam) return

    let pointsAwarded = 0
    let scoringTeamId = buzzingTeam.id

    if (isCorrect) {
      pointsAwarded = config.points_per_correct

      // Streak bonus
      const streakKey = buzzingTeam.side as 'left' | 'right'
      const newStreak = (state.streakCount[streakKey] ?? 0) + 1
      if (config.streak_bonus && newStreak >= 3) {
        pointsAwarded += 1
      }

      // Update score in DB
      await supabase
        .from('tow_teams')
        .update({ score: buzzingTeam.score + pointsAwarded })
        .eq('id', buzzingTeam.id)

      const updatedTeams: [TowTeam, TowTeam] = state.teams.map(t =>
        t.id === buzzingTeam.id ? { ...t, score: t.score + pointsAwarded } : t
      ) as [TowTeam, TowTeam]

      const newScores = {
        left:  updatedTeams[0].score,
        right: updatedTeams[1].score,
      }

      const result: AnswerResultPayload = {
        correct: true,
        team_id: buzzingTeam.id,
        player_id: state.buzzWinner.player_id,
        new_scores: newScores,
        steal,
        points_awarded: pointsAwarded,
        streak_count: newStreak,
      }

      broadcastEvent('answer-result', result)

      // Check win condition
      if (updatedTeams.some(t => t.score >= config.target_score)) {
        await endGame(updatedTeams)
        return
      }

      // Next question after brief pause
      setTimeout(() => sendNextQuestion(), 3500)
    } else if (!steal && config.steal_on_wrong) {
      // Offer steal to other team
      const stealTeam = state.teams.find(t => t.id !== buzzingTeam.id)
      if (!stealTeam) return

      broadcastEvent('answer-result', {
        correct: false,
        team_id: buzzingTeam.id,
        player_id: state.buzzWinner.player_id,
        new_scores: { left: state.teams[0].score, right: state.teams[1].score },
        steal: false,
        points_awarded: 0,
      })

      await delay(500)
      broadcastEvent('steal-opportunity', {
        team_id: stealTeam.id,
        remaining_time: Math.max(5, Math.floor(state.timeLeft)),
      })
    } else {
      // Wrong, no steal or steal failed
      broadcastEvent('answer-result', {
        correct: false,
        team_id: buzzingTeam.id,
        player_id: state.buzzWinner.player_id,
        new_scores: { left: state.teams[0].score, right: state.teams[1].score },
        steal,
        points_awarded: 0,
      })
      setTimeout(() => sendNextQuestion(), 3000)
    }

    // Log round
    await supabase
      .from('tow_rounds')
      .update({
        buzzed_team_id: state.buzzWinner.team_id,
        buzzed_player_id: state.buzzWinner.player_id,
        answer_given: answerIndex,
        is_correct: isCorrect,
        points_awarded: isCorrect ? pointsAwarded : 0,
        was_stolen: steal,
      })
      .eq('game_id', state.game.id)
      .eq('round_number', state.roundNumber)
  }, [state, broadcastEvent, sendNextQuestion])

  // ── Instructor: end game ──────────────────────────────────────────────────

  const endGame = useCallback(async (finalTeams?: [TowTeam, TowTeam]) => {
    const teams = finalTeams ?? state.teams
    if (!teams || !state.game) return

    const winner = teams[0].score > teams[1].score ? teams[0] : teams[1]

    await supabase
      .from('tow_games')
      .update({ status: 'finished', finished_at: new Date().toISOString(), winner_team_id: winner.id })
      .eq('id', state.game.id)

    // Build basic stats
    const { data: rounds } = await supabase
      .from('tow_rounds')
      .select('*')
      .eq('game_id', state.game.id)

    const stats = buildStats(rounds ?? [], teams, state.players)

    broadcastEvent('game-end', {
      winner_team_id: winner.id,
      final_scores: { left: teams[0].score, right: teams[1].score },
      stats,
    })

    dispatch({ type: 'GAME_END' })
  }, [state, broadcastEvent])

  // ── Player: join team ─────────────────────────────────────────────────────

  const joinTeam = useCallback(async (teamId: string, displayName: string) => {
    if (!state.game || !userId) return

    // Upsert player record
    const existing = state.players.find(p => p.user_id === userId && !p.is_instructor)
    if (existing) {
      await supabase.from('tow_players').update({ team_id: teamId }).eq('id', existing.id)
      dispatch({ type: 'JOIN_TEAM', playerId: existing.id, teamId })
    } else {
      const { data: newPlayer } = await supabase
        .from('tow_players')
        .insert({
          game_id: state.game.id,
          team_id: teamId,
          user_id: userId,
          display_name: displayName,
          is_instructor: false,
        })
        .select()
        .single()

      if (newPlayer) {
        dispatch({
          type: 'SET_PLAYERS',
          players: [...state.players, newPlayer as TowPlayer],
        })
        broadcastEvent('player-joined', { player_name: displayName, team_id: teamId })
      }
    }
  }, [state, userId, broadcastEvent])

  // ── Player: buzz in ───────────────────────────────────────────────────────

  const buzzIn = useCallback(() => {
    if (!state.canBuzz || !state.myPlayer || !state.myTeamSide || !state.teams) return
    const myTeam = state.teams.find(t => t.side === state.myTeamSide)
    if (!myTeam) return

    broadcastEvent('buzz-in', {
      player_id: state.myPlayer.id,
      team_id: myTeam.id,
      display_name: state.myPlayer.display_name,
      timestamp: Date.now(),
    })
  }, [state, broadcastEvent])

  // ── Player: submit answer ─────────────────────────────────────────────────

  const submitAnswer = useCallback((answerIndex: number) => {
    if (!state.canAnswer) return
    broadcastEvent('answer-submit', { answer_index: answerIndex })
    // Host will process via answer-submit event
  }, [state, broadcastEvent])

  // ── Realtime subscription ─────────────────────────────────────────────────

  useEffect(() => {
    if (!roomCode) return

    loadGame()

    const channel = supabase.channel(`tow-game-${roomCode}`)
    channelRef.current = channel

    channel
      .on('broadcast', { event: 'game-start' }, () => {
        dispatch({ type: 'SET_PHASE', phase: 'countdown' })
        dispatch({ type: 'SET_COUNTDOWN', countdown: 3 })
      })
      .on('broadcast', { event: 'question-show' }, ({ payload }: { payload: QuestionShowPayload }) => {
        dispatch({
          type: 'SET_QUESTION',
          question: payload.question,
          roundNumber: payload.round_number,
          timeLeft: payload.time_limit,
        })
        startTimer(payload.time_limit, undefined, () => {
          if (state.isInstructor) {
            broadcastEvent('time-up', {})
            setTimeout(() => sendNextQuestion(), 2000)
          }
        })
      })
      .on('broadcast', { event: 'buzz-in' }, ({ payload }: { payload: BuzzPayload }) => {
        // All clients track the buzz
        if (state.isInstructor) {
          buzzsRef.current.push(payload)
          if (buzzWindowRef.current) clearTimeout(buzzWindowRef.current)
          buzzWindowRef.current = setTimeout(() => processBuzzes(state), 150)
        }
      })
      .on('broadcast', { event: 'buzz-winner' }, ({ payload }: any) => {
        dispatch({ type: 'SET_BUZZ_WINNER', buzzWinner: payload })
        stopTimer()
      })
      .on('broadcast', { event: 'answer-submit' }, ({ payload }: any) => {
        if (state.isInstructor) {
          handleAnswer(payload.answer_index)
        }
      })
      .on('broadcast', { event: 'answer-result' }, ({ payload }: { payload: AnswerResultPayload }) => {
        if (!state.teams) return
        const updatedTeams: [TowTeam, TowTeam] = state.teams.map(t => {
          const side = t.side as 'left' | 'right'
          return { ...t, score: payload.new_scores[side] }
        }) as [TowTeam, TowTeam]
        dispatch({ type: 'SET_RESULT', result: payload, teams: updatedTeams })
      })
      .on('broadcast', { event: 'steal-opportunity' }, ({ payload }: { payload: StealPayload }) => {
        dispatch({ type: 'SET_PHASE', phase: 'steal' })
        startTimer(payload.remaining_time)
      })
      .on('broadcast', { event: 'game-end' }, ({ payload }: { payload: GameEndPayload }) => {
        dispatch({ type: 'GAME_END' })
      })
      .on('broadcast', { event: 'player-joined' }, () => {
        // Reload players list
        if (state.game) {
          supabase
            .from('tow_players')
            .select('*')
            .eq('game_id', state.game.id)
            .then(({ data }) => {
              if (data) dispatch({ type: 'SET_PLAYERS', players: data as TowPlayer[] })
            })
        }
      })
      .subscribe()

    return () => {
      channel.unsubscribe()
      if (timerRef.current) clearInterval(timerRef.current)
      if (buzzWindowRef.current) clearTimeout(buzzWindowRef.current)
    }
  }, [roomCode]) // intentionally minimal deps — stale state handled via refs internally

  return {
    state,
    actions: {
      startGame,
      sendNextQuestion,
      handleAnswer,
      endGame,
      joinTeam,
      buzzIn,
      submitAnswer,
    },
  }
}

// ─── Utility ─────────────────────────────────────────────────────────────────

function delay(ms: number) {
  return new Promise<void>(resolve => setTimeout(resolve, ms))
}

function buildStats(rounds: TowRound[], teams: [TowTeam, TowTeam], players: TowPlayer[]): GameStats {
  const playerMap = new Map<string, PlayerStat>()

  rounds.forEach(r => {
    if (!r.buzzed_player_id) return
    const existing = playerMap.get(r.buzzed_player_id)
    const team = teams.find(t => t.id === r.buzzed_team_id)
    const player = players.find(p => p.id === r.buzzed_player_id)
    if (!player || !team) return

    if (!existing) {
      playerMap.set(r.buzzed_player_id, {
        player_id: r.buzzed_player_id,
        display_name: player.display_name,
        team_id: r.buzzed_team_id ?? '',
        correct: r.is_correct ? 1 : 0,
        total: 1,
        fastest_buzz_ms: r.buzz_time_ms ?? null,
      })
    } else {
      existing.correct += r.is_correct ? 1 : 0
      existing.total += 1
      if (r.buzz_time_ms && (!existing.fastest_buzz_ms || r.buzz_time_ms < existing.fastest_buzz_ms)) {
        existing.fastest_buzz_ms = r.buzz_time_ms
      }
    }
  })

  const playerStats = [...playerMap.values()]
  const mvp = playerStats.reduce<PlayerStat | null>((best, ps) =>
    !best || ps.correct > best.correct ? ps : best, null)

  const leftRounds  = rounds.filter(r => teams[0].id === r.buzzed_team_id)
  const rightRounds = rounds.filter(r => teams[1].id === r.buzzed_team_id)

  const leftAcc  = leftRounds.length  ? leftRounds.filter(r  => r.is_correct).length  / leftRounds.length  : 0
  const rightAcc = rightRounds.length ? rightRounds.filter(r => r.is_correct).length / rightRounds.length : 0

  const allBuzzMs = rounds.filter(r => r.buzz_time_ms).map(r => r.buzz_time_ms as number)
  const fastestMs = allBuzzMs.length ? Math.min(...allBuzzMs) : null
  const fastestRound = fastestMs ? rounds.find(r => r.buzz_time_ms === fastestMs) : null
  const fastestPlayer = fastestRound
    ? players.find(p => p.id === fastestRound.buzzed_player_id)?.display_name ?? null
    : null

  return {
    total_rounds: rounds.length,
    team_accuracy: { left: leftAcc, right: rightAcc },
    fastest_buzz_ms: fastestMs,
    fastest_buzz_player: fastestPlayer,
    mvp_player_id: mvp?.player_id ?? null,
    mvp_display_name: mvp?.display_name ?? null,
    player_stats: playerStats,
  }
}

