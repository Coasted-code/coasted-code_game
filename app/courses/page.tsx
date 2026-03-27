import { Metadata } from 'next'
import Link from 'next/link'
import { Clock, Star, ArrowRight, Brain, Code2, Cpu } from 'lucide-react'
import DynamicAllCourses from '@/components/DynamicAllCourses'
import { generateMetadata as generateSEOMetadata } from '@/lib/seo'

export const metadata: Metadata = generateSEOMetadata({
  title: 'Coding & Robotics Programs | Coasted Code Academy',
  description: 'Premium coding, AI and robotics programs for kids and teens. Age-appropriate curriculum designed by industry experts.',
  url: '/courses'
})

export default function CoursesPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-20">

      {/* Hero Section */}
      <div className="relative pt-16 pb-20 px-6 overflow-hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-blue-100 dark:bg-blue-900/20 rounded-full blur-3xl opacity-50 -z-10"></div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-6 leading-tight">
            Three Domains. <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-500">Endless Possibilities.</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Every course we teach falls within one of three core domains — giving students a clear path from beginner to builder.
          </p>

          <div className="flex flex-wrap justify-center gap-4 text-sm font-semibold">
            <div className="flex items-center gap-2 bg-violet-50 dark:bg-violet-900/30 border border-violet-200 dark:border-violet-800 px-5 py-2.5 rounded-full text-violet-700 dark:text-violet-300">
              <Brain className="w-4 h-4" />
              AI
            </div>
            <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 px-5 py-2.5 rounded-full text-blue-700 dark:text-blue-300">
              <Code2 className="w-4 h-4" />
              Programming
            </div>
            <div className="flex items-center gap-2 bg-orange-50 dark:bg-orange-900/30 border border-orange-200 dark:border-orange-800 px-5 py-2.5 rounded-full text-orange-700 dark:text-orange-300">
              <Cpu className="w-4 h-4" />
              Robotics
            </div>
          </div>
        </div>
      </div>

      {/* Courses Section */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-3">Our Course Domains</h2>
          <p className="text-slate-500 dark:text-slate-400">Courses are grouped by domain. Each one is created and maintained by a Coasted Code instructor.</p>
        </div>

        <DynamicAllCourses />
      </div>

      {/* Global CTA Section */}
      <div className="max-w-5xl mx-auto px-6 mt-10">
        <div className="bg-slate-900 dark:bg-slate-800 rounded-[2.5rem] p-12 overflow-hidden relative shadow-2xl flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-600/30 rounded-full blur-3xl -mr-20 -mt-20"></div>

          <div className="relative z-10 max-w-lg">
            <h3 className="text-3xl font-extrabold text-white mb-4">Still have questions?</h3>
            <p className="text-blue-100 text-lg leading-relaxed mb-8">
              Not sure which track is right for your child? Our academic advisors are here to help you make the best choice.
            </p>
            <div className="flex gap-6 text-sm text-blue-200 font-medium">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-400" />
                Fast response
              </div>
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-blue-400" />
                Expert guidance
              </div>
            </div>
          </div>

          <div className="relative z-10 shrink-0">
            <Link href="/contact" className="px-8 py-4 bg-white text-slate-900 font-bold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all flex items-center gap-2">
              <span>Contact an Advisor</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
