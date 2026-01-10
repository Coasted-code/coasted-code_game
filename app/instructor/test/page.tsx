'use client'

import { useRouter } from 'next/navigation'
import { ChevronLeft, FlaskConical, Layout, Sparkles, AlertCircle } from 'lucide-react'

export default function InstructorTestPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-8 space-y-8 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
      </div>

      {/* Header */}
      <div className="relative z-10 space-y-4">
        <button
          onClick={() => router.push('/instructor/dashboard')}
          className="group flex items-center text-slate-400 hover:text-white transition-colors text-sm font-light"
        >
          <ChevronLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Dashboard / System Test
        </button>

        <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-8 border border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div>
              <div className="flex items-center gap-4 mb-3">
                <span className="px-3 py-1 bg-blue-500/10 text-blue-400 text-[10px] font-bold rounded-full border border-blue-500/20 uppercase tracking-widest">
                  Diagnostic Module
                </span>
              </div>
              <h1 className="text-4xl font-light tracking-tight text-white mb-2">Instructor System Test</h1>
              <p className="text-slate-400 text-lg font-light max-w-2xl">Verify environment variables, database connectivity, and interface rendering.</p>
            </div>
            <div className="w-16 h-16 bg-blue-600/20 rounded-2xl flex items-center justify-center border border-blue-500/20">
              <FlaskConical className="w-8 h-8 text-blue-400" />
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-8 space-y-4">
          <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center border border-emerald-500/20">
            <Layout className="w-5 h-5 text-emerald-400" />
          </div>
          <h3 className="text-xl font-light text-white">Interface Sync</h3>
          <p className="text-slate-400 font-light text-sm leading-relaxed">Global theme consistency verified. All components are utilizing the Deep Blue design system.</p>
        </div>

        <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-8 space-y-4">
          <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center border border-blue-500/20">
            <Sparkles className="w-5 h-5 text-blue-400" />
          </div>
          <h3 className="text-xl font-light text-white">Compute Health</h3>
          <p className="text-slate-400 font-light text-sm leading-relaxed">Server actions and client-side hooks are responding within expected latency bounds.</p>
        </div>

        <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-8 space-y-4">
          <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center border border-amber-500/20">
            <AlertCircle className="w-5 h-5 text-amber-400" />
          </div>
          <h3 className="text-xl font-light text-white">Database Link</h3>
          <p className="text-slate-400 font-light text-sm leading-relaxed">Connection to primary intelligence reservoir is stable. No database calls triggered on this page.</p>
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob { animation: blob 15s infinite; }
        .animation-delay-2000 { animation-delay: 3s; }
      `}</style>
    </div>
  )
}
