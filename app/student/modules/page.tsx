'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/supabase/auth';
import {
  BookOpen,
  Play,
  Clock,
  Users,
  Star,
  CheckCircle,
  Lock,
  Search,
  Filter,
  Brain,
  Cpu,
  Lightbulb,
  ChevronRight,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';

interface Module {
  id: string;
  title: string;
  description: string;
  instructor: string;
  level: string;
  category: string;
  totalDuration: string;
  rating: number;
  totalTopics: number;
  completedTopics: number;
  progress: number;
  isEnrolled: boolean;
  isCompleted: boolean;
}

export default function ModulesPage() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [instructorModules, setInstructorModules] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [enrolledCourse, setEnrolledCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [studentAgeGroup, setStudentAgeGroup] = useState<string>('');

  // Fetch student data, age group, and courses
  useEffect(() => {
    const fetchInitialData = async () => {
      if (!user?.email) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        // 1. Fetch student age group (optional — used only for filtering)
        const ageGroupRes = await fetch(`/api/student/meet-link?student_email=${encodeURIComponent(user.email)}`);
        const ageGroupData = await ageGroupRes.json();
        const detectedAgeGroup = ageGroupData.success ? ageGroupData.ageGroup : null;

        if (detectedAgeGroup) {
          setStudentAgeGroup(detectedAgeGroup);
        }

        // 2. Always fetch published courses — filter by age group if available, otherwise show all
        const coursesUrl = detectedAgeGroup
          ? `/api/student/courses?age_group=${encodeURIComponent(detectedAgeGroup)}`
          : `/api/student/courses`;
        const coursesRes = await fetch(coursesUrl);
        const coursesData = await coursesRes.json();
        if (coursesData.success) {
          setCourses(coursesData.courses || []);
        }

        // 3. Fetch modules (optional — for deeper navigation within enrolled courses)
        const modulesRes = await fetch(`/api/student/modules?student_email=${encodeURIComponent(user.email)}`);
        const modulesData = await modulesRes.json();
        if (modulesData.success) {
          setInstructorModules(modulesData.modules || []);
        }

        // 4. Fetch currently enrolled course for "Continue" button
        const enrolledRes = await fetch(`/api/student/enrolled-courses?email=${encodeURIComponent(user.email)}`);
        const enrolledData = await enrolledRes.json();
        if (enrolledData.success) {
          setEnrolledCourse(enrolledData.data.course);
        }

      } catch (err: any) {
        console.error('Error fetching student data:', err);
        setError('Failed to load courses. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, [user?.email]);

  // Modules will be populated from database when student enrolls
  const modules: Module[] = [];

  // Combine hardcoded modules with instructor modules
  const allModules = [
    ...modules,
    ...instructorModules.map(instructorModule => ({
      id: instructorModule.id,
      title: instructorModule.title,
      description: instructorModule.description,
      instructor: instructorModule.courses?.instructor || 'Instructor',
      level: instructorModule.age_group || 'All Ages',
      category: instructorModule.courses?.category || 'Programming',
      totalDuration: `${instructorModule.estimated_duration || 60} minutes`,
      rating: 4.5,
      totalTopics: instructorModule.course_lessons?.length || 0,
      completedTopics: 0,
      progress: 0,
      isEnrolled: false,
      isCompleted: false,
      lessons: instructorModule.course_lessons || []
    }))
  ];

  const filteredModules = allModules.filter(module => {
    const matchesSearch = module.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      module.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || module.category === selectedCategory;
    const matchesLevel = selectedLevel === 'all' || module.level === selectedLevel;
    return matchesSearch && matchesCategory && matchesLevel;
  });

  const categories = ['all', ...Array.from(new Set(allModules.map(m => m.category)))];
  const levels = ['all', ...Array.from(new Set(allModules.map(m => m.level)))];

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'AI & Machine Learning': return <Brain className="h-5 w-5" />;
      case 'Robotics': return <Cpu className="h-5 w-5" />;
      case 'Problem Solving': return <Lightbulb className="h-5 w-5" />;
      default: return <BookOpen className="h-5 w-5" />;
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Beginner': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'Intermediate': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'Advanced': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-12 translate-x-12"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h1 className="text-4xl font-black tracking-tight mb-3">My Learning Journey</h1>
            <p className="text-blue-50 text-lg opacity-90">
              Pick up where you left off or start something new. Your future in code starts here.
            </p>
            {studentAgeGroup && (
              <div className="mt-6 flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full w-fit border border-white/20">
                <Star className="w-4 h-4 text-yellow-300 fill-yellow-300" />
                <span className="text-sm font-bold uppercase tracking-wider">
                  Recommended for Age Group: {studentAgeGroup}
                </span>
              </div>
            )}
          </div>
          <div className="hidden lg:block">
            <div className="w-32 h-32 bg-white/10 backdrop-blur-2xl rounded-2xl flex items-center justify-center border border-white/20">
              <BookOpen className="w-16 h-16 text-white opacity-40" />
            </div>
          </div>
        </div>
      </div>

      {/* Primary Enrolled Course */}
      {enrolledCourse && (
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-700 p-8">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-8 flex items-center gap-3">
            <div className="w-2 h-8 bg-blue-600 rounded-full"></div>
            Continue Learning
          </h2>

          <div className="group relative bg-slate-50 dark:bg-slate-900/50 rounded-3xl p-8 border border-slate-200 dark:border-slate-700 transition-all hover:shadow-2xl hover:-translate-y-1 overflow-hidden">
            <div className="flex flex-col lg:flex-row gap-8 relative z-10">
              <div className="w-full lg:w-72 h-44 rounded-2xl overflow-hidden bg-slate-200 dark:bg-slate-800 flex-shrink-0 shadow-inner">
                {enrolledCourse.course_image ? (
                  <img src={enrolledCourse.course_image} alt={enrolledCourse.title} className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900">
                    <BookOpen className="w-16 h-16 text-slate-400 opacity-50" />
                  </div>
                )}
              </div>
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400 text-[10px] font-black rounded-full uppercase tracking-widest border border-blue-200 dark:border-blue-800">
                      {enrolledCourse.category || 'Programming'}
                    </span>
                    <span className="text-xs font-bold text-slate-400">• {instructorModules.length} Modules</span>
                  </div>
                  <h3 className="text-3xl font-black text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors mb-3">
                    {enrolledCourse.title}
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400 text-base leading-relaxed line-clamp-2">
                    {enrolledCourse.description}
                  </p>
                </div>

                <div className="mt-8 flex flex-col sm:flex-row items-center gap-6">
                  <Link
                    href={`/student/courses/${enrolledCourse.id}`}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-black px-10 py-4 rounded-2xl transition-all shadow-lg hover:shadow-blue-500/25 group/btn"
                  >
                    Resuming Lesson <ChevronRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Courses Feed */}
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3">
            <div className="w-2 h-8 bg-cyan-500 rounded-full"></div>
            Explore Courses
          </h2>
          <div className="flex items-center gap-4">
            {/* Filters can go here if needed later */}
          </div>
        </div>

        {error ? (
          <div className="bg-red-50 dark:bg-red-900/20 border-2 border-dashed border-red-200 dark:border-red-800 rounded-3xl p-12 text-center">
            <p className="text-red-700 dark:text-red-300 font-bold">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-6 py-2 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        ) : courses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {courses
              .filter(course => !enrolledCourse || course.id !== enrolledCourse.id)
              .map((course) => (
                <div key={course.id} className="group flex flex-col h-full bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                  <div className="h-48 relative overflow-hidden bg-slate-100 dark:bg-slate-900 shadow-inner">
                    {course.courseImage ? (
                      <img src={course.courseImage} alt={course.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-slate-800 dark:to-slate-900">
                        <BookOpen className="w-12 h-12 text-slate-300" />
                      </div>
                    )}
                    <div className="absolute top-4 left-4">
                      <span className="px-3 py-1 bg-white/90 dark:bg-slate-900/90 backdrop-blur text-xs font-black rounded-full uppercase tracking-widest border border-slate-200 dark:border-slate-700">
                        {course.category}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xl font-black text-slate-900 dark:text-white mb-3 line-clamp-1 group-hover:text-blue-600 transition-colors">
                        {course.title}
                      </h3>
                      <p className="text-slate-500 dark:text-slate-400 text-sm line-clamp-2 leading-relaxed mb-6">
                        {course.description}
                      </p>
                    </div>

                    <div className="space-y-6">
                      <div className="flex items-center justify-between pt-6 border-t border-slate-50 dark:border-slate-700/50">
                        <div className="flex items-center gap-4">
                          <div className="flex flex-col">
                            <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Duration</span>
                            <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{course.durationWeeks} Weeks</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="flex flex-col">
                            <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Age Group</span>
                            <span className="text-sm font-bold text-blue-600 dark:text-blue-400">{course.ageGroup}</span>
                          </div>
                        </div>
                      </div>

                      <Link
                        href={`/student/courses/${course.id}`}
                        className="w-full inline-flex items-center justify-center gap-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black px-6 py-4 rounded-2xl transition-all hover:scale-[1.02] shadow-lg active:scale-95"
                      >
                        Start Course <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <div className="bg-slate-50 dark:bg-slate-900/50 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-3xl p-16 text-center">
            <div className="w-24 h-24 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center mb-8 mx-auto shadow-sm">
              <BookOpen className="w-12 h-12 text-slate-300" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3">No Courses Available</h3>
            <p className="text-slate-500 dark:text-slate-400 text-lg max-w-md mx-auto leading-relaxed">
              We'll notify you as soon as new courses are available for your age group!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

