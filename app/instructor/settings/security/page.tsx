'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  User, Shield, Bell, Layout, ArrowLeft, Key, Fingerprint, Monitor, CheckCircle2, Save, AlertCircle
} from 'lucide-react'

export default function SecuritySettingsPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [activeTab, setActiveTab] = useState('password')
  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null)

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg })
    setTimeout(() => setToast(null), 3500)
  }

  useEffect(() => {
    setMounted(true)
  }, [])

  const handlePasswordUpdate = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showToast('error', 'Passwords do not match.')
      return
    }
    setIsLoading(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
      showToast('success', 'Password updated successfully.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleTwoFactorToggle = async () => {
    setIsLoading(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 800))
      setTwoFactorEnabled(!twoFactorEnabled)
      showToast('success', twoFactorEnabled ? '2FA has been disabled.' : '2FA has been enabled.')
    } finally {
      setIsLoading(false)
    }
  }

  if (!mounted) return null

  const InputWrapper = ({ label, children }: { label: string, children: React.ReactNode }) => (
    <div className="space-y-2">
      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
      {children}
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F1A] p-6 lg:p-10 pb-32 font-plus-jakarta transition-colors duration-700">

      {/* Toast */}
      {toast && (
        <div className={`fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-semibold ${
          toast.type === 'success'
            ? 'bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-700 text-green-800 dark:text-green-200'
            : 'bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-700 text-red-800 dark:text-red-200'
        }`}>
          {toast.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {toast.msg}
        </div>
      )}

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
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-2">
                Security
              </div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Security & Access</h1>
              <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your password and multi-factor authentication.</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Sidebar */}
          <div className="lg:col-span-3 space-y-4">
            <div className="bg-white dark:bg-[#151B2B] rounded-3xl p-3 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-1">
              {[
                { id: 'profile', icon: User, label: 'Profile Settings', active: false, path: '/instructor/settings/profile' },
                { id: 'security', icon: Shield, label: 'Security', active: true, path: '/instructor/settings/security' },
                { id: 'notifications', icon: Bell, label: 'Notifications', active: false, path: '/instructor/settings/notifications' },
                { id: 'theme', icon: Layout, label: 'Appearance', active: false, path: '/instructor/settings/theme' }
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => router.push(item.path)}
                  className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ${
                    item.active 
                      ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold' 
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Main Form */}
          <div className="lg:col-span-9 space-y-8">
            
            {/* Tab Navigation Hub */}
            <div className="bg-white dark:bg-[#151B2B] p-2 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex gap-2">
              {[
                { id: 'password', label: 'Password', icon: Key },
                { id: 'twofactor', label: 'Two-Factor Auth', icon: Fingerprint }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-xl transition-all ${
                    activeTab === tab.id 
                    ? 'bg-slate-100 dark:bg-slate-800/50 text-emerald-600 dark:text-emerald-400 font-medium' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/30'
                  }`}
                >
                  <tab.icon className="w-5 h-5" />
                  <span className="text-sm font-semibold">{tab.label}</span>
                </button>
              ))}
            </div>

            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              {activeTab === 'password' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-white dark:bg-[#151B2B] rounded-3xl p-8 lg:p-10 border border-slate-200 dark:border-slate-800 shadow-sm space-y-8">
                    <div className="flex items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
                      <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-900 dark:text-white">
                        <Key className="w-6 h-6" />
                      </div>
                      <h3 className="text-xl font-semibold text-slate-900 dark:text-white">Change Password</h3>
                    </div>
                    
                    <div className="space-y-6">
                      <InputWrapper label="Current Password">
                        <input
                          type="password"
                          value={passwordData.currentPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                          className="w-full px-5 py-3 bg-slate-50 dark:bg-[#0B0F1A] border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                          placeholder="••••••••"
                        />
                      </InputWrapper>
                      <InputWrapper label="New Password">
                        <input
                          type="password"
                          value={passwordData.newPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                          className="w-full px-5 py-3 bg-slate-50 dark:bg-[#0B0F1A] border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                          placeholder="••••••••"
                        />
                      </InputWrapper>
                      <InputWrapper label="Confirm New Password">
                        <input
                          type="password"
                          value={passwordData.confirmPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                          className="w-full px-5 py-3 bg-slate-50 dark:bg-[#0B0F1A] border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                          placeholder="••••••••"
                        />
                      </InputWrapper>
                      <button
                        onClick={handlePasswordUpdate}
                        disabled={isLoading || !passwordData.currentPassword}
                        className="w-full py-4 mt-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-50 flex justify-center items-center gap-2"
                      >
                        <Save className="w-5 h-5"/>
                        {isLoading ? 'Updating...' : 'Update Password'}
                      </button>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-[#151B2B] rounded-3xl p-8 lg:p-10 border border-slate-200 dark:border-slate-800 shadow-sm h-fit">
                    <h4 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">Password Requirements</h4>
                    <div className="space-y-4">
                      {[
                        'Minimum 8 characters long',
                        'At least one uppercase letter (A-Z)',
                        'At least one number (0-9)',
                        'At least one special character'
                      ].map((item, i) => (
                        <div key={i} className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-[#0B0F1A] rounded-xl border border-slate-200 dark:border-slate-800">
                          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                          <span className="text-sm font-medium text-slate-600 dark:text-slate-400">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'twofactor' && (
                <div className="bg-white dark:bg-[#151B2B] rounded-3xl p-8 lg:p-10 border border-slate-200 dark:border-slate-800 shadow-sm space-y-8">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div className="space-y-2 max-w-lg">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg">
                          <Fingerprint className="w-5 h-5" />
                        </div>
                        <h3 className="text-xl font-semibold text-slate-900 dark:text-white">Two-Factor Authentication (2FA)</h3>
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                        Add an extra layer of security to your account. When enabled, you'll be required to provide a code from an authenticator app each time you log in.
                      </p>
                    </div>
                    <button
                      onClick={handleTwoFactorToggle}
                      disabled={isLoading}
                      className={`px-6 py-3 rounded-xl font-medium transition-all ${
                        twoFactorEnabled 
                        ? 'bg-red-50 dark:bg-red-500/10 text-red-600 hover:bg-red-100 dark:hover:bg-red-500/20' 
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/20'
                      }`}
                    >
                      {isLoading ? 'Processing...' : twoFactorEnabled ? 'Disable 2FA' : 'Enable 2FA'}
                    </button>
                  </div>

                  <div className={`p-6 rounded-2xl flex items-center gap-6 border ${
                    twoFactorEnabled 
                    ? 'bg-emerald-50 dark:bg-emerald-500/5 border-emerald-200 dark:border-emerald-500/20' 
                    : 'bg-slate-50 dark:bg-[#0B0F1A] border-slate-200 dark:border-slate-800'
                  }`}>
                    <div className={`w-16 h-16 rounded-xl flex items-center justify-center ${
                      twoFactorEnabled ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                    }`}>
                      <Fingerprint className="w-8 h-8" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-lg font-semibold text-slate-900 dark:text-white">
                        {twoFactorEnabled ? 'Authentication App Enabled' : 'Not Configured'}
                      </h4>
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        {twoFactorEnabled ? 'Your account is protected by an authenticator device.' : 'Protect your account from unauthorized access.'}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}
