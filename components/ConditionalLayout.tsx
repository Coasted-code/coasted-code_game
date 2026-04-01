'use client';
import { usePathname } from 'next/navigation';
import { useState, lazy, Suspense } from 'react';
import Navbar from '@/components/Navbar';
import dynamic from 'next/dynamic';

const Global3DBackground = dynamic(() => import('@/components/Global3DBackground'), {
  ssr: false
});

// Lazy load WhatsAppButton for better performance
const WhatsAppButton = lazy(() => import('@/components/WhatsAppButton'));

interface ConditionalLayoutProps {
  children: React.ReactNode;
}

export default function ConditionalLayout({ children }: ConditionalLayoutProps) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/login';
  const isStudentPortal = pathname.startsWith('/student');
  const isInstructorPortal = pathname.startsWith('/instructor');
  const isLeadInstructorPortal = pathname.startsWith('/lead-instructor');
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);

  if (isLoginPage || isStudentPortal || isInstructorPortal || isLeadInstructorPortal) {
    return (
      <>
        <Global3DBackground />
        {children}
        {/* WhatsApp Button - Available on all pages */}
        <Suspense fallback={null}>
          <WhatsAppButton />
        </Suspense>
      </>
    );
  }

  return (
    <>
      {/* Global 3D Premium Background for all marketing pages */}
      <Global3DBackground />

      {/* Global chrome */}
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-blue-600 focus:px-3 focus:py-2 focus:text-white">Skip to content</a>
      <Navbar />

      {/* Page transition wrapper — pages manage their own padding */}
      <main id="main" className="marketing-main relative w-full overflow-x-hidden">
        {children}
      </main>

      {/* WhatsApp Button - Available on all pages */}
      <Suspense fallback={null}>
        <WhatsAppButton />
      </Suspense>
    </>
  );
}
