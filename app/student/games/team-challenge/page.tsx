'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/browser-client'
import {
  Users, Trophy, RotateCcw, CheckCircle, XCircle,
  Timer, Zap, Swords, Crown, Copy, Check, UserPlus,
  Play, ArrowRight, Wifi
} from 'lucide-react'

// ─── Puzzle bank ──────────────────────────────────────────────────────────────
const PUZZLES = [
  {
    id: 0, title: 'Check If Even', concept: 'Conditionals',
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
    id: 1, title: 'Find the Biggest', concept: 'Comparisons',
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
    id: 2, title: 'Make a Sandwich', concept: 'Sequencing',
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
    id: 3, title: 'Count Down from 10', concept: 'Loops',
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
    id: 4, title: 'Login Check', concept: 'Logic',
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
    id: 5, title: 'Add Up a List', concept: 'Loops & Variables',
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
    id: 6, title: 'Traffic Light Logic', concept: 'Conditionals',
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
    id: 7, title: 'Sort Two Numbers', concept: 'Sorting',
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

const ROUNDS     = 5
const ROUND_TIME = 45

// ─── Helpers ──────────────────────────────────────────────────────────────────
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function genCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

function genId() { return Math.random().toString(36).slice(2, 10) }

function pickPuzzleIndices(seed: number): number[] {
  const pool = Array.from({ length: PUZZLES.length }, (_, i) => i)
  let s = seed
  for (let i = pool.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) & 0xffffffff
    const j = Math.abs(s) % (i + 1)
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, ROUNDS)
}

// ─── Types ────────────────────────────────────────────────────────────────────
type Screen = 'home' | 'lobby' | 'countdown' | 'playing' | 'round-result' | 'final'
type Team   = 'A' | 'B'

interface Player {
  id: string; name: string; team: Team; isHost: boolean
}
interface AnswerRecord {
  playerId: string; name: string; team: Team; correct: boolean; timeMs: number
}
interface RoundResult {
  round: number; puzzle: string
  teamA: { correct: boolean; bestMs: number | null; by: string | null }
  teamB: { correct: boolean; bestMs: number | null; by: string | null }
  winner: 'A' | 'B' | 'draw'
}

type Msg =
  | { type: 'JOIN';        id: string; name: string; team: Team }
  | { type: 'PLAYER_LIST'; players: Player[]; teamAName: string; teamBName: string }
  | { type: 'GAME_START';  seed: number }
  | { type: 'COUNTDOWN';   n: number }
  | { type: 'ROUND_START'; round: number }
  | { type: 'ANSWER';      id: string; name: string; team: Team; correct: boolean; timeMs: number }
  | { type: 'ROUND_END';   result: RoundResult; scoreA: number; scoreB: number }
  | { type: 'GAME_END';    scoreA: number; scoreB: number; results: RoundResult[] }

// ─── Component ────────────────────────────────────────────────────────────────
export default function TeamChallengePage() {
  const router   = useRouter()
  const supabase = createClient()
  const myId     = useRef(genId()).current

  const [screen,      setScreen]      = useState<Screen>('home')
  const [isHost,      setIsHost]      = useState(false)
  const [roomCode,    setRoomCode]    = useState('')
  const [copied,      setCopied]      = useState(false)
  const [error,       setError]       = useState('')

  // Setup inputs
  const [joinCode,    setJoinCode]    = useState('')
  const [playerName,  setPlayerName]  = useState('')
  const [myTeam,      setMyTeam]      = useState<Team>('A')
  const [teamAName,   setTeamAName]   = useState('Team Alpha')
  const [teamBName,   setTeamBName]   = useState('Team Beta')

  // Lobby & game state
  const [players,       setPlayers]       = useState<Player[]>([])
  const [round,         setRound]         = useState(0)
  const [puzzleIndices, setPuzzleIndices] = useState<number[]>([])
  const [scrambled,     setScrambled]     = useState<string[]>([])
  const [arranged,      setArranged]      = useState<string[]>([])
  const [timeLeft,      setTimeLeft]      = useState(ROUND_TIME)
  const [hasSubmitted,  setHasSubmitted]  = useState(false)
  const [roundAnswers,  setRoundAnswers]  = useState<AnswerRecord[]>([])
  const [results,       setResults]       = useState<RoundResult[]>([])
  const [scoreA,        setScoreA]        = useState(0)
  const [scoreB,        setScoreB]        = useState(0)
  const [countdown,     setCountdown]     = useState(3)

  // Refs
  const channelRef   = useRef<ReturnType<typeof supabase.channel> | null>(null)
  const timerRef     = useRef<ReturnType<typeof setInterval> | null>(null)
  const startTimeRef = useRef(0)
  const answersRef   = useRef<AnswerRecord[]>([])
  const scoreARef    = useRef(0)
  const scoreBRef    = useRef(0)
  const puzzleIdxRef = useRef<number[]>([])
  const roundRef     = useRef(0)
  const teamARef     = useRef(teamAName)
  const teamBRef     = useRef(teamBName)
  const resultsRef   = useRef<RoundResult[]>([])

  useEffect(() => { answersRef.current  = roundAnswers },  [roundAnswers])
  useEffect(() => { scoreARef.current   = scoreA },        [scoreA])
  useEffect(() => { scoreBRef.current   = scoreB },        [scoreB])
  useEffect(() => { puzzleIdxRef.current = puzzleIndices }, [puzzleIndices])
  useEffect(() => { roundRef.current    = round },         [round])
  useEffect(() => { teamARef.current    = teamAName },     [teamAName])
  useEffect(() => { teamBRef.current    = teamBName },     [teamBName])
  useEffect(() => { resultsRef.current  = results },       [results])

  // Cleanup
  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current)
    channelRef.current?.unsubscribe()
  }, [])

  // ── Broadcast ────────────────────────────────────────────────────────────
  const send = useCallback((msg: Msg) => {
    channelRef.current?.send({ type: 'broadcast', event: 'msg', payload: msg })
  }, [])

  // ── Compute round result ──────────────────────────────────────────────────
  const computeResult = useCallback((rnd: number, pIdx: number, answers: AnswerRecord[]): RoundResult => {
    const aOk = answers.filter(a => a.team === 'A' && a.correct)
    const bOk = answers.filter(a => a.team === 'B' && a.correct)
    const bestA = aOk.length ? aOk.reduce((b, a) => a.timeMs < b.timeMs ? a : b) : null
    const bestB = bOk.length ? bOk.reduce((b, a) => a.timeMs < b.timeMs ? a : b) : null
    let winner: 'A' | 'B' | 'draw' = 'draw'
    if (bestA && !bestB) winner = 'A'
    else if (!bestA && bestB) winner = 'B'
    else if (bestA && bestB) winner = bestA.timeMs <= bestB.timeMs ? 'A' : 'B'
    return {
      round: rnd + 1,
      puzzle: PUZZLES[pIdx]?.title ?? '',
      teamA: { correct: !!bestA, bestMs: bestA?.timeMs ?? null, by: bestA?.name ?? null },
      teamB: { correct: !!bestB, bestMs: bestB?.timeMs ?? null, by: bestB?.name ?? null },
      winner,
    }
  }, [])

  // ── Host: end round ───────────────────────────────────────────────────────
  const endRound = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    const rnd  = roundRef.current
    const pIdx = puzzleIdxRef.current[rnd]
    const result = computeResult(rnd, pIdx, answersRef.current)
    const newA = scoreARef.current + (result.winner === 'A' ? 1 : 0)
    const newB = scoreBRef.current + (result.winner === 'B' ? 1 : 0)
    setScoreA(newA); setScoreB(newB)
    scoreARef.current = newA; scoreBRef.current = newB
    const newResults = [...resultsRef.current, result]
    setResults(newResults); resultsRef.current = newResults
    send({ type: 'ROUND_END', result, scoreA: newA, scoreB: newB })
    setScreen('round-result')
  }, [computeResult, send])

  // ── Host: run countdown then start round ──────────────────────────────────
  const runRound = useCallback((rndIdx: number, pIndices: number[]) => {
    setRound(rndIdx); roundRef.current = rndIdx
    setRoundAnswers([]); answersRef.current = []
    setHasSubmitted(false)
    const puz = PUZZLES[pIndices[rndIdx]]
    setScrambled(shuffle(puz.steps))
    setArranged([])

    let c = 3
    setCountdown(c); setScreen('countdown')
    send({ type: 'COUNTDOWN', n: c })

    const cdInt = setInterval(() => {
      c--
      if (c <= 0) {
        clearInterval(cdInt)
        send({ type: 'ROUND_START', round: rndIdx })
        setScreen('playing')
        setTimeLeft(ROUND_TIME)
        startTimeRef.current = Date.now()
        timerRef.current = setInterval(() => {
          setTimeLeft(t => {
            if (t <= 1) { endRound(); return 0 }
            return t - 1
          })
        }, 1000)
      } else {
        setCountdown(c)
        send({ type: 'COUNTDOWN', n: c })
      }
    }, 1000)
  }, [endRound, send])

  // ── Message handler ───────────────────────────────────────────────────────
  const handleMsg = useCallback((msg: Msg, hostMode: boolean) => {
    switch (msg.type) {
      case 'JOIN': {
        if (!hostMode) break
        setPlayers(prev => {
          if (prev.find(p => p.id === msg.id)) return prev
          const updated = [...prev, { id: msg.id, name: msg.name, team: msg.team, isHost: false }]
          setTimeout(() => send({
            type: 'PLAYER_LIST', players: updated,
            teamAName: teamARef.current, teamBName: teamBRef.current,
          }), 100)
          return updated
        })
        break
      }
      case 'PLAYER_LIST': {
        if (hostMode) break
        setPlayers(msg.players)
        setTeamAName(msg.teamAName)
        setTeamBName(msg.teamBName)
        break
      }
      case 'GAME_START': {
        if (hostMode) break
        const idx = pickPuzzleIndices(msg.seed)
        setPuzzleIndices(idx); puzzleIdxRef.current = idx
        break
      }
      case 'COUNTDOWN': {
        if (hostMode) break
        setCountdown(msg.n); setScreen('countdown')
        break
      }
      case 'ROUND_START': {
        if (hostMode) break
        const pIdx = puzzleIdxRef.current[msg.round] ?? 0
        const puz  = PUZZLES[pIdx]
        setRound(msg.round); roundRef.current = msg.round
        setScrambled(shuffle(puz.steps))
        setArranged([]); setHasSubmitted(false)
        setTimeLeft(ROUND_TIME)
        startTimeRef.current = Date.now()
        setScreen('playing')
        timerRef.current = setInterval(() => {
          setTimeLeft(t => {
            if (t <= 1) { clearInterval(timerRef.current!); setHasSubmitted(true); return 0 }
            return t - 1
          })
        }, 1000)
        break
      }
      case 'ANSWER': {
        if (!hostMode) break
        setRoundAnswers(prev => {
          if (prev.find(a => a.playerId === msg.id)) return prev
          const updated = [...prev, { playerId: msg.id, name: msg.name, team: msg.team, correct: msg.correct, timeMs: msg.timeMs }]
          answersRef.current = updated
          return updated
        })
        break
      }
      case 'ROUND_END': {
        if (hostMode) break
        if (timerRef.current) clearInterval(timerRef.current)
        setResults(r => { const n = [...r, msg.result]; resultsRef.current = n; return n })
        setScoreA(msg.scoreA); setScoreB(msg.scoreB)
        scoreARef.current = msg.scoreA; scoreBRef.current = msg.scoreB
        setScreen('round-result')
        break
      }
      case 'GAME_END': {
        if (hostMode) break
        setScoreA(msg.scoreA); setScoreB(msg.scoreB)
        setResults(msg.results)
        setScreen('final')
        break
      }
    }
  }, [send])

  // ── Subscribe to channel ──────────────────────────────────────────────────
  const subscribe = useCallback((code: string, hostMode: boolean) => {
    const ch = supabase.channel(`relay:${code}`, {
      config: { broadcast: { self: false } },
    })
    ch.on('broadcast', { event: 'msg' }, ({ payload }) => {
      handleMsg(payload as Msg, hostMode)
    })
    ch.subscribe()
    channelRef.current = ch
  }, [supabase, handleMsg])

  // ── Create room ───────────────────────────────────────────────────────────
  const handleCreate = () => {
    if (!playerName.trim()) { setError('Enter your name'); return }
    const code = genCode()
    setRoomCode(code); setIsHost(true)
    setPlayers([{ id: myId, name: playerName.trim(), team: myTeam, isHost: true }])
    subscribe(code, true)
    setScreen('lobby')
  }

  // ── Join room ─────────────────────────────────────────────────────────────
  const handleJoin = () => {
    if (!playerName.trim()) { setError('Enter your name'); return }
    if (joinCode.trim().length < 4) { setError('Enter a valid room code'); return }
    const code = joinCode.trim().toUpperCase()
    setRoomCode(code); setIsHost(false)
    subscribe(code, false)
    setTimeout(() => send({ type: 'JOIN', id: myId, name: playerName.trim(), team: myTeam }), 600)
    setScreen('lobby')
  }

  // ── Host: start game ──────────────────────────────────────────────────────
  const handleStartGame = () => {
    const seed = Date.now()
    const idx  = pickPuzzleIndices(seed)
    setPuzzleIndices(idx); puzzleIdxRef.current = idx
    send({ type: 'GAME_START', seed })
    runRound(0, idx)
  }

  // ── Submit answer ─────────────────────────────────────────────────────────
  const handleSubmit = useCallback(() => {
    if (hasSubmitted) return
    if (timerRef.current) clearInterval(timerRef.current)
    const elapsed = Date.now() - startTimeRef.current
    const puz     = PUZZLES[puzzleIdxRef.current[roundRef.current]]
    const correct = arranged.join('|') === puz?.steps.join('|')
    setHasSubmitted(true)
    const rec: AnswerRecord = { playerId: myId, name: playerName, team: myTeam, correct, timeMs: elapsed }
    send({ type: 'ANSWER', id: myId, name: playerName, team: myTeam, correct, timeMs: elapsed })
    if (isHost) {
      setRoundAnswers(prev => {
        const updated = [...prev, rec]; answersRef.current = updated; return updated
      })
    }
  }, [hasSubmitted, arranged, myId, playerName, myTeam, isHost, send])

  // ── Host: next round / end game ───────────────────────────────────────────
  const handleNext = () => {
    const next = roundRef.current + 1
    if (next >= ROUNDS) {
      send({ type: 'GAME_END', scoreA: scoreARef.current, scoreB: scoreBRef.current, results: resultsRef.current })
      setScreen('final')
    } else {
      runRound(next, puzzleIdxRef.current)
    }
  }

  // ── Step interaction ──────────────────────────────────────────────────────
  const moveStep = (step: string, from: 'pool' | 'arranged') => {
    if (hasSubmitted) return
    if (from === 'pool') {
      setScrambled(s => s.filter(x => x !== step)); setArranged(a => [...a, step])
    } else {
      setArranged(a => a.filter(x => x !== step)); setScrambled(s => [...s, step])
    }
  }

  const copyCode = () => {
    navigator.clipboard.writeText(roomCode).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) })
  }

  const teamName  = (t: Team) => t === 'A' ? teamAName : teamBName
  const teamColor = (t: Team) => t === 'A'
    ? { from: '#059669', to: '#0891B2' }
    : { from: '#7C3AED', to: '#DB2777' }

  const puzzle       = PUZZLES[puzzleIndices[round]]
  const latestResult = results[results.length - 1]

  // ══════════════════════════════════════════════════════════════════════════
  // SCREENS
  // ══════════════════════════════════════════════════════════════════════════

  // ── HOME ──────────────────────────────────────────────────────────────────
  if (screen === 'home') return (
    <Shell>
      <div className="min-h-screen flex items-center justify-center p-5">
        <div className="w-full max-w-sm fade-in">

          <div className="text-center mb-7">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/25">
              <Swords className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Code Relay</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
              Join from your own device. Solve puzzles as a team.
            </p>
          </div>

          {/* Name + team */}
          <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-white/10 rounded-3xl p-5 mb-4 space-y-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">Your Name</label>
              <input
                value={playerName}
                onChange={e => { setPlayerName(e.target.value); setError('') }}
                placeholder="e.g. Kwame"
                className="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-700/50 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 font-semibold text-sm outline-none focus:border-emerald-500 dark:focus:border-emerald-400 transition"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">Join as</label>
              <div className="grid grid-cols-2 gap-2">
                {(['A', 'B'] as Team[]).map(t => {
                  const col    = teamColor(t)
                  const active = myTeam === t
                  return (
                    <button key={t} onClick={() => setMyTeam(t)}
                      className={`py-2.5 rounded-xl border-2 font-bold text-sm transition-all ${active ? 'text-white border-transparent' : 'bg-slate-50 dark:bg-slate-700/40 border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-white/20'}`}
                      style={active ? { background: `linear-gradient(135deg, ${col.from}, ${col.to})` } : {}}
                    >
                      Team {t}
                    </button>
                  )
                })}
              </div>
            </div>
            {error && <p className="text-xs text-red-500 text-center">{error}</p>}
          </div>

          {/* Create room */}
          <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-white/10 rounded-3xl p-5 mb-3">
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-3">Host a new game</p>
            <div className="grid grid-cols-2 gap-2 mb-3">
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 dark:text-slate-400 mb-1">Team A name</label>
                <input
                  value={teamAName}
                  onChange={e => setTeamAName(e.target.value)}
                  placeholder="Team Alpha"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-700/50 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 text-sm outline-none focus:border-emerald-400 transition"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 dark:text-slate-400 mb-1">Team B name</label>
                <input
                  value={teamBName}
                  onChange={e => setTeamBName(e.target.value)}
                  placeholder="Team Beta"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-700/50 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 text-sm outline-none focus:border-purple-400 transition"
                />
              </div>
            </div>
            <button onClick={handleCreate}
              className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-90 text-white font-bold rounded-2xl transition flex items-center justify-center gap-2">
              <Wifi className="w-4 h-4" /> Create Room
            </button>
          </div>

          {/* Join room */}
          <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-white/10 rounded-3xl p-5">
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-3">Join a game</p>
            <input
              value={joinCode}
              onChange={e => { setJoinCode(e.target.value.toUpperCase().slice(0, 6)); setError('') }}
              placeholder="Room code"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-700/50 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 text-sm font-mono font-bold tracking-widest mb-3 outline-none focus:border-blue-500 dark:focus:border-blue-400 transition"
            />
            <button onClick={handleJoin}
              className="w-full py-3 bg-gradient-to-r from-blue-500 to-indigo-600 hover:opacity-90 text-white font-bold rounded-2xl transition flex items-center justify-center gap-2">
              <UserPlus className="w-4 h-4" /> Join Room
            </button>
          </div>

          <button onClick={() => router.back()} className="w-full mt-4 py-2 text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition text-center">
            ← Back to games
          </button>
        </div>
      </div>
    </Shell>
  )

  // ── LOBBY ─────────────────────────────────────────────────────────────────
  if (screen === 'lobby') return (
    <Shell>
      <div className="min-h-screen flex items-center justify-center p-5">
        <div className="w-full max-w-sm fade-in">

          <div className="text-center mb-6">
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-2">Room Code</p>
            <div className="inline-flex items-center gap-3 mb-1">
              <span className="text-4xl font-black tracking-[0.2em] text-slate-900 dark:text-white font-mono">{roomCode}</span>
              <button onClick={copyCode} className="p-2 rounded-xl bg-slate-100 dark:bg-white/8 hover:bg-slate-200 dark:hover:bg-white/15 transition">
                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4 text-slate-400" />}
              </button>
            </div>
            <p className="text-xs text-slate-400">Share this code so teammates can join</p>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-5">
            {(['A', 'B'] as Team[]).map(t => {
              const col = teamColor(t)
              const tp  = players.filter(p => p.team === t)
              return (
                <div key={t} className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-white/10 rounded-2xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-2 h-2 rounded-full" style={{ background: col.from }} />
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">{teamName(t)}</p>
                  </div>
                  {tp.length === 0 && <p className="text-[10px] text-slate-400 italic">Waiting…</p>}
                  {tp.map(p => (
                    <div key={p.id} className="flex items-center gap-1.5 mb-1.5">
                      <div className="w-5 h-5 rounded-full text-[9px] font-black text-white flex items-center justify-center flex-shrink-0"
                        style={{ background: `linear-gradient(135deg, ${col.from}, ${col.to})` }}>
                        {p.name[0]?.toUpperCase()}
                      </div>
                      <span className="text-xs text-slate-700 dark:text-slate-200 font-medium truncate">{p.name}</span>
                      {p.isHost && <Crown className="w-3 h-3 text-yellow-400 flex-shrink-0" />}
                      {p.id === myId && <span className="text-[9px] text-slate-400 dark:text-slate-500">(you)</span>}
                    </div>
                  ))}
                </div>
              )
            })}
          </div>

          {isHost ? (
            <>
              <button onClick={handleStartGame} disabled={players.length < 2}
                className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-600 disabled:opacity-40 text-white font-bold rounded-2xl transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20">
                <Play className="w-4 h-4 fill-white" />
                {players.length < 2 ? 'Waiting for players…' : 'Start Game'}
              </button>
              <p className="text-xs text-slate-400 text-center mt-2">Need at least 2 players to start</p>
            </>
          ) : (
            <div className="flex items-center justify-center gap-2 text-sm text-slate-400 py-4">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Waiting for host to start…
            </div>
          )}
        </div>
      </div>
    </Shell>
  )

  // ── COUNTDOWN ─────────────────────────────────────────────────────────────
  if (screen === 'countdown') return (
    <Shell>
      <div className="min-h-screen flex flex-col items-center justify-center">
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">Round {round + 1} of {ROUNDS}</p>
        <div key={countdown} className="text-[9rem] font-black text-slate-900 dark:text-white leading-none"
          style={{ animation: 'countPop 0.4s cubic-bezier(0.34,1.56,0.64,1) both' }}>
          {countdown}
        </div>
        <p className="text-slate-400 text-sm mt-4">Get ready…</p>
        {puzzle && (
          <div className="mt-6 px-6 py-3 rounded-2xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-white/10 text-center">
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">{puzzle.concept}</p>
            <p className="font-bold text-slate-900 dark:text-white text-sm">{puzzle.title}</p>
          </div>
        )}
      </div>
    </Shell>
  )

  // ── PLAYING ───────────────────────────────────────────────────────────────
  if (screen === 'playing' && puzzle) {
    const timerPct    = (timeLeft / ROUND_TIME) * 100
    const timerDanger = timeLeft <= 10
    const allPlaced   = arranged.length === puzzle.steps.length

    return (
      <Shell>
        <div className="min-h-screen flex flex-col p-4 max-w-2xl mx-auto">

          <div className="flex items-center justify-between mb-3 fade-in">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Round {round + 1}/{ROUNDS}</p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{teamName(myTeam)}</p>
            </div>
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold text-sm ${timerDanger ? 'bg-red-500/15 text-red-500' : 'bg-slate-100 dark:bg-white/8 text-slate-600 dark:text-slate-300'}`}>
              <Timer className="w-3.5 h-3.5" />{timeLeft}s
            </div>
          </div>

          <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/8 mb-4 overflow-hidden">
            <div className={`h-full rounded-full transition-all duration-1000 ${timerDanger ? 'bg-red-500' : 'bg-emerald-500'}`} style={{ width: `${timerPct}%` }} />
          </div>

          <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-white/10 rounded-2xl px-5 py-3.5 mb-4 fade-in">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 bg-slate-100 dark:bg-white/8 px-2 py-0.5 rounded-full">{puzzle.concept}</span>
            <h2 className="font-extrabold text-slate-900 dark:text-white mt-1">{puzzle.title}</h2>
            <p className="text-[11px] text-slate-400 mt-0.5">Tap steps in the correct order</p>
          </div>

          {hasSubmitted ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3">
              <div className="w-14 h-14 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                <CheckCircle className="w-7 h-7 text-emerald-500" />
              </div>
              <p className="font-bold text-slate-900 dark:text-white">Answer submitted!</p>
              <p className="text-sm text-slate-400">Waiting for others…</p>
            </div>
          ) : (
            <>
              <div className="mb-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Your arrangement</p>
                {arranged.length === 0 ? (
                  <div className="border-2 border-dashed border-slate-200 dark:border-white/10 rounded-xl py-3 text-center text-xs text-slate-400">
                    Tap a step below to place it here
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {arranged.map((step, idx) => (
                      <button key={step} onClick={() => moveStep(step, 'arranged')}
                        className="w-full text-left px-3 py-2.5 rounded-xl border bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/25 text-emerald-900 dark:text-emerald-100 text-sm font-medium flex items-center gap-2.5 hover:opacity-80 transition">
                        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-emerald-500 text-white text-[10px] font-black flex items-center justify-center">{idx + 1}</span>
                        <span className="flex-1">{step}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="mb-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Available steps</p>
                <div className="space-y-1.5">
                  {scrambled.length === 0 && <p className="text-xs text-slate-400 text-center py-1">All steps placed!</p>}
                  {scrambled.map(step => (
                    <button key={step} onClick={() => moveStep(step, 'pool')}
                      className="w-full text-left px-3 py-2.5 rounded-xl border bg-white dark:bg-slate-800/50 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 text-sm font-medium hover:border-slate-300 dark:hover:border-white/20 transition">
                      {step}
                    </button>
                  ))}
                </div>
              </div>

              <button onClick={handleSubmit} disabled={!allPlaced}
                className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 disabled:opacity-30 text-white font-bold rounded-2xl transition flex items-center justify-center gap-2 mt-auto shadow-lg shadow-emerald-500/20">
                {allPlaced
                  ? <><span>Submit Answer</span><ArrowRight className="w-4 h-4" /></>
                  : <span>Place {puzzle.steps.length - arranged.length} more step{puzzle.steps.length - arranged.length !== 1 ? 's' : ''}</span>
                }
              </button>
            </>
          )}
        </div>
      </Shell>
    )
  }

  // ── ROUND RESULT ──────────────────────────────────────────────────────────
  if (screen === 'round-result' && latestResult) {
    const winnerTeam = latestResult.winner !== 'draw' ? latestResult.winner : null

    return (
      <Shell>
        <div className="min-h-screen flex items-center justify-center p-5">
          <div className="w-full max-w-sm fade-in">

            <div className="text-center mb-6">
              {winnerTeam ? (
                <>
                  <div className="w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-3 shadow-xl"
                    style={{ background: `linear-gradient(135deg, ${teamColor(winnerTeam).from}, ${teamColor(winnerTeam).to})` }}>
                    <Trophy className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">{teamName(winnerTeam)} wins!</h2>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">Round {latestResult.round} complete</p>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-white/8 flex items-center justify-center mx-auto mb-3">
                    <Zap className="w-8 h-8 text-yellow-400" />
                  </div>
                  <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Draw!</h2>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">Neither team got it right in time</p>
                </>
              )}
            </div>

            <div className="space-y-2.5 mb-5">
              {(['A', 'B'] as Team[]).map(t => {
                const d   = t === 'A' ? latestResult.teamA : latestResult.teamB
                const col = teamColor(t)
                const win = latestResult.winner === t
                return (
                  <div key={t} className={`flex items-center justify-between px-4 py-3 rounded-2xl border ${win ? 'border-transparent' : 'bg-white dark:bg-slate-800/40 border-slate-200 dark:border-white/10'}`}
                    style={win ? { background: `linear-gradient(135deg, ${col.from}20, ${col.to}20)`, borderColor: `${col.from}50` } : {}}>
                    <div className="flex items-center gap-3">
                      {d.correct ? <CheckCircle className="w-5 h-5 text-emerald-500" /> : <XCircle className="w-5 h-5 text-red-400" />}
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{teamName(t)}</p>
                        <p className="text-[10px] text-slate-400">{d.by ? `Best: ${d.by}` : 'No correct answer'}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      {d.bestMs != null && <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{(d.bestMs / 1000).toFixed(1)}s</p>}
                      {win && <p className="text-[10px] font-bold" style={{ color: col.from }}>+1 point</p>}
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-white/10 rounded-2xl p-4 mb-5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 text-center mb-3">Score after round {latestResult.round}</p>
              <div className="flex items-center justify-around">
                <div className="text-center">
                  <p className="text-3xl font-black text-emerald-500">{scoreA}</p>
                  <p className="text-[10px] text-slate-400 truncate max-w-[70px]">{teamAName}</p>
                </div>
                <div className="text-slate-300 dark:text-white/20 font-bold text-xl">–</div>
                <div className="text-center">
                  <p className="text-3xl font-black text-purple-500">{scoreB}</p>
                  <p className="text-[10px] text-slate-400 truncate max-w-[70px]">{teamBName}</p>
                </div>
              </div>
            </div>

            {isHost ? (
              <button onClick={handleNext}
                className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold rounded-2xl transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20">
                {round + 1 >= ROUNDS ? 'See Final Results' : `Start Round ${round + 2}`}
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="flex items-center justify-center gap-2 text-sm text-slate-400 py-3">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Waiting for host…
              </div>
            )}
          </div>
        </div>
      </Shell>
    )
  }

  // ── FINAL ─────────────────────────────────────────────────────────────────
  if (screen === 'final') {
    const overall = scoreA > scoreB ? 'A' as Team : scoreB > scoreA ? 'B' as Team : null
    const col     = overall ? teamColor(overall) : { from: '#F59E0B', to: '#F97316' }

    return (
      <Shell>
        <FinalConfetti />
        <div className="min-h-screen flex items-center justify-center p-5">
          <div className="w-full max-w-sm fade-in">

            <div className="text-center mb-7">
              <div className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-2xl"
                style={{ background: `linear-gradient(135deg, ${col.from}, ${col.to})` }}>
                <Trophy className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
                {overall ? `${teamName(overall)} wins!` : "It's a Tie!"}
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                {overall ? `Congratulations to ${teamName(overall)}!` : 'Both teams played brilliantly!'}
              </p>
            </div>

            <div className="bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-white/10 rounded-3xl p-6 mb-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 text-center mb-4">Final Score</p>
              <div className="flex items-center justify-around">
                <div className="text-center">
                  <p className="text-5xl font-black text-emerald-500">{scoreA}</p>
                  <p className="text-xs text-slate-500 mt-1 max-w-[80px] truncate">{teamAName}</p>
                </div>
                <div className="text-slate-300 dark:text-white/20 font-bold text-2xl">–</div>
                <div className="text-center">
                  <p className="text-5xl font-black text-purple-500">{scoreB}</p>
                  <p className="text-xs text-slate-500 mt-1 max-w-[80px] truncate">{teamBName}</p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-white/10 rounded-2xl p-4 mb-5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-3">Round by Round</p>
              {results.map(r => (
                <div key={r.round} className="flex items-center justify-between py-1">
                  <span className="text-slate-500 dark:text-slate-400 text-xs">R{r.round} — {r.puzzle}</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${r.winner === 'draw' ? 'bg-slate-100 dark:bg-white/8 text-slate-500' : r.winner === 'A' ? 'bg-emerald-500/15 text-emerald-500' : 'bg-purple-500/15 text-purple-500'}`}>
                    {r.winner === 'draw' ? 'Draw' : teamName(r.winner)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <button onClick={() => window.location.reload()}
                className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold rounded-2xl transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20">
                <RotateCcw className="w-4 h-4" /> Play Again
              </button>
              <button onClick={() => router.push('/student/games')}
                className="w-full py-2.5 text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition text-center">
                Back to Game Arena
              </button>
            </div>
          </div>
        </div>
      </Shell>
    )
  }

  return null
}

