import { Metadata } from 'next'
import { generateMetadata as generateSEOMetadata } from '@/lib/seo'
import Link from 'next/link'
import { ArrowRight, Brain, Code, Cpu, Users, Award, Globe, BookOpen } from 'lucide-react'

export const metadata: Metadata = generateSEOMetadata({
  title: 'AI School Ghana - First AI School for Kids in Ghana | Coasted Code',
  description: 'Ghana\'s first and leading AI school for kids aged 6-17. Learn artificial intelligence, machine learning, and coding at Coasted Code - the premier AI education center in Ghana.',
  keywords: [
    'AI school Ghana',
    'first AI school Ghana',
    'AI school for kids Ghana',
    'artificial intelligence school Ghana',
    'AI education Ghana',
    'AI school Accra',
    'AI school Kumasi',
    'machine learning for kids Ghana',
    'AI classes Ghana',
    'artificial intelligence education Ghana'
  ],
  url: '/ai-school-ghana'
})

export default function AISchoolGhanaPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 text-blue-800 text-sm font-medium mb-6">
              <Brain className="w-4 h-4 mr-2" />
              Ghana's First AI School for Kids
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              AI School Ghana
              <span className="block text-blue-600">Leading the Future</span>
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Welcome to Ghana's premier AI school for kids aged 6-17. At Coasted Code, we're pioneering artificial intelligence education in Ghana, preparing the next generation for a tech-driven future.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                href="/enroll" 
                className="inline-flex items-center px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
              >
                Enroll Your Child Today
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
              <Link 
                href="/courses" 
                className="inline-flex items-center px-8 py-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
              >
                Explore AI Courses
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Our AI School */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose Ghana's First AI School?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We're not just teaching coding - we're building the future of Ghana through artificial intelligence education.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Brain className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">AI-First Curriculum</h3>
              <p className="text-gray-600">Our curriculum is designed around artificial intelligence, machine learning, and modern tech skills from day one.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Expert Instructors</h3>
              <p className="text-gray-600">Learn from Ghana's top AI and tech professionals who are passionate about nurturing young minds.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Globe className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Global Standards</h3>
              <p className="text-gray-600">Our programs meet international standards while being tailored for Ghana's educational landscape.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Code className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Hands-On Learning</h3>
              <p className="text-gray-600">Build real AI projects, create apps, and develop solutions that solve real-world problems.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Certified Programs</h3>
              <p className="text-gray-600">Earn recognized certificates that open doors to universities and tech careers worldwide.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-8 h-8 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Age-Appropriate Learning</h3>
              <p className="text-gray-600">Specialized programs for different age groups: 6-9, 10-13, and 14-17 years old.</p>
            </div>
          </div>
        </div>
      </section>

      {/* AI Programs */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Our AI Education Programs
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              From basic AI concepts to advanced machine learning, we have programs for every age and skill level.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-8 shadow-lg">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-6">
                <Cpu className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Ages 6-9: AI Basics</h3>
              <p className="text-gray-600 mb-6">
                Introduction to artificial intelligence through fun, interactive projects. Learn how AI works in everyday life.
              </p>
              <ul className="space-y-2 text-gray-600 mb-6">
                <li>• Understanding AI concepts</li>
                <li>• Creative coding with AI</li>
                <li>• Building simple AI projects</li>
                <li>• Problem-solving with technology</li>
              </ul>
              <Link href="/courses/6-9" className="text-blue-600 font-semibold hover:text-blue-700">
                Learn More →
              </Link>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-6">
                <Brain className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Ages 10-13: AI Development</h3>
              <p className="text-gray-600 mb-6">
                Dive deeper into AI programming, machine learning basics, and building intelligent applications.
              </p>
              <ul className="space-y-2 text-gray-600 mb-6">
                <li>• Python programming for AI</li>
                <li>• Machine learning fundamentals</li>
                <li>• Building AI-powered apps</li>
                <li>• Data analysis and visualization</li>
              </ul>
              <Link href="/courses/10-13" className="text-blue-600 font-semibold hover:text-blue-700">
                Learn More →
              </Link>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-6">
                <Code className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Ages 14-17: Advanced AI</h3>
              <p className="text-gray-600 mb-6">
                Master advanced AI concepts, deep learning, and prepare for careers in artificial intelligence.
              </p>
              <ul className="space-y-2 text-gray-600 mb-6">
                <li>• Deep learning and neural networks</li>
                <li>• AI ethics and responsible AI</li>
                <li>• Building production AI systems</li>
                <li>• Career preparation in AI</li>
              </ul>
              <Link href="/courses/14-17" className="text-blue-600 font-semibold hover:text-blue-700">
                Learn More →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to Join Ghana's First AI School?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Give your child the advantage of learning artificial intelligence from Ghana's leading experts. 
            Enroll today and be part of the AI revolution.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/enroll" 
              className="inline-flex items-center px-8 py-4 bg-white text-blue-600 rounded-lg hover:bg-gray-100 transition-colors font-semibold"
            >
              Enroll Now
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
            <Link 
              href="/contact" 
              className="inline-flex items-center px-8 py-4 border border-blue-300 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
