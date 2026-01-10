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
  ChevronDown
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
        if (path === '/instructor/login' || path === '/instructor/signup') {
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

  if (pathname === '/instructor/login' || pathname === '/instructor/signup') {
    return <>{children}</>
  }

  if (loading) {
    return (
      <div className={`flex items-center justify-center min-h-screen ${theme === 'dark' ? 'bg-[#0B0F1A]' : 'bg-slate-50'}`}>
        <div className="text-center">
          <div className={`relative w-16 h-16 mx-auto mb-6`}>
            <div className={`absolute inset-0 rounded-full border-t-2 ${theme === 'dark' ? 'border-blue-500' : 'border-blue-600'} animate-spin`}></div>
            <div className={`absolute inset-2 rounded-full border-b-2 ${theme === 'dark' ? 'border-purple-500' : 'border-purple-600'} animate-spin-reverse`}></div>
          </div>
          <p className={`text-sm font-medium tracking-tight ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Synchronizing portal...</p>
        </div>
      </div>
    )
  }

  if (!instructor) {
    return (
      <div className={`flex items-center justify-center min-h-screen ${theme === 'dark' ? 'bg-[#0B0F1A]' : 'bg-slate-50'}`}>
        <div className={`cc-glass max-w-md p-10 rounded-[2.5rem] border text-center shadow-2xl`}>
          <div className={`w-20 h-20 ${theme === 'dark' ? 'bg-red-500/10 border-red-500/20' : 'bg-red-50 border-red-100'} rounded-[1.5rem] flex items-center justify-center mx-auto mb-8 border`}>
            <AlertCircle className={`w-10 h-10 ${theme === 'dark' ? 'text-red-400' : 'text-red-600'}`} />
          </div>
          <h2 className={`text-3xl font-semibold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-gray-900'} mb-3`}>Access Disconnected</h2>
          <p className={`${theme === 'dark' ? 'text-slate-400' : 'text-gray-600'} mb-10 font-light leading-relaxed text-sm`}>Your session has expired or is unauthorized. Please verify your identity to re-establish access.</p>
          <Link
            href="/instructor/login"
            className="cc-btn-primary w-full py-4 rounded-2xl font-semibold tracking-wide"
          >
            Sign In
          </Link>
        </div>
      </div>
    )
  }

  const navItems = [
    { name: 'Dashboard', href: '/instructor/dashboard', icon: LayoutDashboard },
    { name: 'Courses', href: '/instructor/courses', icon: BookOpen },
    { name: 'Schedule', href: '/instructor/schedule', icon: Calendar },
    { name: 'Assignments', href: '/instructor/assignments', icon: FileText },
    { name: 'Projects', href: '/instructor/projects', icon: Code },
    { name: 'Messages', href: '/instructor/messages', icon: MessageSquare },
    { name: 'Students', href: '/instructor/students', icon: Users },
    { name: 'Settings', href: '/instructor/settings', icon: Settings },
  ]

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-[#0B0F1A] text-slate-100 font-plus-jakarta' : 'bg-slate-50 text-gray-900 font-plus-jakarta'} flex selection:bg-blue-500/30 selection:text-blue-200 antialiased overflow-hidden`}>
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-[280px] ${theme === 'dark' ? 'bg-[#0B0F1A]/80 backdrop-blur-3xl border-white/[0.05]' : 'bg-white border-slate-200'} border-r transition-all duration-500 flex flex-col`}>
        {/* Brand */}
        <div className="p-8 pb-4">
          <div className="flex items-center gap-4 group cursor-pointer">
            <div className="relative w-11 h-11">
              <div className="absolute inset-0 bg-blue-600 rounded-2xl blur-lg opacity-40 group-hover:opacity-60 transition-opacity"></div>
              <div className="relative w-full h-full bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg ring-1 ring-white/20">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
            </div>
            <div>
              <h1 className={`text-lg font-bold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'} leading-none mb-0.5`}>Coasted</h1>
              <div className="flex items-center gap-1.5">
                <span className={`text-[9px] font-bold uppercase tracking-[0.15em] ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>Instructor</span>
                <div className={`w-1 h-1 rounded-full ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-300'}`}></div>
                <span className={`text-[9px] font-bold uppercase tracking-[0.15em] ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>v2.4</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto custom-scrollbar pt-8">
          <p className={`px-4 text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-4`}>Main Menu</p>
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-center justify-between px-4 py-3 rounded-2xl transition-all duration-300 relative overflow-hidden ${isActive
                  ? theme === 'dark' ? 'bg-blue-600/10 text-blue-400' : 'bg-blue-50 text-blue-600'
                  : theme === 'dark' ? 'text-slate-400 hover:text-white hover:bg-white/[0.03]' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
              >
                <div className="flex items-center gap-3.5 relative z-10 font-medium tracking-tight">
                  <div className={`p-2 rounded-xl transition-all duration-300 ${isActive ? theme === 'dark' ? 'bg-blue-500/10' : 'bg-blue-100' : ''}`}>
                    <item.icon className={`w-[18px] h-[18px] transition-transform group-hover:scale-110 ${isActive ? theme === 'dark' ? 'text-blue-400' : 'text-blue-600' : theme === 'dark' ? 'text-slate-500 group-hover:text-slate-300' : 'text-slate-400 group-hover:text-slate-600'}`} />
                  </div>
                  <span className="text-[14px]">{item.name}</span>
                </div>
                {isActive && (
                  <div className="relative z-10 w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.6)] animate-pulse"></div>
                )}
              </Link>
            )
          })}
        </nav>

        {/* User Profile & Theme Toggle */}
        <div className={`mt-auto p-4`}>
          <div className={`p-1.5 rounded-3xl ${theme === 'dark' ? 'bg-white/[0.03] border-white/[0.05]' : 'bg-slate-50 border-slate-200'} border`}>
            <button
              onClick={toggleTheme}
              className={`w-full flex items-center justify-between p-3 rounded-2xl transition-all ${theme === 'dark' ? 'hover:bg-white/[0.05] text-slate-400 hover:text-white' : 'hover:bg-white text-slate-600 hover:text-slate-900'}`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${theme === 'dark' ? 'bg-slate-800' : 'bg-white shadow-sm border border-slate-100'}`}>
                  {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-orange-500" />}
                </div>
                <span className="text-xs font-semibold uppercase tracking-widest">{theme === 'dark' ? 'Dark' : 'Light'}</span>
              </div>
              <div className={`w-9 h-5 rounded-full relative transition-colors p-1 ${theme === 'dark' ? 'bg-blue-600' : 'bg-slate-200'}`}>
                <div className={`w-3 h-3 rounded-full transition-all bg-white shadow-sm ${theme === 'dark' ? 'translate-x-4' : 'translate-x-0'}`}></div>
              </div>
            </button>

            <div className="h-px bg-white/[0.05] mx-4 my-2"></div>

            <div className={`relative`}>
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className={`w-full flex items-center gap-3 p-3 rounded-2xl transition-all ${theme === 'dark' ? 'hover:bg-white/[0.05]' : 'hover:bg-white shadow-sm'}`}
              >
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold shadow-lg ring-1 ring-white/20">
                  {instructor.name?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 text-left min-w-0">
                  <p className={`text-xs font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'} truncate`}>{instructor.name}</p>
                  <p className={`text-[10px] ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'} truncate`}>Instructor</p>
                </div>
                <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
              </button>

              {isProfileOpen && (
                <div className={`absolute bottom-full left-0 w-full mb-2 cc-glass rounded-2xl border p-2 shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-200 z-[60]`}>
                  <button
                    onClick={logout}
                    className={`flex items-center w-full gap-3 px-4 py-3 rounded-xl transition-all text-sm font-medium ${theme === 'dark' ? 'text-red-400 hover:bg-red-500/10' : 'text-red-600 hover:bg-red-50'}`}
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 ml-[280px] flex flex-col min-h-screen relative">
        {/* Top Floating Header Decor */}
        <div className="absolute top-0 right-0 w-1/2 h-64 bg-gradient-to-l from-blue-500/[0.05] to-transparent pointer-events-none"></div>
        <div className="absolute top-20 right-40 w-32 h-32 bg-purple-500/[0.05] blur-[80px] pointer-events-none animate-pulse"></div>

        <main className="flex-1 relative z-10 overflow-y-auto">
          <div className={`w-full ${theme}`}>
            {children}
          </div>
        </main>
      </div>

      <style jsx global>{`
        @font-face {
          font-family: 'Plus Jakarta Sans';
          font-style: normal;
          font-weight: 200 800;
          font-display: swap;
          src: url(https://fonts.gstatic.com/s/plusjakartasans/v8/L0x_WLP6sJtAZpg9-G7l97_ZPp7Y.woff2) format('woff2');
        }

        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { 
          background: ${theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)'}; 
          border-radius: 10px; 
          border: 1px solid transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: ${theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}; 
        }

        @keyframes spin-reverse {
          from { transform: rotate(0deg); }
          to { transform: rotate(-360deg); }
        }
        .animate-spin-reverse { animation: spin-reverse 1.5s linear infinite; }
      `}</style>
    </div>
  )
}
