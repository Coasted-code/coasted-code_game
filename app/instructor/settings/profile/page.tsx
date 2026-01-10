'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { User, Mail, Phone, MapPin, Globe, Linkedin, Twitter, BookOpen, Briefcase, GraduationCap, ChevronLeft, Save, Sparkles, Camera, Info, Layout, Shield, Bell } from 'lucide-react'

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
      // In a real app, you'd fetch this from an API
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
      alert('Profile protocol updated successfully.')
    } catch (error) {
      console.error('Failed to update profile:', error)
      alert('Operation failed. Registry rejection.')
    } finally {
      setIsLoading(false)
    }
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-gray-900 dark:text-slate-100 p-8 lg:p-12 space-y-12 relative overflow-hidden transition-colors duration-500">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 dark:bg-blue-500/20 rounded-full blur-3xl animate-blob"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/10 dark:bg-purple-500/20 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto space-y-12 pb-24">
        {/* Header */}
        <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-10 border border-gray-200 dark:border-white/10 relative overflow-hidden shadow-2xl transition-all">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
            <div className="flex items-center gap-8">
              <button
                onClick={() => router.back()}
                className="p-3 hover:bg-gray-100 dark:hover:bg-white/10 rounded-2xl transition-all text-gray-400 group border border-gray-200 dark:border-white/5"
              >
                <ChevronLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
              </button>
              <div>
                <h1 className="text-4xl lg:text-5xl font-light tracking-tight text-gray-900 dark:text-white mb-2">Profile Identity</h1>
                <p className="text-[10px] font-bold text-gray-400 dark:text-slate-600 uppercase tracking-[0.2em]">Operational Config / Identity Root</p>
              </div>
            </div>
            <button
              onClick={handleSave}
              disabled={isLoading}
              className="px-10 py-5 bg-blue-600 text-white rounded-2xl hover:bg-blue-500 transition-all shadow-2xl shadow-blue-900/40 font-medium active:scale-95 disabled:opacity-50 flex items-center gap-3 border border-blue-400/20"
            >
              {isLoading ? 'Synchronizing...' : 'Commit Mutation'}
              <Save className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-[2rem] border border-gray-200 dark:border-white/10 p-4 shadow-xl">
              {[
                { id: 'profile', icon: User, label: 'Identity Protocol', active: true },
                { id: 'security', icon: Shield, label: 'Security & Auth', active: false },
                { id: 'notifications', icon: Bell, label: 'Broadcast Filters', active: false }
              ].map(item => (
                <button
                  key={item.id}
                  className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all ${item.active ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-gray-500 dark:text-slate-500 hover:bg-gray-50 dark:hover:bg-white/5'}`}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="text-xs font-bold uppercase tracking-widest leading-none">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Main Settings */}
          <div className="lg:col-span-2 space-y-10">
            {/* Identity Root */}
            <div className="bg-white/80 dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] p-10 lg:p-12 border border-gray-200 dark:border-white/10 shadow-xl space-y-12">
              <div className="flex items-center gap-6">
                <div className="relative group">
                  <div className="w-24 h-24 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-3xl flex items-center justify-center shadow-2xl border border-white/10 overflow-hidden">
                    <User className="w-12 h-12 text-white/30" />
                  </div>
                  <button className="absolute -bottom-2 -right-2 p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-gray-200 dark:border-white/10 hover:scale-110 transition-transform text-blue-600 dark:text-blue-400">
                    <Camera className="w-4 h-4" />
                  </button>
                </div>
                <div>
                  <h3 className="text-2xl font-light text-gray-900 dark:text-white">Core Identity Markers</h3>
                  <p className="text-sm text-gray-500 dark:text-slate-500 italic font-light">Define your persona within the instructional matrix.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {[
                  { label: 'Entity Name', field: 'name', icon: User, placeholder: 'Declare name...' },
                  { label: 'Comm Channel (Email)', field: 'email', icon: Mail, placeholder: 'Declare email...' },
                  { label: 'Vocal Registry (Phone)', field: 'phone', icon: Phone, placeholder: 'Declare phone...' },
                  { label: 'Geographic Locus', field: 'location', icon: MapPin, placeholder: 'Declare location...' }
                ].map(input => (
                  <div key={input.field} className="space-y-3">
                    <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">{input.label}</label>
                    <div className="relative">
                      <input.icon className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-600" />
                      <input
                        type="text"
                        value={profileData[input.field as keyof typeof profileData]}
                        onChange={(e) => handleInputChange(input.field, e.target.value)}
                        className="w-full pl-14 pr-6 py-5 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 transition-all font-light"
                        placeholder={input.placeholder}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">Identity Narrative (Bio)</label>
                <textarea
                  rows={4}
                  value={profileData.bio}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                  className="w-full px-6 py-5 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 transition-all resize-none font-light leading-relaxed"
                  placeholder="Declare your professional abstract..."
                />
              </div>
            </div>

            {/* Technical Profile */}
            <div className="bg-white/80 dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] p-10 lg:p-12 border border-gray-200 dark:border-white/10 shadow-xl space-y-12">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-600 text-white rounded-[1.25rem] flex items-center justify-center font-bold shadow-lg shadow-purple-900/20 text-lg">2</div>
                <h3 className="text-2xl font-light text-gray-900 dark:text-white">Technical Profiling</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {[
                  { label: 'Specialization Matrix', field: 'specialization', icon: BookOpen },
                  { label: 'Temporal Experience', field: 'experience', icon: Briefcase },
                  { label: 'Academic Accreditation', field: 'education', icon: GraduationCap }
                ].map(input => (
                  <div key={input.field} className="space-y-3">
                    <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">{input.label}</label>
                    <div className="relative">
                      <input.icon className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-600" />
                      <input
                        type="text"
                        value={profileData[input.field as keyof typeof profileData]}
                        onChange={(e) => handleInputChange(input.field, e.target.value)}
                        className="w-full pl-14 pr-6 py-5 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white transition-all font-light"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Digital Footprint */}
            <div className="bg-white/80 dark:bg-white/5 backdrop-blur-md rounded-[2.5rem] p-10 lg:p-12 border border-gray-200 dark:border-white/10 shadow-xl space-y-12">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-600 text-white rounded-[1.25rem] flex items-center justify-center font-bold shadow-lg shadow-emerald-900/20 text-lg">3</div>
                <h3 className="text-2xl font-light text-gray-900 dark:text-white">Digital Footprint</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {[
                  { label: 'Digital Domain (Website)', field: 'website', icon: Globe },
                  { label: 'LinkedIn Node', field: 'linkedin', icon: Linkedin },
                  { label: 'Twitter Node', field: 'twitter', icon: Twitter }
                ].map(input => (
                  <div key={input.field} className="space-y-3">
                    <label className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest ml-1">{input.label}</label>
                    <div className="relative">
                      <input.icon className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-600" />
                      <input
                        type="url"
                        value={profileData[input.field as keyof typeof profileData]}
                        onChange={(e) => handleInputChange(input.field, e.target.value)}
                        className="w-full pl-14 pr-6 py-5 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white transition-all font-light text-sm"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Protocol Disclaimer */}
            <div className="p-8 bg-blue-600/5 dark:bg-blue-500/5 rounded-[2rem] border border-blue-500/10 backdrop-blur-sm flex items-start gap-4 shadow-sm">
              <div className="p-2 bg-blue-500/10 rounded-lg shrink-0">
                <Info className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-blue-700 dark:text-blue-300 mb-1 uppercase tracking-widest">Metadata Synchronization</h4>
                <p className="text-xs text-gray-500 dark:text-slate-500 font-light italic leading-relaxed">
                  Identity markers are cached across the distributed instructional matrix. High-frequency mutations may require up to 300 seconds for global consistency.
                </p>
              </div>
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
        .animation-delay-2000 { animation-delay: 4s; }
      `}</style>
    </div>
  )
}
