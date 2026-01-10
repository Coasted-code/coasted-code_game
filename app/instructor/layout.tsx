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
  Moon
} from 'lucide-react'

export default function InstructorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [instructor, setInstructor] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    // Check for saved theme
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
      <div className={`flex items-center justify-center min-h-screen ${theme === 'dark' ? 'bg-slate-900' : 'bg-slate-50'}`}>
        <div className="text-center">
          <div className={`animate-spin rounded-full h-12 w-12 border-b-2 ${theme === 'dark' ? 'border-blue-500' : 'border-blue-600'} mx-auto mb-4`}></div>
          <p className={theme === 'dark' ? 'text-slate-400 font-light' : 'text-slate-500 font-medium'}>Accessing secure portal...</p>
        </div>
      </div>
    )
  }

  if (!instructor) {
    return (
      <div className={`flex items-center justify-center min-h-screen ${theme === 'dark' ? 'bg-slate-900' : 'bg-slate-50'}`}>
        <div className={`text-center max-w-md p-8 ${theme === 'dark' ? 'bg-white/5 backdrop-blur-xl border-white/10 shadow-2xl' : 'bg-white shadow-xl border-gray-200'} rounded-3xl border`}>
          <div className={`w-20 h-20 ${theme === 'dark' ? 'bg-red-500/10 border-red-500/20' : 'bg-red-50 border-red-100'} rounded-2xl flex items-center justify-center mx-auto mb-6 border`}>
            <AlertCircle className={`w-10 h-10 ${theme === 'dark' ? 'text-red-400' : 'text-red-600'}`} />
          </div>
          <h2 className={`text-2xl font-light ${theme === 'dark' ? 'text-white' : 'text-gray-900'} mb-2`}>Access Restricted</h2>
          <p className={`${theme === 'dark' ? 'text-slate-400' : 'text-gray-600'} mb-8 font-light leading-relaxed`}>System session expired or unauthorized. Please authenticate to proceed.</p>
          <Link
            href="/instructor/login"
            className="inline-flex items-center px-8 py-4 bg-blue-600 text-white rounded-2xl hover:bg-blue-500 transition-all duration-300 shadow-lg shadow-blue-900/40 font-medium"
          >
            Authenticate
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
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-gray-900'} flex font-sans selection:bg-blue-500/30 selection:text-blue-200`}>
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 ${theme === 'dark' ? 'bg-slate-950/50 backdrop-blur-2xl border-white/5 shadow-[20px_0_50px_rgba(0,0,0,0.3)]' : 'bg-white border-gray-200 shadow-xl'} border-r transition-all duration-500`}>
        <div className="flex flex-col h-full">
          {/* Brand */}
          <div className="p-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-900/40 ring-1 ring-white/10">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className={`text-lg ${theme === 'dark' ? 'text-white' : 'text-gray-900'} font-light tracking-tight leading-none mb-1`}>Coasted</h1>
                <p className={`text-[10px] ${theme === 'dark' ? 'text-slate-500' : 'text-gray-500'} uppercase tracking-widest font-bold`}>Instructor Portal</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 space-y-1 overflow-y-auto custom-scrollbar pt-4">
            {navItems.map((item) => {
              const isActive = pathname.startsWith(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all duration-300 relative overflow-hidden ${isActive
                      ? theme === 'dark' ? 'bg-blue-600/10 text-blue-400 border-blue-500/20' : 'bg-blue-50 text-blue-600 border-blue-100'
                      : theme === 'dark' ? 'text-slate-400 hover:text-white hover:bg-white/5 border-transparent' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50 border-transparent'
                    } border`}
                >
                  <div className="flex items-center gap-3 relative z-10">
                    <item.icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${isActive ? theme === 'dark' ? 'text-blue-400' : 'text-blue-600' : theme === 'dark' ? 'text-slate-500 group-hover:text-blue-300' : 'text-gray-400 group-hover:text-blue-600'}`} />
                    <span className="text-sm font-light tracking-wide">{item.name}</span>
                  </div>
                  {isActive && (
                    <div className="relative z-10">
                      <ChevronRight className={`w-4 h-4 ${theme === 'dark' ? 'text-blue-400/50' : 'text-blue-600/50'}`} />
                    </div>
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Footer / User Profile & Theme Toggle */}
          <div className={`p-6 mt-auto border-t ${theme === 'dark' ? 'border-white/5 bg-slate-900/50' : 'border-gray-100 bg-gray-50'}`}>
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className={`flex items-center justify-between w-full px-4 py-3 rounded-xl mb-4 transition-all ${theme === 'dark' ? 'bg-white/5 text-slate-400 hover:text-white border-white/5' : 'bg-white text-gray-600 hover:text-gray-900 border-gray-200'} border shadow-sm group`}
            >
              <div className="flex items-center gap-3">
                {theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5 text-orange-500" />}
                <span className="text-xs font-medium uppercase tracking-widest">{theme === 'dark' ? 'Atmospheric' : 'Luminous'}</span>
              </div>
              <div className={`w-10 h-5 rounded-full relative transition-colors ${theme === 'dark' ? 'bg-slate-700' : 'bg-blue-100'}`}>
                <div className={`absolute top-1 w-3 h-3 rounded-full transition-all ${theme === 'dark' ? 'left-6 bg-blue-400' : 'left-1 bg-blue-600'}`}></div>
              </div>
            </button>

            <div className={`flex items-center gap-4 p-3 ${theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-white border-gray-100'} rounded-2xl border mb-4 group transition-all shadow-sm`}>
              <div className={`w-10 h-10 ${theme === 'dark' ? 'bg-gradient-to-br from-slate-700 to-slate-800 border-white/10' : 'bg-blue-50 border-blue-100'} rounded-xl flex items-center justify-center border group-hover:scale-105 transition-transform`}>
                <span className={`${theme === 'dark' ? 'text-white' : 'text-blue-600'} font-medium text-sm`}>
                  {instructor.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-light ${theme === 'dark' ? 'text-white' : 'text-gray-900'} truncate`}>{instructor.name}</p>
                <p className={`text-[10px] ${theme === 'dark' ? 'text-slate-500' : 'text-gray-500'} truncate font-mono`}>{instructor.email}</p>
              </div>
            </div>

            <button
              onClick={logout}
              className={`flex items-center justify-center w-full gap-2 px-4 py-3 ${theme === 'dark' ? 'text-slate-500 hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20' : 'text-gray-500 hover:text-red-600 hover:bg-red-50 hover:border-red-100'} transition-all border border-transparent rounded-xl text-sm font-light`}
            >
              <LogOut className="w-4 h-4" />
              <span>Terminate Session</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 ml-72 flex flex-col min-h-screen">
        <main className="flex-1 relative overflow-y-auto">
          <div className="w-full">
            {/* We pass the theme down as a prop if children were components we controlled, 
                but since these are separate pages in Next.js, we should probably use a context 
                if we want the pages to react dynamically. 
                However, most pages will use the light/dark classes if we set the theme on a wrapper.
            */}
            <div className={theme}>
              {children}
            </div>
          </div>
        </main>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.05); border-radius: 10px; }
        
        /* Light mode scrollbar */
        .light .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0, 0, 0, 0.1); }
      `}</style>
    </div>
  )
}
