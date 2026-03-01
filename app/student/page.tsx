'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/supabase/auth'
import { supabase } from '@/lib/supabase/client'
import {
  BookOpen,
  Folder,
  CheckSquare,
  FileText,
  MessageSquare,
  Gamepad2,
  Shield,
  Settings,
  TrendingUp,
  Clock,
  Award,
  Target,
  Calendar,
  Users,
  Star,
  Video,
  ArrowRight,
  ChevronRight,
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


  const [recentActivity, setRecentActivity] = useState([])

  const [upcomingDeadlines, setUpcomingDeadlines] = useState([])

  const quickActions = [
    {
      title: 'Continue Learning',
      description: 'Resume your current module',
      icon: BookOpen,
      href: '/student/modules',
      color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
    },
    {
      title: 'View Projects',
      description: 'Check your project progress',
      icon: Folder,
      href: '/student/projects',
      color: 'bg-sky-100 text-sky-600 dark:bg-sky-900/30 dark:text-sky-400'
    },
    {
      title: 'Messages',
      description: 'Read instructor messages',
      icon: MessageSquare,
      href: '/student/messages',
      color: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400'
    },
    {
      title: 'View Assignments',
      description: 'Check your pending work',
      icon: FileText,
      href: '/student/assignments',
      color: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400'
    }
  ]

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/30'
      case 'medium': return 'text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/30'
      case 'low': return 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/30'
      default: return 'text-gray-600 bg-gray-100 dark:text-gray-400 dark:bg-gray-900/30'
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
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-2">
              Welcome back, {studentName}! 👋
            </h1>
            <p className="text-blue-50">
              Ready to continue your coding journey? Let's make today productive!
            </p>
          </div>
          <div className="hidden md:flex items-center space-x-4">
            <div className="text-center">
              <div className="text-2xl font-bold">{stats.currentStreak}</div>
              <div className="text-sm text-blue-100">Day Streak</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{stats.totalPoints}</div>
              <div className="text-sm text-blue-100">Points</div>
            </div>
          </div>
        </div>
      </div>

      {/* Join Class Section - High Class Style */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-blue-100 dark:border-slate-700 p-6 mb-6 overflow-hidden relative group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -tranislate-y-1/2 translate-x-1/2"></div>

        <div className="flex items-center justify-between mb-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Video className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Live Classes</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                {scheduledMeets.length > 0
                  ? `${scheduledMeets.length} scheduled class${scheduledMeets.length !== 1 ? 'es' : ''} available`
                  : 'Your instructor will schedule classes here'}
              </p>
            </div>
          </div>
          {studentAgeGroup && (
            <span className="hidden md:inline-flex items-center px-4 py-2 bg-slate-50 dark:bg-slate-700/50 text-slate-700 dark:text-slate-300 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-600">
              Age Group: {studentAgeGroup}
            </span>
          )}
        </div>

        {scheduledMeets.length > 0 ? (
          <div className="space-y-3 relative z-10">
            {scheduledMeets.slice(0, 3).map((meet) => (
              <div key={meet.id} className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4 border border-slate-200 dark:border-slate-700 transition-all hover:border-blue-300 dark:hover:border-blue-700">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-900 dark:text-white mb-1 text-lg">{meet.title || 'Scheduled Class'}</h3>
                    {meet.description && (
                      <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">{meet.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600 dark:text-slate-400">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4 text-blue-600" />
                        <span className="font-medium">{new Date(meet.startTime).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric'
                        })}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4 text-blue-600" />
                        <span className="font-medium">{new Date(meet.startTime).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true
                        })} - {new Date(meet.endTime).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true
                        })}</span>
                      </div>
                      {meet.instructor && (
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4 text-blue-600" />
                          <span className="font-medium">{meet.instructor.name}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <a
                    href={meet.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-xl transition-all shadow-md hover:shadow-lg text-sm"
                  >
                    <Video className="w-4 h-4" />
                    <span>Join Class</span>
                  </a>
                </div>
              </div>
            ))}
            {scheduledMeets.length > 3 && (
              <div className="text-center pt-2">
                <p className="text-slate-500 text-sm">
                  +{scheduledMeets.length - 3} more scheduled class{scheduledMeets.length - 3 !== 1 ? 'es' : ''}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-8 border border-slate-200 dark:border-slate-700 text-center relative z-10">
            <div className="flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
                <Video className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">No Classes Scheduled</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm mb-4 max-w-md mx-auto">
                Check back later. Your instructors will post live sessions here.
              </p>
              {studentAgeGroup && (
                <p className="text-xs text-slate-500">
                  Your age group: <span className="font-medium">{studentAgeGroup}</span>
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Recommended Courses for your Age Group */}
      <div className="mb-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
              <Zap className="w-5 h-5 text-amber-500 fill-amber-500/20" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Recommended for You</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Courses tailored for {studentAgeGroup || 'your level'}</p>
            </div>
          </div>
          <Link href="/student/courses" className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-slate-200 dark:hover:bg-slate-700 transition-all flex items-center gap-2">
            Explore All <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {fetchingAvailable ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-64 bg-slate-100 dark:bg-slate-800 animate-pulse rounded-2xl border border-slate-200 dark:border-slate-700"></div>
            ))}
          </div>
        ) : availableCourses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {availableCourses.slice(0, 3).map((course) => (
              <Link
                key={course.id}
                href={`/student/courses/${course.id}`}
                className="group bg-white dark:bg-slate-800 rounded-2xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-xl transition-all hover:scale-[1.02] flex flex-col"
              >
                <div className="h-44 relative bg-slate-100 dark:bg-slate-900 overflow-hidden">
                  {course.course_image ? (
                    <img
                      src={course.course_image}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900">
                      <Gamepad2 className="w-16 h-16 stroke-[1]" />
                    </div>
                  )}
                  <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-blue-600/90 text-white text-[10px] font-black rounded-full uppercase tracking-wider backdrop-blur-md shadow-lg shadow-blue-600/20">
                      {course.category || 'Coding'}
                    </span>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-black/60 to-transparent"></div>
                  <div className="absolute bottom-3 left-4 text-white">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-blue-400" />
                      <span className="text-[10px] font-bold uppercase tracking-widest">{course.estimated_duration || course.duration_weeks + ' weeks'}</span>
                    </div>
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 leading-tight group-hover:text-blue-600 transition-colors">
                    {course.title}
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-4 flex-1 font-medium">
                    {course.description}
                  </p>
                  <div className="flex items-center justify-between pt-5 border-t border-slate-100 dark:border-slate-700/50">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
                        <Users className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                        {course.age_groups?.[0]?.replace('AGE_', '').replace('_', '-') || 'All Ages'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-amber-500">
                      <Star className="w-4 h-4 fill-current" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Featured</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="bg-slate-50 dark:bg-slate-900/20 rounded-2xl p-12 border border-dashed border-slate-200 dark:border-slate-700 text-center">
            <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-6 text-slate-300">
              <Gamepad2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">New adventures coming soon!</h3>
            <p className="text-sm text-slate-400 mt-1 max-w-xs mx-auto font-medium">We're tailoring new courses for {studentAgeGroup || 'your profile'}. Stay tuned!</p>
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Modules</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {stats.completedModules}/{stats.totalModules}
              </p>
            </div>
            <BookOpen className="w-8 h-8 text-blue-500" />
          </div>
          <div className="mt-2">
            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full"
                style={{ width: `${(stats.completedModules / stats.totalModules) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Projects</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {stats.completedProjects}/{stats.totalProjects}
              </p>
            </div>
            <Folder className="w-8 h-8 text-sky-500" />
          </div>
          <div className="mt-2">
            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
              <div
                className="bg-sky-500 h-2 rounded-full"
                style={{ width: `${(stats.completedProjects / stats.totalProjects) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Tasks</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {stats.completedTasks}/{stats.totalTasks}
              </p>
            </div>
            <CheckSquare className="w-8 h-8 text-indigo-500" />
          </div>
          <div className="mt-2">
            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
              <div
                className="bg-indigo-500 h-2 rounded-full"
                style={{ width: `${(stats.completedTasks / stats.totalTasks) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Assignments</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {stats.pendingAssignments}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Pending</p>
            </div>
            <FileText className="w-8 h-8 text-slate-500" />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action, index) => {
            const Icon = action.icon
            return (
              <a
                key={index}
                href={action.href}
                className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-md transition-all duration-200 group"
              >
                <div className={`w-12 h-12 ${action.color} rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{action.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">{action.description}</p>
              </a>
            )
          })}
        </div>
      </div>


      {/* Scheduled Programs */}
      {
        scheduledPrograms.length > 0 && (
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Upcoming Programs</h2>
              {studentAgeGroup && (
                <span className="text-xs text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-full">
                  Age Group: {studentAgeGroup}
                </span>
              )}
            </div>
            <div className="space-y-4">
              {scheduledPrograms.slice(0, 3).map((program) => (
                <div key={program.id} className="flex items-center space-x-4 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <Calendar className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-900 dark:text-white">{program.title}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {new Date(program.startTime).toLocaleDateString()} at {new Date(program.startTime).toLocaleTimeString()}
                    </p>
                    {program.instructor && (
                      <p className="text-xs text-blue-600 dark:text-blue-400">with {program.instructor.name}</p>
                    )}
                  </div>
                  <div className="text-sm text-slate-500 dark:text-slate-400">
                    {program.eventType}
                  </div>
                </div>
              ))}
            </div>
            {scheduledPrograms.length > 3 && (
              <div className="mt-4 text-center">
                <button className="text-blue-600 dark:text-blue-400 text-sm font-medium hover:underline">
                  View all {scheduledPrograms.length} programs
                </button>
              </div>
            )}
          </div>
        )
      }

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">Recent Activity</h2>
          <div className="space-y-4">
            {recentActivity.map((activity) => {
              const Icon = getActivityIcon(activity.type)
              return (
                <div key={activity.id} className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                    <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-900 dark:text-white">{activity.title}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{activity.time}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-green-600 dark:text-green-400">+{activity.points}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">points</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Upcoming Deadlines */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">Upcoming Deadlines</h2>
          <div className="space-y-4">
            {upcomingDeadlines.map((deadline) => (
              <div key={deadline.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">{deadline.title}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Due: {new Date(deadline.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(deadline.priority)}`}>
                  {deadline.priority}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div >
  )
}