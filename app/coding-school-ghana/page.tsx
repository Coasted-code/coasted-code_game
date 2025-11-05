import { Metadata } from 'next'
import { generateMetadata as generateSEOMetadata } from '@/lib/seo'
import Link from 'next/link'
import { ArrowRight, Code, Laptop, Smartphone, Gamepad2, Users, Award, Globe, BookOpen } from 'lucide-react'

export const metadata: Metadata = generateSEOMetadata({
  title: 'Coding School Ghana - Best Programming School for Kids | Coasted Code',
  description: 'Ghana\'s premier coding school for kids aged 6-17. Learn programming, web development, mobile apps, and game development at Coasted Code - the best coding school in Ghana.',
  keywords: [
    'coding school Ghana',
    'programming school Ghana',
    'coding for kids Ghana',
    'programming for kids Ghana',
    'coding classes Ghana',
    'programming classes Ghana',
    'coding bootcamp Ghana',
    'coding school Accra',
    'coding school Kumasi',
    'best coding school Ghana',
    'top programming school Ghana',
    'web development for kids Ghana',
    'mobile app development kids Ghana',
    'game development kids Ghana'
  ],
  url: '/coding-school-ghana'
})

export default function CodingSchoolGhanaPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-green-100 text-green-800 text-sm font-medium mb-6">
              <Code className="w-4 h-4 mr-2" />
              Ghana's Leading Coding School for Kids
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Coding School Ghana
              <span className="block text-green-600">Building Future Developers</span>
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Join Ghana's premier coding school for kids aged 6-17. Learn programming, web development, mobile apps, and game development from expert instructors in a fun, interactive environment.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                href="/enroll" 
                className="inline-flex items-center px-8 py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
              >
                Start Coding Today
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
              <Link 
                href="/courses" 
                className="inline-flex items-center px-8 py-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
              >
                View All Courses
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Our Coding School */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose Ghana's Best Coding School?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We're not just teaching code - we're building the next generation of Ghana's tech leaders.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Code className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Real Programming Languages</h3>
              <p className="text-gray-600">Learn Python, JavaScript, HTML/CSS, and more - the same languages used by professional developers worldwide.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Laptop className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Web Development</h3>
              <p className="text-gray-600">Build websites, web applications, and learn full-stack development from frontend to backend.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Smartphone className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Mobile App Development</h3>
              <p className="text-gray-600">Create mobile apps for iOS and Android using modern development frameworks and tools.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Gamepad2 className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Game Development</h3>
              <p className="text-gray-600">Design and build your own video games using industry-standard game development tools.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Expert Instructors</h3>
              <p className="text-gray-600">Learn from experienced developers and tech professionals who are passionate about teaching.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Industry Recognition</h3>
              <p className="text-gray-600">Earn certificates that are recognized by universities and tech companies worldwide.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Programming Languages & Technologies */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Learn Industry-Standard Technologies
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Master the programming languages and tools used by professional developers around the world.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-lg text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Code className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Python</h3>
              <p className="text-gray-600 text-sm">Beginner-friendly language perfect for AI, web development, and automation.</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg text-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Laptop className="w-6 h-6 text-yellow-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">JavaScript</h3>
              <p className="text-gray-600 text-sm">The language of the web - essential for modern web development.</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg text-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Smartphone className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">React Native</h3>
              <p className="text-gray-600 text-sm">Build mobile apps for both iOS and Android with one codebase.</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Gamepad2 className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Unity</h3>
              <p className="text-gray-600 text-sm">Create amazing games and interactive experiences with Unity game engine.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Age-Specific Programs */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Age-Appropriate Coding Programs
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Tailored coding education for every age group, from creative coding to professional development.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-8">
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mb-6">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Ages 6-9: Creative Coding</h3>
              <p className="text-gray-600 mb-6">
                Start with visual programming and creative projects that make coding fun and engaging for young minds.
              </p>
              <ul className="space-y-2 text-gray-600 mb-6">
                <li>• Scratch programming</li>
                <li>• Creative storytelling with code</li>
                <li>• Basic game development</li>
                <li>• Problem-solving skills</li>
              </ul>
              <Link href="/courses/6-9" className="text-blue-600 font-semibold hover:text-blue-700">
                Learn More →
              </Link>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-8">
              <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center mb-6">
                <Code className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Ages 10-13: Web Development</h3>
              <p className="text-gray-600 mb-6">
                Learn real programming languages and build websites, web apps, and interactive projects.
              </p>
              <ul className="space-y-2 text-gray-600 mb-6">
                <li>• HTML, CSS, JavaScript</li>
                <li>• Python programming</li>
                <li>• Web development projects</li>
                <li>• Database basics</li>
              </ul>
              <Link href="/courses/10-13" className="text-green-600 font-semibold hover:text-green-700">
                Learn More →
              </Link>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-8">
              <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center mb-6">
                <Laptop className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Ages 14-17: Full-Stack Development</h3>
              <p className="text-gray-600 mb-6">
                Master professional development skills and prepare for careers in software engineering.
              </p>
              <ul className="space-y-2 text-gray-600 mb-6">
                <li>• Full-stack web development</li>
                <li>• Mobile app development</li>
                <li>• Software engineering principles</li>
                <li>• Career preparation</li>
              </ul>
              <Link href="/courses/14-17" className="text-purple-600 font-semibold hover:text-purple-700">
                Learn More →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Success Stories */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Student Success Stories
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              See how our students are making a difference in Ghana's tech ecosystem.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-8 shadow-lg">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Award className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Mobile App Developer</h3>
              <p className="text-gray-600 mb-4">
                "At 16, I built my first mobile app that helps farmers in Ghana track their crops. Coasted Code gave me the skills to turn my ideas into reality."
              </p>
              <p className="text-sm text-gray-500">- Sarah, Age 16</p>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Globe className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Web Developer</h3>
              <p className="text-gray-600 mb-4">
                "I created a website for my school's science club and won a national competition. The coding skills I learned here opened so many doors."
              </p>
              <p className="text-sm text-gray-500">- Kwame, Age 14</p>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Gamepad2 className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Game Developer</h3>
              <p className="text-gray-600 mb-4">
                "I always loved playing games, but now I create them! My game about Ghana's history has been downloaded over 1000 times."
              </p>
              <p className="text-sm text-gray-500">- Ama, Age 15</p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 bg-green-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Start Your Coding Journey Today
          </h2>
          <p className="text-xl text-green-100 mb-8">
            Join hundreds of students who are already building the future with code. 
            Enroll in Ghana's premier coding school and give your child the skills they need to succeed.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/enroll" 
              className="inline-flex items-center px-8 py-4 bg-white text-green-600 rounded-lg hover:bg-gray-100 transition-colors font-semibold"
            >
              Enroll Now
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
            <Link 
              href="/contact" 
              className="inline-flex items-center px-8 py-4 border border-green-300 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
