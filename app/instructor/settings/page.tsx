'use client'

import { useRouter } from 'next/navigation'
import { User, Bell, Shield, Palette, Settings, Sparkles, ChevronRight } from 'lucide-react'
import { useEffect, useState } from 'react'

export default function SettingsPage() {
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
                <div className="p-2 bg-blue-500/10 rounded-xl border border-blue-500/20">
                  <Settings className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <span className="px-3 py-1 bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[8px] font-bold rounded-full border border-blue-500/20 uppercase tracking-[0.2em]">
                  Operational Config
                </span>
              </div>
              <h1 className="text-4xl lg:text-5xl font-light tracking-tight text-gray-900 dark:text-white mb-2">System Parameters</h1>
              <p className="text-gray-500 dark:text-slate-400 text-lg font-light max-w-2xl mt-1">Manage entity state, broadcast filters, and security protocols.</p>
            </div>
            <div className="hidden md:block">
              <div className="w-16 h-16 bg-white dark:bg-white/5 rounded-2xl flex items-center justify-center border border-gray-200 dark:border-white/10 shadow-2xl">
                <Settings className="w-8 h-8 text-gray-400 dark:text-slate-500" />
              </div>
            </div>
          </div>
        </div>

        {/* Sections Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
          {[
            {
              title: 'Identity Protocol',
              description: 'Update entity bio, contact markers, and specialization matrix.',
              icon: User,
              color: 'text-blue-600 dark:text-blue-400',
              bg: 'bg-blue-500/10',
              path: '/instructor/settings/profile'
            },
            {
              title: 'Broadcast Filters',
              description: 'Configure frequency and channels for instructional updates.',
              icon: Bell,
              color: 'text-purple-600 dark:text-purple-400',
              bg: 'bg-purple-500/10',
              path: '/instructor/settings/notifications'
            },
            {
              title: 'Security & Auth',
              description: 'Modify access keys and verify encryption status.',
              icon: Shield,
              color: 'text-emerald-600 dark:text-emerald-400',
              bg: 'bg-emerald-500/10',
              path: '/instructor/settings/security'
            },
            {
              title: 'Aesthetic Interface',
              description: 'Toggle chromatic themes and visual polymorphism.',
              icon: Palette,
              color: 'text-amber-600 dark:text-amber-500',
              bg: 'bg-amber-500/10',
              path: '/instructor/settings/theme'
            }
          ].map((section, i) => (
            <div
              key={i}
              onClick={() => router.push(section.path)}
              className="bg-white/80 dark:bg-white/5 backdrop-blur-md rounded-[2rem] border border-gray-200 dark:border-white/10 p-10 shadow-xl group hover:shadow-2xl transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between"
            >
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-8">
                  <div className={`p-5 ${section.bg} rounded-3xl border border-white/5 group-hover:scale-110 transition-transform`}>
                    <section.icon className={`w-8 h-8 ${section.color}`} />
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-300 dark:text-slate-700 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                </div>
                <h3 className="text-2xl font-light text-gray-900 dark:text-white mb-3 tracking-tight">{section.title}</h3>
                <p className="text-gray-500 dark:text-slate-500 font-light leading-relaxed">{section.description}</p>
              </div>
              <div className="absolute top-0 right-0 w-32 h-32 bg-gray-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </div>
          ))}
        </div>

        {/* Command Center Abstract */}
        <div className="bg-white/80 dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] border border-gray-200 dark:border-white/10 p-12 text-center shadow-2xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-blue-600/5 dark:bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
          <div className="relative z-10 max-w-3xl mx-auto space-y-10">
            <div className="w-24 h-24 bg-gray-50 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center mx-auto mb-8 border border-gray-200 dark:border-white/10 shadow-inner group-hover:scale-95 transition-transform duration-700">
              <Settings className="w-12 h-12 text-gray-400 dark:text-slate-400 animate-spin-slow" />
            </div>
            <div>
              <h2 className="text-3xl font-light text-gray-900 dark:text-white mb-6 tracking-tight italic">Registry Integrity Operational</h2>
              <p className="text-gray-500 dark:text-slate-400 text-lg font-light leading-relaxed">
                Your account meta-data is synchronized across all active nodes. Changes committed to the registry are propagated with zero-latency to the instructional matrix.
              </p>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-blob { animation: blob 20s infinite; }
        .animation-delay-2000 { animation-delay: 4s; }
        .animate-spin-slow { animation: spin-slow 12s linear infinite; }
      `}</style>
    </div>
  )
}
