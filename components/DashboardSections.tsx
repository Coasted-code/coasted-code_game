'use client';

import { useState, useEffect, memo } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/lib/supabase/auth';
import { useRouter } from 'next/navigation';
import AuthGuard from '@/components/AuthGuard';
import {
  Play, Clock, Award, BookOpen, Target, Calendar, Star, CheckCircle, Lock, Zap,
  Users, Trophy, BarChart3, Bookmark, Download, Share2, MessageCircle, Heart, Eye,
  PlayCircle, Pause, SkipForward, Volume2, Settings, Bell, Search, Filter, Grid, List,
  Shield, EyeOff, Timer, GraduationCap, Book, Video, FileText, Code, Bot, Brain, Palette,
  ExternalLink, ChevronRight, TrendingUp as TrendingUpIcon
} from 'lucide-react';

// Course-specific lesson data
const courseLessons = {
  'junior-makers': [
    { id: 1, title: "Creative Thinking & Imagination Lab", duration: "45 min", status: "completed", type: "interactive", description: "Spark creativity through fun activities and games" },
    { id: 2, title: "Critical Thinking through Storytelling", duration: "60 min", status: "completed", type: "story", description: "Learn problem-solving through engaging stories" },
    { id: 3, title: "Introduction to Coding with Blocks", duration: "50 min", status: "in-progress", type: "coding", description: "Start coding with visual block programming" },
    { id: 4, title: "Digital Play & Simple Robotics", duration: "55 min", status: "locked", type: "robotics", description: "Assemble and play with your robotics kit" },
    { id: 5, title: "Math Adventures with Games", duration: "40 min", status: "locked", type: "math", description: "Learn math through interactive games" },
    { id: 6, title: "Introduction to AI Concepts", duration: "45 min", status: "locked", type: "ai", description: "Discover what AI is through fun examples" }
  ],
  'cc-ai-lab': [
    { id: 1, title: "Problem Solving & Logical Reasoning", duration: "50 min", status: "completed", type: "logic", description: "Develop critical thinking skills" },
    { id: 2, title: "Introduction to Python Programming", duration: "65 min", status: "completed", type: "coding", description: "Learn Python basics with fun projects" },
    { id: 3, title: "Robotics Fundamentals", duration: "70 min", status: "in-progress", type: "robotics", description: "Build and program your first robot" },
    { id: 4, title: "Creative Projects in AI", duration: "60 min", status: "locked", type: "ai", description: "Create chatbots and AI demos" },
    { id: 5, title: "STEM in Real Life", duration: "55 min", status: "locked", type: "project", description: "Apply STEM to real-world problems" },
    { id: 6, title: "Teamwork & Presentation Skills", duration: "45 min", status: "locked", type: "soft-skills", description: "Learn to work in teams and present ideas" }
  ],
  'robotics-lab': [
    { id: 1, title: "Advanced Robotics Assembly", duration: "55 min", status: "completed", type: "robotics", description: "Build complex robotic systems" },
    { id: 2, title: "Sensor Programming & Control", duration: "75 min", status: "completed", type: "coding", description: "Program sensors and control systems" },
    { id: 3, title: "Automation Projects", duration: "65 min", status: "in-progress", type: "project", description: "Create automated solutions" },
    { id: 4, title: "Real-world Applications", duration: "80 min", status: "locked", type: "application", description: "Apply robotics to real problems" },
    { id: 5, title: "Engineering Principles", duration: "70 min", status: "locked", type: "engineering", description: "Learn fundamental engineering concepts" },
    { id: 6, title: "Project-based Learning", duration: "90 min", status: "locked", type: "capstone", description: "Complete your robotics portfolio" }
  ],
  'python-programming': [
    { id: 1, title: "Programming & Cybersecurity (Python, JavaScript)", duration: "60 min", status: "completed", type: "coding", description: "Master programming and cybersecurity concepts" },
    { id: 2, title: "Applied Robotics & AI", duration: "50 min", status: "completed", type: "ai", description: "Apply AI to robotics projects" },
    { id: 3, title: "Entrepreneurship in Tech", duration: "70 min", status: "in-progress", type: "business", description: "Learn to turn ideas into businesses" },
    { id: 4, title: "Research & Problem Identification", duration: "65 min", status: "locked", type: "research", description: "Identify real-world problems to solve" },
    { id: 5, title: "Design Thinking & Prototyping", duration: "80 min", status: "locked", type: "design", description: "Design and prototype solutions" },
    { id: 6, title: "Capstone Project", duration: "120 min", status: "locked", type: "capstone", description: "Present your final innovation project" }
  ]
};

