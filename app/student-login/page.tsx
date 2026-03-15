'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/supabase/auth';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Mail, Lock, ArrowRight, AlertCircle, CheckCircle, Code, BookOpen, Users, Award } from 'lucide-react';
import Link from 'next/link';
import dynamic from 'next/dynamic';

const HeroRobotBackground = dynamic(() => import('@/components/HeroRobotBackground'), {
  ssr: false
});

export default function StudentLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isClient, setIsClient] = useState(false);
  const { signIn, user } = useAuth();
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setMessage('');

    try {
      console.log('Attempting student login with:', email);
      // Use Supabase Auth for student login
      const { user, error } = await signIn(email, password);
      
      console.log('Student login result:', { user: user?.email, error: error?.message });
      
      if (error) {
        console.log('Student login failed with error:', error.message);
        setError(error.message || 'Login failed. Please try again.');
      } else if (user) {
        console.log('Student login successful, redirecting...');
        setMessage('Login successful! Redirecting to student portal...');
        
        // Redirect to student dashboard
        setTimeout(() => {
          router.push('/student');
        }, 1000);
      }
    } catch (error: any) {
      console.error('Student login error:', error);
      setError(error.message || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Set client-side flag to prevent hydration mismatch
  useEffect(() => {
    setIsClient(true);
  }, []);
      
  // If user is already signed in, redirect to student dashboard
  useEffect(() => {
    if (isClient && user) {
      // Use setTimeout to defer navigation until after the current render cycle
      const timeoutId = setTimeout(() => {
        router.push('/student');
      }, 0);

      return () => clearTimeout(timeoutId);
    }
  }, [isClient, user, router]);

  // Show loading while redirecting - only check user state after client-side hydration
  if (isClient && user) {
  return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 relative overflow-hidden">
        <div className="relative min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-slate-600 dark:text-slate-400">Redirecting to student portal...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 relative overflow-hidden flex">
      {/* 3D Premium Background */}
      <HeroRobotBackground />
      
      {/* Soft gradient overlays for perfect text contrast on all pages */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.05)_0%,transparent_50%)]"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(14,165,233,0.05)_0%,transparent_50%)]"></div>
      
      <div className="relative min-h-screen flex w-full max-w-7xl mx-auto z-10">
        {/* Left Side - Enhanced Branding */}
        <div className="hidden lg:flex lg:w-1/2 flex-col justify-center px-12 xl:px-20">
          <div className="max-w-lg">
            {/* Enhanced Logo */}
            <div className="flex items-center gap-4 mb-10">
              <div className="relative">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <Code className="w-8 h-8 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white dark:border-slate-900"></div>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Coasted Code</h1>
                <p className="text-slate-600 dark:text-slate-400 font-medium">Learn. Build. Create.</p>
              </div>
            </div>

            {/* Enhanced Hero Content */}
            <div className="mb-16">
              <h2 className="text-5xl xl:text-6xl font-bold text-slate-900 dark:text-white leading-tight mb-8">
                Welcome back,
                <br />
                <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Student!
                </span>
              </h2>
              <p className="text-xl text-slate-600 dark:text-slate-400 leading-relaxed mb-12">
                Continue your coding journey and unlock new possibilities in the world of technology.
              </p>
            </div>

            {/* Enhanced Features */}
            <div className="space-y-6">
              <div className="flex items-center gap-4 group bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 transition-all hover:bg-white dark:hover:bg-slate-900">
                <div className="w-12 h-12 bg-blue-100 dark:bg-slate-800 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-slate-700 shadow-sm transition-transform group-hover:scale-110">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">Interactive Learning</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">Engage with hands-on coding exercises</p>
                </div>
              </div>
              <div className="flex items-center gap-4 group bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 transition-all hover:bg-white dark:hover:bg-slate-900">
                <div className="w-12 h-12 bg-blue-100 dark:bg-slate-800 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-slate-700 shadow-sm transition-transform group-hover:scale-110">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">Community Support</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">Connect with fellow learners</p>
                </div>
              </div>
              <div className="flex items-center gap-4 group bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 transition-all hover:bg-white dark:hover:bg-slate-900">
                <div className="w-12 h-12 bg-blue-100 dark:bg-slate-800 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-slate-700 shadow-sm transition-transform group-hover:scale-110">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">Track Progress</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">Monitor your achievements</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Enhanced Login Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12 z-10">
          <div className="w-full max-w-md">
            {/* Enhanced Mobile Logo */}
            <div className="lg:hidden flex items-center justify-center gap-3 mb-10">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                <Code className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Coasted Code</h1>
                <p className="text-sm text-slate-600 dark:text-slate-400">Learn. Build. Create.</p>
              </div>
            </div>

            {/* Enhanced Login Card */}
            <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 shadow-xl border border-slate-200 dark:border-slate-800 relative overflow-hidden">
              
              <div className="relative">
                <div className="text-center mb-10">
                  <div className="w-16 h-16 bg-blue-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-6 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-slate-700 shadow-sm">
                    <Lock className="w-8 h-8" />
                  </div>
                  <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-3 tracking-tight">Student Portal</h2>
                  <p className="text-slate-600 dark:text-slate-400 text-lg font-medium">Sign in to continue learning</p>
                </div>

                <form className="space-y-6" onSubmit={handleLogin}>
                  {/* Enhanced Email Field */}
                  <div className="space-y-2">
                    <label htmlFor="email" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                      Email Address
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-slate-400 group-focus-within:text-blue-600 dark:group-focus-within:text-blue-400 transition-colors" />
                      </div>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="block w-full pl-12 pr-4 py-3.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-medium"
                        placeholder="Enter your email"
                      />
                    </div>
                  </div>

                  {/* Enhanced Password Field */}
                  <div className="space-y-2">
                    <label htmlFor="password" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                      Password
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-slate-400 group-focus-within:text-blue-600 dark:group-focus-within:text-blue-400 transition-colors" />
                      </div>
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="block w-full pl-12 pr-14 py-3.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-medium"
                        placeholder="Enter your password"
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-5 w-5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300" />
                        ) : (
                          <Eye className="h-5 w-5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Enhanced Error/Success Messages */}
                  {error && (
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 rounded-xl p-4 flex items-center gap-3">
                      <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
                      <p className="text-red-700 dark:text-red-300 text-sm font-medium">{error}</p>
                    </div>
                  )}

                  {message && (
                    <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800/50 rounded-xl p-4 flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                      <p className="text-green-700 dark:text-green-300 text-sm font-medium">{message}</p>
                    </div>
                  )}

                  {/* Enhanced Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/25 hover:shadow-xl hover:-translate-y-0.5 text-lg"
                    >
                    {isLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                        Signing in...
                      </>
                    ) : (
                      <>
                        Sign In to Student Portal
                        <ArrowRight className="h-6 w-6" />
                      </>
                    )}
                  </button>
                  </div>

                  {/* Enhanced Sign Up Link */}
                  <div className="text-center pt-4">
                    <p className="text-slate-600 dark:text-slate-400 text-base font-medium">
                      Don't have an account?{' '}
                      <Link 
                        href="/enroll" 
                        className="font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors hover:underline"
                      >
                        Enroll now
                      </Link>
                    </p>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
