'use client';
import { useSearchParams } from 'next/navigation';
import { Suspense, useMemo, useState } from 'react';
import {
  Gift,
  Clock,
  Users,
  Award,
  CheckCircle,
  Shield,
  ArrowLeft
} from 'lucide-react';
import Link from 'next/link';
import MultiStepEnrollmentForm from '@/components/MultiStepEnrollmentForm';
import { COURSES } from '@/app/(data)/courses';

function EnrollContent() {
  const sp = useSearchParams();
  const defaultAge = sp.get('age') ?? '10-13';
  const selectedCourse = useMemo(() => COURSES.find(c => c.id === defaultAge), [defaultAge]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-20 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-100 dark:bg-blue-900/20 rounded-full blur-3xl opacity-50 pointer-events-none -z-10 -translate-y-1/2 translate-x-1/3"></div>
      <div className="absolute top-[40%] left-0 w-[400px] h-[400px] bg-blue-100 dark:bg-blue-900/10 rounded-full blur-3xl opacity-50 pointer-events-none -z-10 -translate-x-1/2"></div>

      {/* Header */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <Link
              href="/courses"
              className="flex items-center gap-2 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors font-medium border border-transparent hover:border-blue-100 dark:hover:border-blue-900/50 bg-transparent hover:bg-blue-50 dark:hover:bg-blue-900/20 px-3 py-1.5 rounded-lg"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back</span>
            </Link>
            <div className="text-center flex-1">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Complete Enrollment</h1>
            </div>
            <div className="w-[72px]"></div> {/* Spacer for perfect centering */}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid lg:grid-cols-[1.3fr_0.9fr] gap-10 xl:gap-16 items-start">

          {/* Multi-Step Form */}
          <div className="w-full">
            <MultiStepEnrollmentForm />
          </div>

          {/* Contextual Info Sidebar (What You'll Learn & Included) */}
          <div className="space-y-6 lg:sticky lg:top-28">

            {/* What's Included */}
            <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
                  <Gift className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                What's Included
              </h3>

              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-green-50 dark:bg-green-900/30 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 border border-green-100 dark:border-green-800">
                    <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white mb-1">Robotics Starter Kit</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">Delivered within 5-7 business days directly to your home.</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/30 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 border border-blue-100 dark:border-blue-800">
                    <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white mb-1">Weekly Live Classes</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">Interactive online sessions guided by expert instructors.</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/30 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 border border-blue-100 dark:border-blue-800">
                    <Award className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white mb-1">Full Curriculum Access</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">24/7 unlimited access to all lessons and project files.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* What You'll Learn */}
            {selectedCourse && (
              <div className="bg-slate-900 dark:bg-slate-800 rounded-[2rem] p-8 shadow-xl text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 rounded-full blur-2xl -mr-10 -mt-10"></div>

                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold">
                      Curriculum Peek
                    </h3>
                  </div>

                  <div className="space-y-4">
                    {selectedCourse.content.slice(0, 5).map((topic, i) => (
                      <div key={i} className="flex items-start gap-3 text-sm text-blue-100">
                        <CheckCircle className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{topic}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8 pt-6 border-t border-slate-700">
                    <div className="flex items-center gap-2 text-sm text-slate-400 justify-center">
                      <Shield className="w-4 h-4" />
                      <span>30-Day Money Back Guarantee</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

export default function EnrollPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading enrollment form...</div>}>
      <EnrollContent />
    </Suspense>
  );
}