// Course information - Updated with Lucide icons and professional Blue/Slate theme
const courseInfo = {
  'junior-makers': {
    name: "Junior Makers",
    description: "Creative coding and digital making for young innovators (Ages 6-9)",
    icon: Palette,
    color: "from-blue-500 to-cyan-500",
    bgColor: "bg-blue-50 dark:bg-blue-900/20",
    borderColor: "border-blue-200 dark:border-blue-800",
    theme: "Spark Curiosity & Creativity"
  },
  'cc-ai-lab': {
    name: "AI Literacy Lab",
    description: "Understanding and creating with artificial intelligence (Ages 10-13)",
    icon: Bot,
    color: "from-sky-500 to-blue-600",
    bgColor: "bg-sky-50 dark:bg-sky-900/20",
    borderColor: "border-sky-200 dark:border-sky-800",
    theme: "Build Skills & Confidence"
  },
  'robotics-lab': {
    name: "Robotics Lab",
    description: "Building and programming robots for the future (Ages 10-13)",
    icon: Settings,
    color: "from-slate-600 to-slate-800",
    bgColor: "bg-slate-50 dark:bg-slate-900/20",
    borderColor: "border-slate-200 dark:border-slate-800",
    theme: "Build & Program Robots"
  },
  'python-programming': {
    name: "Python Programming",
    description: "Master the fundamentals of Python programming (Ages 14-17)",
    icon: Code,
    color: "from-blue-600 to-indigo-600",
    bgColor: "bg-blue-50 dark:bg-blue-900/20",
    borderColor: "border-blue-200 dark:border-blue-800",
    theme: "Innovate & Launch"
  }
};

