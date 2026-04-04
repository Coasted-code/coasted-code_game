'use client'

import { useState, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import {
  LayoutDashboard,
  BookOpen,
  Calendar,
  FileText,
  Code2,
  MessageSquare,
  Users,
  Settings,
  LogOut,
  Menu,
  ChevronDown,
  Bell,
  Search,
  ShieldCheck,
  Gamepad2,
  Swords
} from 'lucide-react'

export default function InstructorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [instructor, setInstructor] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [isSidebarOpen, setSidebarOpen] = useState(true)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const checkAuth = () => {
      // Allow access to auth pages without checks
      if (pathname === '/instructor/login' || pathname === '/instructor/signup' || pathname.includes('/minimal-login')) {
        setLoading(false)
        return
      }

      const token = localStorage.getItem('instructorToken')
      const instructorData = localStorage.getItem('instructorData')

      if (!token || !instructorData) {
        console.log('Missing auth credentials, redirecting...')
        router.push('/instructor/login')
        setLoading(false)
        return
      }

      try {
        const parsedData = JSON.parse(instructorData)
        if (!parsedData || !parsedData.id) {
          throw new Error('Invalid instructor data structure')
        }
        setInstructor(parsedData)
        setLoading(false)
      } catch (error) {
        console.error('Error parsing instructor data:', error)
        localStorage.removeItem('instructorToken')
        localStorage.removeItem('instructorData')
        router.push('/instructor/login')
        setLoading(false)
      }
    }

    checkAuth()
  }, [pathname, router])

  const logout = () => {
    localStorage.removeItem('instructorToken')
    localStorage.removeItem('instructorData')
    router.push('/instructor/login')
  }

  const isAuthPage = pathname === '/instructor/login' || pathname === '/instructor/signup' || pathname.includes('/minimal-login')

  // Render children directly for auth pages
  if (isAuthPage) {
    return <>{children}</>
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 bg-slate-200 rounded-full mb-4"></div>
          <div className="h-4 w-32 bg-slate-200 rounded"></div>
        </div>
      </div>
    )
  }

  if (!instructor) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-center p-8">
          <h2 className="text-xl font-bold text-slate-900 mb-2">Session Expired</h2>
          <p className="text-slate-500 mb-6">Redirecting to login...</p>
          <button
            onClick={logout}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors"
          >
            Go to Login
          </button>
        </div>
      </div>
    )
  }

  const navItems = [
    { name: 'Dashboard', href: '/instructor/dashboard', icon: LayoutDashboard },
    { name: 'Courses', href: '/instructor/courses', icon: BookOpen },
    { name: 'Schedule', href: '/instructor/schedule', icon: Calendar },
    { name: 'Assignments', href: '/instructor/assignments', icon: FileText },
    { name: 'Projects', href: '/instructor/projects', icon: Code2 },
    { name: 'Games', href: '/instructor/quizzes', icon: Gamepad2 },
    { name: 'Tug of Code', href: '/tug-of-war/create', icon: Swords },
    { name: 'Messages', href: '/instructor/messages', icon: MessageSquare },
    { name: 'Students', href: '/instructor/students', icon: Users },
    { name: 'Settings', href: '/instructor/settings', icon: Settings },
  ]

  return (
    <div className="min-h-screen font-plus-jakarta flex relative">
      {/* Sidebar - Glassmorphism */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-24'} flex flex-col bg-white/60 dark:bg-[#0B0F1A]/60 backdrop-blur-xl border-r border-slate-200/50 dark:border-white/5`}
      >
        <div className="h-20 flex items-center px-6 border-b border-slate-100/50 dark:border-white/5">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-blue-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/30">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div className={`flex flex-col transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 hidden'}`}>
              <span className="font-bold text-lg text-slate-900 dark:text-white leading-none">
                Instructor
              </span>
              <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mt-1">Dashboard</span>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group ${isActive
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
                  }`}
                title={!isSidebarOpen ? item.name : ''}
              >
                <item.icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-500 transition-colors'}`} />
                <span className={`font-bold text-sm whitespace-nowrap transition-all duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 w-0 hidden'}`}>
                  {item.name}
                </span>
                {isActive && isSidebarOpen && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white/50"></div>
                )}
              </Link>
            )
          })}
        </nav>

        <div className="p-6 border-t border-slate-100/50 dark:border-white/5">
          <button
            onClick={() => setSidebarOpen(!isSidebarOpen)}
            className="w-full flex items-center justify-center gap-3 px-3 py-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors bg-slate-50/50 dark:bg-white/5 rounded-2xl hover:bg-slate-100/50 dark:hover:bg-white/10"
          >
            {isSidebarOpen ? <Menu className="w-5 h-5 rotate-90" /> : <Menu className="w-5 h-5" />}
            <span className={`text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 w-0 hidden'}`}>
              Collapse
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-24'} flex flex-col min-h-screen`}>
        {/* Top Header - Glassmorphism */}
        <header className="h-20 sticky top-0 z-40 px-8 flex items-center justify-between bg-white/60 dark:bg-[#0B0F1A]/60 backdrop-blur-xl border-b border-slate-200/50 dark:border-white/5 transition-all duration-500">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">
              {navItems.find(item => pathname.startsWith(item.href))?.name || 'Dashboard'}
            </h2>
          </div>

          <div className="flex items-center gap-6">
            <button className="w-10 h-10 rounded-full bg-slate-50/50 dark:bg-white/5 flex items-center justify-center text-slate-400 hover:text-blue-500 hover:bg-white dark:hover:bg-white/10 transition-all border border-transparent hover:border-slate-100 dark:hover:border-white/5 shadow-sm">
              <Search className="w-5 h-5" />
            </button>
            <button className="w-10 h-10 rounded-full bg-slate-50/50 dark:bg-white/5 flex items-center justify-center text-slate-400 hover:text-blue-500 hover:bg-white dark:hover:bg-white/10 transition-all border border-transparent hover:border-slate-100 dark:hover:border-white/5 shadow-sm relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white dark:ring-[#0B0F1A]"></span>
            </button>

            <div className="h-8 w-px bg-slate-200 dark:bg-white/10"></div>

            <div className="relative">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-4 pl-1 pr-4 py-1 rounded-full hover:bg-white/50 dark:hover:bg-white/5 border border-transparent hover:border-slate-100 dark:hover:border-white/5 transition-all"
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-slate-800 to-slate-900 text-white flex items-center justify-center font-bold text-sm shadow-md ring-2 ring-white dark:ring-white/10">
                  {instructor.name?.charAt(0).toUpperCase()}
                </div>
                <div className="text-left hidden md:block">
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200 leading-none mb-0.5">{instructor.name}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Instructor ID</p>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 top-full mt-4 w-64 bg-white/80 dark:bg-[#0B0F1A]/90 backdrop-blur-xl rounded-[1.5rem] shadow-2xl border border-white/20 dark:border-white/5 py-2 z-50 animate-in fade-in slide-in-from-top-4">
                  <div className="px-6 py-4 border-b border-slate-100/50 dark:border-white/5">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Signed in as</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{instructor.email}</p>
                  </div>
                  <div className="p-2 space-y-1">
                    <button
                      onClick={() => router.push('/instructor/settings')}
                      className="w-full text-left px-4 py-3 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 rounded-xl transition-colors flex items-center gap-3"
                    >
                      <Settings className="w-4 h-4" />
                      Account Settings
                    </button>
                    <button
                      onClick={logout}
                      className="w-full text-left px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-colors flex items-center gap-3"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="portal-main flex-1 w-full max-w-[1920px] mx-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
