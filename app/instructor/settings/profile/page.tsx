'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  User, Mail, Phone, MapPin, Briefcase, ArrowLeft, Save,
  Shield, Bell, Layout, CheckCircle2, AlertCircle
} from 'lucide-react'

export default function EditProfilePage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(true)
  const [mounted, setMounted] = useState(false)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null)

  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    bio: '',
    specialization: '',
    experience: '',
    location: '',
  })

  useEffect(() => {
    setMounted(true)
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    setIsFetching(true)
    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) {
        router.push('/instructor/login')
        return
      }

      const res = await fetch('/api/instructor/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (res.ok) {
        const data = await res.json()
        setProfileData({
          name: data.name || '',
          email: data.email || '',
          phone: data.phone || '',
          bio: data.bio || '',
          specialization: data.specialization || '',
          experience: data.experience || '',
          location: data.location || '',
        })
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error)
    } finally {
      setIsFetching(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setProfileData(prev => ({ ...prev, [field]: value }))
  }

  const handleSave = async () => {
    setIsLoading(true)
    try {
      const token = localStorage.getItem('instructorToken')
      if (!token) return

      const res = await fetch('/api/instructor/profile', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(profileData)
      })

      if (res.ok) {
        setToast({ type: 'success', msg: 'Profile saved successfully.' })
        setTimeout(() => setToast(null), 3500)
      } else {
        setToast({ type: 'error', msg: 'Failed to save. Please try again.' })
        setTimeout(() => setToast(null), 3500)
      }
    } catch (error) {
      setToast({ type: 'error', msg: 'An error occurred. Please try again.' })
      setTimeout(() => setToast(null), 3500)
    } finally {
      setIsLoading(false)
    }
  }

  if (!mounted) return null

  const InputWrapper = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="space-y-2">
      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
      {children}
    </div>
  )

  const StandardInput = ({ 
    icon: Icon, 
    value, 
    onChange, 
    type = 'text', 
    placeholder = '' 
  }: { 
    icon: any, value: string, onChange: (val: string) => void, type?: string, placeholder?: string 
  }) => (
    <div className="relative">
      <Icon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-12 pr-4 py-3 bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
      />
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F1A] p-6 lg:p-10 pb-32 font-plus-jakarta transition-colors duration-700">

      {/* Toast */}
      {toast && (
        <div className={`fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-semibold ${
          toast.type === 'success'
            ? 'bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-700 text-green-800 dark:text-green-200'
            : 'bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-700 text-red-800 dark:text-red-200'
        }`}>
          {toast.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {toast.msg}
        </div>
      )}

      <div className="max-w-[1400px] mx-auto space-y-8">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white dark:bg-[#151B2B] p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex items-center gap-6 relative z-10">
            <button
              onClick={() => router.push('/instructor/dashboard')}
              className="p-3 text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800/50 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-all"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-semibold uppercase tracking-wider mb-2">
                Settings
              </div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Profile</h1>
              <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your public instructor details and personal information.</p>
            </div>
          </div>
          <button
            onClick={handleSave}
            disabled={isLoading || isFetching}
            className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Save className="w-5 h-5" />
            {isLoading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Sidebar */}
          <div className="lg:col-span-3 space-y-4">
            <div className="bg-white dark:bg-[#151B2B] rounded-3xl p-3 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-1">
              {[
                { id: 'profile', icon: User, label: 'Profile Settings', active: true, path: '/instructor/settings/profile' },
                { id: 'security', icon: Shield, label: 'Security', active: false, path: '/instructor/settings/security' },
                { id: 'notifications', icon: Bell, label: 'Notifications', active: false, path: '/instructor/settings/notifications' },
                { id: 'theme', icon: Layout, label: 'Appearance', active: false, path: '/instructor/settings/theme' }
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => router.push(item.path)}
                  className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ${
                    item.active 
                      ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 font-semibold' 
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Main Form */}
          <div className="lg:col-span-9 space-y-8">
            
            {isFetching ? (
              <div className="bg-white dark:bg-[#151B2B] rounded-3xl p-12 border border-slate-200 dark:border-slate-800 shadow-sm flex justify-center items-center min-h-[400px]">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : (
              <>
                {/* Basic Details */}
                <div className="bg-white dark:bg-[#151B2B] rounded-3xl p-8 lg:p-10 border border-slate-200 dark:border-slate-800 shadow-sm space-y-8">
                  <div className="flex items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
                    <div className="p-3 bg-blue-50 dark:bg-blue-500/10 rounded-xl text-blue-600 dark:text-blue-400">
                      <User className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Basic Information</h2>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Update your name, contact details, and location.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <InputWrapper label="Full Name">
                      <StandardInput icon={User} value={profileData.name} onChange={(v) => handleInputChange('name', v)} placeholder="Jane Doe" />
                    </InputWrapper>
                    <InputWrapper label="Email Address">
                      <StandardInput icon={Mail} value={profileData.email} onChange={(v) => handleInputChange('email', v)} type="email" placeholder="jane@example.com" />
                    </InputWrapper>
                    <InputWrapper label="Phone Number">
                      <StandardInput icon={Phone} value={profileData.phone} onChange={(v) => handleInputChange('phone', v)} placeholder="+1 (555) 000-0000" />
                    </InputWrapper>
                    <InputWrapper label="Location">
                      <StandardInput icon={MapPin} value={profileData.location} onChange={(v) => handleInputChange('location', v)} placeholder="City, Country" />
                    </InputWrapper>
                  </div>

                  <InputWrapper label="Bio">
                    <textarea
                      rows={5}
                      value={profileData.bio}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
                      placeholder="Write a short summary about your experience and teaching style..."
                      className="w-full px-5 py-4 bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all resize-none"
                    />
                  </InputWrapper>
                </div>

                {/* Professional Details */}
                <div className="bg-white dark:bg-[#151B2B] rounded-3xl p-8 lg:p-10 border border-slate-200 dark:border-slate-800 shadow-sm space-y-8">
                  <div className="flex items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
                    <div className="p-3 bg-purple-50 dark:bg-purple-500/10 rounded-xl text-purple-600 dark:text-purple-400">
                      <Briefcase className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Professional Background</h2>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Highlight your expertise and experience.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <InputWrapper label="Core Specialization">
                      <StandardInput icon={Briefcase} value={profileData.specialization} onChange={(v) => handleInputChange('specialization', v)} placeholder="e.g. Python, Robotics" />
                    </InputWrapper>
                    <InputWrapper label="Years of Experience">
                      <StandardInput icon={User} value={profileData.experience} onChange={(v) => handleInputChange('experience', v)} placeholder="e.g. 5 years" />
                    </InputWrapper>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
