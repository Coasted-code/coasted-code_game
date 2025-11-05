import { Metadata } from 'next'
import { generateMetadata as generateSEOMetadata } from '@/lib/seo'
import Link from 'next/link'
import { ArrowRight, Code, Laptop, Smartphone, Gamepad2, Users, Award, Globe, BookOpen, Zap, Target, Brain } from 'lucide-react'

export const metadata: Metadata = generateSEOMetadata({
  title: 'Programming for Kids Ghana - Best Coding Classes for Children | Coasted Code',
  description: 'Ghana\'s premier programming school for kids aged 6-17. Learn coding, web development, mobile apps, and game development at Coasted Code - the best programming classes for kids in Ghana.',
  keywords: [
    'programming for kids Ghana',
    'coding for kids Ghana',
    'programming classes Ghana',
    'coding classes Ghana',
    'programming for children Ghana',
    'coding for children Ghana',
    'kids programming Ghana',
    'children coding Ghana',
    'programming school kids Ghana',
    'coding school kids Ghana',
    'best programming for kids Ghana',
    'top coding classes kids Ghana',
    'programming curriculum kids Ghana',
    'coding education kids Ghana'
  ],
  url: '/programming-for-kids-ghana'
})

export default function ProgrammingForKidsGhanaPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-indigo-100 text-indigo-800 text-sm font-medium mb-6">
              <Code className="w-4 h-4 mr-2" />
              Ghana's Best Programming Classes for Kids
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Programming for Kids Ghana
              <span className="block text-indigo-600">Coding Made Fun & Easy</span>
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Discover Ghana's premier programming school for kids aged 6-17. Learn coding, web development, mobile apps, and game development through fun, interactive classes designed specifically for children.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                href="/enroll" 
                className="inline-flex items-center px-8 py-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-semibold"
              >
                Start Programming Today
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
              <Link 
                href="/courses" 
                className="inline-flex items-center px-8 py-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
              >
                View All Programs
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Why Programming for Kids */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Should Kids Learn Programming?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Programming is the language of the future. Give your child the skills they need to succeed in a digital world.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Brain className="w-8 h-8 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Critical Thinking</h3>
              <p className="text-gray-600">Programming teaches kids to think logically, break down problems, and find creative solutions.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Future-Ready Skills</h3>
              <p className="text-gray-600">Prepare your child for careers in technology, which are growing faster than any other field.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Problem Solving</h3>
              <p className="text-gray-600">Learn to approach challenges systematically and develop persistence in finding solutions.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Collaboration</h3>
              <p className="text-gray-600">Work in teams to build projects, share ideas, and learn from peers in a supportive environment.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Creativity</h3>
              <p className="text-gray-600">Express creativity through code, building games, apps, and digital art projects.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Globe className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Global Opportunities</h3>
              <p className="text-gray-600">Programming skills open doors to opportunities worldwide, from remote work to international careers.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Programming Languages for Kids */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Programming Languages Kids Learn
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              From visual programming to professional languages, we teach the right tools for every age and skill level.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-lg text-center">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Code className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Scratch</h3>
              <p className="text-gray-600 text-sm">Visual programming language perfect for beginners aged 6-9. Learn coding concepts through drag-and-drop blocks.</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Laptop className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Python</h3>
              <p className="text-gray-600 text-sm">Beginner-friendly text-based language perfect for ages 10+. Used by professionals worldwide.</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg text-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Smartphone className="w-6 h-6 text-yellow-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">JavaScript</h3>
              <p className="text-gray-600 text-sm">The language of the web. Learn to build interactive websites and web applications.</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg text-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Gamepad2 className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">C# / Unity</h3>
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
              Programming Programs by Age
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Age-appropriate programming education that grows with your child's abilities and interests.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-8">
              <div className="w-12 h-12 bg-orange-600 rounded-lg flex items-center justify-center mb-6">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Ages 6-9: Creative Coding</h3>
              <p className="text-gray-600 mb-6">
                Start with visual programming and creative projects that make coding fun and engaging for young minds.
              </p>
              <ul className="space-y-2 text-gray-600 mb-6">
                <li>• Scratch programming</li>
                <li>• Creative storytelling with code</li>
                <li>• Simple game development</li>
                <li>• Digital art and animation</li>
                <li>• Basic problem-solving</li>
              </ul>
              <Link href="/courses/6-9" className="text-orange-600 font-semibold hover:text-orange-700">
                Learn More →
              </Link>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-8">
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mb-6">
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
                <li>• Mobile app development</li>
              </ul>
              <Link href="/courses/10-13" className="text-blue-600 font-semibold hover:text-blue-700">
                Learn More →
              </Link>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-8">
              <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center mb-6">
                <Laptop className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Ages 14-17: Professional Development</h3>
              <p className="text-gray-600 mb-6">
                Master professional programming skills and prepare for careers in software development.
              </p>
              <ul className="space-y-2 text-gray-600 mb-6">
                <li>• Full-stack web development</li>
                <li>• Advanced programming languages</li>
                <li>• Software engineering principles</li>
                <li>• Career preparation</li>
                <li>• Portfolio development</li>
              </ul>
              <Link href="/courses/14-17" className="text-purple-600 font-semibold hover:text-purple-700">
                Learn More →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* What Kids Can Build */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              What Kids Can Build
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              From simple games to complex applications, see what your child can create with programming skills.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-8 shadow-lg">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Gamepad2 className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Games & Animations</h3>
              <p className="text-gray-600 mb-4">
                Create interactive games, animations, and digital stories that bring ideas to life.
              </p>
              <ul className="space-y-1 text-gray-600 text-sm">
                <li>• Platform games</li>
                <li>• Puzzle games</li>
                <li>• Interactive stories</li>
                <li>• Digital animations</li>
              </ul>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Laptop className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Websites & Apps</h3>
              <p className="text-gray-600 mb-4">
                Build websites, web applications, and mobile apps that solve real-world problems.
              </p>
              <ul className="space-y-1 text-gray-600 text-sm">
                <li>• Personal websites</li>
                <li>• School project websites</li>
                <li>• Mobile applications</li>
                <li>• Web-based tools</li>
              </ul>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Zap className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Automation & Tools</h3>
              <p className="text-gray-600 mb-4">
                Create programs that automate tasks and build useful tools for everyday life.
              </p>
              <ul className="space-y-1 text-gray-600 text-sm">
                <li>• Homework helpers</li>
                <li>• Study organizers</li>
                <li>• Calculator programs</li>
                <li>• Data analysis tools</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Success Stories */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Student Programming Success Stories
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              See how our students are using programming skills to make a difference in Ghana and beyond.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-8">
              <div className="w-16 h-16 bg-orange-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Award className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Young Game Developer</h3>
              <p className="text-gray-600 mb-4">
                "At 12, I created my first mobile game about Ghana's history. It has over 500 downloads and taught me that programming can be both fun and educational."
              </p>
              <p className="text-sm text-gray-500">- Kofi, Age 12</p>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-8">
              <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Globe className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Web Developer</h3>
              <p className="text-gray-600 mb-4">
                "I built a website for my school's science club and won a national competition. The programming skills I learned here opened so many doors for me."
              </p>
              <p className="text-sm text-gray-500">- Ama, Age 14</p>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-8">
              <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Target className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">App Developer</h3>
              <p className="text-gray-600 mb-4">
                "I created a mobile app that helps students organize their study schedules. It's being used by students across Ghana and has won several innovation awards."
              </p>
              <p className="text-sm text-gray-500">- Sarah, Age 16</p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 bg-indigo-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Start Your Child's Programming Journey Today
          </h2>
          <p className="text-xl text-indigo-100 mb-8">
            Give your child the gift of programming skills that will last a lifetime. 
            Join Ghana's premier programming school for kids and watch them build amazing things!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/enroll" 
              className="inline-flex items-center px-8 py-4 bg-white text-indigo-600 rounded-lg hover:bg-gray-100 transition-colors font-semibold"
            >
              Enroll Now
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
            <Link 
              href="/contact" 
              className="inline-flex items-center px-8 py-4 border border-indigo-300 text-white rounded-lg hover:bg-indigo-700 transition-colors font-semibold"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
