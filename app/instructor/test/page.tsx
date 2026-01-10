'use client'

import { useRouter } from 'next/navigation'
import {
  ChevronLeft,
  FlaskConical,
  Layout,
  Sparkles,
  AlertCircle,
  Info,
  ArrowUpRight,
  Zap,
  ShieldCheck,
  BrainCircuit,
  Globe,
  Monitor,
  CheckCircle2,
  Clock,
  Terminal,
  ArrowRight,
  Loader2
} from 'lucide-react'
import { useEffect, useState } from 'react'

export default function InstructorTestPage() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-24 space-y-12 relative overflow-hidden transition-colors duration-500 font-plus-jakarta bg-white dark:bg-[#0B0F1A]">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[5%] right-[5%] w-[600px] h-[600px] bg-blue-500/[0.03] rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[5%] left-[5%] w-[500px] h-[500px] bg-purple-500/[0.03] rounded-full blur-[100px]"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto space-y-12">
        {/* Header Section */}
        <div className="cc-glass rounded-[3.5rem] p-10 lg:p-16 border shadow-2xl relative overflow-hidden group bg-white/40 dark:bg-white/[0.02]">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/[0.05] rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-12 relative z-10">
            <div className="space-y-6 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-4">
                <button
                  onClick={() => router.push('/instructor/dashboard')}
                  className="p-4 bg-white dark:bg-white/[0.05] border border-slate-200 dark:border-white/10 rounded-2xl text-slate-400 hover:text-blue-500 transition-all active:scale-90"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <span className="px-5 py-2 bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-bold rounded-full border border-blue-500/20 uppercase tracking-[0.3em]">
                  System Diagnostic
                </span>
              </div>
              <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight uppercase tracking-tight">
                Integrity <span className="text-blue-600 dark:text-blue-400">Audit</span>
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-xl font-light leading-relaxed max-w-2xl italic">
                Verify environmental variables, database connectivity, and interface rendering fidelity across the distributed operational network.
              </p>
            </div>

            <div className="relative group">
              <div className="w-32 h-32 bg-blue-600 rounded-[3rem] flex items-center justify-center shadow-[0_30px_70px_rgba(37,99,235,0.4)] transition-all duration-700 group-hover:rotate-12 group-hover:scale-110">
                <FlaskConical className="w-14 h-14 text-white" />
              </div>
              <div className="absolute -bottom-4 -right-4 p-4 bg-emerald-500 rounded-3xl shadow-xl border-4 border-white dark:border-[#0B0F1A] animate-bounce">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Diagnostic Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 relative z-10">
          {[
            {
              title: 'Interface Sync',
              description: 'Global theme consistency verified. All components are utilizing the polymorphic design system.',
              icon: Layout,
              color: 'text-emerald-500',
              bg: 'bg-emerald-500/10',
              status: 'Synchronized'
            },
            {
              title: 'Compute Health',
              description: 'Server actions and client-side hooks are responding within expected latency bounds.',
              icon: Zap,
              color: 'text-blue-500',
              bg: 'bg-blue-500/10',
              status: 'Optimized'
            },
            {
              title: 'Registry Link',
              description: 'Connection to primary intelligence reservoir is stable. Connectivity protocol active.',
              icon: Globe,
              color: 'text-purple-500',
              bg: 'bg-purple-500/10',
              status: 'Linked'
            }
          ].map((item, i) => (
            <div key={i} className="cc-glass rounded-[3rem] border border-slate-200 dark:border-white/5 p-10 space-y-8 shadow-xl hover:shadow-2xl transition-all duration-500 group relative overflow-hidden bg-white/40 dark:bg-white/[0.02]">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/[0.02] rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>

              <div className="flex items-center justify-between">
                <div className={`w-16 h-16 ${item.bg} rounded-2xl flex items-center justify-center border border-white/10 group-hover:scale-110 transition-transform duration-500`}>
                  <item.icon className={`w-8 h-8 ${item.color}`} />
                </div>
                <div className="px-4 py-1.5 bg-white dark:bg-white/[0.05] rounded-full border border-slate-100 dark:border-white/10">
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{item.status}</span>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white uppercase tracking-tight">{item.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-light italic opacity-80">"{item.description}"</p>
              </div>

              <div className="pt-4 flex items-center justify-between border-t border-slate-100 dark:border-white/5">
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map(dot => (
                    <div key={dot} className={`w-1.5 h-1.5 rounded-full ${dot <= 4 ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-white/10'}`}></div>
                  ))}
                </div>
                <button className="text-slate-400 hover:text-blue-500 transition-colors">
                  <ArrowUpRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Audit Log Section */}
        <div className="cc-glass rounded-[3.5rem] border border-slate-200 dark:border-white/5 p-12 lg:p-16 shadow-2xl space-y-12 bg-white/60 dark:bg-white/[0.02]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 bg-blue-600 text-white rounded-[1.5rem] flex items-center justify-center font-bold text-2xl shadow-xl shadow-blue-900/20">
                <Terminal className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-3xl font-bold text-slate-900 dark:text-white uppercase tracking-tight">Active Audit Log</h3>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em]">Real-time Event Stream</p>
              </div>
            </div>
            <div className="flex items-center gap-4 px-6 py-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
              <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">System Nominal</span>
            </div>
          </div>

          <div className="space-y-4 font-plus-jakarta">
            {[
              { time: '14:20:01.42', action: 'Theme Injection Sequence', status: 'SUCCESS', details: 'Polymorphic design system applied to root.' },
              { time: '14:20:05.12', action: 'Identity Marker Verification', status: 'SUCCESS', details: 'Auth token validated against primary registry.' },
              { time: '14:21:12.88', action: 'Local Registry Synchronization', status: 'COMPLETE', details: 'Offline storage parity achieved with cloud mirror.' },
              { time: '14:22:04.15', action: 'Interface Sovereignty Audit', status: 'SUCCESS', details: 'Vanguard aesthetics confirmed across 14 nodes.' }
            ].map((log, i) => (
              <div key={i} className="flex flex-col md:flex-row md:items-center justify-between p-8 bg-white/40 dark:bg-black/20 rounded-[2rem] border border-slate-100 dark:border-white/[0.03] hover:border-blue-500/20 transition-all group animate-in slide-in-from-left-4 duration-500" style={{ animationDelay: `${i * 100}ms` }}>
                <div className="flex items-center gap-8 mb-4 md:mb-0">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest font-mono">{log.time}</span>
                  <div className="space-y-1">
                    <span className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-500 transition-colors uppercase tracking-tight">{log.action}</span>
                    <p className="text-xs text-slate-500 dark:text-slate-500 italic font-light leading-none">{log.details}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`px-4 py-1.5 ${log.status === 'SUCCESS' || log.status === 'COMPLETE' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-blue-500/10 text-blue-600'} text-[9px] font-black rounded-lg border border-white/10 uppercase tracking-widest`}>
                    {log.status}
                  </span>
                  <div className="w-10 h-10 bg-slate-100 dark:bg-white/[0.05] rounded-xl flex items-center justify-center text-slate-300 dark:text-slate-700">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-10 text-center">
            <button
              onClick={() => router.push('/instructor/dashboard')}
              className="inline-flex items-center gap-4 px-10 py-5 bg-slate-900 dark:bg-white text-white dark:text-black rounded-2xl font-bold text-[11px] uppercase tracking-[0.3em] hover:scale-105 active:scale-95 transition-all shadow-2xl group"
            >
              Reset Diagnostic Environment
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob { animation: blob 15s infinite; }
      `}</style>
    </div>
  )
}
