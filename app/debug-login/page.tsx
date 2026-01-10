'use client'

import { useState } from 'react'
import { AlertCircle, CheckCircle, RefreshCcw } from 'lucide-react'

export default function DebugLogin() {
    const [email, setEmail] = useState('')
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
    const [message, setMessage] = useState('')

    const handleReset = async (e: React.FormEvent) => {
        e.preventDefault()
        setStatus('loading')
        setMessage('')

        try {
            const response = await fetch('/api/debug-auth/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            })

            const data = await response.json()

            if (response.ok && data.success) {
                setStatus('success')
                setMessage(`Success! Password for ${data.email} is now: password123`)
            } else {
                setStatus('error')
                setMessage(data.error || 'Failed to reset password')
            }
        } catch (error) {
            setStatus('error')
            setMessage('Network error')
        }
    }

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
                <h1 className="text-2xl font-bold text-slate-900 mb-2">Debug Instructor Login</h1>
                <p className="text-slate-600 mb-6">Reset your password to a known value ("password123") to verify your account.</p>

                <form onSubmit={handleReset} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="instructor@example.com"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={status === 'loading'}
                        className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        {status === 'loading' ? (
                            <RefreshCcw className="w-4 h-4 animate-spin" />
                        ) : (
                            <RefreshCcw className="w-4 h-4" />
                        )}
                        Reset Password to "password123"
                    </button>
                </form>

                {message && (
                    <div className={`mt-6 p-4 rounded-lg flex items-start gap-3 ${status === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                        }`}>
                        {status === 'success' ? (
                            <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                        ) : (
                            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                        )}
                        <p className="font-medium text-sm">{message}</p>
                    </div>
                )}

                {status === 'success' && (
                    <div className="mt-6 pt-6 border-t border-slate-100 text-center">
                        <a href="/instructor/login" className="text-blue-600 font-medium hover:underline">
                            Go to Login Page &rarr;
                        </a>
                    </div>
                )}
            </div>
        </div>
    )
}
