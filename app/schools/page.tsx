'use client'

import Section from '@/components/Section'
import SchoolEstimator from '@/components/SchoolEstimator'
import { motion } from 'framer-motion'
import { CheckCircle, Lightbulb, Users, Shield, Sparkles, Building, Play, ArrowRight, BrainCircuit } from 'lucide-react'

export default function SchoolsPage() {
  return (
    <main className="bg-slate-50 dark:bg-slate-950 min-h-screen pb-20">
      {/* HERO SECTION */}
      <div className="relative pt-16 pb-16 px-6 overflow-hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-blue-100 dark:bg-blue-900/20 rounded-full blur-3xl opacity-50 -z-10"></div>
        <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] bg-blue-100 dark:bg-blue-900/20 rounded-full blur-3xl opacity-50 -z-10"></div>

        <div className="max-w-7xl mx-auto z-10 relative">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-800 text-blue-600 dark:text-blue-400 text-sm font-semibold mb-6 shadow-sm">
                <Building className="w-4 h-4" />
                <span>B2B Education Partnerships</span>
              </div>
              <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-6 leading-tight">
                Empower Your Students with <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-600">Future Tech</span>
              </h1>
              <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">
                We set up and run turnkey STEM clubs, bootcamps, and teacher training. Get robotics kits, curriculum, vetted mentors, and tailored learning experiences for your school.
              </p>
              <ul className="space-y-3 text-slate-700 dark:text-slate-300 font-medium">
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                  <span>Weekly after-school clubs or intensive holiday bootcamps</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                  <span>Tracks for ages 6–9, 10–13, and 14–17 (coding, robotics, AI)</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                  <span>Hybrid delivery: on-site labs + continuous live support</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                  <span>Safeguarding, consent, attendance, and progress reporting tracking</span>
                </li>
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-xl p-8 lg:p-10"
            >
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-3">
                <TargetIcon className="w-6 h-6 text-blue-500" />
                Key Learning Outcomes
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { title: 'Problem-solving', desc: 'Project-based learning with real demos', icon: BrainCircuit, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
                  { title: 'Teamwork', desc: 'Showcases and peer code reviews', icon: Users, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
                  { title: 'Digital fluency', desc: 'Coding, AI basics, and online safety', icon: Shield, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20' },
                  { title: 'Creativity', desc: 'Build games, robots, and mini-apps', icon: Lightbulb, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
                ].map((item) => (
                  <div key={item.title} className="rounded-2xl border border-slate-100 dark:border-slate-800 p-5 bg-slate-50/50 dark:bg-slate-800/30 hover:shadow-md transition-shadow">
                    <div className={`${item.bg} w-10 h-10 rounded-xl flex items-center justify-center mb-4`}>
                      <item.icon className={`w-5 h-5 ${item.color}`} />
                    </div>
                    <div className="font-bold text-slate-900 dark:text-white mb-1">{item.title}</div>
                    <div className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* ESTIMATOR + PROPOSAL */}
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">Build Your Custom Program</h2>
          <p className="text-lg text-slate-600 dark:text-slate-400">Use our interactive estimator to design the perfect STEM solution for your school and get an instant cost projection.</p>
        </div>
        <SchoolEstimator />
      </div>

      {/* FAQ */}
      <div className="max-w-4xl mx-auto px-6 pb-20">
        <h2 className="text-3xl font-bold tracking-tight text-center text-slate-900 dark:text-white mb-10">Frequently Asked Questions</h2>
        <div className="grid gap-6 md:grid-cols-2">
          {[
            { q: 'Do you supply hardware?', a: 'Yes. We provide a per-cohort robotics kit set and spares. Schools may also purchase/keep kits at the end of term.' },
            { q: 'How do you handle safeguarding?', a: 'Mentors are vetted and trained. We use consent forms, attendance tracking, and safe-usage guidelines for all tools and platforms.' },
            { q: 'What’s a typical cadence?', a: '8–12 weeks, 1–2 sessions/week (60–90 mins). Bootcamps run 4–10 days.' },
            { q: 'Can teachers upskill?', a: 'Yes, we offer co-teaching and teacher PD modules with ready-to-use lesson plans.' },
          ].map((item) => (
            <div key={item.q} className="rounded-2xl border border-slate-200 dark:border-slate-800 p-6 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md transition-shadow">
              <div className="font-bold text-slate-900 dark:text-white mb-3 text-lg flex items-start gap-2">
                <Sparkles className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                {item.q}
              </div>
              <div className="text-slate-600 dark:text-slate-400 leading-relaxed">{item.a}</div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}

function TargetIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  )
}
