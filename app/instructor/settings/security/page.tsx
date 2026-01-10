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
  Fingerprint,
  ArrowLeft,
  Activity,
  Zap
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

  const InputWrapper = ({ label, children, tip }: { label: string, children: React.ReactNode, tip?: string }) => (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-2">
        <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] leading-none">{label}</label>
        {tip && <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest opacity-40">{tip}</span>}
      </div>
      {children}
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
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-emerald-500/[0.02] dark:bg-emerald-400/[0.01] rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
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
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.6)] animate-pulse"></div>
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-[0.4em] leading-none">Access Protocol</span>
                </div>
                <h1 className="text-6xl lg:text-7xl font-semibold tracking-tight text-slate-900 dark:text-white leading-none uppercase tracking-tight">Security</h1>
                <p className="text-slate-500 dark:text-slate-400 text-2xl font-light leading-relaxed max-w-2xl italic opacity-80">Hardening instructional node access and deploying cryptographic shields.</p>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="w-32 h-32 bg-white dark:bg-white/[0.02] rounded-[3.5rem] flex items-center justify-center border border-slate-100 dark:border-white/5 shadow-2xl transition-transform hover:rotate-12 duration-1000">
                <ShieldCheck strokeWidth={1} className="w-16 h-16 text-emerald-500" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Navigation Sidebar */}
          <div className="lg:col-span-3 space-y-10">
            <div className="cc-glass rounded-[3.5rem] p-4 border-none shadow-2xl bg-white/40 dark:bg-white/[0.01] backdrop-blur-xl">
              {[
                { id: 'profile', icon: User, label: 'Identity', active: false, path: '/instructor/settings/profile' },
                { id: 'security', icon: Shield, label: 'Security', active: true, path: '/instructor/settings/security' },
                { id: 'notifications', icon: Bell, label: 'Alerts', active: false, path: '/instructor/settings/notifications' },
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
              <Zap strokeWidth={1} className="w-16 h-16 text-emerald-500 mx-auto opacity-20" />
              <div className="space-y-2">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none opacity-60">Shield Deployment</p>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-tight">Active Transmit</h4>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-9 space-y-12">
            {/* Tab Navigation Hub */}
            <div className="cc-glass p-2 rounded-[2.5rem] border-none shadow-2xl flex gap-2 bg-white/40 dark:bg-white/[0.01] backdrop-blur-md">
              {[
                { id: 'password', label: 'Access Keys', icon: Key },
                { id: 'twofactor', label: 'Shield MFA', icon: Fingerprint },
                { id: 'sessions', label: 'Node Activity', icon: Monitor }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center gap-4 py-6 rounded-[2rem] transition-all duration-700 ${activeTab === tab.id ? 'bg-white dark:bg-white/[0.03] text-blue-600 dark:text-blue-400 shadow-xl border border-slate-100 dark:border-white/5' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
                >
                  <tab.icon strokeWidth={1.5} className="w-5 h-5" />
                  <span className="text-[11px] font-bold uppercase tracking-widest leading-none">{tab.label}</span>
                </button>
              ))}
            </div>

            <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000">
              {activeTab === 'password' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="cc-glass rounded-[4rem] p-12 lg:p-16 border-none shadow-2xl space-y-16 bg-white/40 dark:bg-white/[0.01]">
                    <div className="flex items-center gap-6">
                      <div className="w-14 h-14 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[1.75rem] flex items-center justify-center border border-white/10 dark:border-black/10 shadow-2xl transition-transform hover:rotate-12 duration-700">
                        <Key strokeWidth={1.5} className="w-6 h-6" />
                      </div>
                      <h3 className="text-3xl font-semibold text-slate-900 dark:text-white tracking-tight uppercase leading-none">Rotation</h3>
                    </div>
                    <div className="space-y-10">
                      {[
                        { label: 'Current Registry Key', field: 'currentPassword' },
                        { label: 'New Access Sequence', field: 'newPassword' },
                        { label: 'Verify Sequence', field: 'confirmPassword' }
                      ].map(input => (
                        <InputWrapper key={input.field} label={input.label} tip="Bicameral Entropy">
                          <input
                            type="password"
                            value={passwordData[input.field as keyof typeof passwordData]}
                            onChange={(e) => setPasswordData({ ...passwordData, [input.field]: e.target.value })}
                            className="w-full px-10 py-6 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-xl font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner"
                            placeholder="••••••••"
                          />
                        </InputWrapper>
                      ))}
                      <button
                        onClick={handlePasswordUpdate}
                        disabled={isLoading || !passwordData.currentPassword}
                        className="w-full py-6 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2.5rem] font-bold text-[11px] uppercase tracking-[0.3em] shadow-2xl active:scale-95 disabled:opacity-20 transition-all"
                      >
                        {isLoading ? 'Rotating...' : 'Commit Rotation'}
                      </button>
                    </div>
                  </div>
                  <div className="cc-glass rounded-[4rem] p-12 lg:p-16 border-none shadow-2xl space-y-10 bg-white/40 dark:bg-white/[0.01] h-fit">
                    <h4 className="text-xl font-semibold text-slate-900 dark:text-white tracking-tight uppercase opacity-60">Entropy Rules</h4>
                    <div className="space-y-6">
                      {[
                        'Density ≥ 8 descriptors',
                        'Bicameral character set (A-z)',
                        'Numeric indices (0-9)',
                        'Special symbol inclusion'
                      ].map((item, i) => (
                        <div key={i} className="flex items-center gap-5 p-6 bg-white/60 dark:bg-white/5 rounded-[2rem] border border-slate-100 dark:border-white/5 group shadow-inner">
                          <CheckCircle2 strokeWidth={2.5} className="w-5 h-5 text-emerald-500 group-hover:scale-125 transition-transform duration-500" />
                          <span className="text-[13px] font-medium text-slate-500 dark:text-slate-400 italic leading-none">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'twofactor' && (
                <div className="cc-glass rounded-[4rem] p-12 lg:p-20 border-none shadow-2xl space-y-16 bg-white/40 dark:bg-white/[0.01]">
                  <div className="flex flex-col md:flex-row items-center justify-between gap-16">
                    <div className="space-y-4">
                      <h3 className="text-4xl font-semibold text-slate-900 dark:text-white tracking-tight uppercase leading-none">Biometric Shield</h3>
                      <p className="text-slate-500 dark:text-slate-400 text-xl font-light italic leading-relaxed max-w-lg opacity-60">
                        Harden instructional registry access by deploying a secondary multi-factor verification layer.
                      </p>
                    </div>
                    <button
                      onClick={handleTwoFactorToggle}
                      className={`px-12 py-6 rounded-[2.5rem] font-bold text-[11px] uppercase tracking-[0.3em] transition-all shadow-2xl active:scale-95 ${twoFactorEnabled ? 'bg-red-500/10 text-red-500 border border-red-500/10 hover:bg-red-500/20' : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-emerald-500/10'}`}
                    >
                      {twoFactorEnabled ? 'Terminate Shield' : 'Initialize Shield'}
                    </button>
                  </div>
                  <div className={`p-12 lg:p-16 rounded-[4rem] border transition-all duration-1000 flex flex-col sm:flex-row items-center gap-12 ${twoFactorEnabled ? 'bg-emerald-500/[0.03] border-emerald-500/10 shadow-inner' : 'bg-slate-50/50 dark:bg-white/[0.01] border-slate-100 dark:border-white/5 shadow-inner'}`}>
                    <div className={`w-24 h-24 rounded-[2.5rem] flex items-center justify-center shadow-2xl transition-all duration-1000 ${twoFactorEnabled ? 'bg-emerald-500 text-white animate-pulse' : 'bg-slate-100 dark:bg-white/5 text-slate-300'}`}>
                      <Fingerprint strokeWidth={1} className="w-12 h-12" />
                    </div>
                    <div className="text-center sm:text-left space-y-3">
                      <h4 className="text-2xl font-semibold text-slate-900 dark:text-white uppercase tracking-tight leading-none">{twoFactorEnabled ? 'Deployment: Active' : 'Deployment: Offline'}</h4>
                      <p className="text-lg font-light text-slate-500 dark:text-slate-400 italic opacity-80">{twoFactorEnabled ? 'Secondary cryptographic handshake verified.' : 'Registry is currently vulnerable to single-factor authentication.'}</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'sessions' && (
                <div className="cc-glass rounded-[4rem] p-12 lg:p-16 border-none shadow-2xl space-y-16 bg-white/40 dark:bg-white/[0.01]">
                  <div className="flex items-center justify-between gap-12">
                    <div className="space-y-2">
                      <h3 className="text-4xl font-semibold text-slate-900 dark:text-white tracking-tight uppercase leading-none">Node Integrity</h3>
                      <p className="text-slate-500 dark:text-slate-500 text-[10px] font-bold uppercase tracking-[0.4em] opacity-60">Entrance Registry Logs</p>
                    </div>
                    <button className="px-10 py-5 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-[2rem] transition-all border border-red-500/10 text-[10px] font-bold uppercase tracking-[0.3em] active:scale-95 shadow-sm">
                      Global Nullify
                    </button>
                  </div>
                  <div className="space-y-8">
                    {loginHistory.map(session => (
                      <div key={session.id} className="cc-glass rounded-[3rem] p-10 border-none shadow-xl hover:scale-[1.01] transition-all duration-700 flex flex-col md:flex-row md:items-center justify-between gap-12 bg-white/40 dark:bg-white/[0.01] backdrop-blur-md">
                        <div className="flex items-center gap-8">
                          <div className={`relative`}>
                            <div className={`w-16 h-16 bg-slate-50 dark:bg-white/[0.03] rounded-[1.5rem] flex items-center justify-center border border-slate-100 dark:border-white/5 shadow-inner`}>
                              <Monitor strokeWidth={1.5} className="w-8 h-8 text-slate-400" />
                            </div>
                            <div className={`absolute -top-1 -right-1 w-5 h-5 rounded-full border-[5px] border-white dark:border-[#0B0F1A] shadow-xl ${session.status === 'success' ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                          </div>
                          <div className="space-y-2">
                            <p className="text-xl font-semibold text-slate-900 dark:text-white leading-none uppercase tracking-tight">{session.device}</p>
                            <p className="text-sm text-slate-500 dark:text-slate-500 font-mono opacity-60 leading-none">{session.ip} • <span className="italic">{session.location}</span></p>
                            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest pt-2 opacity-40">{session.timestamp}</p>
                          </div>
                        </div>
                        <button className="p-5 bg-white/60 dark:bg-white/[0.03] hover:bg-red-500/10 text-slate-300 hover:text-red-500 border border-slate-100 dark:border-white/5 rounded-2xl transition-all active:scale-90 shadow-sm">
                          <LogOut strokeWidth={1.5} className="w-6 h-6" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="cc-glass p-12 lg:p-16 rounded-[4.5rem] border-none shadow-2xl flex flex-col md:flex-row items-center gap-12 bg-amber-600/[0.03] dark:bg-white/[0.01] backdrop-blur-md">
              <div className="w-24 h-24 bg-white/60 dark:bg-white/[0.02] rounded-[3rem] flex items-center justify-center border border-slate-100 dark:border-white/5 shadow-inner transition-transform hover:rotate-12 duration-1000">
                <AlertTriangle strokeWidth={1} className="w-12 h-12 text-amber-500" />
              </div>
              <div className="flex-1 text-center md:text-left space-y-4">
                <h4 className="text-sm font-bold text-amber-600 dark:text-amber-500 uppercase tracking-[0.4em] leading-none mb-2">Enforcement Alert</h4>
                <p className="text-lg text-slate-500 dark:text-slate-400 leading-relaxed font-light italic opacity-80">
                  Detected anomalies in entrance patterns will trigger automated node lock. Ensure multi-factor shields are deployed on all administrative clusters.
                </p>
              </div>
              <button className="text-[11px] font-bold text-amber-600 dark:text-amber-500 uppercase tracking-[0.4em] flex items-center gap-4 group transition-all">
                Review Policy <ArrowRight strokeWidth={2} className="w-5 h-5 group-hover:translate-x-3 transition-transform duration-700" />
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
