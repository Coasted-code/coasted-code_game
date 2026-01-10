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
  Code
} from 'lucide-react'

export default function InstructorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [instructor, setInstructor] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const checkAuth = () => {
      // Check if we're on the login or signup page - if so, skip authentication check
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

      // Verify token and get instructor info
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

  const logout = () => {
    localStorage.removeItem('instructorToken')
    localStorage.removeItem('instructorData')
    router.push('/instructor/login')
  }

  // If we're on the login or signup page, just render the children without layout
  if (pathname === '/instructor/login' || pathname === '/instructor/signup') {
    return <>{children}</>
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-slate-400 font-light">Accessing secure portal...</p>
        </div>
      </div>
    )
  }

  if (!instructor) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="text-center max-w-md p-8 bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl">
          <div className="w-20 h-20 bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-red-500/20">
            <AlertCircle className="w-10 h-10 text-red-400" />
          </div>
          <h2 className="text-2xl font-light text-white mb-2">Access Restriced</h2>
          <p className="text-slate-400 mb-8 font-light leading-relaxed">System session expired or unauthorized. Please authenticate to proceed.</p>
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
    <div className="min-h-screen bg-slate-900 text-slate-100 flex font-sans selection:bg-blue-500/30 selection:text-blue-200">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-50 w-72 bg-slate-950/50 backdrop-blur-2xl border-r border-white/5 shadow-[20px_0_50px_rgba(0,0,0,0.3)] transition-all duration-500">
        <div className="flex flex-col h-full">
          {/* Brand */}
          <div className="p-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-900/40 ring-1 ring-white/10">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-light tracking-tight text-white leading-none mb-1">Coasted</h1>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Instructor Portal</p>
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
                      ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                    }`}
                >
                  <div className="flex items-center gap-3 relative z-10">
                    <item.icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-blue-300'}`} />
                    <span className="text-sm font-light tracking-wide">{item.name}</span>
                  </div>
                  {isActive && (
                    <div className="relative z-10">
                      <ChevronRight className="w-4 h-4 text-blue-400/50" />
                    </div>
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Footer / User Profile */}
          <div className="p-6 mt-auto border-t border-white/5 bg-slate-900/50">
            <div className="flex items-center gap-4 p-3 bg-white/5 rounded-2xl border border-white/5 mb-4 group transition-all">
              <div className="w-10 h-10 bg-gradient-to-br from-slate-700 to-slate-800 rounded-xl flex items-center justify-center border border-white/10 group-hover:scale-105 transition-transform">
                <span className="text-white font-medium text-sm">
                  {instructor.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-light text-white truncate">{instructor.name}</p>
                <p className="text-[10px] text-slate-500 truncate font-mono">{instructor.email}</p>
              </div>
            </div>

            <button
              onClick={logout}
              className="flex items-center justify-center w-full gap-2 px-4 py-3 text-slate-500 hover:text-red-400 rounded-xl hover:bg-red-500/10 transition-all border border-transparent hover:border-red-500/20 text-sm font-light"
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
          {/* Top Bar for Mobile or extra info could go here */}
          <div className="w-full">
            {children}
          </div>
        </main>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.05); border-radius: 10px; }
      `}</style>
    </div>
  )
}