// ─── Shell ────────────────────────────────────────────────────────────────────
function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-white">
      <style>{`
        @keyframes fadeUp       { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes countPop     { from{opacity:0;transform:scale(0.55)} to{opacity:1;transform:scale(1)} }
        @keyframes confettiFall { 0%{transform:translateY(-20px) rotate(0deg);opacity:1} 100%{transform:translateY(110vh) rotate(720deg);opacity:0} }
        .fade-in  { animation: fadeUp 0.4s cubic-bezier(.22,1,.36,1) both }
        .confetti { animation: confettiFall linear forwards }
      `}</style>
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-emerald-500/5 blur-[120px]" />
        <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full bg-purple-500/5 blur-[120px]" />
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  )
}

// ─── Confetti ─────────────────────────────────────────────────────────────────
function FinalConfetti() {
  const colours = ['#10b981','#8b5cf6','#f59e0b','#3b82f6','#ec4899','#14b8a6']
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-50">
      {Array.from({ length: 35 }).map((_, i) => (
        <div key={i} className="confetti absolute w-2.5 h-2.5 rounded-sm"
          style={{
            left: `${Math.random() * 100}%`,
            top: `-${Math.random() * 20 + 10}px`,
            background: colours[i % colours.length],
            animationDuration: `${1.8 + Math.random() * 2.5}s`,
            animationDelay: `${Math.random() * 1.2}s`,
            transform: `rotate(${Math.random() * 180}deg)`,
          }}
        />
      ))}
    </div>
  )
}
