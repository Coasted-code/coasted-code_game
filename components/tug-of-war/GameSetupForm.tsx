'use client'

import { useState } from 'react'
import {
  GameConfig,
  DEFAULT_CONFIG,
  MATH_DOMAINS,
  TEAM_COLORS,
  Subject,
  Difficulty,
  AgeRange,
} from '@/types/tug-of-war'
import AvatarPicker from './AvatarPicker'
import { ChevronDown, ChevronUp, Info } from 'lucide-react'

interface TeamSetup {
  name: string
  color: string
  avatar: string
}

interface GameSetupFormProps {
  onSubmit: (config: GameConfig, teamA: TeamSetup, teamB: TeamSetup) => void
  loading?: boolean
}

const SUBJECTS: { id: Subject; label: string; desc: string }[] = [
  { id: 'math',  label: '🔢 Mathematics',     desc: 'AI-generated questions' },
  { id: 'ai',    label: '🤖 AI & ML',          desc: 'Pre-built question bank' },
  { id: 'coding',label: '💻 Coding',           desc: 'Pre-built question bank' },
  { id: 'mixed', label: '🎲 Mixed Mode',       desc: 'All three subjects' },
]

const DIFFICULTIES: { id: Difficulty; label: string }[] = [
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
  { id: 'progressive', label: '📈 Progressive' },
]

const AGE_RANGES: { id: AgeRange; label: string }[] = [
  { id: '6-9',   label: '6–9 (Primary)' },
  { id: '10-13', label: '10–13 (Middle)' },
  { id: '14-17', label: '14–17 (High School)' },
]

const COLOR_OPTIONS = Object.keys(TEAM_COLORS)

function Section({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border border-white/10 rounded-2xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-5 py-3.5 bg-white/5 hover:bg-white/8 transition-colors"
      >
        <span className="font-bold text-white text-sm">{title}</span>
        {open ? <ChevronUp className="w-4 h-4 text-white/50" /> : <ChevronDown className="w-4 h-4 text-white/50" />}
      </button>
      {open && <div className="px-5 py-4 space-y-4">{children}</div>}
    </div>
  )
}

