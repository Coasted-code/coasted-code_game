'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Mail, ArrowLeft, ArrowRight, CheckCircle, GraduationCap, Zap, ShieldCheck, Loader2 } from 'lucide-react'

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('')
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
    const [error, setError] = useState('')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setStatus('loading')
        setError('')

        try {
            const response = await fetch('/api/instructor/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            })

            const data = await response.json()

            if (response.ok) {
                setStatus('success')
            } else {
                setStatus('error')
                setError(data.error || 'Recovery protocol failed.')
            }
        } catch (err) {
            setStatus('error')
            setError('Connection protocol error. Please try again.')
        }
    }

    if (status === 'success') {
        return (
            <div className="min-h-screen bg-[#0B0F1A] flex items-center justify-center p-6 relative overflow-hidden font-plus-jakarta">
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-emerald-500/[0.05] rounded-full blur-[120px]"></div>
                </div>

                <div className="w-full max-w-md cc-glass bg-white/[0.02] border border-white/10 rounded-[3.5rem] p-12 text-center shadow-2xl animate-in zoom-in duration-500">
                    <div className="w-24 h-24 bg-emerald-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 border border-emerald-500/20 shadow-[0_20px_40px_rgba(16,185,129,0.1)]">
                        <CheckCircle className="w-12 h-12 text-emerald-500" />
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-4 uppercase tracking-tight">Transmission Sent</h2>
                    <p className="text-slate-400 font-light italic mb-10 leading-relaxed text-sm">
                        Recovery directives localized and transmitted to <span className="text-emerald-400 font-medium">[{email}]</span>. Check your secure terminal.
                    </p>
                    <Link
                        href="/instructor/login"
                        className="inline-flex items-center gap-3 text-white font-bold text-[11px] uppercase tracking-[0.3em] hover:text-blue-500 transition-all border border-white/5 py-4 px-8 rounded-2xl bg-white/[0.03] hover:bg-white/[0.05] active:scale-95 group"
                    >
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        Return to Access Node
                    </Link>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-[#0B0F1A] flex items-center justify-center p-6 relative overflow-hidden font-plus-jakarta">
            {/* Background Decor */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-5%] right-[-5%] w-[800px] h-[800px] bg-blue-500/[0.05] rounded-full blur-[120px] animate-pulse"></div>
                <div className="absolute bottom-[-5%] left-[-5%] w-[600px] h-[600px] bg-indigo-500/[0.05] rounded-full blur-[100px] animate-pulse animation-delay-2000"></div>
            </div>

            <div className="w-full max-w-[500px] relative z-10 space-y-12">
                {/* Header */}
                <div className="text-center space-y-6">
                    <div className="flex justify-center">
                        <div className="relative group">
                            <div className="w-24 h-24 bg-white/[0.03] border border-white/10 rounded-[2.5rem] flex items-center justify-center shadow-2xl">
                                <GraduationCap className="w-12 h-12 text-slate-300" />
                            </div>
                            <div className="absolute -top-2 -right-2 p-3 bg-blue-600 rounded-2xl shadow-xl shadow-blue-900/40 border-4 border-[#0B0F1A]">
                                <Zap className="w-4 h-4 text-white" />
                            </div>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <h1 className="text-4xl font-bold text-white uppercase tracking-tight">Identity <span className="text-blue-500">Recovery</span></h1>
                        <p className="text-slate-500 font-light italic leading-relaxed">System override initialization. Enter authorized identifier.</p>
                    </div>
                </div>

                <div className="cc-glass rounded-[3.5rem] p-10 lg:p-14 border border-white/[0.05] shadow-2xl relative overflow-hidden bg-white/[0.02]">
                    <form onSubmit={handleSubmit} className="space-y-10 relative z-10">
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-6 rounded-3xl flex items-start gap-4">
                                <p className="text-[10px] font-bold uppercase tracking-widest leading-relaxed italic">{error}</p>
                            </div>
                        )}

                        <div className="space-y-4">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em] ml-2 block">Identity Token (Email)</label>
                            <div className="relative group">
                                <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="cc-input w-full pl-14 pr-6 py-5 bg-white/[0.03] border-white/10 rounded-2xl text-white font-medium italic"
                                    placeholder="professor@university.edu"
                                />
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
                                    <span>Initialize Recovery</span>
                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-12 text-center">
                        <Link
                            href="/instructor/login"
                            className="inline-flex items-center gap-3 text-slate-500 hover:text-white transition-all font-bold text-[10px] uppercase tracking-widest group"
                        >
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                            Return to Access Node
                        </Link>
                    </div>
                </div>

                {/* Footer Disclaimer */}
                <div className="flex items-center justify-center gap-8 text-[9px] font-bold text-slate-700 uppercase tracking-[0.3em]">
                    <div className="flex items-center gap-2">
                        <ShieldCheck className="w-3 h-3 text-blue-500 opacity-50" /> End-to-End Encryption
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
