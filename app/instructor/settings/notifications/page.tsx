'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Bell,
  Mail,
  Smartphone,
  Clock,
  Calendar,
  Shield,
  Save,
  RotateCcw,
  ChevronLeft,
  Info,
  Sparkles,
  Layout,
  User,
  ShieldCheck,
  ArrowRight,
  Zap,
  Radio,
  Clock3
} from 'lucide-react'

export default function NotificationSettingsPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [notificationSettings, setNotificationSettings] = useState({
    emailNewEnrollments: true,
    emailScheduleReminders: true,
    emailStudentMessages: true,
    emailSystemUpdates: false,
    emailMarketing: false,
    pushNewEnrollments: true,
    pushScheduleReminders: true,
    pushStudentMessages: true,
    pushSystemUpdates: false,
    smsScheduleReminders: false,
    smsUrgentMessages: true,
    reminderFrequency: '1hour',
    quietHours: { enabled: true, start: '22:00', end: '08:00' },
    dailyDigest: true,
    weeklyReport: true,
    monthlyReport: false
  })

  useEffect(() => {
    setMounted(true)
    const savedSettings = localStorage.getItem('instructor-notification-settings')
    if (savedSettings) setNotificationSettings(JSON.parse(savedSettings))
  }, [])

  const handleSettingChange = (setting: string, value: any) => {
    setNotificationSettings(prev => ({ ...prev, [setting]: value }))
  }

  const handleNestedSettingChange = (parent: string, child: string, value: any) => {
    setNotificationSettings(prev => ({
      ...prev,
      [parent]: { ...(prev[parent as keyof typeof prev] as any), [child]: value }
    }))
  }

  const handleSave = async () => {
    setIsLoading(true)
    try {
      localStorage.setItem('instructor-notification-settings', JSON.stringify(notificationSettings))
      await new Promise(resolve => setTimeout(resolve, 1500))
    } finally {
      setIsLoading(false)
    }
  }

  if (!mounted) return null

  const NotificationToggle = ({ label, description, setting, value, icon: Icon }: any) => (
    <div className="flex items-center justify-between py-8 group animate-in fade-in slide-in-from-left-4 duration-500">
      <div className="flex items-center gap-6">
        <div className="w-12 h-12 bg-slate-50 dark:bg-white/[0.03] rounded-2xl flex items-center justify-center border border-slate-100 dark:border-white/5 group-hover:scale-110 transition-transform">
          <Icon className="w-5 h-5 text-slate-400 dark:text-slate-500 group-hover:text-blue-500 transition-colors" />
        </div>
        <div className="space-y-1">
          <h4 className="text-base font-bold text-slate-900 dark:text-white uppercase tracking-tight leading-none">{label}</h4>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-light italic leading-relaxed">{description}</p>
        </div>
      </div>
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          checked={value}
          onChange={(e) => handleSettingChange(setting, e.target.checked)}
          className="sr-only peer"
        />
        <div className="w-14 h-7 bg-slate-200 dark:bg-white/10 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 shadow-inner"></div>
      </label>
    </div>
  )

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-24 space-y-12 relative overflow-hidden transition-colors duration-500 font-plus-jakarta">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[5%] left-[5%] w-[500px] h-[500px] bg-blue-500/[0.03] rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[5%] right-[5%] w-[400px] h-[400px] bg-indigo-500/[0.03] rounded-full blur-[100px]"></div>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto space-y-12">
        {/* Header Section */}
        <div className="cc-glass rounded-[3rem] p-10 lg:p-16 border shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/[0.05] dark:bg-blue-400/[0.02] rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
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
                  <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em]">Operational Filters</span>
                </div>
                <h1 className="text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white uppercase tracking-tight">Alert <span className="text-blue-600">Preferences</span></h1>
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
                { id: 'notifications', icon: Bell, label: 'Alert Filters', active: true, path: '/instructor/settings/notifications' },
                { id: 'theme', icon: Layout, label: 'UI Interface', active: false, path: '/instructor/settings/theme' }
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
            {/* Component 1: Email Protocols */}
            <div className="cc-glass rounded-[3.5rem] p-12 lg:p-16 border shadow-2xl space-y-12">
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 bg-blue-600 text-white rounded-[1.5rem] flex items-center justify-center shadow-[0_15px_40px_rgba(37,99,235,0.4)]">
                  <Mail className="w-7 h-7" />
                </div>
                <h3 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight uppercase tracking-tight">Email Protocols</h3>
              </div>
              <div className="divide-y divide-slate-50 dark:divide-white/[0.05]">
                {[
                  { label: 'Enrollment Broadcast', desc: 'Notify on new constituent registrations.', key: 'emailNewEnrollments', icon: Zap },
                  { label: 'Schedule Synchronization', desc: 'Transmit alerts before class initialization.', key: 'emailScheduleReminders', icon: Clock3 },
                  { label: 'Direct Communication', desc: 'Alert on inbound message sequences.', key: 'emailStudentMessages', icon: MessageSquare },
                  { label: 'System Telemetry', desc: 'Critical platform maintenance & update logs.', key: 'emailSystemUpdates', icon: ShieldCheck }
                ].map(item => (
                  <NotificationToggle
                    key={item.key}
                    label={item.label}
                    description={item.desc}
                    setting={item.key}
                    value={notificationSettings[item.key as keyof typeof notificationSettings]}
                    icon={item.icon}
                  />
                ))}
              </div>
            </div>

            {/* Component 2: Logic Control */}
            <div className="cc-glass rounded-[3.5rem] p-12 lg:p-16 border shadow-2xl space-y-16">
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 bg-amber-500/10 rounded-[1.5rem] flex items-center justify-center border border-amber-500/10">
                  <Clock className="w-7 h-7 text-amber-600 dark:text-amber-400" />
                </div>
                <h3 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight uppercase tracking-tight">Temporal Filters</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
                <div className="space-y-8">
                  <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] ml-1">Reminder Frequency</label>
                  <div className="space-y-4">
                    {[
                      { id: '15min', label: '15 Min Lead Time' },
                      { id: '30min', label: '30 Min Lead Time' },
                      { id: '1hour', label: '1 Hour Lead Time' }
                    ].map(opt => (
                      <label key={opt.id} className="flex items-center gap-4 group cursor-pointer p-2 rounded-2xl hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                        <div className="relative flex items-center justify-center">
                          <input
                            type="radio"
                            name="freq"
                            checked={notificationSettings.reminderFrequency === opt.id}
                            onChange={() => handleSettingChange('reminderFrequency', opt.id)}
                            className="w-6 h-6 border-2 border-slate-200 dark:border-white/10 bg-transparent text-blue-600 focus:ring-blue-500 cursor-pointer appearance-none rounded-full checked:border-blue-600 transition-all"
                          />
                          {notificationSettings.reminderFrequency === opt.id && <div className="absolute w-3 h-3 bg-blue-600 rounded-full animate-in zoom-in-0 duration-300"></div>}
                        </div>
                        <span className={`text-sm font-bold uppercase tracking-widest transition-colors ${notificationSettings.reminderFrequency === opt.id ? 'text-blue-600' : 'text-slate-400'}`}>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] ml-1">Null-Period (Quiet Hours)</label>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notificationSettings.quietHours.enabled}
                        onChange={(e) => handleNestedSettingChange('quietHours', 'enabled', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-10 h-5 bg-slate-200 dark:bg-white/10 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-600"></div>
                    </label>
                  </div>

                  {notificationSettings.quietHours.enabled && (
                    <div className="grid grid-cols-2 gap-6 animate-in slide-in-from-top-4 duration-500">
                      <div className="space-y-3">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Inhibition Start</span>
                        <input
                          type="time"
                          value={notificationSettings.quietHours.start}
                          onChange={(e) => handleNestedSettingChange('quietHours', 'start', e.target.value)}
                          className="cc-input w-full px-6 py-4 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl font-bold"
                        />
                      </div>
                      <div className="space-y-3">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Inhibition Term</span>
                        <input
                          type="time"
                          value={notificationSettings.quietHours.end}
                          onChange={(e) => handleNestedSettingChange('quietHours', 'end', e.target.value)}
                          className="cc-input w-full px-6 py-4 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl font-bold"
                        />
                      </div>
                    </div>
                  )}
                  <p className="text-[10px] text-slate-400 font-bold italic opacity-60">Suppress non-critical telemetry during defined interval.</p>
                </div>
              </div>
            </div>

            {/* Compliance Footer */}
            <div className="cc-glass p-10 lg:p-12 rounded-[3.5rem] border border-blue-500/10 flex flex-col md:flex-row items-center gap-10 bg-blue-600/[0.03] dark:bg-blue-500/[0.01]">
              <div className="w-20 h-20 bg-blue-500/10 rounded-[1.75rem] flex items-center justify-center border border-blue-500/10 min-w-[5rem] shadow-sm">
                <ShieldCheck className="w-10 h-10 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1 text-center md:text-left space-y-2">
                <h4 className="text-sm font-bold text-blue-700 dark:text-blue-400 uppercase tracking-[0.2em] leading-none mb-2">Transmission Integrity</h4>
                <p className="text-sm text-slate-500 dark:text-slate-500 leading-relaxed font-medium italic opacity-80">
                  Signal propagation may vary based on net-backbone congestion. SMS and Push sequences are non-deterministic and should be prioritized accordingly.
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

function MessageSquare(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  )
}
