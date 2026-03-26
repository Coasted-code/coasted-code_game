'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  Users, Trophy, ArrowRight, RotateCcw, CheckCircle,
  XCircle, Timer, Zap, Star, ChevronRight, Shield, Swords
} from 'lucide-react'

// ─── Puzzle bank ─────────────────────────────────────────────────────────────
const PUZZLES = [
  {
    id: 1,
    title: 'Check If Even',
    concept: 'Conditionals',
    steps: [
      'Start with a number',
      'Divide the number by 2',
      'Check if the remainder is 0',
      'If yes → the number is even',
      'If no → the number is odd',
      'Output the result',
    ],
  },
  {
    id: 2,
    title: 'Find the Biggest',
    concept: 'Comparisons',
    steps: [
      'Start with three numbers: A, B, C',
      'Compare A and B',
      'Store the larger one as "biggest"',
      'Compare "biggest" with C',
      'Update "biggest" if C is larger',
      'Output "biggest"',
    ],
  },
  {
    id: 3,
    title: 'Make a Sandwich',
    concept: 'Sequencing',
    steps: [
      'Get two slices of bread',
      'Spread butter on one slice',
      'Add your favourite filling',
      'Place the second slice on top',
      'Cut the sandwich in half',
      'Enjoy your sandwich',
    ],
  },
  {
    id: 4,
    title: 'Count Down from 10',
    concept: 'Loops',
    steps: [
      'Set counter to 10',
      'Check if counter is greater than 0',
      'If yes → print the counter',
      'Subtract 1 from the counter',
      'Go back to the check step',
      'If no → print "Blast off!"',
    ],
  },
  {
    id: 5,
    title: 'Login Check',
    concept: 'Logic',
    steps: [
      'Ask user to enter username',
      'Ask user to enter password',
      'Check if username matches stored data',
      'Check if password matches stored data',
      'If both match → grant access',
      'If either fails → show error message',
    ],
  },
  {
    id: 6,
    title: 'Add Up a List',
    concept: 'Loops & Variables',
    steps: [
      'Start with a list of numbers',
      'Set total to 0',
      'Pick the first number in the list',
      'Add that number to total',
      'Move to the next number',
      'Repeat until list is empty, then output total',
    ],
  },
  {
    id: 7,
    title: 'Traffic Light Logic',
    concept: 'Conditionals',
    steps: [
      'Read the current traffic light colour',
      'If colour is red → stop the car',
      'If colour is amber → get ready',
      'If colour is green → go',
      'Wait for the light to change',
      'Repeat the check from the start',
    ],
  },
  {
    id: 8,
    title: 'Sort Two Numbers',
    concept: 'Sorting',
    steps: [
      'Read two numbers: X and Y',
      'Compare X and Y',
      'If X is smaller → print X then Y',
      'If Y is smaller → print Y then X',
      'If they are equal → print "same"',
      'End program',
    ],
  },
]

// ─── Helpers ─────────────────────────────────────────────────────────────────
const ROUNDS = 5
const ROUND_TIME = 45 // seconds per turn

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function pickPuzzles(n: number) {
  const pool = shuffle(PUZZLES)
  const picks: typeof PUZZLES = []
  for (let i = 0; i < n; i++) picks.push(pool[i % pool.length])
  return picks
}

// ─── Types ────────────────────────────────────────────────────────────────────
type Screen =
  | 'setup'
  | 'round-intro'
  | 'playing'
  | 'round-result'
  | 'final'

interface RoundResult {
  round: number
  puzzle: string
  teamA: { correct: boolean; timeMs: number | null }
  teamB: { correct: boolean; timeMs: number | null }
  winner: 'A' | 'B' | 'draw'
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function TeamChallengePage() {
  const router = useRouter()

  const [screen, setScreen] = useState<Screen>('setup')
  const [teamAName, setTeamAName] = useState('Team Alpha')
  const [teamBName, setTeamBName] = useState('Team Beta')

  const [roundPuzzles]   = useState(() => pickPuzzles(ROUNDS))
  const [round, setRound]           = useState(0)       // 0-indexed
  const [turn, setTurn]             = useState<'A' | 'B'>('A') // which team is currently playing
  const [results, setResults]       = useState<RoundResult[]>([])

  // Per-turn play state
  const [scrambled, setScrambled]   = useState<string[]>([])
  const [arranged, setArranged]     = useState<string[]>([])
  const [timeLeft, setTimeLeft]     = useState(ROUND_TIME)
  const [startTime, setStartTime]   = useState(0)

  // Temp storage for Team A's result before Team B plays
  const [teamATime, setTeamATime]   = useState<number | null>(null)
  const [teamACorrect, setTeamACorrect] = useState(false)

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const puzzle = roundPuzzles[round]

  // ── Timer ────────────────────────────────────────────────────────────────
  const stopTimer = useCallback(() => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
  }, [])

