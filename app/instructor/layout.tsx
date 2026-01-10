'use client'

import { useState, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import {
  Calendar,
  BookOpen,
  Users,
  Settings,
  LogOut,
  FileText,
  MessageSquare,
  AlertCircle,
  LayoutDashboard,
  Sparkles,
  ChevronRight,
  Code,
  Sun,
  Moon,
  ShieldCheck,
  ChevronDown,
  Activity,
  Zap,
  Cpu
} from 'lucide-react'

export default function InstructorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [instructor, setInstructor] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const savedTheme = localStorage.getItem('instructorTheme') as 'light' | 'dark' | null
    if (savedTheme) {
      setTheme(savedTheme)
    }

    const checkAuth = () => {
      if (typeof window !== 'undefined') {
        const path = window.location.pathname
        if (path === '/instructor/login' || path === '/instructor/signup' || path.includes('/minimal-login')) {
          setLoading(false)
          return
        }
      }

      const token = localStorage.getItem('instructorToken')
      if (!token) {
        router.push('/instructor/login')
        setLoading(false)
        return
      }

      const instructorData = localStorage.getItem('instructorData')
      if (instructorData) {
        try {
          const parsedData = JSON.parse(instructorData)
          setInstructor(parsedData)
          setLoading(false)
        } catch (error) {
          console.error('Error parsing instructor data:', error)
          setLoading(false)
        }
      } else {
        setLoading(false)
      }
    }

    const timer = setTimeout(checkAuth, 100)
    return () => clearTimeout(timer)
  }, [router])

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(newTheme)
    localStorage.setItem('instructorTheme', newTheme)
  }

  const logout = () => {
    localStorage.removeItem('instructorToken')
    localStorage.removeItem('instructorData')
    router.push('/instructor/login')
  }

  const isAuthPage = pathname === '/instructor/login' || pathname === '/instructor/signup' || pathname.includes('/minimal-login')

  if (isAuthPage) {
    return <>{children}</>
  }

  if (loading) {
    return (
      <div className={`flex items-center justify-center min-h-screen ${theme === 'dark' ? 'bg-[#0B0F1A]' : 'bg-white'}`}>
        <div className="text-center space-y-8 animate-in fade-in duration-1000">
          <div className="relative w-20 h-20 mx-auto">
            <div className={`absolute inset-0 rounded-[2rem] border-t-2 ${theme === 'dark' ? 'border-blue-500' : 'border-blue-600'} animate-spin`}></div>
            <div className={`absolute inset-3 rounded-[1.5rem] border-b-2 ${theme === 'dark' ? 'border-purple-500' : 'border-purple-600'} animate-spin-reverse`}></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <Sparkles className={`w-6 h-6 ${theme === 'dark' ? 'text-white' : 'text-slate-900'} opacity-20`} />
            </div>
          </div>
          <div className="space-y-2">
            <p className={`text-[10px] font-bold uppercase tracking-[0.5em] ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>Synchronizing</p>
            <p className={`text-xl font-light italic ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>Initializing Portal v2...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!instructor) {
    return (
      <div className={`flex items-center justify-center min-h-screen ${theme === 'dark' ? 'bg-[#0B0F1A]' : 'bg-slate-50'}`}>
        <div className="cc-glass max-w-2xl w-full p-16 lg:p-20 rounded-[5rem] border-none text-center shadow-[0_50px_100px_rgba(0,0,0,0.4)] relative z-10 bg-white/40 dark:bg-white/[0.01] backdrop-blur-3xl mx-8">
          <div className="w-24 h-24 bg-red-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto mb-10 border border-red-500/10 animate-pulse">
            <AlertCircle strokeWidth={1.5} className="w-12 h-12 text-red-500" />
          </div>
          <h2 className={`text-5xl font-semibold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'} mb-6 uppercase`}>Access Terminated</h2>
          <p className={`${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'} mb-12 font-light leading-relaxed text-xl italic opacity-80`}>Session synchronization has failed. Please re-authenticate to establish connection.</p>
          <button
            onClick={() => router.push('/instructor/login')}
            className="cc-btn-primary w-full py-6 rounded-[2rem] font-bold uppercase tracking-[0.4em] text-xs shadow-2xl active:scale-95 transition-all"
          >
            Reconnect Terminal
          </button>
        </div>
      </div>
    )
  }

  const navItems = [
    { name: 'Terminal', href: '/instructor/dashboard', icon: LayoutDashboard },
    { name: 'Courses', href: '/instructor/courses', icon: BookOpen },
    { name: 'Chrono', href: '/instructor/schedule', icon: Calendar },
    { name: 'Logic', href: '/instructor/assignments', icon: FileText },
    { name: 'Artifacts', href: '/instructor/projects', icon: Code },
    { name: 'Network', href: '/instructor/messages', icon: MessageSquare },
    { name: 'Telemetry', href: '/instructor/students', icon: Users },
    { name: 'Refining', href: '/instructor/settings', icon: Settings },
  ]

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-[#0B0F1A] text-slate-100 font-plus-jakarta' : 'bg-white text-slate-900 font-plus-jakarta'} flex antialiased overflow-hidden selection:bg-blue-500/30 selection:text-blue-200 transition-colors duration-1000`}>
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-[340px] ${theme === 'dark' ? 'bg-[#0B0F1A]/90 border-white/[0.03]' : 'bg-white/90 border-slate-100'} border-r transition-all duration-1000 flex flex-col backdrop-blur-3xl`}>
        {/* Brand Section */}
        <div className="p-12 pb-8">
          <div className="flex items-center gap-6 group cursor-pointer">
            <div className="relative w-14 h-14">
              <div className="absolute inset-0 bg-blue-600 rounded-[1.75rem] blur-2xl opacity-10 group-hover:opacity-30 transition-opacity duration-1000"></div>
              <div className="relative w-full h-full bg-slate-900 dark:bg-white rounded-[1.75rem] flex items-center justify-center shadow-2xl ring-1 ring-white/5 dark:ring-black/5 transform group-hover:rotate-12 transition-transform duration-700">
                <Sparkles strokeWidth={1.5} className="w-7 h-7 text-white dark:text-slate-900" />
              </div>
            </div>
            <div className="space-y-1">
              <h1 className={`text-2xl font-semibold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'} leading-none uppercase`}>Coasted</h1>
              <div className="flex items-center gap-3 opacity-60">
                <span className={`text-[10px] font-bold uppercase tracking-[0.4em] ${theme === 'dark' ? 'text-blue-400' : 'text-blue-500'}`}>Protocol</span>
                <div className={`w-1 h-1 rounded-full ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-200'}`}></div>
                <span className={`text-[10px] font-bold uppercase tracking-[0.4em] ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>v2.9</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Grid */}
        <nav className="flex-1 px-8 space-y-2 overflow-y-auto custom-scrollbar pt-12">
          <p className={`px-6 text-[10px] font-bold text-slate-500 uppercase tracking-[0.5em] mb-8 opacity-40`}>Operations Hub</p>
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-center justify-between px-6 py-4.5 rounded-[2rem] transition-all duration-700 relative overflow-hidden ${isActive
                  ? theme === 'dark' ? 'bg-white/[0.04] text-white shadow-2xl' : 'bg-slate-900 text-white shadow-2xl'
                  : theme === 'dark' ? 'text-slate-500 hover:text-white hover:bg-white/[0.02]' : 'text-slate-400 hover:text-slate-900 hover:bg-slate-100/50'
                  }`}
              >
                <div className="flex items-center gap-5 relative z-10">
                  <div className={`w-5 h-5 flex items-center justify-center transition-all duration-700 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}>
                    <item.icon
                      strokeWidth={isActive ? 2 : 1.5}
                      className={`w-full h-full transition-all duration-700 ${isActive ? 'text-blue-500' : 'group-hover:text-blue-400 group-hover:rotate-6'}`}
                    />
                  </div>
                  <span className={`text-[13px] uppercase tracking-[0.2em] ${isActive ? 'font-bold' : 'font-semibold opacity-80'}`}>{item.name}</span>
                </div>
                {isActive && (
                  <div className="relative z-10 w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,1)]"></div>
                )}
              </Link>
            )
          })}
        </nav>

        {/* Persistence Cluster */}
        <div className="mt-auto p-8 space-y-4">
          <div className={`p-2 rounded-[2.5rem] ${theme === 'dark' ? 'bg-white/[0.02] border-white/[0.03]' : 'bg-slate-50 border-slate-100'} border backdrop-blur-3xl shadow-inner`}>
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className={`w-full flex items-center justify-between p-4 rounded-[1.75rem] transition-all duration-700 ${theme === 'dark' ? 'hover:bg-white/[0.03] text-slate-500 hover:text-white' : 'hover:bg-white text-slate-500 hover:text-slate-900 shadow-sm'}`}
            >
              <div className="flex items-center gap-5">
                <div className={`w-10 h-10 rounded-[1rem] flex items-center justify-center transition-all duration-1000 ${theme === 'dark' ? 'bg-slate-900 border border-white/5' : 'bg-white shadow-sm border border-slate-100'}`}>
                  {theme === 'dark' ? <Moon className="w-5 h-5 text-blue-400" strokeWidth={1.5} /> : <Sun className="w-5 h-5 text-blue-600" strokeWidth={1.5} />}
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[0.4em] opacity-80">{theme === 'dark' ? 'Astral' : 'Solar'}</span>
              </div>
              <div className={`w-10 h-5 rounded-full relative transition-all duration-700 p-1 ${theme === 'dark' ? 'bg-blue-600' : 'bg-slate-200 shadow-inner'}`}>
                <div className={`w-3 h-3 rounded-full transition-all duration-700 bg-white shadow-2xl ${theme === 'dark' ? 'translate-x-5' : 'translate-x-0'}`}></div>
              </div>
            </button>

            <div className={`h-px ${theme === 'dark' ? 'bg-white/[0.03]' : 'bg-slate-200'} mx-4 my-2 opacity-50`}></div>

            {/* Profile Node */}
            <div className="relative">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className={`w-full flex items-center gap-5 p-4 rounded-[1.75rem] transition-all duration-700 ${theme === 'dark' ? 'hover:bg-white/[0.03]' : 'hover:bg-white shadow-sm'}`}
              >
                <div className="relative">
                  <div className="w-12 h-12 rounded-[1.25rem] bg-slate-900 dark:bg-white flex items-center justify-center text-white dark:text-slate-900 text-lg font-bold shadow-2xl ring-1 ring-white/10 dark:ring-black/10 group-hover:scale-105 transition-all">
                    {instructor.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-4 border-[#0B0F1A] dark:border-white rounded-full shadow-lg transition-colors"></div>
                </div>
                <div className="flex-1 text-left min-w-0 space-y-1">
                  <p className={`text-[12px] font-bold uppercase tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'} truncate`}>{instructor.name}</p>
                  <p className={`text-[9px] font-bold uppercase tracking-[0.3em] ${theme === 'dark' ? 'text-slate-600' : 'text-slate-400'} truncate opacity-60 leading-none`}>Active Node</p>
                </div>
                <ChevronDown className={`w-4 h-4 text-slate-500 transition-all duration-700 ${isProfileOpen ? 'rotate-180 scale-125' : ''}`} />
              </button>

              {isProfileOpen && (
                <div className={`absolute bottom-full left-0 w-full mb-6 cc-glass rounded-[2rem] border-none p-3 shadow-[0_40px_80px_rgba(0,0,0,0.5)] animate-in fade-in slide-in-from-bottom-4 duration-700 z-[60] bg-white/10 backdrop-blur-3xl`}>
                  <button
                    onClick={logout}
                    className={`flex items-center w-full gap-5 px-6 py-5 rounded-[1.5rem] transition-all duration-500 text-[11px] font-bold uppercase tracking-[0.4em] ${theme === 'dark' ? 'text-red-400 hover:bg-red-500/10' : 'text-red-600 hover:bg-red-50'}`}
                  >
                    <LogOut strokeWidth={2.5} className="w-5 h-5" />
                    Nullify Node
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 ml-[340px] flex flex-col min-h-screen relative overflow-y-auto custom-scrollbar">
        {/* Decorative Ambience */}
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-blue-500/[0.02] rounded-full blur-[140px] -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
        <div className="absolute top-40 left-0 w-[400px] h-[400px] bg-purple-500/[0.02] rounded-full blur-[120px] -translate-x-1/2 pointer-events-none"></div>

        <main className="flex-1 relative z-10">
          <div className={`w-full transition-opacity duration-1000`}>
            {children}
          </div>
        </main>

        {/* Persistent Floating Stats Footnote */}
        <div className="fixed bottom-8 right-12 z-[40] animate-in slide-in-from-right-12 duration-1000">
          <div className="cc-glass px-8 py-4 rounded-full border-none shadow-2xl flex items-center gap-6 bg-white/40 dark:bg-white/[0.01] backdrop-blur-2xl">
            <div className="flex items-center gap-3">
              <Activity strokeWidth={2.5} className="w-4 h-4 text-blue-500" />
              <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-slate-400">Sync: Realtime</span>
            </div>
            <div className="w-px h-6 bg-slate-100 dark:bg-white/[0.05]"></div>
            <div className="flex items-center gap-3">
              <ShieldCheck strokeWidth={2.5} className="w-4 h-4 text-emerald-500" />
              <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-slate-400">Sec: High</span>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @font-face {
          font-family: 'Plus Jakarta Sans';
          font-style: normal;
          font-weight: 200 800;
          src: url(https://fonts.gstatic.com/s/plusjakartasans/v8/L0x_WLP6sJtAZpg9-G7l97_ZPp7Y.woff2) format('woff2');
        }

        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { 
          background: ${theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)'}; 
          border-radius: 10px; 
        }

        @keyframes spin-reverse {
          from { transform: rotate(0deg); }
          to { transform: rotate(-360deg); }
        }
        .animate-spin-reverse { animation: spin-reverse 2s linear infinite; }
      `}</style>
    </div>
  )
}
