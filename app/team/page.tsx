'use client'

import Section from '@/components/Section'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Github, Linkedin, Mail, ArrowRight, Star, Heart, Target, Lightbulb } from 'lucide-react'
import Link from 'next/link'

const teamMembers = [
  {
    name: 'Frederick Kwame Minta',
    role: 'Senior Robotics Lead Instructor',
    image: '/team/images/Fred.png',
    bio: 'Computer Engineer and Researcher with 4+ years teaching experience. Passionate about making coding accessible to young minds.',
    expertise: ['Python', 'AI/ML', 'Robotics', 'Curriculum Design'],
    education: 'BSc Computer Science & Engineering, UMaT',
    linkedin: 'https://www.linkedin.com/in/minta-frederick-kwame/',
    github: 'https://github.com/Kwame-Minta2021',
    email: 'frederickminta@gmail.com'
  },
  {
    name: 'Ellen Adwoa Nyini',
    role: 'Programs Manager & Talent Recruiter',
    image: '/team/images/Ellen.png',
    bio: 'Computer Science & Engineering graduate with expertise in Arduino, Raspberry Pi, and hands-on robotics projects.',
    expertise: ['Quality Assurance', 'Project Management', 'Machine Learning'],
    education: 'BSc Computer Science & Engineering, UMaT',
    linkedin: 'https://www.linkedin.com/in/ellen-adwoa-nyini-38a372214',
    github: '#',
    email: 'ellennyini@gmail.com'
  },
  {
    name: 'Esther Ilori-Folarin',
    role: 'Cybersecurity Specialist',
    image: '/team/images/Esther.png',
    bio: 'Cybersecurity specialist and child online safety advocate, ensuring the digital environment remains secure and productive.',
    expertise: ['Online Safety', 'Cybersecurity', 'Child Protection'],
    education: 'BSc Computer Science, Academic City University',
    linkedin: 'https://www.linkedin.com/in/esther-ilori-folarin/',
    github: '#',
    email: 'estherifeoluwa091@gmail.com'
  },
  {
    name: 'Kennedy Akogo',
    role: 'AI & Machine Learning Instructor',
    image: '/team/images/Kenn.png',
    bio: 'AI & Machine Learning Instructor who excels at making complex technical concepts simple, engaging, and fun.',
    expertise: ['Artificial Intelligence', 'Machine Learning', 'Python'],
    education: 'BSc Computer Science, UMaT',
    linkedin: 'http://www.linkedin.com/in/kennedy-akogo-348429227',
    github: '#',
    email: 'akogokennedy@gmail.com'
  },
  {
    name: 'Linda Essilfie',
    role: 'Student Mentor & Courses Coordinator',
    image: '/team/images/Linda.png',
    bio: 'Education specialist focused on student engagement and emotional health. Ensures every child thrives in our programs.',
    expertise: ['Student Support', 'Parent Communication', 'Safeguarding'],
    education: 'BSc Biomedical Engineering, Academic City University',
    linkedin: 'https://www.linkedin.com/in/linda-essilfie/',
    github: '#',
    email: 'Linda.Essilfie@acity.edu.gh'
  },
  {
    name: 'Albert Essilfie',
    role: 'Operations & Partnership Relations',
    image: '/team/images/Albert.jpg',
    bio: 'Systems Engineer with a passion for building robust partnerships with schools and organizations across Ghana.',
    expertise: ['Operations Management', 'Business Strategy', 'Outreach'],
    education: 'MSc Systems Engineering, GWU (USA)',
    linkedin: 'https://www.linkedin.com/in/albert-essilfie-054237080l/',
    github: '#',
    email: 'albertessilfie71@gmail.com'
  }
]

