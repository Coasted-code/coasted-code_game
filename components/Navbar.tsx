'use client'
import Link from 'next/link'
import { useState, useEffect, lazy, Suspense } from 'react'
import { usePathname } from 'next/navigation'
import Logo from './Logo'
import { Menu, X } from 'lucide-react'

// Lazy load ThemeToggle for better performance
const ThemeToggle = lazy(() => import('./ThemeToggle'))

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isClient, setIsClient] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()

  const studentLoginHref = '/student-login'

  useEffect(() => {
    setIsClient(true)
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen)
  }

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false)
  }

  const isActive = (path: string) => {
    if (!isClient || !pathname) return false
    if (path === '/') return pathname === '/'
    return pathname.startsWith(path)
  }

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Courses', path: '/courses' },
    { name: 'Maths Challenge', path: '/math-challenge' },
    { name: 'For Schools', path: '/schools' },
    { name: 'Team', path: '/team' },
    { name: 'Contact', path: '/contact' }
  ]

  return (
    <header className={`sticky top-4 z-50 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 transition-all duration-500 ease-out ${scrolled ? 'translate-y-0' : 'translate-y-2'
      }`}>
      <div className={`relative flex h-16 sm:h-20 items-center justify-between px-4 sm:px-6 rounded-2xl sm:rounded-3xl border transition-all duration-500 ease-out ${scrolled
          ? 'bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-slate-200/50 dark:border-slate-800/50 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)]'
          : 'bg-white/40 dark:bg-slate-900/40 backdrop-blur-md border-transparent shadow-none'
        }`}>

        {/* Logo */}
        <Link
          href="/"
          aria-label="Coasted Code Home"
          className="flex items-center gap-2 transition-transform duration-300 hover:scale-105 flex-shrink-0 relative z-10"
          onClick={closeMobileMenu}
        >
          <Logo className="h-8 sm:h-10 w-auto drop-shadow-sm" />
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center justify-center flex-1 mx-8 relative z-10">
          <div className="flex items-center gap-1.5 p-1.5 bg-slate-50/50 dark:bg-slate-800/50 backdrop-blur-md rounded-2xl border border-slate-200/50 dark:border-slate-700/50">
            {navLinks.map((link) => {
              const active = isActive(link.path)
              return (
                <Link
                  key={link.path}
                  href={link.path}
                  className={`relative rounded-xl px-4 py-2 text-sm font-medium transition-all duration-300 whitespace-nowrap overflow-hidden group ${active
                      ? 'text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-white'
                    }`}
                >
                  {active && (
                    <span className="absolute inset-0 bg-blue-600 dark:bg-blue-500 rounded-xl shadow-md -z-10 transition-all duration-300" />
                  )}
                  {link.name}
                  {!active && (
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-blue-600/50 dark:bg-blue-400/50 transition-all duration-300 group-hover:w-1/2" />
                  )}
                </Link>
              )
            })}
          </div>
        </nav>

        {/* Right Side Actions */}
        <div className="flex items-center gap-3 sm:gap-4 relative z-10">
          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-3">
            <Link
              key="student-login-desktop"
              href={studentLoginHref}
              className="rounded-xl px-4 py-2 text-sm font-medium transition-all duration-300 hover:-translate-y-0.5 text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400 whitespace-nowrap"
            >
              Student Login
            </Link>
            <Link
              href="/courses"
              className="group relative inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-all overflow-hidden bg-gradient-to-br from-blue-600 to-blue-600 hover:from-blue-500 hover:to-blue-500 shadow-lg hover:shadow-xl hover:-translate-y-0.5 whitespace-nowrap border border-blue-500/20"
            >
              <span className="relative z-10 transition-transform duration-300 group-hover:scale-105">Browse Courses</span>
              <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full"></div>
            </Link>
          </div>

          <Suspense fallback={<div className="w-9 h-9 sm:w-10 sm:h-10" />}>
            <div className="bg-slate-50/50 dark:bg-slate-800/50 backdrop-blur-md rounded-xl p-1 border border-slate-200/50 dark:border-slate-700/50">
              <ThemeToggle />
            </div>
          </Suspense>

          {/* Mobile menu button */}
          <button
            onClick={toggleMobileMenu}
            className="lg:hidden p-2.5 rounded-xl bg-slate-50/50 dark:bg-slate-800/50 backdrop-blur-md border border-slate-200/50 dark:border-slate-700/50 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            aria-label="Toggle mobile menu"
          >
            {isClient && isMobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isClient && (
        <div
          className={`lg:hidden overflow-hidden transition-all duration-500 ease-out ${isMobileMenuOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
            }`}
        >
          <div className="px-4 py-4 space-y-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-3xl mt-4 border border-slate-200/50 dark:border-slate-800/50 shadow-2xl">
            {navLinks.map((link) => {
              const active = isActive(link.path)
              return (
                <Link
                  key={link.path}
                  href={link.path}
                  className={`block rounded-2xl px-5 py-3.5 text-base font-medium transition-all duration-300 ${active
                      ? 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400'
                      : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/50'
                    }`}
                  onClick={closeMobileMenu}
                >
                  {link.name}
                </Link>
              )
            })}

            {/* Mobile Actions */}
            <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-3">
              <Link
                key="student-login-mobile"
                href={studentLoginHref}
                className="w-full text-center rounded-2xl px-5 py-3.5 text-base font-medium transition-all duration-300 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                onClick={closeMobileMenu}
              >
                Student Login
              </Link>
              <Link
                href="/courses"
                className="w-full text-center rounded-2xl px-5 py-3.5 text-base font-medium transition-all duration-300 bg-gradient-to-r from-blue-600 to-blue-600 text-white hover:from-blue-700 hover:to-blue-700 shadow-lg shadow-blue-500/20"
                onClick={closeMobileMenu}
              >
                Browse Courses
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
