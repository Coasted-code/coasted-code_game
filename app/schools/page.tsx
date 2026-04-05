'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CalendarCheck, BookOpen, Award, Mail, ArrowRight,
  CheckCircle, ChevronDown, Building2, Bot, FileText,
  GraduationCap, Users, Presentation
} from 'lucide-react'

// ─── Data ─────────────────────────────────────────────────────────────────────

const steps = [
  {
    number: '01',
    title: 'Free School Visit',
    desc: 'We come to you. Our team assesses your space, meets your staff, and maps out a programme that fits your timetable and student groups.',
    icon: CalendarCheck,
  },
  {
    number: '02',
    title: 'Programme Delivery',
    desc: 'Our trained instructors arrive with all equipment. Sessions run on your schedule — during the school day or after hours.',
    icon: BookOpen,
  },
  {
    number: '03',
    title: 'Certification & Reports',
    desc: 'Students complete projects and earn Coasted Code certificates. You receive full termly progress reports for every student.',
    icon: Award,
  },
]

const included = [
  { icon: GraduationCap, label: 'Trained instructors on campus' },
  { icon: Bot,           label: 'Robotics kits — supplied by us' },
  { icon: BookOpen,      label: 'Structured curriculum, Lower Primary to SHS' },
  { icon: FileText,      label: 'Termly student progress reports' },
  { icon: Presentation,  label: 'End-of-term showcase for parents' },
  { icon: Users,         label: 'Substitute cover if needed' },
]

const faqs = [
  {
    q: 'Do you provide the equipment?',
    a: 'Yes — we supply all robotics kits, consumables, and laptops where needed. Equipment arrives at the start of each term and is collected at the end. Schools can arrange to retain equipment permanently; ask us when we visit.',
  },
  {
    q: 'How do sessions fit into our timetable?',
    a: 'We work around your schedule entirely. Sessions can run during the school day or after hours. We coordinate with your deputy headteacher before the term begins so there is no disruption to core subjects.',
  },
  {
    q: 'What age groups do you cover?',
    a: 'We work with students from Lower Primary through SHS 3, across three tracks: Junior (Lower Primary), Intermediate (Upper Primary to JHS), and Senior (SHS). Multiple tracks can run concurrently on the same campus.',
  },
  {
    q: 'How is student progress tracked?',
    a: 'Each student has a session-by-session learning log. We issue termly written reports per student, a cohort summary for school leadership, and a parent-facing update halfway through the term.',
  },
  {
    q: 'What if an instructor is unavailable?',
    a: 'We keep a pool of trained substitutes. You will be notified at least 24 hours in advance and a replacement confirmed. We have a strict no-cancellation policy — sessions are postponed only as a last resort.',
  },
]

// ─── FAQ Item ─────────────────────────────────────────────────────────────────