export default function TeamPage() {
  return (
    <main className="bg-slate-50 dark:bg-slate-950 min-h-screen pb-20">
      {/* Hero Section */}
      <div className="relative pt-20 pb-20 px-6 overflow-hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-blue-100 dark:bg-blue-900/20 rounded-full blur-3xl opacity-50 -z-10"></div>
        <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] bg-blue-100 dark:bg-blue-900/10 rounded-full blur-3xl opacity-50 -z-10"></div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-800 text-blue-600 dark:text-blue-400 text-sm font-semibold mb-6 shadow-sm">
              <Star className="w-4 h-4" />
              <span>Dedicated Experts</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-6 leading-tight">
              The People Behind <br className="hidden sm:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-600">Coasted Code</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
              Passionate educators, engineers, and innovators dedicated to inspiring the next generation of tech leaders in Ghana.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="#openings" className="px-8 py-4 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all">
                Join Our Team
              </Link>
              <Link href="/contact" className="px-8 py-4 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 font-bold hover:bg-slate-50 dark:hover:bg-slate-700 shadow-sm transition-all">
                Partner With Us
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Mission Statement */}
      <div className="max-w-5xl mx-auto px-6 py-20">
        <div className="bg-slate-900 dark:bg-slate-800 rounded-[2.5rem] p-10 md:p-16 text-center shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -ml-20 -mb-20"></div>

          <div className="relative z-10">
            <h2 className="text-3xl font-extrabold text-white mb-6">Our Mission</h2>
            <p className="text-lg md:text-xl text-blue-100 leading-relaxed max-w-3xl mx-auto">
              To democratize access to quality STEM education in Ghana, empowering young minds aged 6-17 with the skills,
              confidence, and creativity to become the innovators and problem-solvers of tomorrow. We prioritize
              hands-on, gamified AI learning for kids, ensuring every child can explore, create, and build with technology.
            </p>
          </div>
        </div>
      </div>

      {/* Team Members Grid */}
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {teamMembers.map((member, index) => (
            <motion.div
              key={member.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 p-8 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col h-full"
            >
              {/* Profile Image */}
              <div className="mb-6 flex justify-center">
                <div className="w-32 h-32 relative rounded-full overflow-hidden border-4 border-slate-50 dark:border-slate-800 shadow-lg bg-slate-100 dark:bg-slate-800">
                  <Image
                    src={member.image}
                    alt={member.name}
                    className="object-cover"
                    fill
                    sizes="128px"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = '/team/images/Fred.png';
                    }}
                  />
                </div>
              </div>

              {/* Member Info */}
              <div className="text-center mb-6 flex-grow">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">
                  {member.name}
                </h3>
                <p className="text-sm font-bold text-blue-600 dark:text-blue-400 mb-4 uppercase tracking-wider">
                  {member.role}
                </p>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm">
                  {member.bio}
                </p>
              </div>

              {/* Tags & Extras */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-6">
                <div className="flex flex-wrap justify-center gap-2 mb-4">
                  {member.expertise.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold rounded-md border border-slate-200 dark:border-slate-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                <p className="text-xs text-center text-slate-500 dark:text-slate-500 mb-6 font-medium">
                  {member.education}
                </p>

                {/* Socials */}
                <div className="flex justify-center gap-4">
                  <a href={`mailto:${member.email}`} className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                    <span className="sr-only">Email</span>
                    <Mail className="w-5 h-5" />
                  </a>
                  <a href={member.linkedin} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-blue-700 dark:hover:text-blue-500 transition-colors">
                    <span className="sr-only">LinkedIn</span>
                    <Linkedin className="w-5 h-5" />
                  </a>
                  {member.github !== '#' && (
                    <a href={member.github} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
                      <span className="sr-only">GitHub</span>
                      <Github className="w-5 h-5" />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Values Section */}
      <div className="max-w-7xl mx-auto px-6 py-20 border-t border-slate-200 dark:border-slate-800 mt-10">
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Our Core Values</h2>
          <p className="text-slate-600 dark:text-slate-400 text-lg">The principles that guide our teaching and operations every single day.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Target, title: 'Excellence', desc: 'Highest quality in everything we do, from curriculum design to student support.', color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
            { icon: Heart, title: 'Inclusivity', desc: 'Every child deserves access to quality STEM education, regardless of background.', color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
            { icon: Lightbulb, title: 'Innovation', desc: 'We continuously evolve our teaching methods to enhance the learning process.', color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
            { icon: Star, title: 'Passion', desc: 'Our profound love for technology drives us to inspire the next generation.', color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' }
          ].map((v) => (
            <div key={v.title} className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
              <div className={`w-12 h-12 mx-auto rounded-xl ${v.bg} flex items-center justify-center mb-4`}>
                <v.icon className={`w-6 h-6 ${v.color}`} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{v.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
