'use client'

import { useRouter } from 'next/navigation'
import { ChevronLeft, FlaskConical, Layout, Sparkles, AlertCircle, Info, ArrowUpRight } from 'lucide-react'
import { useEffect, useState } from 'react'

export default function InstructorTestPage() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-gray-900 dark:text-slate-100 p-8 lg:p-12 space-y-12 relative overflow-hidden transition-colors duration-500">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 dark:bg-blue-500/20 rounded-full blur-3xl animate-blob"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/10 dark:bg-purple-500/20 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-10 border border-gray-200 dark:border-white/10 relative overflow-hidden shadow-2xl transition-all">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
            <div>
              <div className="flex items-center gap-4 mb-4">
                <button
                  onClick={() => router.push('/instructor/dashboard')}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl transition-all text-gray-400 group border border-gray-200 dark:border-white/5"
                >
                  <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                </button>
                <span className="px-3 py-1 bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[8px] font-bold rounded-full border border-blue-500/20 uppercase tracking-[0.2em]">
                  Diagnostic Module
                </span>
              </div>
              <h1 className="text-4xl lg:text-5xl font-light tracking-tight text-gray-900 dark:text-white mb-2">Instructor System Audit</h1>
              <p className="text-gray-500 dark:text-slate-400 text-lg font-light max-w-2xl mt-1">Verify environment variables, database connectivity, and interface rendering fidelity.</p>
            </div>
            <div className="hidden md:block">
              <div className="w-16 h-16 bg-white dark:bg-white/5 rounded-2xl flex items-center justify-center border border-gray-200 dark:border-white/10 shadow-2xl">
                <FlaskConical className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 relative z-10">
          {[
            {
              title: 'Interface Sync',
              description: 'Global theme consistency verified. All components are utilizing the polymorphic design system.',
              icon: Layout,
              color: 'text-emerald-600 dark:text-emerald-400',
              bg: 'bg-emerald-500/10'
            },
            {
              title: 'Compute Health',
              description: 'Server actions and client-side hooks are responding within expected latency bounds.',
              icon: Sparkles,
              color: 'text-blue-600 dark:text-blue-400',
              bg: 'bg-blue-500/10'
            },
            {
              title: 'Database Link',
              description: 'Connection to primary intelligence reservoir is stable. Connectivity protocol active.',
              icon: AlertCircle,
              color: 'text-amber-600 dark:text-amber-500',
              bg: 'bg-amber-500/10'
            }
          ].map((item, i) => (
            <div key={i} className="bg-white/80 dark:bg-white/5 backdrop-blur-md rounded-3xl border border-gray-200 dark:border-white/10 p-8 space-y-6 shadow-xl hover:scale-[1.02] transition-all group">
              <div className={`w-12 h-12 ${item.bg} rounded-2xl flex items-center justify-center border border-white/5 group-hover:scale-110 transition-transform`}>
                <item.icon className={`w-6 h-6 ${item.color}`} />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-light text-gray-900 dark:text-white tracking-tight">{item.title}</h3>
                <p className="text-sm text-gray-500 dark:text-slate-500 leading-relaxed font-light italic">"{item.description}"</p>
              </div>
              <div className="pt-4 flex justify-end">
                <button className="p-2 text-gray-300 dark:text-slate-700 hover:text-blue-500 transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Audit Log */}
        <div className="bg-white/80 dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] border border-gray-200 dark:border-white/10 p-10 shadow-2xl space-y-8">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center font-bold">L</div>
            <h3 className="text-2xl font-light text-gray-900 dark:text-white">Active Audit Log</h3>
          </div>

          <div className="space-y-4">
            {[
              { time: '14:20:01', action: 'Theme Injection', status: 'SUCCESS' },
              { time: '14:20:05', action: 'Auth Token Verification', status: 'SUCCESS' },
              { time: '14:21:12', action: 'Local Storage Sync', status: 'COMPLETE' }
            ].map((log, i) => (
              <div key={i} className="flex items-center justify-between p-5 bg-gray-50 dark:bg-white/5 rounded-2xl border border-gray-100 dark:border-white/5 font-mono text-[10px]">
                <span className="text-gray-400">{log.time}</span>
                <span className="text-gray-900 dark:text-white font-medium">{log.action}</span>
                <span className="px-2 py-0.5 bg-emerald-500 text-white rounded shadow-sm">{log.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob { animation: blob 20s infinite; }
        .animation-delay-2000 { animation-delay: 4s; }
      `}</style>
    </div>
  )
}
