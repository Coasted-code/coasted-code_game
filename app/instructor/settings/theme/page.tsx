'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Palette,
  Sun,
  Moon,
  Monitor,
  ChevronLeft,
  Save,
  RotateCcw,
  Info,
  Sparkles,
  Layout,
  Type,
  MousePointer2,
  User,
  Shield,
  Bell,
  ArrowRight,
  ShieldCheck,
  Zap,
  Layers,
  Activity,
  ArrowLeft
} from 'lucide-react'

export default function ThemeSettingsPage() {
  const router = useRouter()
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')
  const [isLoading, setIsLoading] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const savedTheme = localStorage.getItem('instructorTheme') as 'light' | 'dark'
    if (savedTheme) {
      setTheme(savedTheme)
    }
  }, [])

  const handleSave = async () => {
    setIsLoading(true)
    try {
      localStorage.setItem('instructorTheme', theme)
      await new Promise(resolve => setTimeout(resolve, 1500))
      window.location.reload()
    } finally {
      setIsLoading(false)
    }
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-32 space-y-20 relative overflow-hidden transition-colors duration-700 font-plus-jakarta">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[5%] right-[5%] w-[800px] h-[800px] bg-blue-500/[0.02] rounded-full blur-[140px]"></div>
        <div className="absolute bottom-[5%] left-[5%] w-[600px] h-[600px] bg-purple-500/[0.02] rounded-full blur-[140px]"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto space-y-20">
        {/* Header Section */}
        <div className="cc-glass rounded-[4rem] p-12 lg:p-20 border-none shadow-2xl relative overflow-hidden group bg-white/40 dark:bg-white/[0.01]">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-amber-500/[0.02] dark:bg-amber-400/[0.01] rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-16 relative z-10">
            <div className="flex items-center gap-12">
              <button
                onClick={() => router.back()}
                className="p-5 bg-white/60 dark:bg-white/[0.03] hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-900 rounded-[2rem] transition-all text-slate-400 border border-slate-100 dark:border-white/5 shadow-sm active:scale-90"
              >
                <ArrowLeft strokeWidth={1.5} className="w-7 h-7" />
              </button>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.6)] animate-pulse"></div>
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-[0.4em] leading-none">Aesthetic Interface</span>
                </div>
                <h1 className="text-6xl lg:text-7xl font-semibold tracking-tight text-slate-900 dark:text-white leading-none uppercase tracking-tight">Interface</h1>
                <p className="text-slate-500 dark:text-slate-400 text-2xl font-light leading-relaxed max-w-2xl italic opacity-80">Synchronize the chromatic mode and visual harmonics of the instructional subsystem.</p>
              </div>
            </div>
            <button
              onClick={handleSave}
              disabled={isLoading}
              className="cc-btn-primary px-12 py-6 rounded-[2.5rem] flex items-center gap-6 shadow-2xl active:scale-95 disabled:opacity-50 text-[11px] font-bold uppercase tracking-[0.3em] transition-all"
            >
              <span>{isLoading ? 'Syncing...' : 'Commit Mutation'}</span>
              <Save strokeWidth={2} className="w-5 h-5 group-hover:rotate-12 transition-transform duration-500" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Navigation Sidebar */}
          <div className="lg:col-span-3 space-y-10">
            <div className="cc-glass rounded-[3.5rem] p-4 border-none shadow-2xl bg-white/40 dark:bg-white/[0.01] backdrop-blur-xl">
              {[
                { id: 'profile', icon: User, label: 'Identity', active: false, path: '/instructor/settings/profile' },
                { id: 'security', icon: Shield, label: 'Security', active: false, path: '/instructor/settings/security' },
                { id: 'notifications', icon: Bell, label: 'Alerts', active: false, path: '/instructor/settings/notifications' },
                { id: 'theme', icon: Layout, label: 'Interface', active: true, path: '/instructor/settings/theme' }
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => router.push(item.path)}
                  className={`w-full flex items-center gap-6 px-8 py-6 rounded-[2.5rem] transition-all duration-700 relative group ${item.active ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-2xl' : 'text-slate-400 hover:bg-slate-900/5 hover:text-slate-900 dark:hover:text-white'}`}
                >
                  <item.icon strokeWidth={1.5} className={`w-6 h-6 transition-transform group-hover:rotate-6 ${item.active ? 'text-white dark:text-slate-900' : 'text-slate-300'}`} />
                  <span className="text-[11px] font-bold uppercase tracking-[0.3em] leading-none">{item.label}</span>
                  {item.active && (
                    <div className="absolute right-6 w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]"></div>
                  )}
                </button>
              ))}
            </div>

            <div className="cc-glass rounded-[3.5rem] p-12 border-none shadow-2xl bg-white/40 dark:bg-white/[0.01] text-center space-y-6">
              <Activity strokeWidth={1} className="w-16 h-16 text-amber-500 mx-auto opacity-20" />
              <div className="space-y-2">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none opacity-60">Visual Fidelity</p>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-tight">Ultra Glass 4K</h4>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-9 space-y-16">
            {/* Spectral Selection */}
            <div className="cc-glass rounded-[4rem] p-12 lg:p-20 border-none shadow-2xl space-y-20 bg-white/40 dark:bg-white/[0.01]">
              <div className="flex items-center gap-8">
                <div className="w-16 h-16 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2rem] flex items-center justify-center border border-white/10 dark:border-black/10 shadow-2xl transition-transform hover:rotate-6 duration-700">
                  <Palette strokeWidth={1.5} className="w-8 h-8" />
                </div>
                <h3 className="text-4xl font-semibold text-slate-900 dark:text-white tracking-tight uppercase leading-none">Spectral Mode</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                {[
                  { id: 'light', label: 'Luminous', icon: Sun, desc: 'Clean, high-contrast spectrum for daylight focus.', color: 'amber' },
                  { id: 'dark', label: 'Atmospheric', icon: Moon, desc: 'Deep-slate, low-emission spectrum for duration focus.', color: 'blue' }
                ].map(opt => (
                  <div
                    key={opt.id}
                    onClick={() => setTheme(opt.id as any)}
                    className={`relative p-12 rounded-[4rem] border transition-all duration-1000 cursor-pointer group shadow-2xl flex flex-col gap-12 ${theme === opt.id ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 scale-[1.02] border-none' : 'bg-white/40 dark:bg-white/[0.01] border-slate-100 dark:border-white/5 hover:bg-slate-900/5 dark:hover:bg-white/5'}`}
                  >
                    <div className="flex items-center justify-between relative z-10">
                      <div className={`w-20 h-20 rounded-[2.5rem] flex items-center justify-center border shadow-inner transition-transform duration-700 group-hover:rotate-12 ${theme === opt.id ? 'bg-white/10 border-white/10' : 'bg-white/60 dark:bg-white/5 border-slate-100 dark:border-white/5'}`}>
                        <opt.icon strokeWidth={1} className={`w-10 h-10 ${theme === opt.id ? 'text-white dark:text-slate-900' : 'text-slate-300'}`} />
                      </div>
                      {theme === opt.id && (
                        <div className="w-3 h-3 bg-blue-500 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.8)] animate-pulse"></div>
                      )}
                    </div>
                    <div className="space-y-4 relative z-10">
                      <h4 className={`text-4xl font-semibold tracking-tight uppercase leading-none transition-colors duration-700 ${theme === opt.id ? 'text-white dark:text-slate-900' : 'text-slate-400'}`}>{opt.label}</h4>
                      <p className={`text-lg font-light italic leading-relaxed opacity-60 transition-colors duration-700 ${theme === opt.id ? 'text-white dark:text-slate-900' : 'text-slate-500 dark:text-slate-500'}`}>{opt.desc}</p>
                    </div>

                    {/* Mini UI Preview */}
                    <div className="pt-6 flex gap-4 relative z-10">
                      <div className={`h-12 flex-1 rounded-2xl border transition-colors duration-700 ${opt.id === 'light' ? 'bg-slate-50 border-slate-100' : 'bg-slate-800 border-white/5'}`}></div>
                      <div className={`h-12 w-20 rounded-2xl shadow-xl transition-colors duration-700 ${opt.id === 'light' ? 'bg-blue-600' : 'bg-blue-500'}`}></div>
                    </div>

                    {theme === opt.id && (
                      <div className="absolute inset-0 bg-blue-500/[0.05] dark:bg-blue-500/[0.02] rounded-[4rem] pointer-events-none"></div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Visual Fidelity Sections */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="cc-glass rounded-[4rem] p-12 border-none shadow-2xl flex items-center gap-10 group bg-white/40 dark:bg-white/[0.01] hover:scale-[1.02] transition-all duration-700">
                <div className="w-20 h-20 bg-slate-100 dark:bg-white/5 rounded-[2.5rem] flex items-center justify-center border border-slate-200/50 dark:border-white/5 group-hover:rotate-6 transition-transform duration-700 shadow-inner">
                  <Type strokeWidth={1.5} className="w-10 h-10 text-slate-400" />
                </div>
                <div className="space-y-2">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.4em] leading-none opacity-60">Typography</p>
                  <p className="text-2xl font-semibold text-slate-900 dark:text-white tracking-tight uppercase">Plus Jakarta</p>
                </div>
              </div>

              <div className="cc-glass rounded-[4rem] p-12 border-none shadow-2xl flex items-center gap-10 group bg-white/40 dark:bg-white/[0.01] hover:scale-[1.02] transition-all duration-700">
                <div className="w-20 h-20 bg-slate-100 dark:bg-white/5 rounded-[2.5rem] flex items-center justify-center border border-slate-200/50 dark:border-white/5 group-hover:rotate-6 transition-transform duration-700 shadow-inner">
                  <Layers strokeWidth={1.5} className="w-10 h-10 text-slate-400" />
                </div>
                <div className="space-y-2">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.4em] leading-none opacity-60">Fidelity</p>
                  <p className="text-2xl font-semibold text-slate-900 dark:text-white tracking-tight uppercase">Ultra Glass</p>
                </div>
              </div>
            </div>

            {/* Compliance Footer */}
            <div className="cc-glass p-12 lg:p-16 rounded-[4.5rem] border-none shadow-2xl flex flex-col md:flex-row items-center gap-12 bg-blue-600/[0.03] dark:bg-white/[0.01] backdrop-blur-md">
              <div className="w-24 h-24 bg-white/60 dark:bg-white/[0.02] rounded-[3rem] flex items-center justify-center border border-slate-100 dark:border-white/5 shadow-inner transition-transform hover:scale-110 duration-1000">
                <ShieldCheck strokeWidth={1} className="w-12 h-12 text-blue-500" />
              </div>
              <div className="flex-1 text-center md:text-left space-y-4">
                <h4 className="text-sm font-bold text-blue-600 dark:text-blue-400 uppercase tracking-[0.4em] leading-none mb-2">Interface Sovereignty</h4>
                <p className="text-lg text-slate-500 dark:text-slate-400 leading-relaxed font-light italic opacity-80">
                  Chromatic modes are synchronized across the instructor subsystem. Some legacy modules may require manual re-validation for full polymorphic rendering.
                </p>
              </div>
              <button className="text-[11px] font-bold text-slate-900 dark:text-white uppercase tracking-[0.4em] flex items-center gap-4 group transition-all">
                Registry Policy <ArrowRight strokeWidth={2} className="w-5 h-5 group-hover:translate-x-3 transition-transform duration-700" />
              </button>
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
        .animate-blob { animation: blob 20s infinite; }
      `}</style>
    </div>
  )
}
