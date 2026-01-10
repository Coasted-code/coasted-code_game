'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Plus,
  X,
  GraduationCap,
  Mail,
  Lock,
  User,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Sparkles,
  Zap,
  ShieldCheck,
  BrainCircuit,
  ArrowRight
} from 'lucide-react'

export default function InstructorSignup() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    bio: '',
    specialization: ['']
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [passwordStrength, setPasswordStrength] = useState(0)
  const router = useRouter()

  const addSpecialization = () => {
    setFormData({
      ...formData,
      specialization: [...formData.specialization, '']
    })
  }

  const updateSpecialization = (index: number, value: string) => {
    const specializations = [...formData.specialization]
    specializations[index] = value
    setFormData({ ...formData, specialization: specializations })
  }

  const removeSpecialization = (index: number) => {
    const specializations = formData.specialization.filter((_, i) => i !== index)
    setFormData({ ...formData, specialization: specializations })
  }

  const calculatePasswordStrength = (password: string) => {
    let strength = 0
    if (password.length >= 6) strength++
    if (password.length >= 8) strength++
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++
    if (/\d/.test(password)) strength++
    if (/[^a-zA-Z0-9]/.test(password)) strength++
    setPasswordStrength(strength)
  }

  const getPasswordStrengthColor = () => {
    if (passwordStrength <= 2) return 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]'
    if (passwordStrength <= 3) return 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]'
    return 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]'
  }

  const getPasswordStrengthText = () => {
    if (passwordStrength <= 2) return 'Low Entropy'
    if (passwordStrength <= 3) return 'Moderate Security'
    return 'High Encryption'
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    if (formData.password !== formData.confirmPassword) {
      setError('Encryption keys do not match.')
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch('/api/instructor/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          name: formData.name,
          bio: formData.bio || undefined,
          specialization: formData.specialization.filter(spec => spec.trim())
        }),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        localStorage.setItem('instructorToken', data.token)
        localStorage.setItem('instructorData', JSON.stringify(data.instructor))
        router.push('/instructor/dashboard')
      } else {
        setError(data.error || 'Identity initialization failed.')
      }
    } catch (error) {
      setError('Connection protocol error. Please re-validate.')
    } finally {
      setIsLoading(false)
    }
  }

  const Label = ({ children }: { children: React.ReactNode }) => (
    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] ml-2 mb-2 block">
      {children}
    </label>
  )

  return (
    <div className="min-h-screen bg-[#0B0F1A] flex items-center justify-center p-6 lg:p-12 relative overflow-hidden font-plus-jakarta">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-5%] right-[-5%] w-[800px] h-[800px] bg-blue-500/[0.05] rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[-5%] left-[-5%] w-[600px] h-[600px] bg-indigo-500/[0.05] rounded-full blur-[100px] animate-pulse animation-delay-2000"></div>
      </div>

      <div className="w-full max-w-5xl relative z-10 space-y-12 py-12">
        {/* Header Section */}
        <div className="text-center space-y-6">
          <div className="flex justify-center">
            <div className="relative group">
              <div className="w-24 h-24 bg-blue-600 rounded-[2.5rem] flex items-center justify-center shadow-[0_20px_50px_rgba(37,99,235,0.4)] group-hover:scale-105 transition-all duration-500 group-hover:rotate-6">
                <GraduationCap className="w-12 h-12 text-white" />
              </div>
              <div className="absolute -bottom-2 -right-2 p-3 bg-blue-400 rounded-2xl shadow-xl shadow-blue-900/20 border-4 border-[#0B0F1A]">
                <Zap className="w-4 h-4 text-white" />
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <h1 className="text-4xl lg:text-5xl font-bold text-white uppercase tracking-tight">Identity <span className="text-blue-500">Initialization</span></h1>
            <p className="text-slate-500 font-light italic text-lg leading-relaxed max-w-xl mx-auto">Authorize your pedagogical node within the Coasted matrix.</p>
          </div>
        </div>

        {/* Signup Form Card */}
        <div className="cc-glass rounded-[4rem] p-10 lg:p-20 border border-white/[0.05] shadow-2xl relative overflow-hidden bg-white/[0.02]">
          <form onSubmit={handleSubmit} className="space-y-16 relative z-10 text-left">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-8 rounded-3xl flex items-start gap-4 animate-in slide-in-from-top-4 duration-500">
                <AlertCircle className="w-6 h-6 shrink-0" />
                <p className="text-[11px] font-bold uppercase tracking-widest leading-relaxed italic">{error}</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
              {/* Column 1: Core Parameters */}
              <div className="space-y-10">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center border border-blue-500/10">
                    <User className="w-5 h-5 text-blue-500" />
                  </div>
                  <h3 className="text-xl font-bold text-white uppercase tracking-tight">Identity Markers</h3>
                </div>

                <div className="space-y-3">
                  <Label>Full Authorized Name</Label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="cc-input w-full px-8 py-5 bg-white/[0.03] border-white/10 rounded-2xl text-white font-medium"
                    placeholder="Dr. Alex Smith"
                  />
                </div>

                <div className="space-y-3">
                  <Label>Communications Token (Email)</Label>
                  <div className="relative group">
                    <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="cc-input w-full pl-14 pr-6 py-5 bg-white/[0.03] border-white/10 rounded-2xl text-white font-medium italic"
                      placeholder="alex.smith@ops.io"
                    />
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="space-y-3">
                    <Label>Sovereign Key (Password)</Label>
                    <div className="relative group">
                      <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={formData.password}
                        onChange={(e) => {
                          setFormData({ ...formData, password: e.target.value })
                          calculatePasswordStrength(e.target.value)
                        }}
                        className="cc-input w-full pl-14 pr-16 py-5 bg-white/[0.03] border-white/10 rounded-2xl text-white font-medium"
                        placeholder="••••••••••••"
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors">
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                    {formData.password && (
                      <div className="px-2 pt-2 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{getPasswordStrengthText()}</span>
                          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest opacity-60">Fidelity: {Math.round((passwordStrength / 5) * 100)}%</span>
                        </div>
                        <div className="h-1 bg-white/[0.05] rounded-full overflow-hidden">
                          <div className={`h-full transition-all duration-700 ${getPasswordStrengthColor()}`} style={{ width: `${(passwordStrength / 5) * 100}%` }}></div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <Label>Key Validation</Label>
                    <div className="relative group">
                      <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        className="cc-input w-full pl-14 pr-16 py-5 bg-white/[0.03] border-white/10 rounded-2xl text-white font-medium"
                        placeholder="••••••••••••"
                      />
                      <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors">
                        {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                    {formData.confirmPassword && (
                      <div className="px-2 pt-2 flex items-center justify-end gap-2">
                        {formData.password === formData.confirmPassword ? (
                          <><ShieldCheck className="w-3 h-3 text-emerald-500" /><span className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest leading-none">Validated</span></>
                        ) : (
                          <><AlertCircle className="w-3 h-3 text-red-500" /><span className="text-[9px] font-bold text-red-500 uppercase tracking-widest leading-none">Mismatch Detected</span></>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Column 2: Professional Matrix */}
              <div className="space-y-10">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center border border-indigo-500/10">
                    <BrainCircuit className="w-5 h-5 text-indigo-500" />
                  </div>
                  <h3 className="text-xl font-bold text-white uppercase tracking-tight">Professional Matrix</h3>
                </div>

                <div className="space-y-3">
                  <Label>Pedagogical Philosophy (Bio)</Label>
                  <textarea
                    rows={5}
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    className="cc-input w-full px-8 py-6 bg-white/[0.03] border-white/10 rounded-[2.5rem] text-white font-light italic leading-relaxed resize-none text-sm"
                    placeholder="Describe your instructional methodology and historical efficacy in 500 characters..."
                    maxLength={500}
                  />
                  <div className="text-[9px] font-bold text-slate-600 text-right uppercase tracking-widest">{formData.bio.length}/500 Spectrum</div>
                </div>

                <div className="space-y-6">
                  <Label>Faculty Expertise Domains</Label>
                  <div className="space-y-4">
                    {formData.specialization.map((spec, index) => (
                      <div key={index} className="flex gap-3 items-center group/spec">
                        <div className="flex-1 relative">
                          <input
                            type="text"
                            value={spec}
                            onChange={(e) => updateSpecialization(index, e.target.value)}
                            className="cc-input w-full px-6 py-4 bg-white/[0.03] border-white/10 rounded-xl text-white font-medium text-sm group-hover/spec:bg-white/[0.06] transition-all"
                            placeholder="e.g. Neural Linkage, Data Flow..."
                          />
                        </div>
                        {formData.specialization.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeSpecialization(index)}
                            className="p-4 bg-red-500/5 text-red-500 hover:bg-red-500/20 border border-red-500/10 rounded-xl transition-all active:scale-90"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={addSpecialization}
                      className="w-full py-4 bg-white/[0.03] border-2 border-dashed border-white/10 rounded-2xl flex items-center justify-center gap-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest hover:bg-white/5 hover:border-blue-500/30 hover:text-white transition-all group/btn"
                    >
                      <Plus className="w-4 h-4 group-hover/btn:scale-125 transition-transform" />
                      Initialize Sub-Domain
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-10 flex flex-col md:flex-row items-center justify-between gap-10">
              <div className="flex items-center gap-4 py-4 px-8 bg-blue-500/[0.03] rounded-3xl border border-blue-500/10">
                <ShieldCheck className="w-5 h-5 text-blue-500 animate-pulse" />
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-relaxed">By initializing, you commit to the <span className="text-blue-500">Pedagogical Ethics Protocol</span> and Privacy Registry.</p>
              </div>

              <button
                type="submit"
                disabled={isLoading || formData.password !== formData.confirmPassword}
                className="w-full md:w-auto px-16 py-7 cc-btn-primary rounded-[2.5rem] shadow-[0_25px_60px_rgba(37,99,235,0.4)] disabled:opacity-50 transition-all font-bold text-[11px] uppercase tracking-[0.4em] active:scale-95 group flex items-center justify-center gap-4"
              >
                {isLoading ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  <><span className="drop-shadow-sm">Initialize Registry</span><ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" /></>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Navigation Link */}
        <div className="text-center">
          <p className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.2em] mb-4">Historical Node Exists?</p>
          <Link href="/instructor/login" className="inline-flex items-center gap-3 text-white hover:text-blue-500 transition-all font-bold text-sm uppercase tracking-widest group">
            Access Core Dashboard <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob { animation: blob 15s infinite; }
        .cc-input:focus { outline: none; border-color: rgba(59, 130, 246, 0.5); box-shadow: 0 0 20px rgba(59, 130, 246, 0.1); }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(59, 130, 246, 0.1); border-radius: 10px; }
      `}</style>
    </div>
  )
}

function Loader2(props: any) {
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
      <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" />
    </svg>
  )
}
