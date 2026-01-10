'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Lock, Smartphone, Monitor, ChevronLeft, Save, Shield, Info, LogOut, CheckCircle2, AlertTriangle, Key, History } from 'lucide-react'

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
      alert('Access keys rotated successfully.')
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
      alert(`Multi-factor authentication ${!twoFactorEnabled ? 'initialized' : 'terminated'}.`)
    } finally {
      setIsLoading(false)
    }
  }

  if (!mounted) return null

  const tabs = [
    { id: 'password', label: 'Access Keys', icon: Key },
    { id: 'twofactor', label: 'MFA Shield', icon: Smartphone },
    { id: 'sessions', label: 'Node Sessions', icon: Monitor }
  ]

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-gray-900 dark:text-slate-100 p-8 lg:p-12 space-y-12 relative overflow-hidden transition-colors duration-500">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 dark:bg-blue-500/20 rounded-full blur-3xl animate-blob"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/10 dark:bg-purple-500/20 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto space-y-12 pb-24">
        {/* Header */}
        <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-10 border border-gray-200 dark:border-white/10 relative overflow-hidden shadow-2xl transition-all">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
            <div className="flex items-center gap-8">
              <button
                onClick={() => router.back()}
                className="p-3 hover:bg-gray-100 dark:hover:bg-white/10 rounded-2xl transition-all text-gray-400 group border border-gray-200 dark:border-white/5"
              >
                <ChevronLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
              </button>
              <div>
                <h1 className="text-4xl lg:text-5xl font-light tracking-tight text-gray-900 dark:text-white">Security Protocol</h1>
                <p className="text-[10px] font-bold text-gray-400 dark:text-slate-600 uppercase tracking-[0.2em] mt-1">Registry Guard / Auth Parameter Config</p>
              </div>
            </div>
            <div className="w-20 h-20 bg-white dark:bg-white/5 rounded-3xl flex items-center justify-center shadow-2xl border border-gray-200 dark:border-white/10 hidden md:flex">
              <Shield className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-3xl p-2 border border-gray-200 dark:border-white/10 shadow-xl flex gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-2xl transition-all ${activeTab === tab.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-gray-500 dark:text-slate-500 hover:bg-gray-50 dark:hover:bg-white/10'}`}
            >
              <tab.icon className="w-4 h-4" />
              <span className="text-[10px] uppercase font-bold tracking-widest leading-none">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {activeTab === 'password' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="bg-white/80 dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] p-10 lg:p-12 border border-gray-200 dark:border-white/10 shadow-xl space-y-10">
                <h2 className="text-2xl font-light text-gray-900 dark:text-white flex items-center gap-3">
                  <Key className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  Key Rotation
                </h2>
                <div className="space-y-6">
                  {[
                    { label: 'Primary Key (Current)', field: 'currentPassword' },
                    { label: 'New Descriptor (New)', field: 'newPassword' },
                    { label: 'Confirm Descriptor', field: 'confirmPassword' }
                  ].map(input => (
                    <div key={input.field} className="space-y-3">
                      <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">{input.label}</label>
                      <input
                        type="password"
                        value={passwordData[input.field as keyof typeof passwordData]}
                        onChange={(e) => setPasswordData({ ...passwordData, [input.field]: e.target.value })}
                        className="w-full px-6 py-5 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white transition-all font-light"
                        placeholder="••••••••"
                      />
                    </div>
                  ))}
                  <button
                    onClick={handlePasswordUpdate}
                    disabled={isLoading || !passwordData.currentPassword}
                    className="w-full py-5 bg-blue-600 text-white rounded-2xl font-bold text-[10px] uppercase tracking-widest hover:bg-blue-500 transition-all shadow-xl shadow-blue-900/40 border border-blue-400/20 active:scale-[0.98] disabled:opacity-50"
                  >
                    {isLoading ? 'Rotating...' : 'Commit Protocol Rotation'}
                  </button>
                </div>
              </div>

              <div className="bg-white/80 dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] p-10 border border-gray-200 dark:border-white/10 shadow-xl space-y-8">
                <h3 className="text-xl font-light text-gray-900 dark:text-white">Complexity Constraints</h3>
                <div className="space-y-4">
                  {[
                    'Spatial density ≥ 8 characters',
                    'Bicameral character sets (A-z)',
                    'Numeric indices (0-9)',
                    'Symbolic identifiers (@, #, $)'
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-white/5 rounded-2xl border border-gray-100 dark:border-white/5">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      <span className="text-xs text-gray-500 dark:text-slate-500 italic font-light">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'twofactor' && (
            <div className="bg-white/80 dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] p-12 border border-gray-200 dark:border-white/10 shadow-xl space-y-12">
              <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="space-y-2">
                  <h2 className="text-3xl font-light text-gray-900 dark:text-white tracking-tight">Multi-Factor Shield</h2>
                  <p className="text-gray-500 dark:text-slate-500 font-light max-w-md italic leading-relaxed">Augment registry access with secondary biometric or device-based verification nodes.</p>
                </div>
                <button
                  onClick={handleTwoFactorToggle}
                  className={`px-10 py-5 rounded-2xl font-bold text-[10px] uppercase tracking-widest transition-all shadow-2xl active:scale-95 ${twoFactorEnabled ? 'bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/20' : 'bg-emerald-600 text-white border border-emerald-400/20 hover:bg-emerald-500 shadow-emerald-900/40'}`}
                >
                  {twoFactorEnabled ? 'Terminate Shield' : 'Initialize Shield'}
                </button>
              </div>

              <div className={`p-10 rounded-[2rem] border transition-all duration-500 flex items-center gap-8 ${twoFactorEnabled ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-gray-50 dark:bg-white/5 border-gray-100 dark:border-white/10'}`}>
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-inner ${twoFactorEnabled ? 'bg-emerald-500 text-white' : 'bg-gray-200 dark:bg-slate-800 text-gray-400'}`}>
                  {twoFactorEnabled ? <Shield className="w-8 h-8" /> : <Lock className="w-8 h-8" />}
                </div>
                <div>
                  <h4 className="text-lg font-light text-gray-900 dark:text-white">{twoFactorEnabled ? 'Shield Matrix Active' : 'Shield Matrix Standby'}</h4>
                  <p className="text-sm text-gray-500 dark:text-slate-500 italic font-light">{twoFactorEnabled ? 'Registry access requires secondary cryptographic handshake.' : 'Enable secondary authentication to harden the instructional cluster.'}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'sessions' && (
            <div className="bg-white/80 dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] p-12 border border-gray-200 dark:border-white/10 shadow-xl space-y-12">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-light text-gray-900 dark:text-white flex items-center gap-3">
                  <History className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                  Node Session Integrity
                </h2>
                <button className="px-6 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl text-[10px] uppercase font-bold tracking-widest transition-all border border-red-500/20 active:scale-95">
                  Global Session Revocation
                </button>
              </div>

              <div className="space-y-4">
                {loginHistory.map(session => (
                  <div key={session.id} className="flex flex-col md:flex-row md:items-center justify-between p-8 bg-gray-50 dark:bg-white/5 rounded-3xl border border-gray-100 dark:border-white/10 group hover:border-blue-500/30 transition-all duration-500">
                    <div className="flex items-center gap-6">
                      <div className={`w-3 h-3 rounded-full animate-pulse ${session.status === 'success' ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-widest leading-none">{session.device}</h4>
                        <p className="text-[10px] text-gray-400 dark:text-slate-600 font-mono">{session.ip} • {session.location}</p>
                        <p className="text-[10px] text-gray-500 dark:text-slate-500 italic font-light">{session.timestamp}</p>
                      </div>
                    </div>
                    <div className="mt-4 md:mt-0 flex items-center gap-4">
                      {session.status === 'success' && <span className="px-2 py-1 bg-emerald-500/10 text-emerald-500 text-[8px] font-bold rounded uppercase tracking-widest border border-emerald-500/10">Active Node</span>}
                      <button className="p-2 hover:bg-red-500/10 rounded-lg text-gray-400 hover:text-red-500 transition-all">
                        <LogOut className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Security Alert */}
        <div className="p-8 bg-amber-600/5 dark:bg-amber-500/5 rounded-[2rem] border border-amber-500/10 backdrop-blur-sm flex items-start gap-4">
          <div className="p-2 bg-amber-500/10 rounded-lg shrink-0">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-500" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-amber-700 dark:text-amber-300 mb-1 uppercase tracking-widest">Instructional Security Alert</h4>
            <p className="text-xs text-gray-500 dark:text-slate-500 font-light italic leading-relaxed">
              Unrecognized access patterns detected at edge nodes will trigger automated registry lock. Verify all active sessions and rotate keys if identity markers are compromised.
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
