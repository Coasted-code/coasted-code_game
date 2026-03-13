'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/supabase/auth'
import { supabase } from '@/lib/supabase/client'
import {
  BookOpen,
  Folder,
  CheckSquare,
  FileText,
  Gamepad2,
  Clock,
  Calendar,
  Users,
  Star,
  Video,
  ChevronRight,
  TrendingUp,
  Target,
  Zap
} from 'lucide-react'
import Link from 'next/link'

export default function StudentOverview() {
  const { user } = useAuth()
  const [studentName, setStudentName] = useState<string>('Student')
  const [scheduledPrograms, setScheduledPrograms] = useState<any[]>([])
  const [enrolledCourse, setEnrolledCourse] = useState<any>(null)
  const [modules, setModules] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [studentAgeGroup, setStudentAgeGroup] = useState<string>('')
  const [meetLink, setMeetLink] = useState<string | null>(null)
  const [scheduledMeets, setScheduledMeets] = useState<any[]>([])
  const [stats, setStats] = useState({
    completedModules: 0,
    totalModules: 0,
    completedProjects: 0,
    totalProjects: 0,
    completedTasks: 0,
    totalTasks: 0,
    pendingAssignments: 0,
    unreadMessages: 0,
    currentStreak: 0,
    totalPoints: 0
  })

  // Fetch scheduled Google Meet sessions
  useEffect(() => {
    if (user?.email && studentAgeGroup) {
      fetchScheduledMeets()
    }
  }, [user, studentAgeGroup])

  const fetchScheduledMeets = async () => {
    try {
      const response = await fetch(`/api/student/meet-schedule?student_email=${encodeURIComponent(user?.email || '')}`)
      const data = await response.json()
      if (data.success) {
        setScheduledMeets(data.schedules || [])
      }
    } catch (error) {
      console.error('Error fetching scheduled meets:', error)
    }
  }

  // Fetch student name and age group from enrollment data
  useEffect(() => {
    const fetchStudentData = async () => {
      if (!user?.email) {
        setStudentName('Student');
        return;
      }

      try {
        // Use API endpoint to fetch age group and meet link (bypasses RLS)
        const response = await fetch(`/api/student/meet-link?student_email=${encodeURIComponent(user.email)}`);
        const data = await response.json();

        if (data.success) {
          if (data.ageGroup) {
            setStudentAgeGroup(data.ageGroup);
            setMeetLink(data.meetLink || null);
            console.log('Age group and meet link fetched:', { ageGroup: data.ageGroup, meetLink: data.meetLink });
          } else {
            console.log('No age group found for student:', user.email);
          }
        } else {
          console.error('Meet link API error:', data.error);
        }

        // Also fetch student name directly
        const { data: enrollment, error: enrollmentError } = await supabase
          .from('enrollments')
          .select('child_name, email, parent_email')
          .or(`email.eq.${user.email},parent_email.eq.${user.email}`)
          .order('updated_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (enrollment && !enrollmentError) {
          setStudentName(enrollment.child_name || user.user_metadata?.full_name || user.email?.split('@')[0] || 'Student');
        } else {
          const { data: userData } = await supabase
            .from('users')
            .select('display_name')
            .eq('email', user.email)
            .maybeSingle();

          if (userData) {
            setStudentName(userData.display_name || user.user_metadata?.full_name || user.email?.split('@')[0] || 'Student');
          } else {
            setStudentName(user.user_metadata?.full_name || user.email?.split('@')[0] || 'Student');
          }
        }
      } catch (err) {
        console.error('Error fetching student data:', err);
        setStudentName(user.user_metadata?.full_name || user.email?.split('@')[0] || 'Student');
      }
    };

    fetchStudentData();
  }, [user?.email, user?.user_metadata?.full_name])

  // Fetch scheduled programs
  useEffect(() => {
    const fetchScheduledPrograms = async () => {
      if (!user?.email) {
        return;
      }

      try {
        const response = await fetch(`/api/student/schedule?student_email=${encodeURIComponent(user.email)}`);
        const data = await response.json();

        if (data.success) {
          setScheduledPrograms(data.schedule || []);
        }
      } catch (err) {
        console.error('Error fetching scheduled programs:', err);
      }
    };

    fetchScheduledPrograms();
  }, [user?.email])

  const [availableCourses, setAvailableCourses] = useState<any[]>([])
  const [fetchingAvailable, setFetchingAvailable] = useState(false)

  // Fetch available courses for the student's age group
  useEffect(() => {
    const fetchAvailableCourses = async () => {
      if (!user?.email || !studentAgeGroup) return;

      try {
        setFetchingAvailable(true);
        const response = await fetch(`/api/student/courses?student_email=${encodeURIComponent(user.email)}&age_group=${encodeURIComponent(studentAgeGroup)}`);
        const data = await response.json();

        if (data.success) {
          setAvailableCourses(data.courses || []);
        }
      } catch (err) {
        console.error('Error fetching available courses:', err);
      } finally {
        setFetchingAvailable(false);
      }
    };

    fetchAvailableCourses();
  }, [user?.email, studentAgeGroup]);

  // Fetch enrolled courses
  useEffect(() => {
    const fetchEnrolledCourses = async () => {
      if (!user?.email) return;

      try {
        setLoading(true);
        const response = await fetch(`/api/student/enrolled-courses?email=${encodeURIComponent(user.email)}`);
        const data = await response.json();

        if (data.success) {
          setEnrolledCourse(data.data.course);
          setModules(data.data.modules || []);

          // Update stats based on fetched data
          const totalModules = data.data.modules?.length || 0;
          const completedModules = data.data.modules?.filter((m: any) => m.is_completed).length || 0;

          setStats(prev => ({
            ...prev,
            totalModules: totalModules || prev.totalModules,
            completedModules: completedModules
          }));
        }
      } catch (err) {
        console.error('Error fetching enrolled courses:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchEnrolledCourses();
  }, [user?.email]);

  // Mock data for the activity feed (since we removed the state hooks previously, we'll restore empty arrays or use the original state structure if it was preserved)
  const [recentActivity, setRecentActivity] = useState([])
  const [upcomingDeadlines, setUpcomingDeadlines] = useState([])

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-500 bg-red-500/10 border-red-500/20'
      case 'medium': return 'text-amber-500 bg-amber-500/10 border-amber-500/20'
      case 'low': return 'text-green-500 bg-green-500/10 border-green-500/20'
      default: return 'text-slate-500 bg-slate-500/10 border-slate-500/20'
    }
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'module': return BookOpen
      case 'project': return Folder
      default: return Star
    }
  }

  return (
    <div className="space-y-6">
      {/* Udemy-Style "Continue Learning" Hero */}
      <div className="mb-12">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-6 tracking-tight">Let's start learning, {studentName}</h1>
        
        {loading ? (
          <div className="h-64 bg-slate-100 dark:bg-slate-800/50 animate-pulse rounded-3xl border border-slate-200/50 dark:border-slate-700/50"></div>
        ) : enrolledCourse ? (
          <div className="bg-white/80 dark:bg-[#1C1D1F] backdrop-blur-xl rounded-2xl overflow-hidden shadow-lg border border-slate-200/50 dark:border-slate-700/50 flex flex-col md:flex-row transition-all hover:shadow-xl group">
            <div className="md:w-[40%] h-64 md:h-auto bg-slate-100 dark:bg-slate-800 relative cursor-pointer overflow-hidden">
              {enrolledCourse.course_image ? (
                <img 
                  src={enrolledCourse.course_image} 
                  alt={enrolledCourse.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-300 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900">
                  <Gamepad2 className="w-20 h-20 stroke-[1]" />
                </div>
              )}
              {/* Play Button Overlay */}
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-white/90 dark:bg-black/60 backdrop-blur border border-white/20 flex items-center justify-center transform group-hover:scale-110 transition-transform shadow-2xl">
                  <svg className="w-8 h-8 text-blue-600 dark:text-white ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                </div>
              </div>
            </div>
            
            <div className="p-8 md:p-10 flex-1 flex flex-col justify-center relative">
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-3 leading-tight">
                {enrolledCourse.title}
              </h2>
              <p className="text-slate-600 dark:text-slate-300 font-medium mb-8 line-clamp-2 max-w-2xl text-lg">
                {enrolledCourse.description}
              </p>
              
              <div className="space-y-4 max-w-xl w-full">
                <div className="flex items-center justify-between text-sm font-bold">
                  <span className="text-slate-700 dark:text-slate-300">{stats.completedModules} of {stats.totalModules} modules completed</span>
                  <span className="text-blue-600 dark:text-blue-400 text-lg">{stats.totalModules > 0 ? Math.round((stats.completedModules / stats.totalModules) * 100) : 0}%</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700/50 rounded-full h-3 overflow-hidden shadow-inner">
                  <div
                    className="bg-blue-600 dark:bg-blue-500 h-full rounded-full transition-all duration-1000"
                    style={{ width: `${stats.totalModules > 0 ? (stats.completedModules / stats.totalModules) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>

              <div className="mt-8 flex items-center gap-4">
                <Link
                  href={`/student/courses/${enrolledCourse.id}`}
                  className="px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 transition-all text-sm tracking-wide"
                >
                  Resume Course
                </Link>
                <Link
                  href="/student/modules"
                  className="px-6 py-3.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 font-bold rounded-xl border border-slate-200 dark:border-slate-600 transition-all text-sm tracking-wide"
                >
                  View Curriculum
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-10 text-white shadow-xl relative overflow-hidden">
             <div className="relative z-10 w-full md:w-2/3">
               <h2 className="text-3xl font-extrabold mb-4">Ready to start your journey?</h2>
               <p className="text-blue-100 text-lg mb-8 font-medium">Explore our catalog of highly-rated courses tailored for your age group.</p>
               <Link href="/student/courses" className="px-8 py-3.5 bg-white text-blue-600 hover:bg-slate-50 font-bold rounded-xl shadow-lg transition-all text-sm tracking-wide inline-block">
                 Browse Courses
               </Link>
             </div>
             <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-[url('/hero-pattern.svg')] opacity-10"></div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Main Content Area (2/3 width) - Focus on Upcoming Schedule */}
        <div className="lg:col-span-2 space-y-8">
          
          <div className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-md rounded-3xl p-8 border border-slate-200/50 dark:border-slate-700/50 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 blur-[80px] rounded-full pointer-events-none"></div>
            
            <div className="flex items-center justify-between mb-8 relative z-10">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                <Video className="w-7 h-7 text-blue-600 dark:text-blue-400" />
                Live Classes & Schedule
              </h2>
            </div>
            
            <div className="space-y-6 relative z-10">
              {scheduledMeets && scheduledMeets.length > 0 ? scheduledMeets.map((meet: any) => (
                <div key={`meet-${meet.id}`} className="group flex flex-col sm:flex-row items-center justify-between gap-6 p-6 rounded-2xl bg-white/70 dark:bg-[#151B2B] border border-slate-200/50 dark:border-slate-700/50 shadow-sm hover:shadow-lg hover:border-blue-500/30 transition-all duration-300">
                  <div className="flex items-start gap-5 w-full sm:w-auto">
                    <div className="w-14 h-14 shrink-0 bg-blue-100 dark:bg-blue-900/40 rounded-2xl flex items-center justify-center text-blue-600 dark:text-blue-400">
                      <Video className="w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1 group-hover:text-blue-600 dark:group-hover:text-cyan-400 transition-colors">{meet.title || 'Live Interactive Class'}</h3>
                      <div className="flex items-center gap-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {meet.startTime ? new Date(meet.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'TBD'}</span>
                        <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {meet.startTime ? new Date(meet.startTime).toLocaleDateString() : 'TBD'}</span>
                      </div>
                      {studentAgeGroup && <span className="inline-block px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-black uppercase tracking-wider rounded-md mt-3 border border-blue-200 dark:border-blue-800">{studentAgeGroup.replace('_', '-')}</span>}
                    </div>
                  </div>
                  
                  <div className="w-full sm:w-auto">
                    {meet.meetingLink || meetLink ? (
                      <a 
                        href={meet.meetingLink || meetLink} 
                        target="_blank" 
                        rel="noreferrer"
                        className="inline-flex items-center justify-center w-full sm:w-auto px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/30 transition-all transform hover:scale-105 gap-2"
                      >
                        Join Class <ChevronRight className="w-5 h-5" />
                      </a>
                    ) : (
                      <button disabled className="inline-flex items-center justify-center w-full sm:w-auto px-8 py-3.5 bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 font-bold rounded-xl cursor-not-allowed">
                        Link Pending
                      </button>
                    )}
                  </div>
                </div>
              )) : (
                <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center py-12 px-6">
                  <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                    <Video className="w-7 h-7" />
                  </div>
                  <p className="text-lg font-bold text-slate-900 dark:text-white mb-2">No Live Classes Scheduled</p>
                  <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto">You don't have any Google Meet sessions scheduled at the moment. Check your course modules for assignments.</p>
                </div>
              )}

              {scheduledPrograms && scheduledPrograms.length > 0 && scheduledPrograms.map((program) => (
                <div key={`prog-${program.id}`} className="group flex flex-col sm:flex-row items-center justify-between gap-6 p-6 rounded-2xl bg-white/70 dark:bg-[#151B2B] border border-slate-200/50 dark:border-slate-700/50 shadow-sm hover:shadow-lg hover:border-cyan-500/30 transition-all duration-300">
                  <div className="flex items-start gap-5 w-full sm:w-auto">
                    <div className="w-14 h-14 shrink-0 bg-cyan-100 dark:bg-cyan-900/40 rounded-2xl flex items-center justify-center text-cyan-600 dark:text-cyan-400">
                      <Calendar className="w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">{program.title}</h3>
                      <div className="flex items-center gap-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {new Date(program.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {new Date(program.startTime).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="w-full sm:w-auto">
                    <button className="inline-flex items-center justify-center w-full sm:w-auto px-6 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/70 text-slate-700 dark:text-white font-bold rounded-xl transition-all">
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>


        {/* Sidebar Space (1/3 width) - Stats & Activity Hub */}
        <div className="space-y-6">

          {/* Compact Learning Progress */}
          <div className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-md rounded-2xl p-6 border border-slate-200/50 dark:border-slate-700/50 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-5 tracking-tight flex items-center gap-2">
               <Zap className="w-5 h-5 text-amber-500" /> My Progress
            </h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-xl bg-white/50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-700/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <p className="font-bold text-sm text-slate-900 dark:text-white">Modules</p>
                </div>
                <div className="text-right">
                   <span className="text-lg font-black text-slate-900 dark:text-white">{stats.completedModules}</span>
                   <span className="text-xs text-slate-500 block -mt-1">/ {stats.totalModules || 0}</span>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-white/50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-700/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-cyan-500/10 rounded-lg flex items-center justify-center shrink-0">
                    <Folder className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
                  </div>
                  <p className="font-bold text-sm text-slate-900 dark:text-white">Projects</p>
                </div>
                <div className="text-right">
                   <span className="text-lg font-black text-slate-900 dark:text-white">{stats.completedProjects}</span>
                   <span className="text-xs text-slate-500 block -mt-1">/ {stats.totalProjects || 0}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Upcoming Deadlines Mini-Feed */}
          <div className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-md rounded-2xl p-6 border border-slate-200/50 dark:border-slate-700/50 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Tasks & Deadlines</h3>
              <Target className="w-4 h-4 text-slate-400" />
            </div>
            
            <div className="space-y-3">
              {upcomingDeadlines.length > 0 ? upcomingDeadlines.slice(0, 4).map((deadline: any) => (
                <div key={deadline.id} className="flex items-center justify-between p-3 rounded-xl bg-white/50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-700/50">
                  <div className="min-w-0 pr-3">
                    <p className="font-bold text-sm text-slate-900 dark:text-white truncate">{deadline.title}</p>
                    <p className="text-xs text-slate-500 font-medium">Due: {new Date(deadline.dueDate).toLocaleDateString()}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-wider border ${getPriorityColor(deadline.priority)} shrink-0`}>
                    {deadline.priority}
                  </span>
                </div>
              )) : (
                <div className="text-center py-6">
                  <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-3 text-green-500">
                    <CheckSquare className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">You're all caught up!</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">No pending tasks today.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div >
  )
}