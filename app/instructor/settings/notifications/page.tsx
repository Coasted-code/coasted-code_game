'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Bell, Mail, Smartphone, Clock, Calendar, Shield, Save, RotateCcw, ChevronLeft, Info, Sparkles, Layout } from 'lucide-react'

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
      alert('Broadcast filters synchronized.')
    } catch (error) {
      console.error('Failed to save settings:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    if (confirm('Reset all broadcast filters to factory defaults?')) {
      setNotificationSettings({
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
    }
  }

  if (!mounted) return null

  const NotificationToggle = ({ label, description, setting, value }: any) => (
    <div className="flex items-center justify-between py-6 group">
      <div className="space-y-1">
        <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-widest">{label}</h4>
        <p className="text-xs text-gray-500 dark:text-slate-500 font-light italic leading-relaxed">{description}</p>
      </div>
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          checked={value}
          onChange={(e) => handleSettingChange(setting, e.target.checked)}
          className="sr-only peer"
        />
        <div className="w-12 h-6 bg-gray-200 dark:bg-white/10 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 shadow-inner"></div>
      </label>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-gray-900 dark:text-slate-100 p-8 lg:p-12 space-y-12 relative overflow-hidden transition-colors duration-500">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 dark:bg-blue-500/20 rounded-full blur-3xl animate-blob"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/10 dark:bg-purple-500/20 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto space-y-12 pb-24">
        {/* Header */}
        <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-10 border border-gray-200 dark:border-white/10 relative overflow-hidden shadow-2xl transition-all">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
            <div className="flex items-center gap-8">
              <button
                onClick={() => router.back()}
                className="p-3 hover:bg-gray-100 dark:hover:bg-white/10 rounded-2xl transition-all text-gray-400 group border border-gray-200 dark:border-white/5"
              >
                <ChevronLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
              </button>
              <div>
                <h1 className="text-4xl lg:text-5xl font-light tracking-tight text-gray-900 dark:text-white">Broadcast Filters</h1>
                <p className="text-[10px] font-bold text-gray-400 dark:text-slate-600 uppercase tracking-[0.2em] mt-1">Operational Parameter / Transmission Config</p>
              </div>
            </div>
            <div className="flex gap-4">
              <button
                onClick={handleReset}
                className="p-4 bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-400 hover:text-red-500 rounded-2xl transition-all shadow-lg active:scale-95"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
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

        <div className="space-y-10">
          {/* Section 1: Email */}
          <div className="bg-white/80 dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] p-10 lg:p-12 border border-gray-200 dark:border-white/10 shadow-xl space-y-10">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-600 text-white rounded-[1.25rem] flex items-center justify-center font-bold shadow-lg shadow-blue-900/20">
                <Mail className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-light text-gray-900 dark:text-white">Email Protocols</h2>
            </div>

            <div className="divide-y divide-gray-100 dark:divide-white/5">
              {[
                { label: 'Enrollment Broadcast', desc: 'Trigger event upon new constituent registration.', key: 'emailNewEnrollments' },
                { label: 'Schedule Reminders', desc: 'Synchronize temporal alerts before class initialization.', key: 'emailScheduleReminders' },
                { label: 'Direct Messages', desc: 'Notify upon inbound direct communication sequence.', key: 'emailStudentMessages' },
                { label: 'System Pulsars', desc: 'Receive critical platform maintenance & update telemetry.', key: 'emailSystemUpdates' }
              ].map(item => (
                <NotificationToggle
                  key={item.key}
                  label={item.label}
                  description={item.desc}
                  setting={item.key}
                  value={notificationSettings[item.key as keyof typeof notificationSettings]}
                />
              ))}
            </div>
          </div>

          {/* Section 2: Push */}
          <div className="bg-white/80 dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] p-10 lg:p-12 border border-gray-200 dark:border-white/10 shadow-xl space-y-10">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-600 text-white rounded-[1.25rem] flex items-center justify-center font-bold shadow-lg shadow-purple-900/20">
                <Smartphone className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-light text-gray-900 dark:text-white">Push Telemetry</h2>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-white/5">
              {[
                { label: 'Instant Alerts', desc: 'High-frequency push updates for real-time events.', key: 'pushStudentMessages' },
                { label: 'Temporal Nudges', desc: 'Tactile reminders for upcoming schedule nodes.', key: 'pushScheduleReminders' }
              ].map(item => (
                <NotificationToggle
                  key={item.key}
                  label={item.label}
                  description={item.desc}
                  setting={item.key}
                  value={notificationSettings[item.key as keyof typeof notificationSettings]}
                />
              ))}
            </div>
          </div>

          {/* Section 3: Logic */}
          <div className="bg-white/80 dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] p-10 lg:p-12 border border-gray-200 dark:border-white/10 shadow-xl space-y-12">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-amber-600 text-white rounded-[1.25rem] flex items-center justify-center font-bold shadow-lg shadow-amber-900/20">
                <Clock className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-light text-gray-900 dark:text-white">Temporal Control Logic</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-6">
                <h3 className="text-sm font-bold text-gray-400 dark:text-slate-600 uppercase tracking-widest">Reminder Frequency</h3>
                <div className="space-y-4">
                  {[
                    { id: '15min', label: '15 Min Prior' },
                    { id: '30min', label: '30 Min Prior' },
                    { id: '1hour', label: '1 Hour Prior' }
                  ].map(opt => (
                    <label key={opt.id} className="flex items-center gap-4 group cursor-pointer">
                      <input
                        type="radio"
                        name="freq"
                        checked={notificationSettings.reminderFrequency === opt.id}
                        onChange={() => handleSettingChange('reminderFrequency', opt.id)}
                        className="w-5 h-5 border-2 border-gray-300 dark:border-slate-700 bg-transparent text-blue-600 focus:ring-blue-500"
                      />
                      <span className={`text-sm tracking-widest uppercase font-medium transition-colors ${notificationSettings.reminderFrequency === opt.id ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-slate-500'}`}>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-gray-400 dark:text-slate-600 uppercase tracking-widest">Null-Period (Quiet Hours)</h3>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notificationSettings.quietHours.enabled}
                      onChange={(e) => handleNestedSettingChange('quietHours', 'enabled', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-10 h-5 bg-gray-200 dark:bg-white/10 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-600"></div>
                  </label>
                </div>

                {notificationSettings.quietHours.enabled && (
                  <div className="grid grid-cols-2 gap-4 animate-in slide-in-from-top duration-300">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Sync Start</label>
                      <input
                        type="time"
                        value={notificationSettings.quietHours.start}
                        onChange={(e) => handleNestedSettingChange('quietHours', 'start', e.target.value)}
                        className="w-full px-4 py-3 bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white font-mono"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Sync Term</label>
                      <input
                        type="time"
                        value={notificationSettings.quietHours.end}
                        onChange={(e) => handleNestedSettingChange('quietHours', 'end', e.target.value)}
                        className="w-full px-4 py-3 bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white font-mono"
                      />
                    </div>
                  </div>
                )}
                <p className="text-[10px] text-gray-500 dark:text-slate-600 italic">Suppress non-critical telemetry during defined interval.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="p-8 bg-blue-600/5 dark:bg-blue-500/5 rounded-[2rem] border border-blue-500/10 backdrop-blur-sm flex items-start gap-4">
          <div className="p-2 bg-blue-500/10 rounded-lg shrink-0">
            <Info className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-blue-700 dark:text-blue-300 mb-1 uppercase tracking-widest">Delivery Latency Disclaimer</h4>
            <p className="text-xs text-gray-500 dark:text-slate-500 font-light italic leading-relaxed">
              Signal propagation may vary based on net-backbone congestion. SMS and Push sequences are non-deterministic and should be prioritized accordingly.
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
