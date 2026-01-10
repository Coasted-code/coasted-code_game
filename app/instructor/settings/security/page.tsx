'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Lock,
  Smartphone,
  Monitor,
  ChevronLeft,
  Save,
  Shield,
  Info,
  LogOut,
  CheckCircle2,
  AlertTriangle,
  Key,
  History,
  ShieldCheck,
  Bell,
  User,
  Layout,
  ArrowRight,
  Fingerprint
} from 'lucide-react'

export default function SecuritySettingsPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [activeTab, setActiveTab] = useState('password')
  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false)
  const [loginHistory] = useState([
    { id: 1, location: 'San Francisco, CA', device: 'Chrome on Windows', ip: '192.168.1.100', timestamp: '2025-09-13 08:30:00', status: 'success' },
    { id: 2, location: 'San Francisco, CA', device: 'Chrome on Windows', ip: '192.168.1.100', timestamp: '2025-09-12 14:20:00', status: 'success' },
    { id: 3, location: 'Unknown', device: 'Safari on iPhone', ip: '203.0.113.1', timestamp: '2025-09-11 09:15:00', status: 'failed' }
  ])

  useEffect(() => {
    setMounted(true)
  }, [])

  const handlePasswordUpdate = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('Key mismatch: Confirmation failed.')
      return
    }
    setIsLoading(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1500))
      // Success logic
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleTwoFactorToggle = async () => {
    setIsLoading(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1500))
      setTwoFactorEnabled(!twoFactorEnabled)
    } finally {
      setIsLoading(false)
    }
  }

  if (!mounted) return null

  const Label = ({ children }: { children: React.ReactNode }) => (
    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] ml-1 mb-2 block">
      {children}
    </label>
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
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/[0.05] dark:bg-emerald-400/[0.02] rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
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
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em]">Security Protocol</span>
                </div>
                <h1 className="text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white uppercase tracking-tight">Access <span className="text-emerald-500">Node</span></h1>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="w-24 h-24 bg-white dark:bg-white/[0.03] rounded-[2rem] flex items-center justify-center border border-slate-200 dark:border-white/10 shadow-2xl">
                <ShieldCheck className="w-10 h-10 text-emerald-500" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Navigation Sidebar */}
          <div className="lg:col-span-3 space-y-6">
            <div className="cc-glass rounded-[2.5rem] p-4 border shadow-xl">
              {[
                { id: 'profile', icon: User, label: 'Identity Protocol', active: false, path: '/instructor/settings/profile' },
                { id: 'security', icon: Shield, label: 'Security & Auth', active: true, path: '/instructor/settings/security' },
                { id: 'notifications', icon: Bell, label: 'Alert Filters', active: false, path: '/instructor/settings/notifications' },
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
          <div className="lg:col-span-9 space-y-10">
            {/* Tab Navigation Hub */}
            <div className="cc-glass p-2 rounded-[2rem] border shadow-xl flex gap-2">
              {[
                { id: 'password', label: 'Access Keys', icon: Key },
                { id: 'twofactor', label: 'Shield MFA', icon: Fingerprint },
                { id: 'sessions', label: 'Node Activity', icon: Monitor }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-[1.5rem] transition-all duration-500 ${activeTab === tab.id ? 'bg-white dark:bg-white/[0.08] text-blue-600 dark:text-blue-400 shadow-sm border border-slate-100 dark:border-white/5' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
                >
                  <tab.icon className="w-4 h-4" />
                  <span className="text-[10px] font-bold uppercase tracking-widest leading-none">{tab.label}</span>
                </button>
              ))}
            </div>

            <div className="animate-in fade-in slide-in-from-bottom-6 duration-700">
              {activeTab === 'password' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="cc-glass rounded-[3rem] p-12 border shadow-2xl space-y-12">
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center border border-blue-500/10">
                        <Key className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                      </div>
                      <h3 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight uppercase tracking-tight">Key Rotation</h3>
                    </div>
                    <div className="space-y-8">
                      {[
                        { label: 'Current Registry Key', field: 'currentPassword' },
                        { label: 'New Access Sequence', field: 'newPassword' },
                        { label: 'Verify Sequence', field: 'confirmPassword' }
                      ].map(input => (
                        <div key={input.field} className="space-y-2">
                          <Label>{input.label}</Label>
                          <input
                            type="password"
                            value={passwordData[input.field as keyof typeof passwordData]}
                            onChange={(e) => setPasswordData({ ...passwordData, [input.field]: e.target.value })}
                            className="cc-input w-full px-8 py-5 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl"
                            placeholder="••••••••"
                          />
                        </div>
                      ))}
                      <button
                        onClick={handlePasswordUpdate}
                        disabled={isLoading || !passwordData.currentPassword}
                        className="cc-btn-primary w-full py-5 rounded-2xl font-bold text-[11px] uppercase tracking-widest shadow-2xl shadow-blue-900/20 active:scale-95 disabled:opacity-50"
                      >
                        {isLoading ? 'Rotating...' : 'Commit Rotation'}
                      </button>
                    </div>
                  </div>
                  <div className="cc-glass rounded-[3rem] p-12 border shadow-xl space-y-8 h-fit">
                    <h4 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight uppercase tracking-tight">Entropy Rules</h4>
                    <div className="space-y-4">
                      {[
                        'Density ≥ 8 descriptors',
                        'Bicameral character set (A-z)',
                        'Numeric indices (0-9)',
                        'Special symbol inclusion'
                      ].map((item, i) => (
                        <div key={i} className="flex items-center gap-4 p-5 bg-slate-50 dark:bg-white/[0.02] rounded-[1.5rem] border border-slate-100 dark:border-white/[0.05] group">
                          <CheckCircle2 className="w-5 h-5 text-emerald-500 group-hover:scale-110 transition-transform" />
                          <span className="text-sm font-medium text-slate-500 dark:text-slate-400 italic leading-none">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'twofactor' && (
                <div className="cc-glass rounded-[3.5rem] p-12 lg:p-16 border shadow-2xl space-y-12">
                  <div className="flex flex-col md:flex-row items-center justify-between gap-10">
                    <div className="space-y-3">
                      <h3 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight uppercase tracking-tight">Biometric Shield</h3>
                      <p className="text-slate-500 dark:text-slate-400 text-lg font-light italic leading-relaxed max-w-lg">
                        Harden instructional registry access by deploying a secondary multi-factor verification layer.
                      </p>
                    </div>
                    <button
                      onClick={handleTwoFactorToggle}
                      className={`px-10 py-5 rounded-[2rem] font-bold text-[10px] uppercase tracking-widest transition-all shadow-2xl active:scale-95 ${twoFactorEnabled ? 'bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/20' : 'cc-btn-primary shadow-emerald-900/20'}`}
                    >
                      {twoFactorEnabled ? 'Terminate Shield' : 'Initialize Shield'}
                    </button>
                  </div>
                  <div className={`p-10 rounded-[3rem] border transition-all duration-700 flex flex-col sm:flex-row items-center gap-8 ${twoFactorEnabled ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/10'}`}>
                    <div className={`w-20 h-20 rounded-[1.75rem] flex items-center justify-center shadow-xl ${twoFactorEnabled ? 'bg-emerald-500 text-white animate-pulse' : 'bg-slate-200 dark:bg-white/10 text-slate-400'}`}>
                      <Fingerprint className="w-10 h-10" />
                    </div>
                    <div className="text-center sm:text-left space-y-1">
                      <h4 className="text-xl font-bold text-slate-900 dark:text-white uppercase tracking-tight">{twoFactorEnabled ? 'Shield Deployment: Active' : 'Shield Deployment: Deactivated'}</h4>
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400 italic">{twoFactorEnabled ? 'Secondary cryptographic handshake verified.' : 'Registry is currently vulnerable to single-factor authentication.'}</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'sessions' && (
                <div className="cc-glass rounded-[3.5rem] p-12 border shadow-2xl space-y-12">
                  <div className="flex items-center justify-between gap-8">
                    <div>
                      <h3 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight uppercase tracking-tight">Node Integrity</h3>
                      <p className="text-slate-500 dark:text-slate-400 text-sm font-light mt-1 uppercase tracking-widest">Active System Entrance Logs</p>
                    </div>
                    <button className="px-8 py-4 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-2xl transition-all border border-red-500/20 text-[10px] font-bold uppercase tracking-widest active:scale-95">
                      Global Session Nullify
                    </button>
                  </div>
                  <div className="space-y-6">
                    {loginHistory.map(session => (
                      <div key={session.id} className="cc-glass rounded-[2rem] p-8 border hover:border-blue-500/30 transition-all duration-500 flex flex-col md:flex-row md:items-center justify-between gap-8">
                        <div className="flex items-center gap-6">
                          <div className={`relative`}>
                            <div className={`w-14 h-14 bg-slate-50 dark:bg-white/5 rounded-2xl flex items-center justify-center border border-slate-100 dark:border-white/5`}>
                              <Monitor className="w-6 h-6 text-slate-400" />
                            </div>
                            <div className={`absolute -top-1 -right-1 w-4 h-4 rounded-full border-4 border-white dark:border-[#0B0F1A] ${session.status === 'success' ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                          </div>
                          <div className="space-y-1">
                            <p className="text-base font-bold text-slate-900 dark:text-white leading-none uppercase tracking-tight">{session.device}</p>
                            <p className="text-xs text-slate-500 font-mono opacity-60 leading-none">{session.ip} • <span className="italic">{session.location}</span></p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest pt-1">{session.timestamp}</p>
                          </div>
                        </div>
                        <button className="p-4 bg-white dark:bg-white/[0.05] hover:bg-red-500/10 text-slate-400 hover:text-red-500 border border-slate-100 dark:border-white/5 rounded-2xl transition-all">
                          <LogOut className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="cc-glass p-10 lg:p-12 rounded-[3.5rem] border border-amber-500/10 flex flex-col md:flex-row items-center gap-10 bg-amber-600/[0.03] dark:bg-amber-500/[0.01]">
              <div className="w-20 h-20 bg-amber-500/10 rounded-[1.75rem] flex items-center justify-center border border-amber-500/10 min-w-[5rem] shadow-sm">
                <AlertTriangle className="w-10 h-10 text-amber-600 dark:text-amber-500" />
              </div>
              <div className="flex-1 text-center md:text-left space-y-2">
                <h4 className="text-sm font-bold text-amber-700 dark:text-amber-400 uppercase tracking-[0.2em] leading-none mb-2">Security Enforcement Alert</h4>
                <p className="text-sm text-slate-500 dark:text-slate-500 leading-relaxed font-medium italic opacity-80">
                  Detected anomalies in entrance patterns will trigger automated node lock. Ensure multi-factor shields are deployed on all administrative clusters.
                </p>
              </div>
              <button className="text-[11px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-[0.3em] flex items-center gap-2 group hover:gap-4 transition-all">
                Review Compliance <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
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
