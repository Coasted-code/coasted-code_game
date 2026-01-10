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
  Cpu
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
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/[0.05] dark:bg-blue-400/[0.02] rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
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
                  <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em]">Instructor Config</span>
                </div>
                <h1 className="text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white uppercase tracking-tight">Profile <span className="text-blue-600">Settings</span></h1>
              </div>
            </div>
            <button
              onClick={handleSave}
              disabled={isLoading}
              className="cc-btn-primary px-10 py-5 rounded-[2rem] flex items-center gap-3 shadow-[0_20px_50px_rgba(37,99,235,0.3)] active:scale-95 disabled:opacity-50"
            >
              <span className="font-bold text-sm uppercase tracking-widest">{isLoading ? 'Syncing...' : 'Commit Changes'}</span>
              <Save className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Navigation Sidebar */}
          <div className="lg:col-span-3 space-y-6">
            <div className="cc-glass rounded-[2.5rem] p-4 border shadow-xl">
              {[
                { id: 'profile', icon: User, label: 'Identity Protocol', active: true, path: '/instructor/settings/profile' },
                { id: 'security', icon: Shield, label: 'Security & Auth', active: false, path: '/instructor/settings/security' },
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

            <div className="cc-glass rounded-[2.5rem] p-10 border shadow-xl bg-gradient-to-br from-blue-600/5 to-indigo-600/5 text-center space-y-4">
              <Cpu className="w-10 h-10 text-blue-500 mx-auto animate-pulse" />
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">System Integrity: Optimal</p>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-9 space-y-12">
            {/* Component 1: Core Meta */}
            <div className="cc-glass rounded-[3.5rem] p-12 lg:p-16 border shadow-2xl space-y-16">
              <div className="flex flex-col md:flex-row items-center gap-10">
                <div className="relative group">
                  <div className="w-32 h-32 bg-white dark:bg-[#0B0F1A] rounded-[2.5rem] flex items-center justify-center border-2 border-slate-100 dark:border-white/[0.05] shadow-inner overflow-hidden">
                    <User className="w-16 h-16 text-slate-200 dark:text-slate-800" />
                  </div>
                  <button className="absolute -bottom-2 -right-2 p-4 bg-blue-600 text-white rounded-2xl shadow-2xl hover:scale-110 transition-transform active:scale-95 ring-4 ring-white dark:ring-[#0B0F1A]">
                    <Camera className="w-5 h-5" />
                  </button>
                </div>
                <div className="text-center md:text-left space-y-2">
                  <h3 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight uppercase tracking-tight">Identity Parameters</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-lg font-light italic">Define your operational persona within the instructional matrix.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-3">
                  <Label>Professional Moniker</Label>
                  <div className="relative">
                    <User className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={profileData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className="cc-input w-full pl-14 pr-8 py-5 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl text-lg font-bold"
                      placeholder="Your identity..."
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <Label>Transmission Channel (Email)</Label>
                  <div className="relative">
                    <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      value={profileData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="cc-input w-full pl-14 pr-8 py-5 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl text-lg font-bold"
                      placeholder="Email coordinate..."
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <Label>Voice Registry (Phone)</Label>
                  <div className="relative">
                    <Phone className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={profileData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className="cc-input w-full pl-14 pr-8 py-5 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl text-lg font-bold"
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <Label>Geographic Locus</Label>
                  <div className="relative">
                    <MapPin className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={profileData.location}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      className="cc-input w-full pl-14 pr-8 py-5 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl text-lg font-bold"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <Label>Identity Abstract (Bio)</Label>
                <textarea
                  rows={6}
                  value={profileData.bio}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                  className="cc-input w-full px-8 py-5 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-3xl text-lg font-light leading-relaxed resize-none"
                  placeholder="Provide a professional summary of your pedagogical mission..."
                />
              </div>
            </div>

            {/* Component 2: Professional Matrix */}
            <div className="cc-glass rounded-[3.5rem] p-12 lg:p-16 border shadow-2xl space-y-12">
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 bg-indigo-500/10 rounded-[1.5rem] flex items-center justify-center border border-indigo-500/10">
                  <Briefcase className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h3 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight uppercase tracking-tight">Professional Matrix</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-3">
                  <Label>Specialization Cluster</Label>
                  <input
                    type="text"
                    value={profileData.specialization}
                    onChange={(e) => handleInputChange('specialization', e.target.value)}
                    className="cc-input w-full px-8 py-5 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl text-lg font-bold"
                  />
                </div>
                <div className="space-y-3">
                  <Label>Temporal Experience (Years)</Label>
                  <input
                    type="text"
                    value={profileData.experience}
                    onChange={(e) => handleInputChange('experience', e.target.value)}
                    className="cc-input w-full px-8 py-5 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl text-lg font-bold"
                  />
                </div>
                <div className="md:col-span-2 space-y-3">
                  <Label>Academic Accreditation</Label>
                  <div className="relative">
                    <GraduationCap className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={profileData.education}
                      onChange={(e) => handleInputChange('education', e.target.value)}
                      className="cc-input w-full pl-14 pr-8 py-5 bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-white/10 rounded-2xl text-lg font-bold"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Compliance Footer */}
            <div className="cc-glass p-10 lg:p-12 rounded-[3.5rem] border border-blue-500/10 flex flex-col md:flex-row items-center gap-10 bg-blue-600/[0.03] dark:bg-blue-500/[0.01]">
              <div className="w-20 h-20 bg-blue-500/10 rounded-[1.75rem] flex items-center justify-center border border-blue-500/10 min-w-[5rem] shadow-sm">
                <ShieldCheck className="w-10 h-10 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1 text-center md:text-left space-y-2">
                <h4 className="text-sm font-bold text-blue-700 dark:text-blue-400 uppercase tracking-[0.2em] leading-none mb-2">Metadata Sovereignty</h4>
                <p className="text-sm text-slate-500 dark:text-slate-500 leading-relaxed font-medium italic opacity-80">
                  Identity markers are cached across the distributed instructional matrix. mutations may require up to 300 seconds for global consistency.
                </p>
              </div>
              <button className="text-[11px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-[0.3em] flex items-center gap-2 group hover:gap-4 transition-all">
                Registry Policy <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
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
