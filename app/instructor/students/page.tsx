'use client'

import { useState, useEffect } from 'react'
import {
  Users,
  Search,
  Mail,
  MoreVertical,
  Star,
  ArrowUpRight,
  GraduationCap
} from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function StudentsPage() {
  const [students, setStudents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const router = useRouter()

  useEffect(() => {
    fetchStudents()
  }, [])

  const fetchStudents = async () => {
    const token = localStorage.getItem('instructorToken')
    if (!token) {
      router.push('/instructor/login')
      return
    }

    try {
      const res = await fetch('/api/instructor/students', {
        headers: { 'Authorization': `Bearer ${token}` }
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

  const filteredStudents = students.filter(s =>
    s.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.email?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F1A] font-plus-jakarta transition-colors duration-300">

      {/* Top Navigation Bar */}
      <div className="sticky top-0 z-30 bg-white/80 dark:bg-[#0B0F1A]/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-blue-600 rounded-xl text-white shadow-lg shadow-blue-600/20">
              <Users className="w-5 h-5" strokeWidth={2.5} />
            </div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              My Students
            </h1>
          </div>

          <div className="relative hidden md:block group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
            <input
              type="text"
              placeholder="Search roster..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-64 pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-white/5 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500/20 transition-all outline-none"
            />
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto p-6 lg:p-10">

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-48 bg-slate-200 dark:bg-white/5 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Class Roster</h2>
              <div className="text-sm font-medium text-slate-500">{filteredStudents.length} Active Students</div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <div
                    key={student.id}
                    className="group bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden"
                  >
                    {/* Decorative Header */}
                    <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-br from-slate-50 to-blue-50 dark:from-white/5 dark:to-blue-900/10"></div>

                    <div className="relative z-10 flex flex-col items-center">
                      <div className="w-20 h-20 rounded-full bg-white dark:bg-[#0B0F1A] p-1.5 shadow-lg mb-4">
                        <div className="w-full h-full rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center overflow-hidden">
                          <span className="text-2xl font-bold text-slate-400 group-hover:text-blue-500 transition-colors">
                            {student.name.charAt(0)}
                          </span>
                        </div>
                      </div>

                      <div className="text-center mb-6">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1 group-hover:text-blue-600 transition-colors">{student.name}</h3>
                        <div className="flex items-center justify-center gap-2">
                          <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{student.age_group || 'Unknown'} Age Group</p>
                        </div>
                      </div>

                      <div className="w-full grid grid-cols-2 gap-4 py-4 border-t border-slate-100 dark:border-white/5 mb-4">
                        <div className="text-center">
                          <p className="text-lg font-bold text-slate-900 dark:text-white">{student.attendanceRate || '0%'}</p>
                          <p className="text-[10px] uppercase font-bold text-slate-400">Attendance</p>
                        </div>
                        <div className="text-center border-l border-slate-100 dark:border-white/5">
                          <div className="flex items-center justify-center gap-1 text-amber-500 font-bold">
                            <span>4.8</span>
                            <Star className="w-3 h-3 fill-current" />
                          </div>
                          <p className="text-[10px] uppercase font-bold text-slate-400">Rating</p>
                        </div>
                      </div>

                      <button className="w-full py-2.5 bg-slate-50 dark:bg-white/5 hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-900 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2">
                        <Mail className="w-3.5 h-3.5" />
                        <span>Message</span>
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full py-20 bg-white dark:bg-white/5 rounded-3xl border border-dashed border-slate-200 dark:border-white/10 text-center">
                  <div className="w-16 h-16 bg-slate-50 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                    <Users className="w-8 h-8" />
                  </div>
                  <p className="text-slate-500 font-medium">No students found matching your search.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
