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
  Clock3,
  ArrowLeft,
  Activity,
  MessageSquare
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
    <div className="flex items-center justify-between py-10 group animate-in fade-in slide-in-from-left-8 duration-700">
      <div className="flex items-center gap-8">
        <div className="w-14 h-14 bg-white/60 dark:bg-white/[0.02] rounded-[1.75rem] flex items-center justify-center border border-slate-100 dark:border-white/5 group-hover:scale-110 transition-all duration-700 shadow-inner">
          <Icon strokeWidth={1.5} className="w-6 h-6 text-slate-400 dark:text-slate-500 group-hover:text-blue-500 transition-colors" />
        </div>
        <div className="space-y-1.5">
          <h4 className="text-lg font-semibold text-slate-900 dark:text-white uppercase tracking-tight leading-none">{label}</h4>
          <p className="text-[14px] text-slate-500 dark:text-slate-400 font-light italic leading-relaxed opacity-60">{description}</p>
        </div>
      </div>
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          checked={value}
          onChange={(e) => handleSettingChange(setting, e.target.checked)}
          className="sr-only peer"
        />
        <div className="w-16 h-8 bg-slate-100 dark:bg-white/[0.05] rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all after:duration-500 peer-checked:bg-blue-600 shadow-inner"></div>
      </label>
    </div>
  )

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-32 space-y-20 relative overflow-hidden transition-colors duration-700 font-plus-jakarta">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[5%] right-[5%] w-[800px] h-[800px] bg-blue-500/[0.02] rounded-full blur-[140px]"></div>
        <div className="absolute bottom-[5%] left-[5%] w-[600px] h-[600px] bg-purple-500/[0.02] rounded-full blur-[140px]"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto space-y-20">
        {/* Header Section */}
        <div className="cc-glass rounded-[4rem] p-12 lg:p-20 border-none shadow-2xl relative overflow-hidden group bg-white/40 dark:bg-white/[0.01]">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/[0.02] dark:bg-blue-400/[0.01] rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-16 relative z-10">
            <div className="flex items-center gap-12">
              <button
                onClick={() => router.back()}
                className="p-5 bg-white/60 dark:bg-white/[0.03] hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-900 rounded-[2rem] transition-all text-slate-400 border border-slate-100 dark:border-white/5 shadow-sm active:scale-90"
              >
                <ArrowLeft strokeWidth={1.5} className="w-7 h-7" />
              </button>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.6)] animate-pulse"></div>
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-[0.4em] leading-none">Transmission Filters</span>
                </div>
                <h1 className="text-6xl lg:text-7xl font-semibold tracking-tight text-slate-900 dark:text-white leading-none uppercase tracking-tight">Alerts</h1>
                <p className="text-slate-500 dark:text-slate-400 text-2xl font-light leading-relaxed max-w-2xl italic opacity-80">Configure operational alert architectures and pedagogical transmission filters.</p>
              </div>
            </div>
            <button
              onClick={handleSave}
              disabled={isLoading}
              className="cc-btn-primary px-12 py-6 rounded-[2.5rem] flex items-center gap-6 shadow-2xl active:scale-95 disabled:opacity-50 text-[11px] font-bold uppercase tracking-[0.3em] transition-all"
            >
              <span>{isLoading ? 'Syncing...' : 'Commit Mutation'}</span>
              <Save strokeWidth={2} className="w-5 h-5 group-hover:rotate-12 transition-transform duration-500" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Navigation Sidebar */}
          <div className="lg:col-span-3 space-y-10">
            <div className="cc-glass rounded-[3.5rem] p-4 border-none shadow-2xl bg-white/40 dark:bg-white/[0.01] backdrop-blur-xl">
              {[
                { id: 'profile', icon: User, label: 'Identity', active: false, path: '/instructor/settings/profile' },
                { id: 'security', icon: Shield, label: 'Security', active: false, path: '/instructor/settings/security' },
                { id: 'notifications', icon: Bell, label: 'Alerts', active: true, path: '/instructor/settings/notifications' },
                { id: 'theme', icon: Layout, label: 'Interface', active: false, path: '/instructor/settings/theme' }
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => router.push(item.path)}
                  className={`w-full flex items-center gap-6 px-8 py-6 rounded-[2.5rem] transition-all duration-700 relative group ${item.active ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-2xl' : 'text-slate-400 hover:bg-slate-900/5 hover:text-slate-900 dark:hover:text-white'}`}
                >
                  <item.icon strokeWidth={1.5} className={`w-6 h-6 transition-transform group-hover:rotate-6 ${item.active ? 'text-white dark:text-slate-900' : 'text-slate-300'}`} />
                  <span className="text-[11px] font-bold uppercase tracking-[0.3em] leading-none">{item.label}</span>
                  {item.active && (
                    <div className="absolute right-6 w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]"></div>
                  )}
                </button>
              ))}
            </div>

            <div className="cc-glass rounded-[3.5rem] p-12 border-none shadow-2xl bg-white/40 dark:bg-white/[0.01] text-center space-y-6">
              <Activity strokeWidth={1} className="w-16 h-16 text-blue-500 mx-auto opacity-20" />
              <div className="space-y-2">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none opacity-60">Pulse Frequency</p>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-tight">Active Sync</h4>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-9 space-y-16">
            {/* Email Protocols */}
            <div className="cc-glass rounded-[4rem] p-12 lg:p-20 border-none shadow-2xl space-y-16 bg-white/40 dark:bg-white/[0.01]">
              <div className="flex items-center gap-8">
                <div className="w-16 h-16 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2rem] flex items-center justify-center border border-white/10 dark:border-black/10 shadow-2xl transition-transform hover:rotate-6 duration-700">
                  <Mail strokeWidth={1.5} className="w-8 h-8" />
                </div>
                <h3 className="text-4xl font-semibold text-slate-900 dark:text-white tracking-tight uppercase leading-none">Email Matrix</h3>
              </div>
              <div className="divide-y divide-slate-100/50 dark:divide-white/[0.03]">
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

            {/* Temporal Filters */}
            <div className="cc-glass rounded-[4rem] p-12 lg:p-20 border-none shadow-2xl space-y-20 bg-white/40 dark:bg-white/[0.01]">
              <div className="flex items-center gap-8">
                <div className="w-16 h-16 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2rem] flex items-center justify-center border border-white/10 dark:border-black/10 shadow-2xl transition-transform hover:rotate-6 duration-700">
                  <Clock strokeWidth={1.5} className="w-8 h-8" />
                </div>
                <h3 className="text-4xl font-semibold text-slate-900 dark:text-white tracking-tight uppercase leading-none">Temporal Filters</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
                <div className="space-y-10">
                  <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] ml-2 block opacity-60">Lead Time Frequency</label>
                  <div className="space-y-6">
                    {[
                      { id: '15min', label: '15 Min Lead Time' },
                      { id: '30min', label: '30 Min Lead Time' },
                      { id: '1hour', label: '1 Hour Lead Time' }
                    ].map(opt => (
                      <label key={opt.id} className="flex items-center gap-6 group cursor-pointer p-6 rounded-[2rem] hover:bg-slate-900/5 dark:hover:bg-white/[0.02] transition-all duration-500 border border-transparent hover:border-slate-100 dark:hover:border-white/5">
                        <div className="relative flex items-center justify-center">
                          <input
                            type="radio"
                            name="freq"
                            checked={notificationSettings.reminderFrequency === opt.id}
                            onChange={() => handleSettingChange('reminderFrequency', opt.id)}
                            className="w-8 h-8 border-2 border-slate-200 dark:border-white/10 bg-transparent text-blue-600 focus:ring-0 cursor-pointer appearance-none rounded-full checked:border-blue-600 transition-all duration-500"
                          />
                          {notificationSettings.reminderFrequency === opt.id && <div className="absolute w-4 h-4 bg-blue-600 rounded-full animate-in zoom-in-0 duration-500 shadow-[0_0_10px_rgba(59,130,246,0.6)]"></div>}
                        </div>
                        <span className={`text-[15px] font-bold uppercase tracking-widest transition-colors duration-500 ${notificationSettings.reminderFrequency === opt.id ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-10">
                  <div className="flex items-center justify-between px-2">
                    <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] block opacity-60">Inhibition (Quiet Hours)</label>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notificationSettings.quietHours.enabled}
                        onChange={(e) => handleNestedSettingChange('quietHours', 'enabled', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-12 h-6 bg-slate-100 dark:bg-white/10 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all after:duration-500 peer-checked:bg-amber-600"></div>
                    </label>
                  </div>

                  {notificationSettings.quietHours.enabled ? (
                    <div className="grid grid-cols-2 gap-8 animate-in slide-in-from-top-4 duration-700 bg-white/60 dark:bg-white/[0.02] p-10 rounded-[3rem] border border-slate-100 dark:border-white/5 shadow-inner">
                      <div className="space-y-4">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 opacity-60">Locus Start</span>
                        <input
                          type="time"
                          value={notificationSettings.quietHours.start}
                          onChange={(e) => handleNestedSettingChange('quietHours', 'start', e.target.value)}
                          className="w-full px-8 py-5 bg-white/80 dark:bg-slate-900/50 border border-slate-100 dark:border-white/10 rounded-2xl font-bold outline-none focus:ring-2 focus:ring-amber-500/20 transition-all text-xl"
                        />
                      </div>
                      <div className="space-y-4">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 opacity-60">Locus Term</span>
                        <input
                          type="time"
                          value={notificationSettings.quietHours.end}
                          onChange={(e) => handleNestedSettingChange('quietHours', 'end', e.target.value)}
                          className="w-full px-8 py-5 bg-white/80 dark:bg-slate-900/50 border border-slate-100 dark:border-white/10 rounded-2xl font-bold outline-none focus:ring-2 focus:ring-amber-500/20 transition-all text-xl"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="p-12 text-center border-2 border-dashed border-slate-100 dark:border-white/[0.03] rounded-[3rem] opacity-40">
                      <p className="text-sm italic font-light">Inhibition mode offline. Critical telemetry broadcast active 24/7.</p>
                    </div>
                  )}
                  <p className="text-[10px] text-slate-400 font-bold italic opacity-60 flex items-center gap-3">
                    <Info strokeWidth={2} className="w-3.5 h-3.5 opacity-40" />
                    Suppress non-critical telemetry during defined interval.
                  </p>
                </div>
              </div>
            </div>

            {/* Compliance Footer */}
            <div className="cc-glass p-12 lg:p-16 rounded-[4.5rem] border-none shadow-2xl flex flex-col md:flex-row items-center gap-12 bg-blue-600/[0.03] dark:bg-white/[0.01] backdrop-blur-md">
              <div className="w-24 h-24 bg-white/60 dark:bg-white/[0.02] rounded-[3rem] flex items-center justify-center border border-slate-100 dark:border-white/5 shadow-inner transition-transform hover:scale-110 duration-1000">
                <ShieldCheck strokeWidth={1} className="w-12 h-12 text-blue-500" />
              </div>
              <div className="flex-1 text-center md:text-left space-y-4">
                <h4 className="text-sm font-bold text-blue-600 dark:text-blue-400 uppercase tracking-[0.4em] leading-none mb-2">Transmission Integrity</h4>
                <p className="text-lg text-slate-500 dark:text-slate-400 leading-relaxed font-light italic opacity-80">
                  Signal propagation may vary based on net-backbone congestion. SMS and Push sequences are non-deterministic and should be prioritized accordingly.
                </p>
              </div>
              <button className="text-[11px] font-bold text-slate-900 dark:text-white uppercase tracking-[0.4em] flex items-center gap-4 group transition-all">
                Registry Policy <ArrowRight strokeWidth={2} className="w-5 h-5 group-hover:translate-x-3 transition-transform duration-700" />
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