function Toggle({ label, value, onChange, hint }: { label: string; value: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <span className="text-sm font-semibold text-white">{label}</span>
        {hint && <p className="text-xs text-white/40 mt-0.5">{hint}</p>}
      </div>
      <button
        type="button"
        onClick={() => onChange(!value)}
        className={`relative w-12 h-6 rounded-full transition-colors flex-shrink-0 ${value ? 'bg-blue-600' : 'bg-white/20'}`}
      >
        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${value ? 'translate-x-7' : 'translate-x-1'}`} />
      </button>
    </div>
  )
}

export default function GameSetupForm({ onSubmit, loading }: GameSetupFormProps) {
  const [config, setConfig] = useState<GameConfig>(DEFAULT_CONFIG)
  const [teamA, setTeamA] = useState<TeamSetup>({ name: 'Team Alpha', color: 'blue', avatar: 'robot' })
  const [teamB, setTeamB] = useState<TeamSetup>({ name: 'Team Beta', color: 'red', avatar: 'dragon' })

  const set = <K extends keyof GameConfig>(key: K, val: GameConfig[K]) =>
    setConfig(c => ({ ...c, [key]: val }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(config, teamA, teamB)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">

      {/* ── Subject ─────────────────────────────────────────────────────── */}
      <Section title="Subject Area">
        <div className="grid grid-cols-2 gap-2">
          {SUBJECTS.map(s => (
            <button
              key={s.id}
              type="button"
              onClick={() => set('subject', s.id)}
              className={`p-3 rounded-xl border-2 text-left transition-all ${
                config.subject === s.id
                  ? 'border-blue-500 bg-blue-500/20'
                  : 'border-white/10 bg-white/5 hover:border-white/20'
              }`}
            >
              <p className="font-bold text-white text-sm">{s.label}</p>
              <p className="text-white/50 text-xs mt-0.5">{s.desc}</p>
            </button>
          ))}
        </div>

        {/* Math domains */}
        {(config.subject === 'math' || config.subject === 'mixed') && (
          <div className="mt-3">
            <p className="text-sm font-bold text-white/70 mb-2">Math Domains</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {MATH_DOMAINS.map(domain => (
                <label key={domain} className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={config.math_domains.includes(domain)}
                    onChange={e => {
                      const next = e.target.checked
                        ? [...config.math_domains, domain]
                        : config.math_domains.filter(d => d !== domain)
                      set('math_domains', next.length ? next : [domain])
                    }}
                    className="w-4 h-4 rounded border-white/20 bg-white/10 accent-blue-500"
                  />
                  <span className="text-xs text-white/70 group-hover:text-white transition-colors">
                    {domain}
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}
      </Section>

      {/* ── Age & Difficulty ─────────────────────────────────────────────── */}
      <Section title="Age Range & Difficulty">
        <div>
          <p className="text-xs font-bold text-white/50 uppercase tracking-widest mb-2">Age Range</p>
          <div className="grid grid-cols-2 gap-2">
            {AGE_RANGES.map(a => (
              <button
                key={a.id}
                type="button"
                onClick={() => set('age_range', a.id)}
                className={`p-2.5 rounded-xl border-2 text-sm font-semibold text-center transition-all ${
                  config.age_range === a.id
                    ? 'border-purple-500 bg-purple-500/20 text-white'
                    : 'border-white/10 bg-white/5 text-white/70 hover:border-white/20'
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-bold text-white/50 uppercase tracking-widest mb-2">Difficulty</p>
          <div className="grid grid-cols-4 gap-2">
            {DIFFICULTIES.map(d => (
              <button
                key={d.id}
                type="button"
                onClick={() => set('difficulty', d.id)}
                className={`p-2 rounded-xl border-2 text-xs font-bold text-center transition-all ${
                  config.difficulty === d.id
                    ? 'border-orange-500 bg-orange-500/20 text-white'
                    : 'border-white/10 bg-white/5 text-white/70 hover:border-white/20'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
      </Section>

      {/* ── Game Rules ───────────────────────────────────────────────────── */}
      <Section title="Game Rules">
        {/* Target score */}
        <div>
          <div className="flex justify-between mb-2">
            <span className="text-sm font-semibold text-white">Target Score</span>
            <span className="text-sm font-black text-blue-400">{config.target_score}</span>
          </div>
          <input
            type="range" min={5} max={20} step={1}
            value={config.target_score}
            onChange={e => set('target_score', Number(e.target.value))}
            className="w-full accent-blue-500"
          />
          <div className="flex justify-between text-xs text-white/30 mt-1">
            <span>5</span><span>20</span>
          </div>
        </div>

        {/* Time per question */}
        <div>
          <label className="text-sm font-semibold text-white mb-1 block">Time per Question</label>
          <select
            value={config.time_per_question}
            onChange={e => set('time_per_question', Number(e.target.value))}
            className="w-full bg-white/10 border border-white/15 rounded-xl px-3 py-2 text-white text-sm"
          >
            {[10,15,20,30,45,60].map(t => (
              <option key={t} value={t} className="bg-slate-900">{t} seconds</option>
            ))}
          </select>
        </div>

        {/* Total game time */}
        <div>
          <label className="text-sm font-semibold text-white mb-1 block">Total Game Time</label>
          <select
            value={config.total_time ?? ''}
            onChange={e => set('total_time', e.target.value ? Number(e.target.value) : null)}
            className="w-full bg-white/10 border border-white/15 rounded-xl px-3 py-2 text-white text-sm"
          >
            <option value="" className="bg-slate-900">Unlimited</option>
            {[300,600,900,1200].map(t => (
              <option key={t} value={t} className="bg-slate-900">{t/60} minutes</option>
            ))}
          </select>
        </div>

        {/* Points per correct */}
        <div>
          <p className="text-sm font-semibold text-white mb-2">Points per Correct Answer</p>
          <div className="flex gap-2">
            {[1,2,3].map(n => (
              <button
                key={n}
                type="button"
                onClick={() => set('points_per_correct', n as 1|2|3)}
                className={`flex-1 py-2 rounded-xl border-2 font-black transition-all ${
                  config.points_per_correct === n
                    ? 'border-green-500 bg-green-500/20 text-green-300'
                    : 'border-white/10 bg-white/5 text-white/70'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <Toggle
          label="Steal on Wrong Answer"
          value={config.steal_on_wrong}
          onChange={v => set('steal_on_wrong', v)}
          hint="Other team gets remaining time to answer"
        />
        <Toggle
          label="Streak Bonus"
          value={config.streak_bonus}
          onChange={v => set('streak_bonus', v)}
          hint="3 correct in a row = +1 bonus point"
        />
      </Section>

      {/* ── Team Setup ───────────────────────────────────────────────────── */}
      {[{ team: teamA, setTeam: setTeamA, label: 'Team A (Left)' }, { team: teamB, setTeam: setTeamB, label: 'Team B (Right)' }].map(({ team, setTeam, label }) => (
        <Section key={label} title={label}>
          {/* Name */}
          <div>
            <label className="text-sm font-bold text-white/70 mb-1 block">Team Name</label>
            <input
              type="text"
              value={team.name}
              onChange={e => setTeam(t => ({ ...t, name: e.target.value.slice(0, 50) }))}
              maxLength={50}
              className="w-full bg-white/10 border border-white/15 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Color */}
          <div>
            <p className="text-sm font-bold text-white/70 mb-2">Team Color</p>
            <div className="flex flex-wrap gap-2">
              {COLOR_OPTIONS.map(c => {
                const col = TEAM_COLORS[c]
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setTeam(t => ({ ...t, color: c }))}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${col.bg} ${
                      team.color === c ? 'border-white scale-110' : 'border-transparent'
                    }`}
                    title={c}
                  />
                )
              })}
            </div>
          </div>

          {/* Avatar */}
          <AvatarPicker
            label="Team Avatar"
            value={team.avatar}
            onChange={id => setTeam(t => ({ ...t, avatar: id }))}
          />
        </Section>
      ))}

      {/* ── Team Join Mode ───────────────────────────────────────────────── */}
      <Section title="Team Assignment">
        <div className="grid grid-cols-2 gap-2">
          {(['choose', 'auto'] as const).map(mode => (
            <button
              key={mode}
              type="button"
              onClick={() => set('team_join_mode', mode)}
              className={`p-3 rounded-xl border-2 text-sm font-semibold text-center transition-all ${
                config.team_join_mode === mode
                  ? 'border-blue-500 bg-blue-500/20 text-white'
                  : 'border-white/10 bg-white/5 text-white/70'
              }`}
            >
              {mode === 'choose' ? '🙋 Players Choose' : '⚡ Auto-Balance'}
            </button>
          ))}
        </div>
      </Section>

      {/* ── Submit ───────────────────────────────────────────────────────── */}
      <button
        type="submit"
        disabled={loading || !teamA.name || !teamB.name}
        className="w-full py-4 rounded-2xl font-black text-white text-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        style={{ background: 'linear-gradient(135deg, #2563eb, #4f46e5)', boxShadow: '0 4px 20px rgba(37,99,235,0.4)' }}
      >
        {loading ? 'Creating Game…' : '🎮 Create Game'}
      </button>
    </form>
  )
}
