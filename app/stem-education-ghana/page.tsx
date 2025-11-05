import { Metadata } from 'next'
import { generateMetadata as generateSEOMetadata } from '@/lib/seo'
import Link from 'next/link'
import { ArrowRight, Microscope, Calculator, Atom, Cpu, Users, Award, Globe, BookOpen, Zap, Target } from 'lucide-react'

export const metadata: Metadata = generateSEOMetadata({
  title: 'STEM Education Ghana - Best STEM School for Kids | Coasted Code',
  description: 'Ghana\'s premier STEM education school for kids aged 6-17. Learn Science, Technology, Engineering, and Mathematics through hands-on projects at Coasted Code - the leading STEM school in Ghana.',
  keywords: [
    'STEM education Ghana',
    'STEM school Ghana',
    'STEM for kids Ghana',
    'science technology engineering math Ghana',
    'STEM classes Ghana',
    'STEM school Accra',
    'science education Ghana',
    'technology education Ghana',
    'engineering for kids Ghana',
    'mathematics education Ghana',
    'best STEM school Ghana',
    'top STEM education Ghana',
    'STEM curriculum Ghana',
    'STEM programs Ghana'
  ],
  url: '/stem-education-ghana'
})

export default function STEMEducationGhanaPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-purple-100 text-purple-800 text-sm font-medium mb-6">
              <Atom className="w-4 h-4 mr-2" />
              Ghana's Leading STEM Education School
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              STEM Education Ghana
              <span className="block text-purple-600">Science • Technology • Engineering • Math</span>
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Discover Ghana's premier STEM education school for kids aged 6-17. Learn Science, Technology, Engineering, and Mathematics through hands-on projects, experiments, and real-world applications.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                href="/enroll" 
                className="inline-flex items-center px-8 py-4 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold"
              >
                Start STEM Learning
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
              <Link 
                href="/courses" 
                className="inline-flex items-center px-8 py-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
              >
                Explore STEM Programs
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* What is STEM */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              What is STEM Education?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              STEM stands for Science, Technology, Engineering, and Mathematics - the four pillars of modern innovation and problem-solving.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Microscope className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Science</h3>
              <p className="text-gray-600">Explore biology, chemistry, physics, and environmental science through hands-on experiments and discovery.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Cpu className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Technology</h3>
              <p className="text-gray-600">Learn programming, robotics, AI, and digital tools that shape our modern world.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Engineering</h3>
              <p className="text-gray-600">Design, build, and test solutions to real-world problems using engineering principles.</p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calculator className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Mathematics</h3>
              <p className="text-gray-600">Master mathematical concepts through practical applications and problem-solving challenges.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Our STEM School */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose Ghana's Best STEM School?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We're not just teaching subjects - we're building the next generation of Ghana's scientists, engineers, and innovators.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-8 shadow-lg">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-6">
                <BookOpen className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Integrated Learning</h3>
              <p className="text-gray-600">Learn how Science, Technology, Engineering, and Math work together to solve real-world problems.</p>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-6">
                <Target className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Project-Based Learning</h3>
              <p className="text-gray-600">Work on hands-on projects that make learning fun and help you understand complex concepts.</p>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-6">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Expert Instructors</h3>
              <p className="text-gray-600">Learn from qualified teachers and industry professionals who are passionate about STEM education.</p>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-6">
                <Globe className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Global Standards</h3>
              <p className="text-gray-600">Our curriculum meets international STEM education standards while being relevant to Ghana's context.</p>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-6">
                <Award className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Competition Ready</h3>
              <p className="text-gray-600">Prepare for STEM competitions and showcase your skills on national and international stages.</p>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-6">
                <Atom className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Future-Ready Skills</h3>
              <p className="text-gray-600">Develop critical thinking, creativity, and problem-solving skills essential for future careers.</p>
            </div>
          </div>
        </div>
      </section>

      {/* STEM Programs by Age */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Age-Appropriate STEM Programs
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Tailored STEM education for every age group, from basic exploration to advanced applications.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-8">
              <div className="w-12 h-12 bg-red-600 rounded-lg flex items-center justify-center mb-6">
                <Microscope className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Ages 6-9: STEM Discovery</h3>
              <p className="text-gray-600 mb-6">
                Explore the wonders of science, technology, engineering, and math through fun, hands-on activities and experiments.
              </p>
              <ul className="space-y-2 text-gray-600 mb-6">
                <li>• Fun science experiments</li>
                <li>• Basic coding and robotics</li>
                <li>• Simple engineering projects</li>
                <li>• Math through games and puzzles</li>
              </ul>
              <Link href="/courses/6-9" className="text-red-600 font-semibold hover:text-red-700">
                Learn More →
              </Link>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-8">
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mb-6">
                <Cpu className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Ages 10-13: STEM Exploration</h3>
              <p className="text-gray-600 mb-6">
                Dive deeper into STEM subjects with more complex projects, experiments, and problem-solving challenges.
              </p>
              <ul className="space-y-2 text-gray-600 mb-6">
                <li>• Advanced science experiments</li>
                <li>• Programming and robotics</li>
                <li>• Engineering design challenges</li>
                <li>• Applied mathematics</li>
              </ul>
              <Link href="/courses/10-13" className="text-blue-600 font-semibold hover:text-blue-700">
                Learn More →
              </Link>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-8">
              <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center mb-6">
                <Atom className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Ages 14-17: STEM Innovation</h3>
              <p className="text-gray-600 mb-6">
                Master advanced STEM concepts and prepare for careers in science, technology, engineering, and mathematics.
              </p>
              <ul className="space-y-2 text-gray-600 mb-6">
                <li>• Advanced science research</li>
                <li>• Professional programming</li>
                <li>• Engineering design projects</li>
                <li>• Advanced mathematics</li>
              </ul>
              <Link href="/courses/14-17" className="text-purple-600 font-semibold hover:text-purple-700">
                Learn More →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* STEM Applications in Ghana */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              STEM Applications in Ghana
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Learn how STEM is solving real-world problems and driving innovation in Ghana and across Africa.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-8 shadow-lg">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Microscope className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Agricultural Innovation</h3>
              <p className="text-gray-600 mb-4">
                Use science and technology to improve farming practices, increase crop yields, and ensure food security in Ghana.
              </p>
              <ul className="space-y-1 text-gray-600 text-sm">
                <li>• Soil analysis and improvement</li>
                <li>• Weather monitoring systems</li>
                <li>• Automated irrigation systems</li>
                <li>• Crop disease detection</li>
              </ul>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Cpu className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Healthcare Technology</h3>
              <p className="text-gray-600 mb-4">
                Develop technology solutions to improve healthcare access and quality across Ghana's communities.
              </p>
              <ul className="space-y-1 text-gray-600 text-sm">
                <li>• Telemedicine platforms</li>
                <li>• Health monitoring devices</li>
                <li>• Medical data analysis</li>
                <li>• Disease prevention systems</li>
              </ul>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Zap className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Renewable Energy</h3>
              <p className="text-gray-600 mb-4">
                Engineer sustainable energy solutions to power Ghana's future with clean, renewable energy sources.
              </p>
              <ul className="space-y-1 text-gray-600 text-sm">
                <li>• Solar power systems</li>
                <li>• Wind energy projects</li>
                <li>• Energy storage solutions</li>
                <li>• Smart grid technology</li>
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
              Student STEM Achievements
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              See how our students are making a difference in Ghana's STEM landscape and beyond.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-8">
              <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Award className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Science Fair Winner</h3>
              <p className="text-gray-600 mb-4">
                "I won the national science fair with my project on water purification using local materials. STEM education at Coasted Code helped me think like a scientist."
              </p>
              <p className="text-sm text-gray-500">- Akosua, Age 14</p>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-8">
              <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Globe className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">International Recognition</h3>
              <p className="text-gray-600 mb-4">
                "My engineering project on sustainable housing was featured in an international STEM journal. The skills I learned here opened doors to universities worldwide."
              </p>
              <p className="text-sm text-gray-500">- Kwame, Age 16</p>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-8">
              <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Target className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Innovation Award</h3>
              <p className="text-gray-600 mb-4">
                "I developed a mobile app that helps farmers identify crop diseases. It's now being used in rural communities and won several innovation awards."
              </p>
              <p className="text-sm text-gray-500">- Ama, Age 15</p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 bg-purple-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Start Your STEM Journey Today
          </h2>
          <p className="text-xl text-purple-100 mb-8">
            Join Ghana's premier STEM education school and give your child the skills to become the next generation of scientists, engineers, and innovators. 
            The future belongs to those who understand STEM!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/enroll" 
              className="inline-flex items-center px-8 py-4 bg-white text-purple-600 rounded-lg hover:bg-gray-100 transition-colors font-semibold"
            >
              Enroll Now
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
            <Link 
              href="/contact" 
              className="inline-flex items-center px-8 py-4 border border-purple-300 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
