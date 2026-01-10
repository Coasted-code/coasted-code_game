'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Sparkles,
  ArrowRight,
  Shield,
  Zap,
  Globe,
  Monitor,
  Loader2
} from 'lucide-react'

export default function InstructorLogin() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const response = await fetch('/api/instructor/simple-auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        localStorage.setItem('instructorToken', data.token)
        localStorage.setItem('instructorData', JSON.stringify(data.instructor))
        router.push('/instructor/dashboard')
      } else {
        const errorMessage = data.error === 'Invalid credentials'
          ? 'Invalid telemetry markers. Re-validate your identity.'
          : (data.error || 'Authentication sequence failed.')
        setError(errorMessage)
      }
    } catch (error) {
      console.error('Login error:', error)
      setError('Connection protocol error. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0B0F1A] flex items-center justify-center p-6 relative overflow-hidden font-plus-jakarta">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[800px] h-[800px] bg-blue-500/[0.05] rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-indigo-500/[0.05] rounded-full blur-[100px] animate-pulse animation-delay-2000"></div>
      </div>

      <div className="w-full max-w-[500px] relative z-10 space-y-12">
        {/* Logo/Header */}
        <div className="text-center space-y-6">
          <div className="flex justify-center">
            <div className="relative group">
              <div className="w-24 h-24 bg-blue-600 rounded-[2.5rem] flex items-center justify-center shadow-[0_20px_50px_rgba(37,99,235,0.4)] group-hover:scale-105 transition-all duration-500 group-hover:rotate-6">
                <GraduationCap className="w-12 h-12 text-white" />
              </div>
              <div className="absolute -bottom-2 -right-2 p-3 bg-amber-400 rounded-2xl shadow-xl shadow-amber-900/20 border-4 border-[#0B0F1A]">
                <Zap className="w-4 h-4 text-amber-900" />
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl font-bold text-white uppercase tracking-tight">Access <span className="text-blue-500">Node</span></h1>
            <p className="text-slate-500 font-light italic leading-relaxed">Authorized Instructor Protocol Authorization Required.</p>
          </div>
        </div>

        {/* Login Card */}
        <div className="cc-glass rounded-[3.5rem] p-10 lg:p-14 border border-white/[0.05] shadow-2xl relative overflow-hidden bg-white/[0.02]">
          <form onSubmit={handleSubmit} className="space-y-10 relative z-10">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-6 rounded-3xl flex items-start gap-4 animate-in slide-in-from-top-2 duration-500">
                <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
                <p className="text-[11px] font-bold uppercase tracking-widest leading-relaxed">{error}</p>
              </div>
            )}

            <div className="space-y-8">
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em] ml-2 block">Identity Token (Email)</label>
                <div className="relative group">
                  <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="cc-input w-full pl-14 pr-6 py-5 bg-white/[0.03] border-white/10 rounded-2xl text-white font-medium"
                    placeholder="professor@university.edu"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between px-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em] block">Encryption Key (Password)</label>
                  <Link href="/instructor/forgot-password" title="Recovery" className="text-[10px] font-bold text-blue-500 hover:text-blue-400 uppercase tracking-widest transition-colors">Recovery</Link>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="cc-input w-full pl-14 pr-16 py-5 bg-white/[0.03] border-white/10 rounded-2xl text-white font-medium"
                    placeholder="••••••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors p-1"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || !formData.email || !formData.password}
              className="w-full cc-btn-primary py-6 rounded-[2rem] shadow-[0_20px_50px_rgba(37,99,235,0.3)] disabled:opacity-50 transition-all font-bold text-[11px] uppercase tracking-[0.3em] active:scale-95 flex items-center justify-center gap-3 group"
            >
              {isLoading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>
                  <span>Initialize Access</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Footer Link */}
          <div className="mt-12 pt-10 border-t border-white/[0.05] text-center">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6">Unauthorized in matrix?</p>
            <Link
              href="/instructor/signup"
              className="inline-flex items-center justify-center w-full px-8 py-5 border-2 border-white/10 text-white rounded-[1.75rem] hover:bg-white/[0.05] hover:border-blue-500/50 transition-all font-bold text-[11px] uppercase tracking-widest active:scale-95 group"
            >
              <Monitor className="w-4 h-4 mr-3 text-blue-500 group-hover:scale-110 transition-transform" />
              <span>Apply for Authorization</span>
            </Link>
          </div>
        </div>

        {/* Security Disclaimers */}
        <div className="flex items-center justify-center gap-10 text-[9px] font-bold text-slate-600 uppercase tracking-[0.3em]">
          <div className="flex items-center gap-2">
            <Shield className="w-3 h-3 text-blue-500" /> AES-256 Encrypted
          </div>
          <div className="flex items-center gap-2">
            <Globe className="w-3 h-3 text-emerald-500" /> Localized Registry
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob { animation: blob 15s infinite; }
      `}</style>
    </div>
  )
}
