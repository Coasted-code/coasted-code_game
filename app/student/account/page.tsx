'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/supabase/auth'
import { supabase } from '@/lib/supabase/client'
import { useTheme } from '@/components/ThemeProvider'
import {
  User, Mail, Lock, Eye, EyeOff, Save, Bell, Sun, Moon, Monitor,
  CheckCircle2, AlertCircle, Shield, Palette, GraduationCap, BookOpen
} from 'lucide-react'

const TABS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Appearance', icon: Palette },
]

function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
        checked ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-700'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  )
}

export default function AccountPage() {
  const { user } = useAuth()
  const { theme, setTheme } = useTheme()
  const [isClient, setIsClient] = useState(false)
  const [activeTab, setActiveTab] = useState('profile')
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null)

  const [profile, setProfile] = useState({ name: '', email: '' })
  const [enrollment, setEnrollment] = useState({ childName: '', parentName: '', ageBand: '', course: '' })
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' })
  const [showPwd, setShowPwd] = useState({ current: false, next: false, confirm: false })
  const [notifications, setNotifications] = useState({ messages: true, assignments: true, courses: false })

  useEffect(() => { setIsClient(true) }, [])

  useEffect(() => {
    if (!user) return
    setProfile({ name: user.user_metadata?.full_name || user.email?.split('@')[0] || '', email: user.email || '' })

    supabase
      .from('enrollments')
      .select('child_name, parent_name, age_band, course_enrolled')
      .or(`email.eq.${user.email},parent_email.eq.${user.email}`)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setEnrollment({
            childName: data.child_name || '',
            parentName: data.parent_name || '',
            ageBand: data.age_band || '',
            course: data.course_enrolled || ''
          })
          setProfile(prev => ({ ...prev, name: data.child_name || prev.name }))
        }
      })

    const saved = localStorage.getItem('student-notifications')
    if (saved) { try { setNotifications(JSON.parse(saved)) } catch { /* ignore */ } }
  }, [user])

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg })
    setTimeout(() => setToast(null), 3500)
  }

  const saveProfile = async () => {
    if (!user) return
    setSaving(true)
    try {
      await supabase.auth.updateUser({ data: { full_name: profile.name } })
      await supabase.from('enrollments')
        .update({ child_name: profile.name, updated_at: new Date().toISOString() })
        .or(`email.eq.${user.email},parent_email.eq.${user.email}`)
      showToast('success', 'Profile saved successfully.')
    } catch {
      showToast('error', 'Could not save profile. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const changePassword = async () => {
    if (passwords.next !== passwords.confirm) return showToast('error', 'Passwords do not match.')
    if (passwords.next.length < 8) return showToast('error', 'Password must be at least 8 characters.')
    setSaving(true)
    try {
      const { error } = await supabase.auth.updateUser({ password: passwords.next })
      if (error) throw error
      setPasswords({ current: '', next: '', confirm: '' })
      showToast('success', 'Password changed successfully.')
    } catch (err: any) {
      showToast('error', err.message || 'Could not change password.')
    } finally {
      setSaving(false)
    }
  }

  const saveNotifications = () => {
    localStorage.setItem('student-notifications', JSON.stringify(notifications))
    showToast('success', 'Notification preferences saved.')
  }

  const getInitials = (name: string) =>
    name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase() || '?'

  if (!isClient || !user) return null

  return (
    <div className="max-w-4xl mx-auto space-y-6">

      {/* Toast */}
      {toast && (
        <div className={`fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-semibold transition-all ${
          toast.type === 'success'
            ? 'bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-700 text-green-800 dark:text-green-200'
            : 'bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-700 text-red-800 dark:text-red-200'
        }`}>
          {toast.type === 'success'
            ? <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-blue-500/20 flex-shrink-0">
          {getInitials(profile.name || profile.email)}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{profile.name || 'My Account'}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{profile.email}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-4 text-sm font-semibold whitespace-nowrap transition-all border-b-2 -mb-px ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6 lg:p-8">

          {/* ── Profile Tab ── */}
          {activeTab === 'profile' && (
            <div className="space-y-8">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Your Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={profile.name}
                      onChange={e => setProfile(p => ({ ...p, name: e.target.value }))}
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                      placeholder="Your full name"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      value={profile.email}
                      readOnly
                      className="w-full pl-10 pr-4 py-3 bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-500 dark:text-slate-400 cursor-not-allowed"
                    />
                  </div>
                  <p className="text-xs text-slate-400">Email cannot be changed here.</p>
                </div>
              </div>

              <button
                onClick={saveProfile}
                disabled={saving}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow-md shadow-blue-500/20 transition-all disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Profile'}
              </button>

              {/* Enrollment info card */}
              {(enrollment.ageBand || enrollment.course || enrollment.parentName) && (
                <div className="mt-2 pt-6 border-t border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">Enrollment Details</h3>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {enrollment.ageBand && (
                      <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 flex items-center gap-3">
                        <GraduationCap className="w-5 h-5 text-blue-500 flex-shrink-0" />
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Age Group</p>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">Ages {enrollment.ageBand}</p>
                        </div>
                      </div>
                    )}
                    {enrollment.course && (
                      <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 flex items-center gap-3">
                        <BookOpen className="w-5 h-5 text-indigo-500 flex-shrink-0" />
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Course</p>
                          <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{enrollment.course}</p>
                        </div>
                      </div>
                    )}
                    {enrollment.parentName && (
                      <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 flex items-center gap-3">
                        <User className="w-5 h-5 text-purple-500 flex-shrink-0" />
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Parent / Guardian</p>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">{enrollment.parentName}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── Security Tab ── */}
          {activeTab === 'security' && (
            <div className="max-w-md space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showPwd.next ? 'text' : 'password'}
                    value={passwords.next}
                    onChange={e => setPasswords(p => ({ ...p, next: e.target.value }))}
                    className="w-full pl-10 pr-10 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                    placeholder="New password"
                  />
                  <button
                    onClick={() => setShowPwd(p => ({ ...p, next: !p.next }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPwd.next ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showPwd.confirm ? 'text' : 'password'}
                    value={passwords.confirm}
                    onChange={e => setPasswords(p => ({ ...p, confirm: e.target.value }))}
                    className="w-full pl-10 pr-10 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                    placeholder="Confirm new password"
                  />
                  <button
                    onClick={() => setShowPwd(p => ({ ...p, confirm: !p.confirm }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPwd.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 space-y-2">
                {['At least 8 characters', 'Mix of letters and numbers', 'At least one uppercase letter'].map(req => (
                  <div key={req} className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                    {req}
                  </div>
                ))}
              </div>

              <button
                onClick={changePassword}
                disabled={saving || !passwords.next || !passwords.confirm}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow-md shadow-blue-500/20 transition-all disabled:opacity-50"
              >
                <Lock className="w-4 h-4" />
                {saving ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          )}

          {/* ── Notifications Tab ── */}
          {activeTab === 'notifications' && (
            <div className="space-y-4 max-w-lg">
              {[
                { key: 'messages' as const, label: 'Direct Messages', desc: 'When your instructor sends you a message.' },
                { key: 'assignments' as const, label: 'Assignments & Projects', desc: 'When a new assignment or project is posted.' },
                { key: 'courses' as const, label: 'Course Updates', desc: 'When your course content is updated.' },
              ].map(item => (
                <div
                  key={item.key}
                  className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.label}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.desc}</p>
                  </div>
                  <Toggle
                    checked={notifications[item.key]}
                    onChange={() => setNotifications(prev => ({ ...prev, [item.key]: !prev[item.key] }))}
                  />
                </div>
              ))}

              <button
                onClick={saveNotifications}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow-md shadow-blue-500/20 transition-all mt-2"
              >
                <Save className="w-4 h-4" />
                Save Preferences
              </button>
            </div>
          )}

          {/* ── Appearance Tab ── */}
          {activeTab === 'appearance' && (
            <div className="space-y-4 max-w-lg">
              <p className="text-sm text-slate-500 dark:text-slate-400">Choose how the portal looks for you.</p>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { id: 'light', label: 'Light', icon: Sun, desc: 'Bright & clean' },
                  { id: 'dark', label: 'Dark', icon: Moon, desc: 'Easy on the eyes' },
                  { id: 'system', label: 'System', icon: Monitor, desc: 'Matches your OS' },
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => { setTheme(t.id as 'light' | 'dark' | 'system'); showToast('success', 'Theme updated.') }}
                    className={`flex flex-col items-center gap-2 p-5 rounded-2xl border-2 transition-all ${
                      theme === t.id
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <t.icon className="w-7 h-7" />
                    <span className="text-sm font-bold text-slate-900 dark:text-white">{t.label}</span>
                    <span className="text-[11px] text-slate-400">{t.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