// Memoized lesson item component
const LessonItem = memo(({ lesson, index }: { lesson: any; index: number }) => (
  <motion.div
    key={lesson.id}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.1 }}
    className={`bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition-all duration-300 group`}
  >
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${lesson.status === 'completed' ? 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400' :
          lesson.status === 'in-progress' ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400' :
            'bg-slate-50 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
          }`}>
          {lesson.status === 'completed' ? (
            <CheckCircle className="w-6 h-6" />
          ) : lesson.status === 'in-progress' ? (
            <Play className="w-6 h-6" />
          ) : (
            <Lock className="w-6 h-6" />
          )}
        </div>
        <div>
          <h3 className="font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{lesson.title}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">{lesson.description}</p>
          <div className="flex items-center space-x-4 mt-2">
            <span className="flex items-center text-xs text-slate-400 dark:text-slate-500 font-medium">
              <Clock className="w-3.5 h-3.5 mr-1.5" />
              {lesson.duration}
            </span>
            <span className="flex items-center text-xs text-slate-400 dark:text-slate-500 font-medium uppercase tracking-wider">
              <Target className="w-3.5 h-3.5 mr-1.5" />
              {lesson.type}
            </span>
          </div>
        </div>
      </div>
      <div className="flex items-center">
        {lesson.status === 'completed' && (
          <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400">
            Completed
          </span>
        )}
        {lesson.status === 'in-progress' && (
          <button className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm hover:shadow">
            Continue <ChevronRight className="w-4 h-4 ml-1" />
          </button>
        )}
      </div>
    </div>
  </motion.div>
));

LessonItem.displayName = 'LessonItem';

// Memoized progress bar component
const ProgressBar = memo(({ progress, completedLessons, totalLessons }: {
  progress: number;
  completedLessons: number;
  totalLessons: number;
}) => (
  <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
    <div className="flex items-center justify-between mb-4">
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white flex items-center">
          <TrendingUpIcon className="w-5 h-5 mr-2 text-blue-600" />
          Course Progress
        </h2>
      </div>
      <span className="text-sm font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-3 py-1 rounded-full">
        {completedLessons}/{totalLessons} lessons
      </span>
    </div>
    <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2.5 mb-2 overflow-hidden">
      <div
        className="bg-blue-600 h-2.5 rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(37,99,235,0.3)]"
        style={{ width: `${progress}%` }}
      ></div>
    </div>
    <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 font-medium">
      <span>{Math.round(progress)}% complete</span>
      <span>{totalLessons - completedLessons} lessons remaining</span>
    </div>
  </div>
));

ProgressBar.displayName = 'ProgressBar';

export function DashboardContent() {
  const [enrollmentData, setEnrollmentData] = useState<any>(null);
  const [lessons, setLessons] = useState<any[]>([]);
  const [courseDetails, setCourseDetails] = useState<any>(null);
  const [meetLink, setMeetLink] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      if (user) {
        try {
          // Fetch enrollment
          const enrollResponse = await fetch(`/api/enroll?userId=${(user as any).uid}`);
          const enrollResult = await enrollResponse.json();

          if (enrollResult.success && enrollResult.data) {
            setEnrollmentData(enrollResult.data);
            const courseId = enrollResult.data.courseId;
            setLessons(courseLessons[courseId as keyof typeof courseLessons] || []);
            setCourseDetails(courseInfo[courseId as keyof typeof courseInfo]);

            // Fetch permanent meeting link
            const linkResponse = await fetch(`/api/student/meet-link?student_email=${encodeURIComponent((user as any).email)}`);
            const linkResult = await linkResponse.json();
            if (linkResult.success && linkResult.meetLink) {
              setMeetLink(linkResult.meetLink);
            }
          } else {
            router.push('/courses');
          }
        } catch (error) {
          console.error('Error fetching dashboard data:', error);
        } finally {
          setIsLoading(false);
        }
      }
    };

    fetchData();
  }, [user, router]);

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-slate-600 dark:text-slate-400 font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!enrollmentData || !courseDetails) return null;

  const completedLessons = lessons.filter(lesson => lesson.status === 'completed').length;
  const totalLessons = lessons.length;
  const progress = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;
  const CourseIcon = courseDetails.icon;

  return (
    <AuthGuard>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-12">
        {/* Header Section */}
        <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
          <div className="container mx-auto px-6 py-10">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="flex items-center gap-6">
                <div className={`w-20 h-20 bg-gradient-to-br ${courseDetails.color} rounded-2xl flex items-center justify-center text-white shadow-lg`}>
                  <CourseIcon className="w-10 h-10" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                    Welcome back, {enrollmentData.studentName.split(' ')[0]}!
                  </h1>
                  <p className="text-slate-600 dark:text-slate-400 flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    {courseDetails.name}
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                {meetLink ? (
                  <a
                    href={meetLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
                  >
                    <Video className="w-5 h-5 mr-2" />
                    Join Live Class
                  </a>
                ) : (
                  <button disabled className="inline-flex items-center px-6 py-3 bg-slate-100 text-slate-400 font-semibold rounded-xl cursor-not-allowed">
                    <Video className="w-5 h-5 mr-2" />
                    No Active Class Link
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="container mx-auto px-6 py-8">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left Column - Lessons */}
            <div className="lg:col-span-2 space-y-8">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <List className="w-6 h-6 text-blue-600" />
                  Your Curriculum
                </h2>
              </div>

              <div className="space-y-4">
                {lessons.map((lesson, index) => (
                  <LessonItem key={lesson.id} lesson={lesson} index={index} />
                ))}
              </div>
            </div>

            {/* Right Column - Progress & Stats */}
            <div className="space-y-8">
              <ProgressBar
                progress={progress}
                completedLessons={completedLessons}
                totalLessons={totalLessons}
              />

              {/* Stats Card */}
              <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
                <h3 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center">
                  <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
                  Performance
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl text-center">
                    <div className="text-2xl font-bold text-slate-900 dark:text-white mb-1">
                      {completedLessons * 100}
                    </div>
                    <div className="text-xs text-slate-500 uppercase tracking-wide font-medium">XP POINTS</div>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl text-center">
                    <div className="text-2xl font-bold text-slate-900 dark:text-white mb-1">
                      {completedLessons}
                    </div>
                    <div className="text-xs text-slate-500 uppercase tracking-wide font-medium">BADGES</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
