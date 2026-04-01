import { Metadata } from 'next'
import { COURSES } from '../(data)/courses';
import Link from 'next/link';
import { CheckCircle, Star, Users, Clock, Award, Sparkles, ShieldCheck, Play, ArrowRight, BookOpen } from 'lucide-react';
import { generateMetadata as generateSEOMetadata, generateStructuredData } from '@/lib/seo';

export const metadata: Metadata = generateSEOMetadata({
  title: 'Coding & Robotics Programs | Coasted Code Academy',
  description: 'Premium coding, AI and robotics programs for kids and teens. Age-appropriate curriculum designed by industry experts.',
  url: '/courses'
})

export default function CoursesPage() {
  const courseStructuredData = COURSES.map(course => generateStructuredData({
    type: 'Course',
    data: {
      name: course.title,
      description: course.title,
      ageGroup: course.id,
      skills: course.content.slice(0, 5),
      duration: '3 months',
      price: course.oneTime
    }
  }))

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(courseStructuredData),
        }}
      />

      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-20">

        {/* Pricing Banner - Sleek top bar */}
        <div className="bg-blue-600 text-white text-sm font-medium py-3 px-4 text-center">
          <div className="flex items-center justify-center gap-3">
            <Sparkles className="w-4 h-4 text-blue-200" />
            <span><strong className="text-white">Now Enrolling!</strong> ₵650-₵800 enrollment + ₵200-₵299/month. Limited spots available.</span>
          </div>
        </div>

        {/* Hero Section */}
        <div className="relative pt-16 pb-20 px-6 overflow-hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-blue-100 dark:bg-blue-900/20 rounded-full blur-3xl opacity-50 -z-10"></div>

          <div className="max-w-4xl mx-auto text-center relative z-10">
            <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-6 leading-tight">
              Programs Built for <br className="hidden sm:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-600">Future Innovators</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
              Carefully structured, age-appropriate learning tracks designed to take students from curious beginners to confident creators.
            </p>

            <div className="flex flex-wrap justify-center gap-6 text-sm font-medium text-slate-700 dark:text-slate-300">
              <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>Hands-on Robotics Kit</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700">
                <Users className="w-4 h-4 text-blue-500" />
                <span>Small Batch Sizes</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700">
                <ShieldCheck className="w-4 h-4 text-blue-500" />
                <span>Industry Certification</span>
              </div>
            </div>
          </div>
        </div>

        {/* Courses Section */}
        <div className="max-w-7xl mx-auto px-6 py-20">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Choose Your Child's Age Group</h2>
            <p className="text-slate-500 dark:text-slate-400">Curriculum specifically customized for their cognitive development stage.</p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {COURSES.map((course, index) => {
              const isPopular = index === 1;
              const accentColor = index === 0 ? 'blue' : index === 1 ? 'blue' : 'blue';

              return (
                <div
                  key={course.id}
                  className={`relative flex flex-col bg-white dark:bg-slate-900 rounded-[2rem] border transition-all duration-300 ${isPopular
                    ? 'border-blue-200 dark:border-blue-800 shadow-xl shadow-blue-100/50 dark:shadow-blue-900/20 md:-translate-y-4'
                    : 'border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg hover:-translate-y-1'
                    }`}
                >


                  {/* Header */}
                  <div className="p-8 pb-6 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex gap-4 items-center justify-between mb-2">
                      <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                        {course.title.split('·')[0].trim()}
                      </h3>
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-${accentColor}-50 dark:bg-slate-800 border border-${accentColor}-100 dark:border-slate-700 text-${accentColor}-600 dark:text-${accentColor}-400 shrink-0`}>
                        {index === 0 ? <Star className="w-6 h-6" /> : index === 1 ? <BookOpen className="w-6 h-6" /> : <Award className="w-6 h-6" />}
                      </div>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">
                      {course.title.split('·')[1]?.trim() || "Ages 6-18"}
                    </p>
                  </div>

                  {/* Pricing Box */}
                  <div className="px-8 py-6 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="text-3xl font-extrabold text-slate-900 dark:text-white">₵{course.monthly}</span>
                      <span className="text-slate-500 dark:text-slate-400 text-sm font-medium">/ month</span>
                    </div>
                    <div className="text-sm text-slate-600 dark:text-slate-300 mb-2">
                      + ₵{course.oneTime} one-time enrollment fee
                    </div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30 px-2.5 py-1 rounded-md">
                      <CheckCircle className="w-3.5 h-3.5" />
                      30-day trial & satisfaction guarantee
                    </div>
                  </div>

                  {/* Features */}
                  <div className="p-8 flex-grow">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4">Curriculum Highlights</h4>
                    <ul className="space-y-3 mb-8">
                      {course.content.slice(0, 5).map((item, idx) => (
                        <li key={idx} className="flex gap-3 text-slate-600 dark:text-slate-400 text-sm">
                          <CheckCircle className={`w-5 h-5 shrink-0 text-${accentColor}-500`} />
                          <span className="leading-relaxed">{item}</span>
                        </li>
                      ))}
                    </ul>

                    <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4">Included Perks</h4>
                    <ul className="space-y-3">
                      {course.benefits.slice(0, 3).map((benefit, idx) => (
                        <li key={idx} className="flex gap-3 text-slate-600 dark:text-slate-400 text-sm">
                          <div className="w-5 h-5 shrink-0 flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 mt-0.5">
                            <CheckCircle className="w-3 h-3 text-slate-700 dark:text-slate-300" />
                          </div>
                          <span className="leading-relaxed">{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* CTA */}
                  <div className="p-8 pt-0 mt-auto">
                    <Link
                      href={`/enroll?age=${course.id}`}
                      className={`w-full py-4 rounded-xl flex items-center justify-center gap-2 font-bold transition-all duration-300 ${isPopular
                        ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-xl hover:-translate-y-0.5'
                        : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 shadow-sm hover:shadow-md'
                        }`}
                    >
                      <span>Enroll Now</span>
                      <ArrowRight className="w-4.5 h-4.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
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
    </>
  );
}
