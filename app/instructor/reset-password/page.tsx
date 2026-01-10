'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Lock, Eye, EyeOff, ArrowRight, CheckCircle, AlertCircle, ShieldCheck, Zap, Loader2, ArrowLeft } from 'lucide-react'

function ResetPasswordForm() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const token = searchParams.get('token')

    const [formData, setFormData] = useState({
        password: '',
        confirmPassword: ''
    })
    const [showPassword, setShowPassword] = useState(false)
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
    const [error, setError] = useState('')

    if (!token) {
        return (
            <div className="text-center space-y-8 py-10">
                <div className="w-24 h-24 bg-red-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-red-500/20 shadow-2xl">
                    <AlertCircle className="w-12 h-12 text-red-500" />
                </div>
                <div className="space-y-3">
                    <h2 className="text-2xl font-bold text-white uppercase tracking-tight">Invalid Telemetry</h2>
                    <p className="text-slate-500 font-light italic text-sm leading-relaxed">Required authentication token missing from registry. Reset sequence aborted.</p>
                </div>
                <Link href="/instructor/login" className="inline-flex items-center gap-2 text-blue-500 font-bold text-[11px] uppercase tracking-widest hover:text-blue-400 transition-colors">
                    <ArrowLeft className="w-4 h-4" /> Return to Access Node
                </Link>
            </div>
        )
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (formData.password !== formData.confirmPassword) {
            setError('Encryption keys do not match.')
            return
        }

        if (formData.password.length < 6) {
            setError('Key length must exceed 6 characters.')
            return
        }

        setStatus('loading')
        setError('')

        try {
            const response = await fetch('/api/instructor/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    token,
                    password: formData.password
                })
            })

            const data = await response.json()

            if (response.ok && data.success) {
                setStatus('success')
                setTimeout(() => router.push('/instructor/login'), 3000)
            } else {
                setStatus('error')
                setError(data.error || 'Failed to realign encryption keys.')
            }
        } catch (err) {
            setStatus('error')
            setError('Connection protocol error. Please try again.')
        }
    }

    if (status === 'success') {
        return (
            <div className="text-center space-y-10 py-10 animate-in zoom-in duration-500">
                <div className="w-28 h-28 bg-emerald-500/10 rounded-[3rem] flex items-center justify-center mx-auto border border-emerald-500/20 shadow-[0_25px_60px_rgba(16,185,129,0.15)] relative">
                    <CheckCircle className="w-14 h-14 text-emerald-500" />
                    <Sparkles className="absolute -top-2 -right-2 w-8 h-8 text-emerald-400 animate-pulse" />
                </div>
                <div className="space-y-4">
                    <h2 className="text-3xl font-bold text-white uppercase tracking-tight leading-none">Sequence Complete</h2>
                    <p className="text-slate-500 font-light italic leading-relaxed text-sm max-w-xs mx-auto">
                        Encryption keys realigned successfully. Redirecting to primary access node in 3.0s...
                    </p>
                </div>
                <div className="flex justify-center">
                    <div className="w-12 h-1 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 animate-progress"></div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-12 animate-in slide-in-from-bottom-4 duration-500">
            <div className="text-center space-y-4">
                <div className="flex justify-center">
                    <div className="w-24 h-24 bg-blue-600/10 rounded-[2.5rem] flex items-center justify-center border border-blue-500/20 shadow-2xl relative">
                        <Lock className="w-12 h-12 text-blue-500" />
                        <Zap className="absolute -top-1 -right-1 w-8 h-8 text-blue-400 animate-pulse" />
                    </div>
                </div>
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold text-white uppercase tracking-tight">Key <span className="text-blue-500">Realignment</span></h1>
                    <p className="text-slate-500 font-light italic leading-relaxed text-sm">Create a new sovereign encryption key for matrix access.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-10">
                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-6 rounded-3xl flex items-start gap-4">
                        <p className="text-[10px] font-bold uppercase tracking-widest leading-relaxed italic">{error}</p>
                    </div>
                )}

                <div className="space-y-6">
                    <div className="space-y-3">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em] ml-2 block">New Sovereign Key</label>
                        <div className="relative group">
                            <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                required
                                minLength={6}
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                className="cc-input w-full pl-14 pr-16 py-5 bg-white/[0.03] border-white/10 rounded-2xl text-white font-medium"
                                placeholder="Min 6 characters..."
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                            >
                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em] ml-2 block">Confirm Key Alignment</label>
                        <div className="relative group">
                            <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                required
                                value={formData.confirmPassword}
                                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                className="cc-input w-full pl-14 pr-16 py-5 bg-white/[0.03] border-white/10 rounded-2xl text-white font-medium"
                                placeholder="Re-enter for validation..."
                            />
                        </div>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="w-full cc-btn-primary py-6 rounded-[2rem] shadow-[0_20px_50px_rgba(37,99,235,0.3)] disabled:opacity-50 transition-all font-bold text-[11px] uppercase tracking-[0.3em] active:scale-95 flex items-center justify-center gap-3 group"
                >
                    {status === 'loading' ? (
                        <Loader2 className="w-6 h-6 animate-spin" />
                    ) : (
                        <>
                            <span>Commit Realignment</span>
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
                        </>
                    )}
                </button>
            </form>
        </div>
    )
}

export default function ResetPasswordPage() {
    return (
        <div className="min-h-screen bg-[#0B0F1A] flex items-center justify-center p-6 relative overflow-hidden font-plus-jakarta">
            {/* Background Decor */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-5%] right-[-5%] w-[800px] h-[800px] bg-blue-500/[0.05] rounded-full blur-[120px] animate-pulse"></div>
                <div className="absolute bottom-[-5%] left-[-5%] w-[600px] h-[600px] bg-indigo-500/[0.05] rounded-full blur-[100px] animate-pulse animation-delay-2000"></div>
            </div>

            <div className="w-full max-w-[500px] relative z-10">
                <div className="cc-glass rounded-[4rem] p-10 lg:p-14 border border-white/[0.05] shadow-2xl relative overflow-hidden bg-white/[0.02]">
                    <Suspense fallback={
                        <div className="text-center py-20 space-y-6">
                            <Loader2 className="w-12 h-12 text-blue-500 animate-spin mx-auto opacity-50" />
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest italic">Authenticating Telemetry...</p>
                        </div>
                    }>
                        <ResetPasswordForm />
                    </Suspense>
                </div>
            </div>

            <style jsx>{`
              @keyframes blob {
                0%, 100% { transform: translate(0, 0) scale(1); }
                33% { transform: translate(30px, -50px) scale(1.1); }
                66% { transform: translate(-20px, 20px) scale(0.9); }
              }
              .animate-blob { animation: blob 15s infinite; }
              @keyframes progress {
                 0% { width: 0%; }
                 100% { width: 100%; }
              }
              .animate-progress { animation: progress 3s linear forwards; }
            `}</style>
        </div>
    )
}

function Sparkles(props: any) {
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
            <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
            <path d="M5 3v4" />
            <path d="M19 17v4" />
            <path d="M3 5h4" />
            <path d="M17 19h4" />
        </svg>
    )
}
