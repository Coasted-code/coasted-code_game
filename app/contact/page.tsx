'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Phone, Mail, MessageCircle, MapPin, Clock, ArrowRight, CheckCircle, AlertCircle, Building, Users } from 'lucide-react'
import Link from 'next/link'

const PHONE = process.env.NEXT_PUBLIC_PHONE || '+233 54 384 5970'
const PHONE_TEL = (process.env.NEXT_PUBLIC_PHONE || '+233543845970').replace(/\s+/g, '')
const EMAIL = process.env.NEXT_PUBLIC_EMAIL || 'info@coastedcode.com'

export default function ContactPage() {
  return (
    <main className="bg-slate-50 dark:bg-slate-950 min-h-screen pb-20">
      {/* HERO */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 pt-20 pb-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-6 leading-tight">
                Let’s build brilliant <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-600">young makers</span> together
              </h1>
              <p className="text-lg text-slate-600 dark:text-slate-400 mb-10 leading-relaxed">
                Reach out for school partnerships, parent questions, or general support. Our team aims to reply within 24 hours.
              </p>

              {/* Action tiles */}
              <div className="grid gap-4 sm:grid-cols-3">
                <ContactTile
                  title="Call Us"
                  desc={PHONE}
                  href={`tel:${PHONE_TEL}`}
                  icon={Phone}
                />
                <ContactTile
                  title="Email Us"
                  desc={EMAIL}
                  href={`mailto:${EMAIL}`}
                  icon={Mail}
                />
                <ContactTile
                  title="WhatsApp"
                  desc="Chat with us"
                  href={`https://wa.me/${PHONE_TEL.replace('+', '')}`}
                  icon={MessageCircle}
                  target="_blank"
                />
              </div>
            </motion.div>

            {/* Map card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className={"relative" as any}
            >
              <div className="absolute inset-0 bg-blue-500/10 dark:bg-blue-500/5 rounded-[2.5rem] transform translate-x-4 translate-y-4 -z-10"></div>
              <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">Legon, Greater Accra</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Hybrid: online + in-person</div>
                    </div>
                  </div>
                  <span className="rounded-full bg-green-50 border border-green-200 px-3 py-1 text-xs font-bold text-green-700 dark:bg-green-900/30 dark:border-green-800 dark:text-green-400">
                    Active HQ
                  </span>
                </div>
                <iframe
                  title="Coasted Code – Legon, Greater Accra"
                  className="h-72 w-full grayscale-[20%] contrast-125 dark:invert-[90%] dark:hue-rotate-180 dark:contrast-100"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  src="https://www.google.com/maps?q=Legon%2C+Greater+Accra%2C+Ghana&output=embed"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* FORM + INFO */}
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className={"rounded-[2rem] border border-slate-200 bg-white p-8 md:p-10 shadow-lg dark:border-slate-800 dark:bg-slate-900" as any}
          >
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Send us a message</h2>
              <p className="text-slate-600 dark:text-slate-400">
                Parents, schools, or partners—tell us what you’re looking for. We read every single message.
              </p>
            </div>
            <ContactForm />
          </motion.div>

          {/* Office hours & quick links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className={"space-y-6" as any}
          >
            <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Office Hours</h3>
              </div>
              <ul className="space-y-3 text-slate-600 dark:text-slate-400 font-medium">
                <li className="flex justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                  <span>Mon–Fri</span>
                  <span className="text-slate-900 dark:text-white font-bold">9:00–17:30 GMT</span>
                </li>
                <li className="flex justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                  <span>Saturday</span>
                  <span className="text-slate-900 dark:text-white font-bold">10:00–14:00 GMT</span>
                </li>
                <li className="flex justify-between pt-1">
                  <span>Sun & Holidays</span>
                  <span className="text-slate-900 dark:text-white font-bold">By arrangement</span>
                </li>
              </ul>
            </div>

            <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">What to Expect</h3>
              </div>
              <ul className="space-y-3">
                {[
                  'Friendly support for parents & schools',
                  'Safeguarding-first approach',
                  'Clear pricing & accurate timelines',
                  'Live classes via Google Meet + in-person'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-slate-600 dark:text-slate-400">
                    <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[2rem] border-0 bg-gradient-to-br from-blue-600 to-blue-700 p-8 text-white shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                  <Building className="w-5 h-5 text-blue-200" />
                  <div className="text-lg font-bold">For Schools</div>
                </div>
                <p className="text-blue-100 mb-6 leading-relaxed">
                  Need a turnkey STEM club or bootcamp? Estimate your program cost & staffing with our quick interactive planner.
                </p>
                <Link href="/schools" className="inline-flex items-center gap-2 rounded-xl bg-white text-blue-700 px-5 py-3 font-bold hover:bg-slate-50 transition-colors hover:shadow-md">
                  <span>Open Planner</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  )
}

/* ----------------- Components ----------------- */

function ContactTile({
  title, desc, href, icon: Icon, target
}: { title: string; desc: string; href: string; icon: any; target?: string }) {
  return (
    <a
      href={href}
      target={target}
      rel={target === '_blank' ? 'noopener noreferrer' : undefined}
      className="group block rounded-2xl border border-slate-200 p-5 bg-slate-50 transition-all hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-slate-800/50 hover:border-blue-300 dark:hover:border-blue-800"
    >
      <div className="rounded-xl bg-white w-12 h-12 flex items-center justify-center dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 mb-4 group-hover:scale-110 transition-transform">
        <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
      </div>
      <div className="font-bold text-slate-900 dark:text-white">{title}</div>
      <div className="text-sm text-slate-500 mt-1 truncate">
        {desc}
      </div>
    </a>
  )
}

function ContactForm() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle')
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' })

  const canSubmit =
    form.name.trim().length >= 2 &&
    /\S+@\S+\.\S+/.test(form.email) &&
    form.message.trim().length >= 10

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!canSubmit) return
    setStatus('loading')
    try {
      const fd = new FormData()
      fd.append('kind', 'contact')
      fd.append('name', form.name)
      fd.append('email', form.email)
      fd.append('phone', form.phone)
      fd.append('subject', form.subject || 'General enquiry')
      fd.append('message', form.message)
      const res = await fetch('/api/partner', { method: 'POST', body: fd })
      setStatus(res.ok ? 'ok' : 'error')
      if (res.ok) setForm({ name: '', email: '', phone: '', subject: '', message: '' })
    } catch {
      setStatus('error')
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      <div className="grid gap-5 md:grid-cols-2">
        <Input
          label="Your Name"
          value={form.name}
          onChange={v => setForm(s => ({ ...s, name: v }))}
          required
        />
        <Input
          label="Email Address"
          type="email"
          value={form.email}
          onChange={v => setForm(s => ({ ...s, email: v }))}
          required
        />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Input
          label="Phone Number"
          value={form.phone}
          onChange={v => setForm(s => ({ ...s, phone: v }))}
          placeholder="+233..."
        />
        <Input
          label="Subject"
          value={form.subject}
          onChange={v => setForm(s => ({ ...s, subject: v }))}
          placeholder="I'm interested in..."
        />
      </div>

      <Textarea
        label="Message"
        value={form.message}
        onChange={v => setForm(s => ({ ...s, message: v }))}
        rows={6}
        required
      />

      <div className="mt-4 flex flex-col sm:flex-row items-center gap-4">
        <button
          disabled={!canSubmit || status === 'loading'}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-8 py-4 text-white font-bold shadow-md hover:bg-blue-700 hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:hover:translate-y-0"
        >
          <span>{status === 'loading' ? 'Sending Message…' : 'Send Message'}</span>
          {!status && <ArrowRight className="w-5 h-5" />}
        </button>

        <div className="flex-1">
          {status === 'ok' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={"px-4 py-3 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm font-medium flex items-center gap-2 dark:bg-green-900/30 dark:border-green-800 dark:text-green-400" as any}
            >
              <CheckCircle className="w-4 h-4" />
              Thank you! We’ll reply within 24 hours.
            </motion.div>
          )}
          {status === 'error' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={"px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium flex items-center gap-2 dark:bg-red-900/30 dark:border-red-800 dark:text-red-400" as any}
            >
              <AlertCircle className="w-4 h-4" />
              Something went wrong. Please try again.
            </motion.div>
          )}
        </div>
      </div>
    </form>
  )
}

