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
  Layers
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
      await new Promise(resolve => setTimeout(resolve, 1000))
      window.location.reload()
    } finally {
      setIsLoading(false)
    }
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-24 space-y-12 relative overflow-hidden transition-colors duration-500 font-plus-jakarta">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[5%] right-[5%] w-[500px] h-[500px] bg-blue-500/[0.03] rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[5%] left-[5%] w-[400px] h-[400px] bg-indigo-500/[0.03] rounded-full blur-[100px]"></div>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto space-y-12">
        {/* Header Section */}
        <div className="cc-glass rounded-[3rem] p-10 lg:p-16 border shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-amber-500/[0.05] dark:bg-amber-400/[0.02] rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-10 relative z-10">
            <div className="flex items-center gap-8">
              <button
                onClick={() => router.back()}
                className="p-4 bg-white/50 dark:bg-white/[0.03] hover:bg-white dark:hover:bg-white/[0.08] rounded-[1.5rem] transition-all text-slate-400 hover:text-blue-500 border border-slate-200 dark:border-white/10 shadow-sm"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em]">Aesthetic Interface</span>
                </div>
                <h1 className="text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white uppercase tracking-tight">Chromatic <span className="text-amber-500">Mode</span></h1>
              </div>
            </div>
            <button
              onClick={handleSave}
              disabled={isLoading}
              className="cc-btn-primary px-10 py-5 rounded-[2rem] flex items-center gap-3 shadow-[0_20px_50px_rgba(37,99,235,0.3)] active:scale-95 disabled:opacity-50"
            >
              <span className="font-bold text-sm uppercase tracking-widest">{isLoading ? 'Syncing...' : 'Commit Mutation'}</span>
              <Save className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Navigation Sidebar */}
          <div className="lg:col-span-3 space-y-6">
            <div className="cc-glass rounded-[2.5rem] p-4 border shadow-xl">
              {[
                { id: 'profile', icon: User, label: 'Identity Protocol', active: false, path: '/instructor/settings/profile' },
                { id: 'security', icon: Shield, label: 'Security & Auth', active: false, path: '/instructor/settings/security' },
                { id: 'notifications', icon: Bell, label: 'Alert Filters', active: false, path: '/instructor/settings/notifications' },
                { id: 'theme', icon: Layout, label: 'UI Interface', active: true, path: '/instructor/settings/theme' }
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => router.push(item.path)}
                  className={`w-full flex items-center gap-4 px-6 py-5 rounded-[1.5rem] transition-all duration-300 ${item.active ? 'bg-blue-600 text-white shadow-xl shadow-blue-900/30' : 'text-slate-500 dark:text-slate-400 hover:bg-blue-500/5 hover:text-blue-600'}`}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] leading-none">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-9 space-y-12">
            {/* Theme Selector */}
            <div className="cc-glass rounded-[3.5rem] p-12 lg:p-16 border shadow-2xl space-y-12">
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 bg-amber-500/10 rounded-[1.5rem] flex items-center justify-center border border-amber-500/10">
                  <Palette className="w-7 h-7 text-amber-600 dark:text-amber-400" />
                </div>
                <h3 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight uppercase tracking-tight">Spectral Selection</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {[
                  { id: 'light', label: 'Luminous', icon: Sun, desc: 'Clean, high-contrast spectrum for daylight focus.', color: 'amber' },
                  { id: 'dark', label: 'Atmospheric', icon: Moon, desc: 'Deep-slate, low-emission spectrum for duration focus.', color: 'blue' }
                ].map(opt => (
                  <div
                    key={opt.id}
                    onClick={() => setTheme(opt.id as any)}
                    className={`relative p-10 rounded-[3rem] border transition-all duration-500 cursor-pointer group shadow-sm flex flex-col gap-8 ${theme === opt.id ? 'border-amber-500/50 bg-amber-500/5 shadow-2xl scale-[1.02]' : 'bg-white/40 dark:bg-white/[0.02] border-slate-200 dark:border-white/10 hover:border-slate-300'}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className={`w-16 h-16 bg-${opt.color}-500/10 rounded-[1.5rem] flex items-center justify-center border border-${opt.color}-500/10 group-hover:scale-110 transition-transform`}>
                        <opt.icon className={`w-8 h-8 text-${opt.color}-600 dark:text-${opt.color}-400`} />
                      </div>
                      {theme === opt.id && (
                        <div className="p-2 bg-emerald-500 rounded-full shadow-lg shadow-emerald-500/30">
                          <ShieldCheck className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <h4 className={`text-2xl font-bold tracking-tight uppercase ${theme === opt.id ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>{opt.label}</h4>
                      <p className="text-sm font-light text-slate-500 dark:text-slate-500 italic leading-relaxed">{opt.desc}</p>
                    </div>

                    {/* Mini UI Preview inside the card */}
                    <div className="pt-4 flex gap-2">
                      <div className={`h-8 flex-1 rounded-lg ${opt.id === 'light' ? 'bg-slate-100' : 'bg-slate-800'} border dark:border-white/10`}></div>
                      <div className={`h-8 w-12 rounded-lg ${opt.id === 'light' ? 'bg-blue-600' : 'bg-blue-500'} shadow-md`}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Visual Fidelity Sections */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="cc-glass rounded-[3rem] p-10 border shadow-xl flex items-center gap-6 group hover:border-purple-500/30 transition-all">
                <div className="w-14 h-14 bg-purple-500/10 rounded-2xl flex items-center justify-center border border-purple-500/10 group-hover:scale-110 transition-transform">
                  <Type className="w-7 h-7 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Typography</p>
                  <p className="text-xl font-bold text-slate-900 dark:text-white tracking-tight uppercase">Plus Jakarta Sans</p>
                </div>
              </div>

              <div className="cc-glass rounded-[3rem] p-10 border shadow-xl flex items-center gap-6 group hover:border-emerald-500/30 transition-all">
                <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center border border-emerald-500/10 group-hover:scale-110 transition-transform">
                  <Layers className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Fidelity</p>
                  <p className="text-xl font-bold text-slate-900 dark:text-white tracking-tight uppercase tracking-tight">Ultra Glassmorphism</p>
                </div>
              </div>
            </div>

            {/* Compliance Footer */}
            <div className="cc-glass p-10 lg:p-12 rounded-[3.5rem] border border-blue-500/10 flex flex-col md:flex-row items-center gap-10 bg-blue-600/[0.03] dark:bg-blue-500/[0.01]">
              <div className="w-20 h-20 bg-blue-500/10 rounded-[1.75rem] flex items-center justify-center border border-blue-500/10 min-w-[5rem] shadow-sm">
                <ShieldCheck className="w-10 h-10 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1 text-center md:text-left space-y-2">
                <h4 className="text-sm font-bold text-blue-700 dark:text-blue-400 uppercase tracking-[0.2em] leading-none mb-2">Interface Sovereignty</h4>
                <p className="text-sm text-slate-500 dark:text-slate-500 leading-relaxed font-medium italic opacity-80">
                  Chromatic modes are synchronized across the instructor subsystem. Some legacy modules may require manual re-validation for full polymorphic rendering.
                </p>
              </div>
              <button className="text-[11px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-[0.3em] flex items-center gap-2 group hover:gap-4 transition-all">
                Registry Policy <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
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
