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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-blue-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center">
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
    <div className="min-h-screen bg-transparent">
      <div className="relative">
        <Suspense fallback={<LoadingSpinner />}>
          <HomePageSections />
        </Suspense>
      </div>
    </div>
  );
}
