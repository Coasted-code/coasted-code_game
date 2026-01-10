'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Palette, Sun, Moon, Monitor, ChevronLeft, Save, RotateCcw, Info, Sparkles, Layout, Type, MousePointer2 } from 'lucide-react'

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
      // Force a reload or notify the layout if needed, 
      // but since it reads from localStorage on mount, a simple refresh or just navigating away works.
      // However, for immediate effect without refresh, we might need a custom event or context.
      // For now, let's just save and alert.
      await new Promise(resolve => setTimeout(resolve, 1000))
      alert('Aesthetic parameters committed. Refresh may be required for global propagation.')
      window.location.reload() // Force reload to apply theme globally via layout
    } finally {
      setIsLoading(false)
    }
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-gray-900 dark:text-slate-100 p-8 lg:p-12 space-y-12 relative overflow-hidden transition-colors duration-500">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-10 w-96 h-96 bg-blue-500/10 dark:bg-blue-500/20 rounded-full blur-3xl animate-blob"></div>
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-purple-500/10 dark:bg-purple-500/20 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto space-y-12 pb-24">
        {/* Header */}
        <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-10 border border-gray-200 dark:border-white/10 relative overflow-hidden shadow-2xl transition-all">
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
            <div className="flex items-center gap-8">
              <button
                onClick={() => router.back()}
                className="p-3 hover:bg-gray-100 dark:hover:bg-white/10 rounded-2xl transition-all text-gray-400 group border border-gray-200 dark:border-white/5"
              >
                <ChevronLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
              </button>
              <div>
                <h1 className="text-4xl lg:text-5xl font-light tracking-tight text-gray-900 dark:text-white">Aesthetic Interface</h1>
                <p className="text-[10px] font-bold text-gray-400 dark:text-slate-600 uppercase tracking-[0.2em] mt-1">Luminous / Atmospheric / Polymorphic</p>
              </div>
            </div>
            <div className="flex gap-4">
              <button
                onClick={handleSave}
                disabled={isLoading}
                className="px-10 py-5 bg-blue-600 text-white rounded-2xl hover:bg-blue-500 transition-all shadow-2xl shadow-blue-900/40 font-medium active:scale-95 disabled:opacity-50 flex items-center gap-3 border border-blue-400/20"
              >
                {isLoading ? 'Syncing...' : 'Commit Mutation'}
                <Save className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Theme Grid */}
        <div className="bg-white/80 dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] p-12 border border-gray-200 dark:border-white/10 shadow-xl space-y-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-600 text-white rounded-[1.25rem] flex items-center justify-center font-bold shadow-lg shadow-amber-900/20">
              <Palette className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-light text-gray-900 dark:text-white">Chromatic Mode</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              { id: 'light', label: 'Luminous', icon: Sun, desc: 'Clean, high-contrast spectrum for daylight operations.', color: 'text-amber-500', bg: 'bg-amber-500/5' },
              { id: 'dark', label: 'Atmospheric', icon: Moon, desc: 'Deep-slate, low-emission spectrum for duration focus.', color: 'text-blue-500', bg: 'bg-blue-500/5' }
            ].map(opt => (
              <div
                key={opt.id}
                onClick={() => setTheme(opt.id as any)}
                className={`relative p-8 rounded-[2rem] border transition-all duration-500 cursor-pointer group overflow-hidden ${theme === opt.id ? 'border-blue-500 bg-blue-500/10 shadow-2xl scale-[1.02]' : 'border-gray-100 dark:border-white/5 bg-gray-50 dark:bg-white/5 hover:border-gray-300 dark:hover:border-white/10'}`}
              >
                <div className="relative z-10 flex items-start gap-6">
                  <div className={`p-4 rounded-2xl ${opt.bg} border border-white/5 group-hover:scale-110 transition-transform`}>
                    <opt.icon className={`w-8 h-8 ${opt.color}`} />
                  </div>
                  <div className="space-y-2">
                    <h3 className={`text-xl font-light tracking-tight ${theme === opt.id ? 'text-blue-600 dark:text-blue-400' : 'text-gray-900 dark:text-white'}`}>{opt.label}</h3>
                    <p className="text-xs text-gray-500 dark:text-slate-500 italic font-light leading-relaxed">{opt.desc}</p>
                  </div>
                </div>
                {theme === opt.id && (
                  <div className="absolute bottom-4 right-4 animate-in zoom-in duration-300">
                    <Sparkles className="w-5 h-5 text-blue-500/40" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Visual Fidelity Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Typography Abstract */}
          <div className="bg-white/80 dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] p-10 border border-gray-200 dark:border-white/10 shadow-xl space-y-8 opacity-60">
            <div className="flex items-center gap-4">
              <Type className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              <h3 className="text-xl font-light text-gray-900 dark:text-white">Typography Scale</h3>
            </div>
            <div className="space-y-4">
              <div className="h-2 w-full bg-gray-100 dark:bg-white/5 rounded-full overflow-hidden">
                <div className="h-full w-1/2 bg-blue-600 rounded-full"></div>
              </div>
              <p className="text-[10px] text-gray-400 dark:text-slate-600 font-bold uppercase tracking-widest text-center">Standard Intelligence (Adaptive)</p>
            </div>
          </div>

          {/* Motion Fidelity */}
          <div className="bg-white/80 dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] p-10 border border-gray-200 dark:border-white/10 shadow-xl space-y-8 opacity-60">
            <div className="flex items-center gap-4">
              <MousePointer2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-xl font-light text-gray-900 dark:text-white">Motion Fidelity</h3>
            </div>
            <div className="flex justify-center">
              <div className="w-12 h-12 bg-blue-500/20 rounded-full animate-ping"></div>
            </div>
          </div>
        </div>

        {/* Preview Disclaimer */}
        <div className="p-8 bg-blue-600/5 dark:bg-blue-500/5 rounded-[2rem] border border-blue-500/10 backdrop-blur-sm flex items-start gap-4">
          <div className="p-2 bg-blue-500/10 rounded-lg shrink-0">
            <Info className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-blue-700 dark:text-blue-300 mb-1 uppercase tracking-widest">Global Chromatic Consistency</h4>
            <p className="text-xs text-gray-500 dark:text-slate-500 font-light italic leading-relaxed">
              Chromatic modes are synchronized across the instructor subsystem. Some legacy modules may require manual re-validation for full polymorphic rendering.
            </p>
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
