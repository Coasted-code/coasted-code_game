'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  User, Shield, Bell, Layout, ArrowLeft, Sun, Moon, Monitor
} from 'lucide-react'

export default function ThemeSettingsPage() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [theme, setTheme] = useState('system')

  useEffect(() => {
    setMounted(true)
    const savedTheme = localStorage.getItem('theme') || 'system'
    setTheme(savedTheme)
  }, [])

  const handleThemeChange = (newTheme: string) => {
    setTheme(newTheme)
    localStorage.setItem('theme', newTheme)
    
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark')
    } else if (newTheme === 'light') {
      document.documentElement.classList.remove('dark')
    } else {
      // System logic
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
    }
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F1A] p-6 lg:p-10 pb-32 font-plus-jakarta transition-colors duration-700">
      <div className="max-w-[1400px] mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white dark:bg-[#151B2B] p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex items-center gap-6 relative z-10">
            <button
              onClick={() => router.push('/instructor/dashboard')}
              className="p-3 text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800/50 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-all"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 text-xs font-semibold uppercase tracking-wider mb-2">
                Appearance
              </div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Theme Preferences</h1>
              <p className="text-slate-500 dark:text-slate-400 mt-1">Customize the look and feel of your dashboard.</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Sidebar */}
          <div className="lg:col-span-3 space-y-4">
            <div className="bg-white dark:bg-[#151B2B] rounded-3xl p-3 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-1">
              {[
                { id: 'profile', icon: User, label: 'Profile Settings', active: false, path: '/instructor/settings/profile' },
                { id: 'security', icon: Shield, label: 'Security', active: false, path: '/instructor/settings/security' },
                { id: 'notifications', icon: Bell, label: 'Notifications', active: false, path: '/instructor/settings/notifications' },
                { id: 'theme', icon: Layout, label: 'Appearance', active: true, path: '/instructor/settings/theme' }
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => router.push(item.path)}
                  className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ${
                    item.active 
                      ? 'bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 font-semibold' 
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Main Content Areas */}
          <div className="lg:col-span-9 space-y-8">
            <div className="bg-white dark:bg-[#151B2B] rounded-3xl p-8 lg:p-10 border border-slate-200 dark:border-slate-800 shadow-sm space-y-8">
              <div className="flex items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
                <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-900 dark:text-white">
                  <Layout className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
                  Color Scheme
                </h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { id: 'light', label: 'Light Mode', icon: Sun, desc: 'Clean, bright interface.' },
                  { id: 'dark', label: 'Dark Mode', icon: Moon, desc: 'Easier on the eyes.' },
                  { id: 'system', label: 'System Match', icon: Monitor, desc: 'Follows OS preference.' }
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => handleThemeChange(t.id)}
                    className={`flex flex-col items-center p-8 rounded-2xl border-2 transition-all ${
                      theme === t.id 
                      ? 'bg-orange-50 dark:bg-orange-500/10 border-orange-500 text-orange-600 dark:text-orange-400' 
                      : 'bg-slate-50 dark:bg-[#0B0F1A] border-transparent hover:border-slate-200 dark:hover:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <t.icon className="w-10 h-10 mb-4" />
                    <h4 className="text-base font-semibold text-slate-900 dark:text-white mb-1">{t.label}</h4>
                    <p className="text-xs text-center opacity-80">{t.desc}</p>
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}
