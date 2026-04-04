'use client'

import { use, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/lib/supabase/auth'
import { supabase } from '@/lib/supabase/client'
import { useSoundEffects } from '@/hooks/useSoundEffects'

import TugOfWarScene from '@/components/tug-of-war/TugOfWarScene'
import QuestionCard from '@/components/tug-of-war/QuestionCard'
import BuzzButton from '@/components/tug-of-war/BuzzButton'
import GameTimer from '@/components/tug-of-war/GameTimer'
import Scoreboard from '@/components/tug-of-war/Scoreboard'
import CountdownOverlay from '@/components/tug-of-war/CountdownOverlay'
import StreakBanner from '@/components/tug-of-war/StreakBanner'
import StealBanner from '@/components/tug-of-war/StealBanner'
import MuteToggle from '@/components/tug-of-war/MuteToggle'

import {
  TowGame, TowTeam, TowPlayer, TowQuestion,
  AnswerResultPayload, GameEndPayload, GameStats,
  TEAM_COLORS,
} from '@/types/tug-of-war'
import { Pause, Play as PlayIcon } from 'lucide-react'

type GamePhase = 'loading' | 'lobby' | 'countdown' | 'question' | 'answering' | 'steal' | 'result' | 'between' | 'finished'

export default function PlayPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params)
  const router = useRouter()
  const { user } = useAuth()
  const { sounds, muted, setMuted } = useSoundEffects()

  // ── State ─────────────────────────────────────────────────────────────────
  const [game, setGame]               = useState<TowGame | null>(null)
  const [teams, setTeams]             = useState<[TowTeam, TowTeam] | null>(null)
  const [players, setPlayers]         = useState<TowPlayer[]>([])
  const [phase, setPhase]             = useState<GamePhase>('loading')
  const [countdown, setCountdown]     = useState<number | null>(null)
  const [question, setQuestion]       = useState<TowQuestion | null>(null)
  const [roundNum, setRoundNum]       = useState(0)
  const [timeLeft, setTimeLeft]       = useState(30)
  const [totalTime, setTotalTime]     = useState(30)
  const [buzzWinner, setBuzzWinner]   = useState<{ team_id: string; player_id: string; display_name: string } | null>(null)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [correctAnswer, setCorrectAnswer]   = useState<number | null>(null)
  const [lastResult, setLastResult]   = useState<AnswerResultPayload | null>(null)
  const [streakCount, setStreakCount] = useState({ left: 0, right: 0 })
  const [showStreak, setShowStreak]   = useState(false)
  const [showSteal, setShowSteal]     = useState(false)
  const [stealTeamId, setStealTeamId] = useState<string | null>(null)
  const [screenShake, setScreenShake] = useState(false)
  const [gameEndPayload, setGameEndPayload] = useState<GameEndPayload | null>(null)
  const [paused, setPaused]           = useState(false)
  const [usedIds]                     = useState(new Set<string>())

  const timerRef    = useRef<NodeJS.Timeout | null>(null)
  const channelRef  = useRef<ReturnType<typeof supabase.channel> | null>(null)
  const buzzsRef    = useRef<{ player_id: string; team_id: string; display_name: string; timestamp: number }[]>([])
  const buzzWindowRef = useRef<NodeJS.Timeout | null>(null)

  const [isInstructor, setIsInstructor] = useState(false)
  const [guestPlayerId, setGuestPlayerId] = useState<string | null>(null)
  useEffect(() => {
    setIsInstructor(!!localStorage.getItem('instructorToken'))
    setGuestPlayerId(localStorage.getItem('guestPlayerId'))
  }, [])
  const myPlayer = players.find(p =>
    !p.is_instructor &&
    (user ? p.user_id === user.id : p.id === guestPlayerId)
  ) ?? null
  const myTeam = myPlayer?.team_id && teams ? teams.find(t => t.id === myPlayer.team_id) ?? null : null
  const canBuzz = phase === 'question' && !isInstructor && !!myTeam && !buzzWinner
  const canAnswer = phase === 'answering' && !!myTeam && buzzWinner?.team_id === myTeam.id

  // ── Helpers ──────────────────────────────────────────────────────────────

  const broadcast = (event: string, payload: object) => {
    channelRef.current?.send({ type: 'broadcast', event, payload })
  }

  const startTimer = (seconds: number) => {
    if (timerRef.current) clearInterval(timerRef.current)
    setTotalTime(seconds)
    setTimeLeft(seconds)
    let rem = seconds
    timerRef.current = setInterval(() => {
      rem -= 0.1
      setTimeLeft(Math.max(0, rem))
      if (rem <= 0) {
        clearInterval(timerRef.current!)
        if (isInstructor && (phase === 'question' || phase === 'steal')) {
          handleTimeUp()
        }
      }
    }, 100)
  }

  const stopTimer = () => { if (timerRef.current) clearInterval(timerRef.current) }

  const triggerShake = () => {
    setScreenShake(true)
    setTimeout(() => setScreenShake(false), 500)
  }

  // ── Initial load ──────────────────────────────────────────────────────────

  useEffect(() => {
    const load = async () => {
      const { data: g } = await supabase.from('tow_games').select('*').eq('room_code', code).single()
      if (!g) { router.push('/tug-of-war'); return }
      setGame(g as TowGame)

      const [{ data: t }, { data: pl }] = await Promise.all([
        supabase.from('tow_teams').select('*').eq('game_id', g.id).order('side'),
        supabase.from('tow_players').select('*').eq('game_id', g.id),
      ])
      if (t && t.length === 2) setTeams([t[0], t[1]] as [TowTeam, TowTeam])
      if (pl) setPlayers(pl as TowPlayer[])
      setPhase('lobby')
    }
    load()
  }, [code])

  // ── Realtime ──────────────────────────────────────────────────────────────

  useEffect(() => {
    if (!game) return

    const channel = supabase.channel(`tow-game-${code}`)
    channelRef.current = channel

    channel
      .on('broadcast', { event: 'game-start' }, () => {
        // Run countdown
        let n = 3
        setPhase('countdown')
        setCountdown(n)
        sounds.tick(n)
        const iv = setInterval(() => {
          n--
          if (n > 0) {
            setCountdown(n)
            sounds.tick(n)
          } else {
            setCountdown(0) // GO!
            sounds.go()
            clearInterval(iv)
            setTimeout(() => { setCountdown(null); setPhase('lobby') }, 1200)
          }
        }, 1000)
      })
      .on('broadcast', { event: 'question-show' }, ({ payload }: any) => {
        const q = payload.question as TowQuestion
        setQuestion(q)
        setRoundNum(payload.round_number)
        setBuzzWinner(null)
        setSelectedAnswer(null)
        setCorrectAnswer(null)
        setLastResult(null)
        setShowSteal(false)
        setPhase('question')
        usedIds.add(q.id)
        startTimer(payload.time_limit)
      })
      .on('broadcast', { event: 'buzz-in' }, ({ payload }: any) => {
        sounds.buzzIn()
        if (isInstructor) {
          buzzsRef.current.push(payload)
          if (buzzWindowRef.current) clearTimeout(buzzWindowRef.current)
          buzzWindowRef.current = setTimeout(() => {
            if (buzzsRef.current.length === 0) return
            const sorted = [...buzzsRef.current].sort((a, b) => a.timestamp - b.timestamp)
            const winner = sorted[0]
            buzzsRef.current = []
            setBuzzWinner(winner)
            setPhase('answering')
            stopTimer()
            broadcast('buzz-winner', winner)
          }, 150)
        }
      })
      .on('broadcast', { event: 'buzz-winner' }, ({ payload }: any) => {
        setBuzzWinner(payload)
        setPhase('answering')
        stopTimer()
      })
      .on('broadcast', { event: 'answer-submit' }, ({ payload }: any) => {
        if (isInstructor) {
          processAnswer(payload.answer_index, false)
        }
      })
      .on('broadcast', { event: 'answer-result' }, ({ payload }: any) => {
        const result = payload as AnswerResultPayload
        setLastResult(result)
        setCorrectAnswer(question?.correct_index ?? null)
        setSelectedAnswer(result.correct ? (question?.correct_index ?? selectedAnswer) : selectedAnswer)

        if (result.correct) {
          sounds.correct()
          setPhase('result')
          // Update team scores
          setTeams(prev => {
            if (!prev) return prev
            return prev.map(t => ({
              ...t,
              score: t.side === 'left' ? result.new_scores.left : result.new_scores.right,
            })) as [TowTeam, TowTeam]
          })
          // Streak
          if (result.steal) {
            setShowSteal(true)
            setTimeout(() => setShowSteal(false), 2500)
          }
          if ((result.streak_count ?? 0) >= 3) {
            setShowStreak(true)
            sounds.streak()
            setTimeout(() => setShowStreak(false), 3000)
          }
          // Between rounds pause
          setTimeout(() => setPhase('between'), 2000)
        } else if (!result.steal) {
          sounds.wrong()
          triggerShake()
          setPhase('result')
          setTimeout(() => setPhase('between'), 2000)
        } else {
          sounds.wrong()
          triggerShake()
        }
      })
      .on('broadcast', { event: 'steal-opportunity' }, ({ payload }: any) => {
        sounds.steal()
        setStealTeamId(payload.team_id)
        setShowSteal(true)
        setPhase('steal')
        startTimer(payload.remaining_time)
        setTimeout(() => setShowSteal(false), 2000)
      })
      .on('broadcast', { event: 'time-up' }, () => {
        sounds.timeUp()
        setPhase('between')
      })
      .on('broadcast', { event: 'game-pause' }, () => setPaused(true))
      .on('broadcast', { event: 'game-resume' }, () => setPaused(false))
      .on('broadcast', { event: 'game-end' }, ({ payload }: any) => {
        setGameEndPayload(payload as GameEndPayload)
        setPhase('finished')
        sounds.victory()
        // Navigate to results
        setTimeout(() => router.push(`/tug-of-war/results/${code}`), 1000)
      })
      .subscribe()

    return () => {
      channel.unsubscribe()
      if (timerRef.current) clearInterval(timerRef.current)
      if (buzzWindowRef.current) clearTimeout(buzzWindowRef.current)
    }
  }, [game, isInstructor, question])

  // ── Game actions ──────────────────────────────────────────────────────────

  const processAnswer = async (answerIndex: number, isSteal: boolean) => {
    if (!question || !buzzWinner || !teams || !game) return
    const isCorrect = answerIndex === question.correct_index
    const buzzingTeam = teams.find(t => t.id === buzzWinner.team_id)
    if (!buzzingTeam) return

    let points = isCorrect ? (game.config.points_per_correct ?? 1) : 0
    const side = buzzingTeam.side as 'left' | 'right'
    const currentStreak = (streakCount[side] ?? 0) + (isCorrect ? 1 : 0)

    if (isCorrect && game.config.streak_bonus && currentStreak >= 3) points += 1

    if (isCorrect) {
      await supabase.from('tow_teams')
        .update({ score: buzzingTeam.score + points })
        .eq('id', buzzingTeam.id)
    }

    const newLeft  = side === 'left'  && isCorrect ? (teams[0].score + points) : teams[0].score
    const newRight = side === 'right' && isCorrect ? (teams[1].score + points) : teams[1].score

    const resultPayload: AnswerResultPayload = {
      correct: isCorrect,
      team_id: buzzingTeam.id,
      player_id: buzzWinner.player_id,
      new_scores: { left: newLeft, right: newRight },
      steal: isSteal,
      points_awarded: points,
      streak_count: isCorrect ? currentStreak : 0,
    }

    broadcast('answer-result', resultPayload)

    // Update streak state
    setStreakCount(prev => ({
      left:  side === 'left'  ? (isCorrect ? prev.left + 1 : 0)  : prev.left,
      right: side === 'right' ? (isCorrect ? prev.right + 1 : 0) : prev.right,
    }))

    // Log to DB
    await supabase.from('tow_rounds').upsert({
      game_id: game.id,
      question_id: question.id,
      round_number: roundNum,
      buzzed_team_id: buzzWinner.team_id,
      buzzed_player_id: buzzWinner.player_id,
      answer_given: answerIndex,
      is_correct: isCorrect,
      points_awarded: points,
      was_stolen: isSteal,
    })

    // Check win or offer steal
    if (isCorrect) {
      if (newLeft >= (game.config.target_score) || newRight >= (game.config.target_score)) {
        await finishGame({ left: newLeft, right: newRight })
      } else {
        setTimeout(() => sendNextQuestion(), 3500)
      }
    } else if (!isSteal && game.config.steal_on_wrong) {
      const stealTeam = teams.find(t => t.id !== buzzingTeam.id)
      if (stealTeam) {
        setTimeout(() => {
          broadcast('steal-opportunity', { team_id: stealTeam.id, remaining_time: Math.max(5, Math.floor(timeLeft)) })
        }, 1000)
      }
    } else {
      setTimeout(() => sendNextQuestion(), 3000)
    }
  }

  const sendNextQuestion = async () => {
    if (!game || !teams) return
    const config = game.config
    const subjects = config.subject === 'mixed' ? ['math', 'ai', 'coding'] : [config.subject]
    const usedArr = [...usedIds]

    let diff = config.difficulty as string
    if (diff === 'progressive') {
      if (roundNum < 4) diff = 'easy'
      else if (roundNum < 8) diff = 'medium'
      else diff = 'hard'
    }

    let q = await supabase
      .from('tow_questions')
      .select('*')
      .in('subject', subjects)
      .eq('difficulty', diff)
      .not('id', 'in', usedArr.length ? `(${usedArr.join(',')})` : '(00000000-0000-0000-0000-000000000000)')
      .limit(10)

    let qs = q.data

    if (!qs || qs.length === 0) {
      const fallback = await supabase.from('tow_questions').select('*').in('subject', subjects).limit(10)
      qs = fallback.data
    }

    if (!qs || qs.length === 0) return

    const nextQ = qs[Math.floor(Math.random() * qs.length)] as TowQuestion
    broadcast('question-show', {
      question: nextQ,
      round_number: roundNum + 1,
      time_limit: config.time_per_question,
    })
  }

  const handleTimeUp = () => {
    sounds.timeUp()
    broadcast('time-up', {})
    setTimeout(() => sendNextQuestion(), 2500)
  }

  const finishGame = async (finalScores: { left: number; right: number }) => {
    if (!game || !teams) return
    const winner = finalScores.left >= (game.config.target_score)
      ? teams[0] : teams[1]

    await supabase.from('tow_games').update({
      status: 'finished',
      finished_at: new Date().toISOString(),
      winner_team_id: winner.id,
    }).eq('id', game.id)

    const payload: GameEndPayload = {
      winner_team_id: winner.id,
      final_scores: finalScores,
      stats: { total_rounds: roundNum, team_accuracy: { left: 0, right: 0 }, fastest_buzz_ms: null, fastest_buzz_player: null, mvp_player_id: null, mvp_display_name: null, player_stats: [] },
    }
    broadcast('game-end', payload)
  }

  const handleBuzzIn = () => {
    if (!myPlayer || !myTeam || !canBuzz) return
    if (navigator.vibrate) navigator.vibrate(100)
    sounds.buzzIn()
    broadcast('buzz-in', {
      player_id: myPlayer.id,
      team_id: myTeam.id,
      display_name: myPlayer.display_name,
      timestamp: Date.now(),
    })
  }

  const handleAnswerSelect = (index: number) => {
    if (!canAnswer && !(isInstructor && phase === 'steal')) return
    setSelectedAnswer(index)
    if (isInstructor) {
      processAnswer(index, phase === 'steal')
    } else {
      broadcast('answer-submit', { answer_index: index })
    }
  }

  const togglePause = () => {
    if (!isInstructor) return
    if (paused) {
      setPaused(false)
      broadcast('game-resume', {})
    } else {
      setPaused(true)
      broadcast('game-pause', {})
    }
  }

  // ── Avatar states ─────────────────────────────────────────────────────────

  const getAvatarState = (side: 'left' | 'right') => {
    if (phase === 'result' && lastResult) {
      const scoringTeam = teams?.find(t => t.id === lastResult.team_id)
      if (scoringTeam?.side === side && lastResult.correct) return 'scoring'
      if (scoringTeam?.side !== side && lastResult.correct) return 'stumble'
    }
    return 'pulling'
  }

  // ── Countdown display ─────────────────────────────────────────────────────

  const countdownDisplay = countdown === null ? null : countdown === 0 ? 'GO!' : countdown

  if (phase === 'loading' || !game || !teams) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#07090f' }}>
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500" />
      </div>
    )
  }

  const leftTeam  = teams[0]
  const rightTeam = teams[1]
  const buzzingTeam = buzzWinner ? teams.find(t => t.id === buzzWinner.team_id) ?? null : null
  const stealTeam   = stealTeamId ? teams.find(t => t.id === stealTeamId) ?? null : null
  const streakTeam  = streakCount.left >= 3 ? leftTeam : streakCount.right >= 3 ? rightTeam : null

  return (
    <motion.div
      animate={screenShake ? { x: [-8, 8, -6, 6, -3, 3, 0] } : {}}
      transition={{ duration: 0.4 }}
      className="min-h-screen flex flex-col"
      style={{ background: 'linear-gradient(180deg, #07090f 0%, #1e1b4b 100%)' }}
    >
      {/* Overlays */}
      <CountdownOverlay value={countdownDisplay} />
      <StreakBanner
        visible={showStreak}
        count={Math.max(streakCount.left, streakCount.right)}
        teamName={streakTeam?.name}
      />
      <StealBanner
        visible={showSteal}
        stealingTeamName={stealTeam?.name}
        stolen={lastResult?.steal && lastResult.correct}
      />

      {/* Header controls */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <div className="text-white/50 text-xs font-bold uppercase tracking-widest">
          Round {roundNum}
        </div>
        <div className="flex items-center gap-2">
          <MuteToggle muted={muted} onToggle={() => setMuted(m => !m)} />
          {isInstructor && (
            <button
              onClick={togglePause}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              {paused ? <PlayIcon className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>

      {/* ── INSTRUCTOR / PROJECTOR VIEW ─────────────────────────────────── */}
      {isInstructor ? (
        <div className="flex-1 flex flex-col p-4 gap-4 overflow-auto">
          {/* Tug of War scene (top 40%) */}
          <div className="flex-shrink-0">
            <TugOfWarScene
              leftTeam={leftTeam}
              rightTeam={rightTeam}
              targetScore={game.config.target_score}
              leftState={getAvatarState('left')}
              rightState={getAvatarState('right')}
            />
          </div>

          {/* Timer */}
          {(phase === 'question' || phase === 'answering' || phase === 'steal') && (
            <GameTimer timeLeft={timeLeft} totalTime={totalTime} />
          )}

          {/* Buzz winner announcement */}
          {buzzWinner && (
            <div className="text-center py-2">
              <span className="text-white/50 text-sm">Buzzed in: </span>
              <span className="text-white font-black text-lg">{buzzWinner.display_name}</span>
              {buzzingTeam && (
                <span className={`ml-2 text-sm font-bold ${TEAM_COLORS[buzzingTeam.color]?.text ?? ''}`}>
                  ({buzzingTeam.name})
                </span>
              )}
            </div>
          )}

          {/* Question */}
          {question && (
            <QuestionCard
              question={question}
              onAnswer={isInstructor ? handleAnswerSelect : undefined}
              selectedIndex={selectedAnswer}
              correctIndex={correctAnswer}
              disabled={phase === 'question' || phase === 'between' || phase === 'result'}
              showHint={isInstructor}
              roundNumber={roundNum}
            />
          )}

          {/* No question yet — show scoreboard */}
          {!question && (
            <div className="flex-1 flex items-center justify-center">
              <Scoreboard
                leftTeam={leftTeam}
                rightTeam={rightTeam}
                targetScore={game.config.target_score}
                roundNumber={roundNum}
              />
            </div>
          )}

          {/* Instructor: manual next question button if stuck */}
          {isInstructor && phase === 'between' && (
            <button
              onClick={sendNextQuestion}
              className="py-3 rounded-2xl text-white font-bold bg-blue-600 hover:bg-blue-500 transition-colors"
            >
              Next Question →
            </button>
          )}
        </div>
      ) : (
        /* ── STUDENT / PHONE VIEW ─────────────────────────────────────────── */
        <div className="flex-1 flex flex-col">
          {/* Compact scene */}
          <div className="px-3 pt-3">
            <TugOfWarScene
              leftTeam={leftTeam}
              rightTeam={rightTeam}
              targetScore={game.config.target_score}
              leftState={getAvatarState('left')}
              rightState={getAvatarState('right')}
              compact
            />
          </div>

          {/* Timer */}
          {(phase === 'question' || phase === 'answering' || phase === 'steal') && (
            <div className="px-4 py-2">
              <GameTimer timeLeft={timeLeft} totalTime={totalTime} />
            </div>
          )}

          {/* Question text */}
          {question && (phase === 'question' || phase === 'answering' || phase === 'steal' || phase === 'result') && (
            <div className="px-4 py-2">
              <p className="text-white text-lg font-bold leading-snug">
                {question.question_text}
              </p>
            </div>
          )}

          {/* Buzz button (when in question phase) */}
          {phase === 'question' && (
            <div className="flex-1 flex items-center justify-center py-6">
              <BuzzButton
                onBuzz={handleBuzzIn}
                disabled={!canBuzz}
                buzzed={!!buzzWinner}
                buzzedByMe={buzzWinner?.player_id === myPlayer?.id}
                buzzedTeamName={buzzingTeam?.name}
                teamColor={TEAM_COLORS[myTeam?.color ?? 'blue']?.glow}
              />
            </div>
          )}

          {/* Answer options (when team buzzes in) */}
          {(phase === 'answering' || phase === 'steal') && question && (
            <div className="flex-1 px-4 py-4">
              {buzzWinner && !canAnswer && (
                <p className="text-center text-white/50 text-sm mb-4">
                  {buzzingTeam?.name} is answering…
                </p>
              )}
              {canAnswer && (
                <p className="text-center text-white font-bold text-base mb-4">
                  Pick your answer!
                </p>
              )}
              <QuestionCard
                question={question}
                onAnswer={canAnswer ? handleAnswerSelect : undefined}
                selectedIndex={selectedAnswer}
                correctIndex={correctAnswer}
                disabled={!canAnswer}
                roundNumber={roundNum}
              />
            </div>
          )}

          {/* Result / between */}
          {(phase === 'result' || phase === 'between') && (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                {lastResult?.correct ? (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-5xl mb-3"
                  >
                    🎉
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-5xl mb-3"
                  >
                    ❌
                  </motion.div>
                )}
                <p className="text-white font-black text-xl">
                  {lastResult?.correct
                    ? `+${lastResult.points_awarded} point${lastResult.points_awarded !== 1 ? 's' : ''}`
                    : 'No points'}
                </p>
                <p className="text-white/50 text-sm mt-1">Next question coming up…</p>
              </div>
            </div>
          )}

          {/* Waiting / lobby */}
          {(phase === 'lobby' || !question) && (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center space-y-2">
                <motion.div
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="text-4xl"
                >
                  ⏳
                </motion.div>
                <p className="text-white/50 text-sm">Waiting for instructor…</p>
              </div>
            </div>
          )}
        </div>
      )}
    </motion.div>
  )
}
