'use client'

import { useState, useEffect } from 'react'
import { Users, Search, GraduationCap, Mail, ChevronDown } from 'lucide-react'
import { useRouter } from 'next/navigation'

const AGE_GROUPS = [
  { label: 'All Ages', value: 'ALL' },
  { label: 'Ages 6–9', value: '6-9' },
  { label: 'Ages 10–13', value: '10-13' },
  { label: 'Ages 14–17', value: '14-17' },
]

export default function StudentsPage() {
  const [students, setStudents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [ageGroup, setAgeGroup] = useState('ALL')
  const router = useRouter()

  useEffect(() => {
    fetchStudents(ageGroup)
  }, [ageGroup])

  const fetchStudents = async (group: string) => {
    const token = localStorage.getItem('instructorToken')
    if (!token) { router.push('/instructor/login'); return }

    setLoading(true)
    try {
      const url = group === 'ALL'
        ? '/api/instructor/students'
        : `/api/instructor/students?age_group=${encodeURIComponent(group)}`

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setStudents(data.students || [])
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const filtered = students.filter(s =>
    s.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.email?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getInitials = (name: string) =>
    name?.split(' ').map((n: string) => n[0]).slice(0, 2).join('').toUpperCase() || '?'

  const getBadgeColor = (band: string) => {
    if (band?.includes('6') || band?.includes('9')) return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
    if (band?.includes('10') || band?.includes('13')) return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
    if (band?.includes('14') || band?.includes('17')) return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
    return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Students</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              {loading ? 'Loading...' : `${filtered.length} student${filtered.length !== 1 ? 's' : ''} ${ageGroup !== 'ALL' ? `· Ages ${ageGroup}` : ''}`}
            </p>
          </div>

          {/* Search */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
            />
          </div>
        </div>

        {/* Age Group Filter Tabs */}
        <div className="flex items-center gap-2 flex-wrap">
          {AGE_GROUPS.map(g => (
            <button
              key={g.value}
              onClick={() => { setAgeGroup(g.value); setSearchQuery('') }}
              className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${
                ageGroup === g.value
                  ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
              }`}
            >
              {g.label}
              {g.value !== 'ALL' && !loading && (
                <span className={`ml-1.5 text-xs ${ageGroup === g.value ? 'text-blue-200' : 'text-slate-400'}`}>
                  ({students.filter(s => s.age_band === g.value).length})
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Student Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div key={i} className="h-52 bg-white dark:bg-slate-900 rounded-2xl animate-pulse border border-slate-100 dark:border-slate-800" />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map(student => (
              <div
                key={student.id}
                className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
              >
                {/* Avatar */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                    {getInitials(student.name)}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm truncate group-hover:text-blue-600 transition-colors">
                      {student.name}
                    </h3>
                    <p className="text-xs text-slate-400 truncate">{student.email}</p>
                  </div>
                </div>

                {/* Age group badge */}
                <div className="flex items-center gap-2 mb-4">
                  <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getBadgeColor(student.age_band)}`}>
                    {student.age_band !== 'Unknown' ? `Ages ${student.age_band}` : 'Age not set'}
                  </span>
                </div>

                {/* Course */}
                {student.course_enrolled && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 truncate">
                    Enrolled in: <span className="font-medium text-slate-700 dark:text-slate-300">{student.course_enrolled}</span>
                  </p>
                )}

                {/* Joined */}
                <p className="text-[10px] text-slate-400 mb-4">
                  Joined {student.joined_at ? new Date(student.joined_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recently'}
                </p>

                {/* Message button */}
                <button
                  onClick={() => router.push(`/instructor/messages?to=${encodeURIComponent(student.email)}`)}
                  className="w-full flex items-center justify-center gap-2 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 hover:bg-blue-600 hover:text-white rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-600 transition-all"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Message
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 bg-white dark:bg-slate-900 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 text-center">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
              <Users className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
              {searchQuery ? 'No students found' : ageGroup !== 'ALL' ? `No students in ages ${ageGroup}` : 'No students yet'}
            </h3>
            <p className="text-sm text-slate-500 max-w-xs">
              {searchQuery
                ? `No students match "${searchQuery}". Try a different name or email.`
                : ageGroup !== 'ALL'
                ? 'No enrolled students in this age group yet.'
                : 'Students who enroll will appear here.'}
            </p>
            {(searchQuery || ageGroup !== 'ALL') && (
              <button
                onClick={() => { setSearchQuery(''); setAgeGroup('ALL') }}
                className="mt-4 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors"
              >
                Show all students
              </button>
            )}
          </div>
        )}

      </div>
    </div>
  )
}