  const startTimer = useCallback(() => {
    stopTimer()
    setTimeLeft(ROUND_TIME)
    setStartTime(Date.now())
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { stopTimer(); return 0 }
        return t - 1
      })
    }, 1000)
  }, [stopTimer])

  useEffect(() => () => stopTimer(), [stopTimer])

  // Auto-submit on timeout
  useEffect(() => {
    if (screen === 'playing' && timeLeft === 0) handleSubmit()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, screen])

  // ── Start a turn ─────────────────────────────────────────────────────────
  const startTurn = useCallback(() => {
    const puz = roundPuzzles[round]
    setScrambled(shuffle(puz.steps))
    setArranged([])
    setScreen('playing')
    startTimer()
  }, [round, roundPuzzles, startTimer])

  // ── Select / deselect a step ─────────────────────────────────────────────
  const handleStepClick = (step: string, fromList: 'scrambled' | 'arranged') => {
    if (fromList === 'scrambled') {
      setScrambled(s => s.filter(x => x !== step))
      setArranged(a => [...a, step])
    } else {
      setArranged(a => a.filter(x => x !== step))
      setScrambled(s => [...s, step])
    }
  }

  // ── Submit answer ─────────────────────────────────────────────────────────
  const handleSubmit = useCallback(() => {
    stopTimer()
    const elapsed = Date.now() - startTime
    const correct = arranged.join('|') === puzzle.steps.join('|')

    if (turn === 'A') {
      setTeamATime(elapsed)
      setTeamACorrect(correct)
      // Now team B plays same puzzle
      setTurn('B')
      setScreen('round-intro')
    } else {
      // Both teams done — record result
      const bTime   = elapsed
      const bCorrect = correct

      let winner: 'A' | 'B' | 'draw' = 'draw'
      if (teamACorrect && !bCorrect) winner = 'A'
      else if (!teamACorrect && bCorrect) winner = 'B'
      else if (teamACorrect && bCorrect) {
        winner = (teamATime ?? Infinity) <= bTime ? 'A' : 'B'
      }

      setResults(r => [...r, {
        round: round + 1,
        puzzle: puzzle.title,
        teamA: { correct: teamACorrect, timeMs: teamATime },
        teamB: { correct: bCorrect, timeMs: bTime },
        winner,
      }])

      setScreen('round-result')
    }
  }, [stopTimer, startTime, arranged, puzzle, turn, teamACorrect, teamATime, round])

  // ── Next round / finish ───────────────────────────────────────────────────
  const nextRound = () => {
    const next = round + 1
    if (next >= ROUNDS) {
      setScreen('final')
    } else {
      setRound(next)
      setTurn('A')
      setScreen('round-intro')
    }
  }

  // ── Score totals ─────────────────────────────────────────────────────────
  const scoreA = results.filter(r => r.winner === 'A').length
  const scoreB = results.filter(r => r.winner === 'B').length

  const teamName = (t: 'A' | 'B') => (t === 'A' ? teamAName : teamBName)

  const latestResult = results[results.length - 1]

  // ─── SETUP SCREEN ────────────────────────────────────────────────────────
  if (screen === 'setup') return (
    <PageShell>
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-md fade-in">
          <div className="text-center mb-10">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-emerald-500/25">
              <Swords className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">Code Relay</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xs mx-auto">
              Two teams. Five rounds. Arrange the algorithm steps faster than your rivals.
            </p>
          </div>

          <div className="bg-white dark:bg-white/4 border border-slate-200 dark:border-white/8 rounded-3xl p-7 space-y-5">
            <TeamInput
              label="Team 1 Name"
              value={teamAName}
              onChange={setTeamAName}
              color="emerald"
            />
            <div className="relative flex items-center justify-center">
              <div className="absolute inset-x-0 border-t border-dashed border-slate-200 dark:border-white/10" />
              <span className="relative bg-white dark:bg-[#0d1525] px-3 text-xs font-bold text-slate-400 uppercase tracking-widest">vs</span>
            </div>
            <TeamInput
              label="Team 2 Name"
              value={teamBName}
              onChange={setTeamBName}
              color="purple"
            />

            <button
              onClick={() => { setTurn('A'); setScreen('round-intro') }}
              disabled={!teamAName.trim() || !teamBName.trim()}
              className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 disabled:opacity-40 text-white font-bold rounded-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 mt-2"
            >
              Start Game
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <HowToPlay />

          <button
            onClick={() => router.back()}
            className="w-full mt-4 py-2 text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors text-center"
          >
            ← Back to games
          </button>
        </div>
      </div>
    </PageShell>
  )

  // ─── ROUND INTRO SCREEN ──────────────────────────────────────────────────
  if (screen === 'round-intro') return (
    <PageShell>
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-sm text-center fade-in">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
            Round {round + 1} of {ROUNDS}
          </p>
          <div className={`w-20 h-20 rounded-3xl bg-gradient-to-br ${turn === 'A' ? 'from-emerald-500 to-teal-600' : 'from-purple-500 to-pink-600'} flex items-center justify-center mx-auto mb-5 shadow-xl`}>
            <Shield className="w-9 h-9 text-white" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-1">
            {teamName(turn)}'s Turn
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-2">
            {turn === 'B'
              ? `Pass the device to ${teamBName}`
              : 'Get ready to arrange the algorithm steps!'}
          </p>
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-white/6 text-slate-600 dark:text-slate-300 text-xs font-semibold mb-8">
            <Timer className="w-3.5 h-3.5" />
            {ROUND_TIME}s to solve
          </div>

          {turn === 'B' && (
            <div className="bg-slate-50 dark:bg-white/4 border border-slate-200 dark:border-white/8 rounded-2xl p-4 mb-8 text-sm text-slate-500 dark:text-slate-400">
              {teamAName} has already had their go — no peeking at their time!
            </div>
          )}

          <button
            onClick={startTurn}
            className={`w-full py-4 bg-gradient-to-r ${turn === 'A' ? 'from-emerald-500 to-teal-600 shadow-emerald-500/20' : 'from-purple-500 to-pink-600 shadow-purple-500/20'} text-white font-bold rounded-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg`}
          >
            I'm Ready — Start Timer
            <Zap className="w-4 h-4" />
          </button>
        </div>
      </div>
    </PageShell>
  )

  // ─── PLAYING SCREEN ──────────────────────────────────────────────────────
  if (screen === 'playing') {
    const timerPct = (timeLeft / ROUND_TIME) * 100
    const timerDanger = timeLeft <= 10
    const allArranged = arranged.length === puzzle.steps.length

    return (
      <PageShell>
        <div className="min-h-screen flex flex-col p-5 max-w-2xl mx-auto">

          {/* Top bar */}
          <div className="flex items-center justify-between mb-5 fade-in">
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Round {round + 1} / {ROUNDS}</p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{teamName(turn)}</p>
            </div>
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm transition-colors ${timerDanger ? 'bg-red-500/15 text-red-500' : 'bg-slate-100 dark:bg-white/6 text-slate-600 dark:text-slate-300'}`}>
              <Timer className="w-4 h-4" />
              {timeLeft}s
            </div>
          </div>

          {/* Timer bar */}
          <div className="w-full h-1.5 bg-slate-100 dark:bg-white/8 rounded-full mb-6 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ${timerDanger ? 'bg-red-500' : 'bg-emerald-500'}`}
              style={{ width: `${timerPct}%` }}
            />
          </div>

          {/* Puzzle card */}
          <div className="bg-white dark:bg-white/4 border border-slate-200 dark:border-white/8 rounded-3xl p-6 mb-5 fade-in">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 bg-slate-100 dark:bg-white/6 px-2 py-0.5 rounded-full">{puzzle.concept}</span>
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {puzzle.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Tap the steps <strong>in the correct order</strong> to build the algorithm.
            </p>
          </div>

          {/* Arranged steps */}
          <div className="mb-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Your arrangement</p>
            <div className="space-y-2 min-h-[56px]">
              {arranged.length === 0 && (
                <div className="border-2 border-dashed border-slate-200 dark:border-white/8 rounded-2xl py-4 text-center text-xs text-slate-400">
                  Tap a step below to place it here
                </div>
              )}
              {arranged.map((step, idx) => (
                <StepPill
                  key={step}
                  step={step}
                  index={idx + 1}
                  variant="arranged"
                  onClick={() => handleStepClick(step, 'arranged')}
                />
              ))}
            </div>
          </div>

          {/* Scrambled pool */}
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Available steps</p>
            <div className="space-y-2">
              {scrambled.length === 0 && (
                <p className="text-xs text-slate-400 text-center py-2">All steps placed!</p>
              )}
              {scrambled.map(step => (
                <StepPill
                  key={step}
                  step={step}
                  variant="pool"
                  onClick={() => handleStepClick(step, 'scrambled')}
                />
              ))}
            </div>
          </div>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={!allArranged}
            className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 disabled:opacity-30 text-white font-bold rounded-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 mt-auto"
          >
            {allArranged ? 'Submit Answer' : `Place all ${puzzle.steps.length - arranged.length} remaining steps`}
            {allArranged && <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
      </PageShell>
    )
  }

  // ─── ROUND RESULT SCREEN ─────────────────────────────────────────────────
  if (screen === 'round-result' && latestResult) {
    const winnerName = latestResult.winner === 'draw' ? null : teamName(latestResult.winner)

    return (
      <PageShell>
        <div className="min-h-screen flex items-center justify-center p-6">
          <div className="w-full max-w-sm fade-in">
            {/* Heading */}
            <div className="text-center mb-7">
              {latestResult.winner === 'draw' ? (
                <>
                  <div className="w-16 h-16 rounded-3xl bg-slate-200 dark:bg-white/10 flex items-center justify-center mx-auto mb-4">
                    <Star className="w-8 h-8 text-yellow-400 fill-yellow-400" />
                  </div>
                  <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">It's a Draw!</h2>
                  <p className="text-slate-500 text-sm">Both teams earn a point this round.</p>
                </>
              ) : (
                <>
                  <div className={`w-16 h-16 rounded-3xl bg-gradient-to-br ${latestResult.winner === 'A' ? 'from-emerald-500 to-teal-600 shadow-emerald-500/30' : 'from-purple-500 to-pink-600 shadow-purple-500/30'} flex items-center justify-center mx-auto mb-4 shadow-xl`}>
                    <Trophy className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">{winnerName} wins!</h2>
                  <p className="text-slate-500 text-sm">Round {latestResult.round} complete</p>
                </>
              )}
            </div>

            {/* Team cards */}
            <div className="space-y-3 mb-7">
              <TeamResultCard
                name={teamAName}
                correct={latestResult.teamA.correct}
                timeMs={latestResult.teamA.timeMs}
                winner={latestResult.winner === 'A'}
                color="emerald"
              />
              <TeamResultCard
                name={teamBName}
                correct={latestResult.teamB.correct}
                timeMs={latestResult.teamB.timeMs}
                winner={latestResult.winner === 'B'}
                color="purple"
              />
            </div>

            {/* Running scores */}
            <div className="bg-white dark:bg-white/4 border border-slate-200 dark:border-white/8 rounded-2xl p-4 mb-6">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Score after round {latestResult.round}</p>
              <div className="flex items-center gap-3">
                <ScoreBar name={teamAName} score={scoreA} total={ROUNDS} color="emerald" />
                <span className="text-slate-300 dark:text-white/20 font-bold text-lg">:</span>
                <ScoreBar name={teamBName} score={scoreB} total={ROUNDS} color="purple" />
              </div>
            </div>

            <button
              onClick={nextRound}
              className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold rounded-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
            >
              {round + 1 >= ROUNDS ? 'See Final Results' : `Round ${round + 2} →`}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </PageShell>
    )
  }

  // ─── FINAL SCREEN ────────────────────────────────────────────────────────
  if (screen === 'final') {
    const overallWinner = scoreA > scoreB ? teamAName : scoreB > scoreA ? teamBName : null

    return (
      <PageShell>
        <FinalConfetti />
        <div className="min-h-screen flex items-center justify-center p-6">
          <div className="w-full max-w-sm fade-in">
            {/* Trophy */}
            <div className="text-center mb-8">
              <div className={`w-20 h-20 rounded-3xl bg-gradient-to-br ${scoreA !== scoreB ? (scoreA > scoreB ? 'from-emerald-500 to-teal-600' : 'from-purple-500 to-pink-600') : 'from-yellow-400 to-orange-500'} flex items-center justify-center mx-auto mb-5 shadow-xl`}>
                <Trophy className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-1">
                {overallWinner ? `${overallWinner} wins!` : "It's a Tie!"}
              </h1>
              <p className="text-slate-500 text-sm">
                {overallWinner
                  ? `Congratulations to ${overallWinner} on winning Code Relay!`
                  : 'Both teams played brilliantly — well done!'}
              </p>
            </div>

            {/* Final score */}
            <div className="bg-white dark:bg-white/4 border border-slate-200 dark:border-white/8 rounded-3xl p-6 mb-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 text-center">Final Score</p>
              <div className="flex items-center justify-center gap-6">
                <div className="text-center">
                  <p className="text-4xl font-black text-emerald-500">{scoreA}</p>
                  <p className="text-xs font-semibold text-slate-500 mt-1 max-w-[80px] truncate">{teamAName}</p>
                </div>
                <div className="text-2xl font-black text-slate-300 dark:text-white/20">–</div>
                <div className="text-center">
                  <p className="text-4xl font-black text-purple-500">{scoreB}</p>
                  <p className="text-xs font-semibold text-slate-500 mt-1 max-w-[80px] truncate">{teamBName}</p>
                </div>
              </div>
            </div>

            {/* Round breakdown */}
            <div className="bg-white dark:bg-white/4 border border-slate-200 dark:border-white/8 rounded-2xl p-4 mb-6">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Round by Round</p>
              <div className="space-y-2">
                {results.map(r => (
                  <div key={r.round} className="flex items-center justify-between text-sm">
                    <span className="text-slate-500 dark:text-slate-400 text-xs">R{r.round} — {r.puzzle}</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      r.winner === 'draw'
                        ? 'bg-slate-100 dark:bg-white/8 text-slate-500'
                        : r.winner === 'A'
                        ? 'bg-emerald-500/15 text-emerald-500'
                        : 'bg-purple-500/15 text-purple-500'
                    }`}>
                      {r.winner === 'draw' ? 'Draw' : teamName(r.winner)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <button
                onClick={() => window.location.reload()}
                className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold rounded-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
              >
                <RotateCcw className="w-4 h-4" />
                Play Again
              </button>
              <button
                onClick={() => router.push('/student/games')}
                className="w-full py-3 text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors text-center"
              >
                Back to Game Arena
              </button>
            </div>
          </div>
        </div>
      </PageShell>
    )
  }

  return null
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-white">
      <style>{`
        @keyframes fadeIn { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes confettiFall {
          0%  { transform: translateY(-20px) rotate(0deg);   opacity: 1 }
          100%{ transform: translateY(110vh) rotate(720deg); opacity: 0 }
        }
        .fade-in { animation: fadeIn 0.4s cubic-bezier(0.22,1,0.36,1) both }
        .confetti-piece { animation: confettiFall linear forwards }
      `}</style>
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-emerald-500/5 blur-[120px]" />
        <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full bg-purple-500/5 blur-[120px]" />
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  )
}

function StepPill({
  step, index, variant, onClick
}: {
  step: string
  index?: number
  variant: 'pool' | 'arranged'
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-4 py-3 rounded-2xl border text-sm font-medium transition-all active:scale-[0.98] flex items-center gap-3 ${
        variant === 'arranged'
          ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20 text-emerald-900 dark:text-emerald-100 hover:bg-emerald-100 dark:hover:bg-emerald-500/15'
          : 'bg-white dark:bg-white/4 border-slate-200 dark:border-white/8 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-white/15'
      }`}
    >
      {variant === 'arranged' && index !== undefined && (
        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-500 text-white text-xs font-bold flex items-center justify-center">
          {index}
        </span>
      )}
      <span className="flex-1">{step}</span>
      {variant === 'arranged' && (
        <span className="flex-shrink-0 text-xs text-emerald-500/60">tap to remove</span>
      )}
    </button>
  )
}

function TeamInput({
  label, value, onChange, color
}: {
  label: string
  value: string
  onChange: (v: string) => void
  color: 'emerald' | 'purple'
}) {
  return (
    <div>
      <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">{label}</label>
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        maxLength={20}
        className={`w-full px-4 py-3 rounded-2xl border-2 bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white font-semibold text-sm outline-none transition focus:border-${color}-500 dark:focus:border-${color}-400 border-slate-200 dark:border-white/10`}
      />
    </div>
  )
}

function TeamResultCard({
  name, correct, timeMs, winner, color
}: {
  name: string
  correct: boolean
  timeMs: number | null
  winner: boolean
  color: 'emerald' | 'purple'
}) {
  const seconds = timeMs ? (timeMs / 1000).toFixed(1) : null

  return (
    <div className={`flex items-center justify-between px-4 py-3 rounded-2xl border ${
      winner
        ? color === 'emerald'
          ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20'
          : 'bg-purple-50 dark:bg-purple-500/10 border-purple-200 dark:border-purple-500/20'
        : 'bg-white dark:bg-white/4 border-slate-200 dark:border-white/8'
    }`}>
      <div className="flex items-center gap-3">
        {correct
          ? <CheckCircle className="w-5 h-5 text-emerald-500" />
          : <XCircle className="w-5 h-5 text-red-400" />}
        <div>
          <p className="text-sm font-bold text-slate-900 dark:text-white">{name}</p>
          <p className="text-xs text-slate-400">{correct ? 'Correct' : 'Wrong order'}</p>
        </div>
      </div>
      <div className="text-right">
        {seconds && <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{seconds}s</p>}
        {winner && <p className={`text-xs font-bold ${color === 'emerald' ? 'text-emerald-500' : 'text-purple-500'}`}>+1 point</p>}
      </div>
    </div>
  )
}

function ScoreBar({
  name, score, total, color
}: {
  name: string
  score: number
  total: number
  color: 'emerald' | 'purple'
}) {
  return (
    <div className="flex-1 text-center">
      <p className={`text-2xl font-black ${color === 'emerald' ? 'text-emerald-500' : 'text-purple-500'}`}>{score}</p>
      <p className="text-[10px] font-semibold text-slate-400 truncate max-w-[80px] mx-auto">{name}</p>
    </div>
  )
}

function HowToPlay() {
  return (
    <div className="mt-5 bg-white dark:bg-white/3 border border-slate-200 dark:border-white/6 rounded-2xl p-4">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">How to play</p>
      <ol className="space-y-1.5">
        {[
          'Both teams take turns on the same device',
          'Arrange scrambled algorithm steps in the correct order',
          'Fastest correct answer wins the round',
          'Most round wins after 5 rounds takes the game',
        ].map((rule, i) => (
          <li key={i} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span className="flex-shrink-0 w-4 h-4 rounded-full bg-slate-100 dark:bg-white/8 text-slate-500 dark:text-slate-400 text-[10px] font-bold flex items-center justify-center mt-0.5">{i + 1}</span>
            {rule}
          </li>
        ))}
      </ol>
    </div>
  )
}

function FinalConfetti() {
  const pieces = Array.from({ length: 30 })
  const colours = ['#10b981','#8b5cf6','#f59e0b','#3b82f6','#ec4899','#14b8a6']

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-50">
      {pieces.map((_, i) => (
        <div
          key={i}
          className="confetti-piece absolute w-2.5 h-2.5 rounded-sm"
          style={{
            left: `${Math.random() * 100}%`,
            top: `-${Math.random() * 20 + 10}px`,
            background: colours[i % colours.length],
            animationDuration: `${1.8 + Math.random() * 2.5}s`,
            animationDelay: `${Math.random() * 1.5}s`,
            transform: `rotate(${Math.random() * 180}deg)`,
          }}
        />
      ))}
    </div>
  )
}
