'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  User,
  Mail,
  Phone,
  MapPin,
  Globe,
  Linkedin,
  Twitter,
  BookOpen,
  Briefcase,
  GraduationCap,
  ChevronLeft,
  Save,
  Sparkles,
  Camera,
  Info,
  Layout,
  Shield,
  Bell,
  ArrowRight,
  ShieldCheck,
  Cpu,
  ArrowLeft,
  Activity
} from 'lucide-react'

export default function EditProfilePage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [profileData, setProfileData] = useState({
    name: 'John Doe',
    email: 'john.doe@coastedcode.com',
    phone: '+1 (555) 123-4567',
    bio: 'Experienced coding instructor with 5+ years of teaching children programming fundamentals. Passionate about empowering the next generation of builders.',
    specialization: 'Python, JavaScript, Scratch',
    experience: '5 years',
    education: 'Computer Science Degree',
    location: 'San Francisco, CA',
    website: 'https://johndoe.dev',
    linkedin: 'https://linkedin.com/in/johndoe',
    twitter: 'https://twitter.com/johndoe'
  })

  useEffect(() => {
    setMounted(true)
    const token = localStorage.getItem('instructorToken')
    if (token) {
      // Data fetch logic would go here
    }
  }, [])

  const handleInputChange = (field: string, value: string) => {
    setProfileData(prev => ({ ...prev, [field]: value }))
  }

  const handleSave = async () => {
    setIsLoading(true)
    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) {
        router.push('/instructor/login')
        return
      }
      await new Promise(resolve => setTimeout(resolve, 1500))
      // Success logic
    } catch (error) {
      console.error('Failed to update profile:', error)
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
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/[0.02] dark:bg-blue-400/[0.01] rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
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
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.6)] animate-pulse"></div>
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-[0.4em] leading-none">Security Protocol</span>
                </div>
                <h1 className="text-6xl lg:text-7xl font-semibold tracking-tight text-slate-900 dark:text-white leading-none uppercase tracking-tight">Profile</h1>
                <p className="text-slate-500 dark:text-slate-400 text-2xl font-light leading-relaxed max-w-2xl italic opacity-80">Define your structural identity and operational persona within the instructional matrix.</p>
              </div>
            </div>
            <button
              onClick={handleSave}
              disabled={isLoading}
              className="cc-btn-primary px-12 py-6 rounded-[2.5rem] flex items-center gap-6 shadow-2xl active:scale-95 disabled:opacity-50 text-[11px] font-bold uppercase tracking-[0.3em] transition-all"
            >
              <span>{isLoading ? 'Syncing...' : 'Commit Node'}</span>
              <Save strokeWidth={2} className="w-5 h-5 group-hover:rotate-12 transition-transform duration-500" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Navigation Sidebar */}
          <div className="lg:col-span-3 space-y-10">
            <div className="cc-glass rounded-[3.5rem] p-4 border-none shadow-2xl bg-white/40 dark:bg-white/[0.01] backdrop-blur-xl">
              {[
                { id: 'profile', icon: User, label: 'Identity', active: true, path: '/instructor/settings/profile' },
                { id: 'security', icon: Shield, label: 'Security', active: false, path: '/instructor/settings/security' },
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
              <Activity strokeWidth={1} className="w-16 h-16 text-blue-500 mx-auto opacity-20" />
              <div className="space-y-2">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none opacity-60">System Integrity</p>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-tight">Level 5: Optimal</h4>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-9 space-y-16">
            {/* Identity Sections */}
            <div className="cc-glass rounded-[4rem] p-12 lg:p-20 border-none shadow-2xl space-y-20 bg-white/40 dark:bg-white/[0.01]">
              <div className="flex flex-col md:flex-row items-center gap-12">
                <div className="relative group">
                  <div className="w-40 h-40 bg-white dark:bg-[#0B0F1A] rounded-[3.5rem] flex items-center justify-center border border-slate-100 dark:border-white/[0.05] shadow-inner overflow-hidden relative z-10">
                    <User strokeWidth={1} className="w-20 h-20 text-slate-100 dark:text-slate-800" />
                  </div>
                  <button className="absolute -bottom-4 -right-4 p-6 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2rem] shadow-2xl hover:scale-110 transition-all active:scale-95 ring-[12px] ring-white/10 dark:ring-[#0B0F1A]/50 z-20 group-hover:rotate-6 duration-700">
                    <Camera strokeWidth={1.5} className="w-6 h-6" />
                  </button>
                </div>
                <div className="text-center md:text-left space-y-4">
                  <h3 className="text-4xl font-semibold text-slate-900 dark:text-white tracking-tight uppercase leading-none">Identity Parameters</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-xl font-light italic opacity-60 max-w-lg">Define your professional persona within the instructional matrix.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <InputWrapper label="Professional Moniker" tip="Registry Name">
                  <div className="relative">
                    <User strokeWidth={1.5} className="absolute left-8 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type="text"
                      value={profileData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className="w-full pl-20 pr-10 py-6 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-xl font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner"
                    />
                  </div>
                </InputWrapper>
                <InputWrapper label="Transmission Channel" tip="Secure Email">
                  <div className="relative">
                    <Mail strokeWidth={1.5} className="absolute left-8 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type="email"
                      value={profileData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="w-full pl-20 pr-10 py-6 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-xl font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner"
                    />
                  </div>
                </InputWrapper>
                <InputWrapper label="Voice Registry" tip="Auth Mobile">
                  <div className="relative">
                    <Phone strokeWidth={1.5} className="absolute left-8 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type="text"
                      value={profileData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className="w-full pl-20 pr-10 py-6 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-xl font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner"
                    />
                  </div>
                </InputWrapper>
                <InputWrapper label="Geographic Locus" tip="Base Station">
                  <div className="relative">
                    <MapPin strokeWidth={1.5} className="absolute left-8 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type="text"
                      value={profileData.location}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      className="w-full pl-20 pr-10 py-6 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-xl font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner"
                    />
                  </div>
                </InputWrapper>
              </div>

              <InputWrapper label="Identity Abstract" tip="Pedagogical Mission">
                <textarea
                  rows={6}
                  value={profileData.bio}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                  className="w-full px-12 py-10 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[3.5rem] text-xl font-light leading-relaxed outline-none focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:italic shadow-inner resize-none opacity-80"
                  placeholder="Provide a professional summary..."
                />
              </InputWrapper>
            </div>

            {/* Professional Matrix */}
            <div className="cc-glass rounded-[4rem] p-12 lg:p-20 border-none shadow-2xl space-y-16 bg-white/40 dark:bg-white/[0.01]">
              <div className="flex items-center gap-8">
                <div className="w-16 h-16 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2rem] flex items-center justify-center border border-white/10 dark:border-black/10 shadow-2xl transition-transform hover:rotate-6 duration-700">
                  <Briefcase strokeWidth={1.5} className="w-8 h-8" />
                </div>
                <h3 className="text-4xl font-semibold text-slate-900 dark:text-white tracking-tight uppercase leading-none">Skills Matrix</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <InputWrapper label="Specialization Cluster" tip="Core Competencies">
                  <input
                    type="text"
                    value={profileData.specialization}
                    onChange={(e) => handleInputChange('specialization', e.target.value)}
                    className="w-full px-10 py-6 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-xl font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner"
                  />
                </InputWrapper>
                <InputWrapper label="Temporal Experience" tip="Years in Field">
                  <input
                    type="text"
                    value={profileData.experience}
                    onChange={(e) => handleInputChange('experience', e.target.value)}
                    className="w-full px-10 py-6 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-xl font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner"
                  />
                </InputWrapper>
                <div className="md:col-span-2">
                  <InputWrapper label="Academic Accreditation" tip="Validated Credentials">
                    <div className="relative">
                      <GraduationCap strokeWidth={1.5} className="absolute left-8 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400" />
                      <input
                        type="text"
                        value={profileData.education}
                        onChange={(e) => handleInputChange('education', e.target.value)}
                        className="w-full pl-22 pr-10 py-6 bg-white/60 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 rounded-[2rem] text-xl font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner"
                      />
                    </div>
                  </InputWrapper>
                </div>
              </div>
            </div>

            {/* Compliance Footer */}
            <div className="cc-glass p-12 lg:p-16 rounded-[4rem] border-none shadow-2xl flex flex-col md:flex-row items-center gap-12 bg-blue-600/[0.03] dark:bg-white/[0.01]">
              <div className="w-24 h-24 bg-white/60 dark:bg-white/[0.02] rounded-[3rem] flex items-center justify-center border border-slate-100 dark:border-white/5 shadow-inner transition-transform hover:scale-110 duration-1000">
                <ShieldCheck strokeWidth={1} className="w-12 h-12 text-blue-500" />
              </div>
              <div className="flex-1 text-center md:text-left space-y-4">
                <h4 className="text-sm font-bold text-blue-600 dark:text-blue-400 uppercase tracking-[0.4em] leading-none mb-2">Metadata Sovereignty</h4>
                <p className="text-lg text-slate-500 dark:text-slate-400 leading-relaxed font-light italic opacity-80">
                  Identity markers are cached across the distributed instructional matrix. mutations may require up to 300 seconds for global consistency.
                </p>
              </div>
              <button className="text-[11px] font-bold text-slate-900 dark:text-white uppercase tracking-[0.4em] flex items-center gap-4 group transition-all">
                Registry Policy <ArrowRight strokeWidth={2} className="w-5 h-5 group-hover:translate-x-3 transition-transform duration-700" />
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
