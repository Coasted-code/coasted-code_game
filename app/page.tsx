"use client";

import { useState, useEffect, Suspense } from "react";
import { motion, useScroll, useTransform } from 'framer-motion';
import dynamic from 'next/dynamic';

// Lazy load heavy components
const HomePageSections = dynamic(() => import('@/components/HomePageSections'), {
  loading: () => <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>,
  ssr: false
});

// Loading component for better UX
function LoadingSpinner() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-slate-600 dark:text-slate-400">Loading amazing content...</p>
      </div>
    </div>
  );
}

export default function Home() {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 1000], [0, -200]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Subtle Background Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>

      {/* Subtle Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-50/50 via-blue-50/30 to-slate-50/50 dark:from-slate-950/50 dark:via-blue-900/10 dark:to-slate-950/50 pointer-events-none"></div>

      <div className="relative">
        <Suspense fallback={<LoadingSpinner />}>
          <HomePageSections />
        </Suspense>
      </div>
    </div>
  );
}