function FAQItem({ q, a, open, onToggle }: {
  q: string; a: string; open: boolean; onToggle: () => void
}) {
  return (
    <div className={`border-b border-slate-200 dark:border-slate-800 last:border-0`}>
      <button
        onClick={onToggle}
        className="w-full flex items-start justify-between gap-6 py-6 text-left"
        aria-expanded={open}
      >
        <span className={`font-semibold text-base leading-snug transition-colors ${open ? 'text-blue-600 dark:text-blue-400' : 'text-slate-900 dark:text-white'}`}>
          {q}
        </span>
        <ChevronDown className={`w-5 h-5 flex-shrink-0 mt-0.5 transition-transform duration-300 ${open ? 'rotate-180 text-blue-600 dark:text-blue-400' : 'text-slate-400'}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="answer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
          >
            <p className="pb-6 text-slate-600 dark:text-slate-400 leading-relaxed text-[0.95rem]">
              {a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SchoolsPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  return (
    <main className="min-h-screen">

      {/* ── Hero ─────────────────────────────────────────────────────────────── */}
      <section className="relative bg-slate-900 owns-bg overflow-hidden">
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        {/* Blue glow */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full bg-blue-600/20 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-[400px] h-[400px] rounded-full bg-blue-900/30 blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-6 lg:px-8 pt-24 pb-28">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-widest mb-8">
              <Building2 className="w-3.5 h-3.5" />
              For Schools
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.04] mb-6">
              Coding & Robotics,{' '}
              <span className="text-blue-400">delivered to your school</span>
            </h1>

            <p className="text-xl text-slate-400 leading-relaxed mb-10 max-w-2xl">
              We bring trained instructors, equipment, and a structured curriculum directly to your campus. No external trips. No capital outlay. No disruption to your timetable.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href="mailto:info@coastedcode.com?subject=School Visit Request – Coasted Code"
                className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-lg shadow-blue-900/50 hover:-translate-y-0.5 transition-all duration-300"
              >
                <CalendarCheck className="w-4 h-4" />
                Book a Free School Visit
              </a>
              <a
                href="mailto:info@coastedcode.com?subject=Partnership Brochure Request – Coasted Code"
                className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white font-bold text-sm transition-all duration-300"
              >
                <FileText className="w-4 h-4" />
                Download Brochure
              </a>
            </div>
          </motion.div>

          {/* Stats strip */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-20 pt-10 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-8"
          >
            {[
              { value: 'Lower Primary', label: 'to SHS — all levels covered' },
              { value: '~4 weeks', label: 'from consultation to first session' },
              { value: 'In-person', label: 'online & hybrid delivery available' },
              { value: 'No upfront', label: 'equipment cost to your school' },
            ].map((s) => (
              <div key={s.label}>
                <div className="text-3xl font-extrabold text-white tracking-tight mb-1">{s.value}</div>
                <div className="text-sm text-slate-500">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── How It Works ─────────────────────────────────────────────────────── */}
      <section className="py-24 px-6 bg-white dark:bg-slate-900 owns-bg">
        <div className="max-w-6xl mx-auto">
          <div className="mb-16">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-3">The process</p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
              From first call to first class
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-px bg-slate-200 dark:bg-slate-800 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
            {steps.map((step, idx) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="bg-white dark:bg-slate-900 p-8 lg:p-10"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center flex-shrink-0">
                    <step.icon className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-sm font-bold text-slate-400 dark:text-slate-600 tabular-nums">{step.number}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3 tracking-tight">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {step.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── What's Included ──────────────────────────────────────────────────── */}
      <section className="py-24 px-6 bg-slate-50 dark:bg-slate-950 owns-bg">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-20 items-start">

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
          >
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-3">What's included</p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white tracking-tight mb-5">
              A fully managed programme
            </h2>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed mb-8 max-w-md">
              We handle every operational detail — instructors, equipment, scheduling, reporting, and parent communications. Your staff focus on teaching; we handle the rest.
            </p>
            <a
              href="mailto:info@coastedcode.com?subject=School Visit Request – Coasted Code"
              className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-sm hover:gap-3 transition-all duration-200"
            >
              Get in touch
              <ArrowRight className="w-4 h-4" />
            </a>
          </motion.div>

          <motion.ul
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="space-y-0 divide-y divide-slate-200 dark:divide-slate-800"
          >
            {included.map((item) => (
              <li key={item.label} className="flex items-center gap-4 py-4">
                <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-slate-800 border border-blue-100 dark:border-slate-700 flex items-center justify-center flex-shrink-0">
                  <item.icon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </div>
                <span className="text-slate-800 dark:text-slate-200 font-medium text-sm">{item.label}</span>
                <CheckCircle className="w-4 h-4 text-green-500 ml-auto flex-shrink-0" />
              </li>
            ))}
          </motion.ul>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────────────────── */}
      <section className="py-24 px-6 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 owns-bg">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[260px_1fr] gap-20">

          <div className="lg:sticky lg:top-8 self-start">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-3">FAQ</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight mb-4">
              Common questions
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
              Not answered here?{' '}
              <a href="mailto:info@coastedcode.com" className="text-blue-600 dark:text-blue-400 underline underline-offset-2">
                Email us
              </a>
            </p>
          </div>

          <div>
            {faqs.map((faq, idx) => (
              <FAQItem
                key={idx}
                q={faq.q}
                a={faq.a}
                open={openFaq === idx}
                onToggle={() => setOpenFaq(openFaq === idx ? null : idx)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────────────────── */}
      <section className="py-20 px-6 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 owns-bg">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-4">
              Ready to bring coding into your school?
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 mb-10 max-w-xl mx-auto leading-relaxed">
              Book a free 30-minute consultation. We'll visit your school, understand your needs, and come back with a tailored proposal — no obligation.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href="mailto:info@coastedcode.com?subject=School Consultation Request – Coasted Code"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/20 hover:-translate-y-0.5 transition-all duration-300"
              >
                <Mail className="w-4 h-4" />
                Schedule a Free Consultation
              </a>
              <a
                href="https://wa.me/233543845970"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-sm hover:border-slate-300 dark:hover:border-slate-600 hover:-translate-y-0.5 transition-all duration-300"
              >
                WhatsApp Us
              </a>
            </div>
            <p className="mt-8 text-sm text-slate-400">
              Or email us directly at{' '}
              <a href="mailto:info@coastedcode.com" className="text-blue-600 dark:text-blue-400 underline underline-offset-2">
                info@coastedcode.com
              </a>
            </p>
          </motion.div>
        </div>
      </section>

    </main>
  )
}
