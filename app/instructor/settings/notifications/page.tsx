'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  User, Shield, Bell, Layout, ArrowLeft, Mail, Smartphone, Monitor
} from 'lucide-react'

export default function NotificationsSettingsPage() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [activeTab, setActiveTab] = useState('email')
  
  const [settings, setSettings] = useState({
    email: {
      newMessages: true,
      projectSubmissions: true,
      courseUpdates: false,
      securityAlerts: true
    },
    push: {
      newMessages: true,
      projectSubmissions: false,
      courseUpdates: true,
      securityAlerts: true
    }
  })

  useEffect(() => {
    setMounted(true)
    const saved = localStorage.getItem('instructorNotifications')
    if (saved) {
      try {
        setSettings(JSON.parse(saved))
      } catch (e) {
        console.error('Failed to parse saved settings')
      }
    }
  }, [])

  const handleToggle = (channel: 'email' | 'push', key: keyof typeof settings.email) => {
    const newSettings = {
      ...settings,
      [channel]: {
        ...settings[channel],
        [key]: !settings[channel][key]
      }
    }
    setSettings(newSettings)
    localStorage.setItem('instructorNotifications', JSON.stringify(newSettings))
  }

  if (!mounted) return null

  const ToggleSwitch = ({ checked, onChange }: { checked: boolean, onChange: () => void }) => (
    <button
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
        checked ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  )

  const SettingRow = ({ title, description, checked, onChange }: { title: string, description: string, checked: boolean, onChange: () => void }) => (
    <div className="flex items-center justify-between p-6 bg-slate-50 dark:bg-[#0B0F1A] rounded-xl border border-slate-200 dark:border-slate-800">
      <div className="space-y-1">
        <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h4>
        <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
      </div>
      <ToggleSwitch checked={checked} onChange={onChange} />
    </div>
  )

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
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-2">
                Notifications
              </div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Alert Preferences</h1>
              <p className="text-slate-500 dark:text-slate-400 mt-1">Control how and when you receive updates.</p>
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
                { id: 'notifications', icon: Bell, label: 'Notifications', active: true, path: '/instructor/settings/notifications' },
                { id: 'theme', icon: Layout, label: 'Appearance', active: false, path: '/instructor/settings/theme' }
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => router.push(item.path)}
                  className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ${
                    item.active 
                      ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-semibold' 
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
            
            {/* Tab Navigation Hub */}
            <div className="bg-white dark:bg-[#151B2B] p-2 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex gap-2">
              {[
                { id: 'email', label: 'Email Notifications', icon: Mail },
                { id: 'push', label: 'Push Notifications', icon: Smartphone }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-xl transition-all ${
                    activeTab === tab.id 
                    ? 'bg-slate-100 dark:bg-slate-800/50 text-indigo-600 dark:text-indigo-400 font-medium' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/30'
                  }`}
                >
                  <tab.icon className="w-5 h-5" />
                  <span className="text-sm font-semibold">{tab.label}</span>
                </button>
              ))}
            </div>

            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-white dark:bg-[#151B2B] rounded-3xl p-8 lg:p-10 border border-slate-200 dark:border-slate-800 shadow-sm space-y-8">
                <div className="flex items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
                  <div className="p-3 bg-indigo-50 dark:bg-indigo-500/10 rounded-xl text-indigo-600 dark:text-indigo-400">
                    {activeTab === 'email' ? <Mail className="w-6 h-6" /> : <Smartphone className="w-6 h-6" />}
                  </div>
                  <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
                    {activeTab === 'email' ? 'Email Preferences' : 'Push Preferences'}
                  </h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <SettingRow 
                    title="Direct Messages" 
                    description="When a student sends you a direct message."
                    checked={settings[activeTab as 'email' | 'push'].newMessages}
                    onChange={() => handleToggle(activeTab as 'email' | 'push', 'newMessages')}
                  />
                  <SettingRow 
                    title="Project Submissions" 
                    description="When a new project submission is ready for grading."
                    checked={settings[activeTab as 'email' | 'push'].projectSubmissions}
                    onChange={() => handleToggle(activeTab as 'email' | 'push', 'projectSubmissions')}
                  />
                  <SettingRow 
                    title="Course Updates" 
                    description="Platform-wide course updates and curriculum changes."
                    checked={settings[activeTab as 'email' | 'push'].courseUpdates}
                    onChange={() => handleToggle(activeTab as 'email' | 'push', 'courseUpdates')}
                  />
                  <SettingRow 
                    title="Security Alerts" 
                    description="Important alerts regarding your account security."
                    checked={settings[activeTab as 'email' | 'push'].securityAlerts}
                    onChange={() => handleToggle(activeTab as 'email' | 'push', 'securityAlerts')}
                  />
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}
