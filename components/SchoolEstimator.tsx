'use client'

import { useMemo, useState } from 'react'
import { Calculator, ArrowRight, Settings, Users, Box, GraduationCap, CheckCircle } from 'lucide-react'

type Inputs = {
  schoolName: string
  contactName: string
  email: string
  phone: string

  size: 'small' | 'medium' | 'large'
  segment: '6-9' | '10-13' | '14-17' | 'mixed'
  delivery: 'onsite' | 'online' | 'hybrid'
  program: 'club' | 'bootcamp' | 'teacher'
  sessionsPerWeek: 1 | 2
  durationWeeks: 8 | 10 | 12
  cohorts: 1 | 2 | 3 | 4
}

const DEFAULT: Inputs = {
  schoolName: '',
  contactName: '',
  email: '',
  phone: '',
  size: 'medium',
  segment: '10-13',
  delivery: 'hybrid',
  program: 'club',
  sessionsPerWeek: 1,
  durationWeeks: 10,
  cohorts: 2,
}

export default function SchoolEstimator() {
  const [v, setV] = useState<Inputs>(DEFAULT)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [submitMessage, setSubmitMessage] = useState('')

  const update = <K extends keyof Inputs>(k: K, val: Inputs[K]) => setV(s => ({ ...s, [k]: val }))

  const estimate = useMemo(() => calcEstimate(v), [v])

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsSubmitting(true)
    const fd = new FormData(e.currentTarget)
    // include computed estimate in submission
    fd.append('estimate_monthly', String(estimate.monthly))
    fd.append('estimate_total', String(estimate.total))
    fd.append('mentor_count', String(estimate.mentors))
    fd.append('kits', String(estimate.kits))
    fd.append('summary', estimate.summary)

    try {
      const res = await fetch('/api/partner', { method: 'POST', body: fd })
      if (res.ok) alert('Thanks! We’ll send a tailored proposal shortly.')
      else alert('Something went wrong. Please try again.')
    } catch {
      alert('Network error. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      {/* Configurator */}
      <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition-shadow hover:shadow-lg">
        <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
            <Settings className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Design your program</h3>
        </div>

        <form className="grid gap-6" onSubmit={submit}>
          {/* Contact */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider">Contact Details</h4>
            <div className="grid gap-4 md:grid-cols-2">
              <input required name="school" placeholder="School Name" value={v.schoolName}
                onChange={e => update('schoolName', e.target.value)} className="w-full rounded-xl border px-4 py-3 bg-slate-50 text-slate-900 border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none dark:bg-slate-800/50 dark:text-white dark:border-slate-700 dark:focus:bg-slate-800 placeholder-slate-400" />
              <input required name="contact" placeholder="Contact Person" value={v.contactName}
                onChange={e => update('contactName', e.target.value)} className="w-full rounded-xl border px-4 py-3 bg-slate-50 text-slate-900 border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none dark:bg-slate-800/50 dark:text-white dark:border-slate-700 dark:focus:bg-slate-800 placeholder-slate-400" />
              <input required name="email" type="email" placeholder="Email Address" value={v.email}
                onChange={e => update('email', e.target.value)} className="w-full rounded-xl border px-4 py-3 bg-slate-50 text-slate-900 border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none dark:bg-slate-800/50 dark:text-white dark:border-slate-700 dark:focus:bg-slate-800 placeholder-slate-400" />
              <input name="phone" placeholder="Phone Number" value={v.phone}
                onChange={e => update('phone', e.target.value)} className="w-full rounded-xl border px-4 py-3 bg-slate-50 text-slate-900 border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none dark:bg-slate-800/50 dark:text-white dark:border-slate-700 dark:focus:bg-slate-800 placeholder-slate-400" />
            </div>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-6 space-y-4">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider">Program Structure</h4>
            {/* Size / Segment / Delivery */}
            <div className="grid gap-4 md:grid-cols-3">
              <Select label="School Size" value={v.size} onChange={val => update('size', val)}
                options={[
                  { value: 'small', label: 'Small (<300)' },
                  { value: 'medium', label: 'Medium (300–1000)' },
                  { value: 'large', label: 'Large (>1000)' },
                ]} />
              <Select label="Student Segment" value={v.segment} onChange={val => update('segment', val)}
                options={[
                  { value: '6-9', label: 'Ages 6–9' },
                  { value: '10-13', label: 'Ages 10–13' },
                  { value: '14-17', label: 'Ages 14–17' },
                  { value: 'mixed', label: 'Mixed' },
                ]} />
              <Select label="Delivery Mode" value={v.delivery} onChange={val => update('delivery', val)}
                options={[
                  { value: 'onsite', label: 'On‑site' },
                  { value: 'online', label: 'Online (Meet)' },
                  { value: 'hybrid', label: 'Hybrid' },
                ]} />
            </div>

            {/* Program / Cadence */}
            <div className="grid gap-4 md:grid-cols-3">
              <Select label="Program Type" value={v.program} onChange={val => update('program', val)}
                options={[
                  { value: 'club', label: 'After‑school Club' },
                  { value: 'bootcamp', label: 'Holiday Bootcamp' },
                  { value: 'teacher', label: 'Teacher Training' },
                ]} />
              <Select label="Sessions / week" value={v.sessionsPerWeek} onChange={val => update('sessionsPerWeek', Number(val) as 1 | 2)}
                options={[{ value: 1, label: '1x Weekly' }, { value: 2, label: '2x Weekly' }]} />
              <Select label="Duration (weeks)" value={v.durationWeeks} onChange={val => update('durationWeeks', Number(val) as 8 | 10 | 12)}
                options={[{ value: 8, label: '8 Weeks' }, { value: 10, label: '10 Weeks' }, { value: 12, label: '12 Weeks' }]} />
            </div>

            {/* Cohorts */}
            <div className="grid gap-4 md:grid-cols-3">
              <Select label="Cohorts (≈24 students each)" value={v.cohorts} onChange={val => update('cohorts', Number(val) as 1 | 2 | 3 | 4)}
                options={[{ value: 1, label: '1 Cohort' }, { value: 2, label: '2 Cohorts' }, { value: 3, label: '3 Cohorts' }, { value: 4, label: '4 Cohorts' }]} />
            </div>
          </div>

          {/* Hidden fields for server */}
          <input type="hidden" name="config_json" value={JSON.stringify(v)} />

          <div className="mt-4 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl flex-1 md:flex-none flex items-center justify-center gap-2 bg-blue-600 px-8 py-4 text-white font-bold hover:bg-blue-700 shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:hover:translate-y-0"
            >
              <span>{isSubmitting ? 'Sending...' : 'Request Tailored Proposal'}</span>
              {!isSubmitting && <ArrowRight className="w-5 h-5" />}
            </button>
          </div>
        </form>
      </div>

      {/* Estimate Panel */}
      <div className="rounded-[2rem] border border-slate-200 bg-slate-900 text-white p-8 shadow-xl relative overflow-hidden flex flex-col h-full">
        {/* Decorative background */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -ml-20 -mb-20"></div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/5">
              <Calculator className="w-5 h-5 text-blue-300" />
            </div>
            <h3 className="text-xl font-bold">Estimated Investment</h3>
          </div>
          <p className="text-slate-400 text-sm mb-8 border-b border-slate-800 pb-6">
            Auto‑generated from your inputs. We’ll confirm exact figures in your proposal.
          </p>

          <div className="grid gap-4 sm:grid-cols-2 mb-8">
            <Fact label="Mentors" value={`${estimate.mentors}`} icon={<Users className="w-4 h-4 text-slate-400" />} />
            <Fact label="Robotics kits" value={`${estimate.kits}`} icon={<Box className="w-4 h-4 text-slate-400" />} />
            <Fact label="Length" value={`${estimate.sessionMinutes}m`} icon={<GraduationCap className="w-4 h-4 text-slate-400" />} />
            <Fact label="Students/Cohort" value={`${estimate.studentsPerCohort}`} icon={<Users className="w-4 h-4 text-slate-400" />} />
          </div>

          <div className="rounded-2xl border border-blue-500/30 bg-blue-500/10 p-6 mb-8 backdrop-blur-sm">
            <div className="text-xs uppercase tracking-widest text-blue-300 font-bold mb-2">Estimated Budget</div>
            <div className="text-4xl font-extrabold mb-1">
              GHS {fmt(estimate.monthly)}
              <span className="text-lg font-medium text-slate-400 ml-2">/ month</span>
            </div>
            <div className="text-sm text-slate-400 font-medium">Total for {v.durationWeeks} weeks: <span className="text-white">GHS {fmt(estimate.total)}</span></div>
          </div>

          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-slate-300 mb-3">Included in price</h4>
              <ul className="space-y-2">
                {estimate.includes.map((i, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-slate-300">
                    <CheckCircle className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                    <span>{i}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-6 border-t border-slate-800 mt-auto">
              <p className="text-sm text-slate-400 leading-relaxed italic border-l-2 border-blue-500/50 pl-4">{estimate.summary}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------- helpers ---------- */

function Select<T extends string | number>({
  label, value, onChange, options
}: {
  label: string
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string }[]
}) {
  return (
    <label className="grid gap-1.5 focus-within:text-blue-600 dark:focus-within:text-blue-400 transition-colors">
      <span className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 ml-1">{label}</span>
      <select
        value={value as any}
        onChange={e => onChange((isNaN(Number(e.target.value)) ? e.target.value : Number(e.target.value)) as T)}
        className="w-full rounded-xl border px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-slate-50 text-slate-900 border-slate-200 dark:border-slate-700 dark:bg-slate-800/50 dark:text-white transition-all shadow-sm appearance-none cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
        style={{ backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1em' }}
      >
        {options.map(o => <option key={String(o.value)} value={o.value as any}>{o.label}</option>)}
      </select>
    </label>
  )
}

function Fact({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 flex items-center justify-between gap-2 shadow-sm">
      <div className="flex flex-col">
        <div className="text-xs uppercase tracking-wider text-slate-500 font-semibold">{label}</div>
        <div className="mt-0.5 font-extrabold text-white text-lg leading-tight">{value}</div>
      </div>
      <div className="shrink-0 p-2 bg-white/5 rounded-lg border border-white/5">
        {icon}
      </div>
    </div>
  )
}

function fmt(n: number) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(n)
}

function calcEstimate(v: Inputs) {
  const studentsPerCohort = 24
  const sessionMinutes = v.program === 'teacher' ? 90 : 75

  const mentorsPerCohort =
    v.segment === '6-9' ? 2 : 1.5
  const deliveryMultiplier =
    v.delivery === 'onsite' ? 1.2 : v.delivery === 'hybrid' ? 1.15 : 1.0
  const programMultiplier =
    v.program === 'bootcamp' ? 1.25 : v.program === 'teacher' ? 1.1 : 1.0
  const sizeDiscount =
    v.size === 'large' ? 0.9 : v.size === 'medium' ? 0.95 : 1.0

  const mentors = Math.ceil(mentorsPerCohort * v.cohorts)
  const kits = v.program === 'teacher' ? 0 : v.cohorts * (v.segment === '14-17' ? 14 : 10)

  const basePerSession = 1200
  const kitCost = kits * 850
  const sessionsTotal = v.sessionsPerWeek * v.durationWeeks * v.cohorts

  const subtotal = basePerSession * sessionsTotal * deliveryMultiplier * programMultiplier
  const monthly = (subtotal / Math.max(1, v.durationWeeks / 4)) * sizeDiscount
  const total = (subtotal + kitCost) * sizeDiscount

  const includes = [
    `${mentors} mentor(s) per ${v.cohorts} cohort(s)`,
    `${sessionMinutes}‑minute sessions, ${v.sessionsPerWeek}x/week`,
    'Curriculum & lesson plans',
    v.delivery !== 'online' ? 'On‑site lab facilitation & setup' : 'Virtual classroom (Google Meet)',
    v.program === 'teacher' ? 'Teacher PD & co‑teaching' : 'Student showcases & progress reports',
    kits ? `${kits} electronics kits (loan or purchase option)` : 'No kits required',
    'Safeguarding tracking',
  ]

  const summary =
    `${v.durationWeeks}-week ${labelProgram(v.program)} for ${labelSegment(v.segment)} learners `
    + `(${v.cohorts} cohort${v.cohorts > 1 ? 's' : ''}, ${v.sessionsPerWeek}×/week, ${sessionMinutes} min), `
    + `${v.delivery} delivery. Includes mentors, materials, and reporting.`

  return { mentors, kits, sessionMinutes, studentsPerCohort, monthly: Math.round(monthly), total: Math.round(total), includes, summary }
}

function labelProgram(p: Inputs['program']) {
  return p === 'club' ? 'after‑school club' : p === 'bootcamp' ? 'holiday bootcamp' : 'teacher training'
}
function labelSegment(s: Inputs['segment']) {
  return s === '6-9' ? 'ages 6–9' : s === '10-13' ? 'ages 10–13' : s === '14-17' ? 'ages 14–17' : 'mixed ages'
}
