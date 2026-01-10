'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { User, Mail, Phone, MapPin, Globe, Linkedin, Twitter, BookOpen, Briefcase, GraduationCap, ChevronLeft, Save, Sparkles, Camera, Info } from 'lucide-react'

export default function EditProfilePage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    bio: '',
    specialization: '',
    experience: '',
    education: '',
    location: '',
    website: '',
    linkedin: '',
    twitter: ''
  })

  useEffect(() => {
    // Load current profile data
    const token = localStorage.getItem('instructorToken')
    if (token) {
      // In a real app, you'd fetch this from an API
      // For now, we'll use mock data
      setProfileData({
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
    }
  }, [])

  const handleInputChange = (field: string, value: string) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSave = async () => {
    setIsLoading(true)

    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) {
        router.push('/instructor/login')
        return
      }

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500))

      alert('Profile updated successfully!')

    } catch (error) {
      console.error('Failed to update profile:', error)
      alert('Failed to update profile. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-8 space-y-8 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500 rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob animation-delay-4000"></div>
      </div>

      {/* Header */}
      <div className="relative z-10 space-y-4">
        <button
          onClick={() => router.back()}
          className="group flex items-center text-slate-400 hover:text-white transition-colors text-sm font-light"
        >
          <ChevronLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Settings / Profile
        </button>

        <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-8 border border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div className="flex items-center gap-6">
              <div className="relative group">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-xl shadow-blue-900/40 ring-1 ring-white/10 overflow-hidden">
                  <User className="w-12 h-12 text-white/50" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                    <Camera className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="px-3 py-1 bg-blue-500/10 text-blue-400 text-[10px] font-bold rounded-full border border-blue-500/20 uppercase tracking-widest">
                    Instructor Account
                  </span>
                </div>
                <h1 className="text-4xl font-light tracking-tight text-white mb-2">{profileData.name || 'Your Persona'}</h1>
                <p className="text-slate-400 text-lg font-light max-w-2xl">Curate your professional presence and teaching credentials.</p>
              </div>
            </div>

            <button
              onClick={handleSave}
              disabled={isLoading}
              className="flex items-center px-8 py-4 bg-blue-600 text-white rounded-2xl hover:bg-blue-500 transition-all duration-300 shadow-lg shadow-blue-900/40 font-medium border border-blue-400/20 disabled:opacity-50"
            >
              <Save className="w-5 h-5 mr-3" />
              {isLoading ? 'Syncing...' : 'Save Persona'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Identity Section */}
          <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden shadow-xl">
            <div className="px-8 py-6 border-b border-white/5 bg-white/5 flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 rounded-lg border border-blue-500/20">
                <User className="w-5 h-5 text-blue-400" />
              </div>
              <h2 className="text-xl font-light text-white">Identity Details</h2>
            </div>

            <div className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-3">Legal Name</label>
                  <input
                    type="text"
                    value={profileData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="w-full px-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 text-white font-light transition-all"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-3">Email Workspace</label>
                  <input
                    type="email"
                    value={profileData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="w-full px-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 text-white font-light transition-all"
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-3">Contact Number</label>
                  <input
                    type="tel"
                    value={profileData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="w-full px-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 text-white font-light transition-all"
                    placeholder="+1 (555) 000-0000"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-3">Base Location</label>
                  <input
                    type="text"
                    value={profileData.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    className="w-full px-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 text-white font-light transition-all"
                    placeholder="City, Country"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-3">Professional Bio</label>
                <textarea
                  value={profileData.bio}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                  rows={4}
                  className="w-full px-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 text-white font-light transition-all resize-none leading-relaxed"
                  placeholder="Articulate your journey, philosophy, and expertise..."
                />
              </div>
            </div>
          </div>

          {/* Credentials Section */}
          <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden shadow-xl">
            <div className="px-8 py-6 border-b border-white/5 bg-white/5 flex items-center gap-3">
              <div className="p-2 bg-purple-500/10 rounded-lg border border-purple-500/20">
                <GraduationCap className="w-5 h-5 text-purple-400" />
              </div>
              <h2 className="text-xl font-light text-white">Credentials & Mastery</h2>
            </div>

            <div className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-3">Core Specializations</label>
                  <input
                    type="text"
                    value={profileData.specialization}
                    onChange={(e) => handleInputChange('specialization', e.target.value)}
                    className="w-full px-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-purple-500 text-white font-light transition-all"
                    placeholder="e.g. Quantum Computing, Ethical AI, Next.js"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-3">Years in Field</label>
                  <input
                    type="text"
                    value={profileData.experience}
                    onChange={(e) => handleInputChange('experience', e.target.value)}
                    className="w-full px-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-purple-500 text-white font-light transition-all"
                    placeholder="e.g. 8+ productive years"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-3">Academic Foundation</label>
                  <input
                    type="text"
                    value={profileData.education}
                    onChange={(e) => handleInputChange('education', e.target.value)}
                    className="w-full px-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-purple-500 text-white font-light transition-all"
                    placeholder="Degrees or Certifications"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Sidebar */}
        <div className="space-y-8">
          <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-white/5 bg-white/5 flex items-center gap-3">
              <Globe className="w-5 h-5 text-emerald-400" />
              <h3 className="text-lg font-light text-white">Digital Footprint</h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-400 transition-colors">
                  <Globe className="w-4 h-4" />
                </div>
                <input
                  type="url"
                  value={profileData.website}
                  onChange={(e) => handleInputChange('website', e.target.value)}
                  className="w-full pl-12 pr-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-emerald-500 text-white font-light transition-all text-sm"
                  placeholder="Portfolio URL"
                />
              </div>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors">
                  <Linkedin className="w-4 h-4" />
                </div>
                <input
                  type="url"
                  value={profileData.linkedin}
                  onChange={(e) => handleInputChange('linkedin', e.target.value)}
                  className="w-full pl-12 pr-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 text-white font-light transition-all text-sm"
                  placeholder="LinkedIn Profile"
                />
              </div>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-sky-400 transition-colors">
                  <Twitter className="w-4 h-4" />
                </div>
                <input
                  type="url"
                  value={profileData.twitter}
                  onChange={(e) => handleInputChange('twitter', e.target.value)}
                  className="w-full pl-12 pr-5 py-4 bg-slate-800/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-sky-500 text-white font-light transition-all text-sm"
                  placeholder="Twitter Handle"
                />
              </div>
            </div>
          </div>

          <div className="p-6 bg-blue-600/5 rounded-2xl border border-blue-500/10 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-1.5 bg-blue-500/20 rounded-lg">
                <Sparkles className="w-4 h-4 text-blue-400" />
              </div>
              <h4 className="text-sm font-medium text-blue-300">Profile Tip</h4>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-light">
              Instructors with complete profiles and social links see a 40% higher course enrollment rate. Keep your bio punchy and inspiring.
            </p>
          </div>

          <div className="p-6 bg-amber-500/5 rounded-2xl border border-amber-500/10 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-1.5 bg-amber-500/20 rounded-lg">
                <Info className="w-4 h-4 text-amber-400" />
              </div>
              <h4 className="text-sm font-medium text-amber-300">Public Visibility</h4>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-light">
              Your primary email and phone are hidden from public view and only accessible by authorized staff.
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
        .animate-blob { animation: blob 15s infinite; }
        .animation-delay-2000 { animation-delay: 3s; }
        .animation-delay-4000 { animation-delay: 6s; }
      `}</style>
    </div>
  )
}