function Input({
  label, value, onChange, type = 'text', required, placeholder
}: {
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
  required?: boolean
  placeholder?: string
}) {
  return (
    <label className="grid gap-1.5 focus-within:text-blue-600 dark:focus-within:text-blue-400 transition-colors">
      <span className="text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">{label}{required && <span className="text-red-500">*</span>}</span>
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        type={type}
        placeholder={placeholder}
        required={required}
        className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 text-slate-900 outline-none transition-all focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-800/50 dark:text-white dark:border-slate-700 dark:focus:bg-slate-800 placeholder-slate-400"
      />
    </label>
  )
}

function Textarea({
  label, value, onChange, rows = 5, required
}: {
  label: string
  value: string
  onChange: (v: string) => void
  rows?: number
  required?: boolean
}) {
  return (
    <label className="grid gap-1.5 focus-within:text-blue-600 dark:focus-within:text-blue-400 transition-colors">
      <span className="text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">{label}{required && <span className="text-red-500">*</span>}</span>
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        rows={rows}
        required={required}
        className="w-full rounded-xl border border-slate-200 px-4 py-3 bg-slate-50 text-slate-900 outline-none transition-all focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-800/50 dark:text-white dark:border-slate-700 dark:focus:bg-slate-800 placeholder-slate-400 resize-y min-h-[120px]"
      />
    </label>
  )
}
