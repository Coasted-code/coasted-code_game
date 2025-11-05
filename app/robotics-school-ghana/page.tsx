import { Metadata } from 'next'
import { generateMetadata as generateSEOMetadata } from '@/lib/seo'
import Link from 'next/link'
import { ArrowRight, Bot, Cpu, Zap, Users, Award, Globe, BookOpen, Wrench, Target } from 'lucide-react'

export const metadata: Metadata = generateSEOMetadata({
  title: 'Robotics School Ghana - Best Robotics Education for Kids | Coasted Code',
  description: 'Ghana\'s premier robotics school for kids aged 6-17. Learn robotics, engineering, programming, and automation at Coasted Code - the leading robotics education center in Ghana.',
  keywords: [
    'robotics school Ghana',
    'robotics for kids Ghana',
    'robotics classes Ghana',
    'robotics education Ghana',
    'robotics school Accra',
    'engineering for kids Ghana',
    'automation for kids Ghana',
    'STEM robotics Ghana',
    'robot programming Ghana',
    'best robotics school Ghana',
    'top robotics education Ghana',
    'LEGO robotics Ghana',
    'Arduino robotics Ghana',
    'robotics competition Ghana'
  ],
  url: '/robotics-school-ghana'
})

export default function RoboticsSchoolGhanaPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-orange-100 text-orange-800 text-sm font-medium mb-6">
              <Bot className="w-4 h-4 mr-2" />
              Ghana's Leading Robotics School for Kids
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Robotics School Ghana
              <span className="block text-orange-600">Building Future Engineers</span>
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Discover Ghana's premier robotics school for kids aged 6-17. Learn robotics, engineering, programming, and automation through hands-on projects and real-world applications.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                href="/enroll" 
                className="inline-flex items-center px-8 py-4 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-semibold"
              >
                Start Building Robots
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
              <Link 
                href="/courses" 
                className="inline-flex items-center px-8 py-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
              >
                Explore Robotics Courses
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Our Robotics School */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose Ghana's Best Robotics School?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We're not just teaching robotics - we're building the next generation of Ghana's engineers and innovators.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Bot className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Hands-On Robotics</h3>
              <p className="text-gray-600">Build, program, and control real robots using industry-standard hardware and software.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Cpu className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Programming & Coding</h3>
              <p className="text-gray-600">Learn to program robots using Python, C++, and visual programming languages.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Wrench className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Engineering Principles</h3>
              <p className="text-gray-600">Understand mechanical engineering, electronics, and automation fundamentals.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Problem Solving</h3>
              <p className="text-gray-600">Develop critical thinking and problem-solving skills through robotics challenges.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Team Collaboration</h3>
              <p className="text-gray-600">Work in teams to design, build, and program robots for competitions and projects.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Competition Ready</h3>
              <p className="text-gray-600">Prepare for robotics competitions and showcase your skills on national and international stages.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Robotics Technologies */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Learn Industry-Standard Robotics Technologies
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Master the tools and technologies used by professional robotics engineers worldwide.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-lg text-center">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Bot className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">LEGO Mindstorms</h3>
              <p className="text-gray-600 text-sm">Build and program robots using LEGO's advanced robotics platform.</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Cpu className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Arduino</h3>
              <p className="text-gray-600 text-sm">Learn electronics and programming with Arduino microcontrollers.</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg text-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Zap className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Raspberry Pi</h3>
              <p className="text-gray-600 text-sm">Build advanced robots with Raspberry Pi single-board computers.</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Target className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">3D Printing</h3>
              <p className="text-gray-600 text-sm">Design and 3D print custom robot parts and components.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Age-Specific Programs */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Age-Appropriate Robotics Programs
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Tailored robotics education for every age group, from basic building to advanced engineering.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-8">
              <div className="w-12 h-12 bg-orange-600 rounded-lg flex items-center justify-center mb-6">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Ages 6-9: Robot Building Basics</h3>
              <p className="text-gray-600 mb-6">
                Start with basic robot building using LEGO and simple programming concepts that make robotics fun and accessible.
              </p>
              <ul className="space-y-2 text-gray-600 mb-6">
                <li>• LEGO robot building</li>
                <li>• Basic programming concepts</li>
                <li>• Simple sensors and motors</li>
                <li>• Creative robot design</li>
              </ul>
              <Link href="/courses/6-9" className="text-orange-600 font-semibold hover:text-orange-700">
                Learn More →
              </Link>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-8">
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mb-6">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Ages 10-13: Programming & Control</h3>
              <p className="text-gray-600 mb-6">
                Learn to program robots using visual and text-based programming languages, and understand robotics engineering.
              </p>
              <ul className="space-y-2 text-gray-600 mb-6">
                <li>• Advanced LEGO programming</li>
                <li>• Arduino robotics</li>
                <li>• Sensor integration</li>
                <li>• Robot competitions</li>
              </ul>
              <Link href="/courses/10-13" className="text-blue-600 font-semibold hover:text-blue-700">
                Learn More →
              </Link>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-8">
              <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center mb-6">
                <Cpu className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Ages 14-17: Advanced Engineering</h3>
              <p className="text-gray-600 mb-6">
                Master advanced robotics engineering, automation, and prepare for careers in robotics and engineering.
              </p>
              <ul className="space-y-2 text-gray-600 mb-6">
                <li>• Raspberry Pi robotics</li>
                <li>• Advanced programming</li>
                <li>• 3D printing and design</li>
                <li>• Professional robotics</li>
              </ul>
              <Link href="/courses/14-17" className="text-purple-600 font-semibold hover:text-purple-700">
                Learn More →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Robotics Applications */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Real-World Robotics Applications
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Learn how robotics is transforming industries and solving real-world problems in Ghana and beyond.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-8 shadow-lg">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Zap className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Agricultural Robotics</h3>
              <p className="text-gray-600 mb-4">
                Build robots that help farmers in Ghana with planting, monitoring crops, and automated farming solutions.
              </p>
              <ul className="space-y-1 text-gray-600 text-sm">
                <li>• Automated planting systems</li>
                <li>• Crop monitoring robots</li>
                <li>• Soil analysis automation</li>
              </ul>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Bot className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Healthcare Robotics</h3>
              <p className="text-gray-600 mb-4">
                Develop robots that assist in healthcare, from patient care to medical device automation.
              </p>
              <ul className="space-y-1 text-gray-600 text-sm">
                <li>• Patient assistance robots</li>
                <li>• Medical device automation</li>
                <li>• Telemedicine solutions</li>
              </ul>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Globe className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Environmental Monitoring</h3>
              <p className="text-gray-600 mb-4">
                Create robots that monitor environmental conditions and help protect Ghana's natural resources.
              </p>
              <ul className="space-y-1 text-gray-600 text-sm">
                <li>• Air quality monitoring</li>
                <li>• Water quality assessment</li>
                <li>• Wildlife protection systems</li>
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
              Student Robotics Achievements
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              See how our students are making a difference in Ghana's robotics and engineering landscape.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-8">
              <div className="w-16 h-16 bg-orange-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Award className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">National Competition Winner</h3>
              <p className="text-gray-600 mb-4">
                "Our team won first place in the Ghana Robotics Competition with our automated farming robot. Coasted Code gave us the skills to compete at the highest level."
              </p>
              <p className="text-sm text-gray-500">- Team Alpha, Ages 14-16</p>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-8">
              <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Bot className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Innovation Award</h3>
              <p className="text-gray-600 mb-4">
                "I built a robot that helps sort recyclable materials. It's now being used in my community and has won several innovation awards."
              </p>
              <p className="text-sm text-gray-500">- Kofi, Age 15</p>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-8">
              <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Globe className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">International Recognition</h3>
              <p className="text-gray-600 mb-4">
                "Our environmental monitoring robot was featured in an international robotics journal. The skills I learned here opened doors I never imagined."
              </p>
              <p className="text-sm text-gray-500">- Ama, Age 17</p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 bg-orange-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Start Building the Future Today
          </h2>
          <p className="text-xl text-orange-100 mb-8">
            Join Ghana's premier robotics school and give your child the skills to become the next generation of engineers and innovators. 
            The future is robotic - be part of it!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/enroll" 
              className="inline-flex items-center px-8 py-4 bg-white text-orange-600 rounded-lg hover:bg-gray-100 transition-colors font-semibold"
            >
              Enroll Now
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
            <Link 
              href="/contact" 
              className="inline-flex items-center px-8 py-4 border border-orange-300 text-white rounded-lg hover:bg-orange-700 transition-colors font-semibold"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
