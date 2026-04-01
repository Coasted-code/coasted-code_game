'use client';

import { motion } from 'framer-motion';
import {
  Code, Bot, Brain, Users, Shield, Award, Play, ArrowRight,
  Star, Trophy, MessageCircle, MapPin, Target, Sparkles, CheckCircle,
  BookOpen, Globe, GraduationCap
} from 'lucide-react';
import Link from 'next/link';
import dynamic from 'next/dynamic';



// Professional data
const heroFeatures = [
  {
    icon: Brain,
    title: "AI & Machine Learning",
    description: "Build real AI models and understand the technology shaping our future.",
    color: "from-blue-100 to-blue-50 text-blue-600 border-blue-200"
  },
  {
    icon: Bot,
    title: "Robotics Engineering",
    description: "Hands-on experience designing and programming smart robots.",
    color: "from-blue-100 to-blue-50 text-blue-600 border-blue-200"
  },
  {
    icon: Code,
    title: "Software Development",
    description: "Master Python, web development, and competitive programming.",
    color: "from-blue-100 to-blue-50 text-blue-600 border-blue-200"
  }
];

const stats = [
  { number: "100+", label: "Students Enrolled", icon: Users },
  { number: "15+", label: "Expert Instructors", icon: GraduationCap },
  { number: "95%", label: "Success Rate", icon: Trophy },
  { number: "24/7", label: "Learning Access", icon: Globe }
];

const features = [
  {
    icon: Target,
    title: "Age-Appropriate Tracks",
    description: "Curriculum specifically tailored for ages 6-17, ensuring concepts are accessible, hands-on, and engaging.",
    delay: 0.1
  },
  {
    icon: Users,
    title: "Small Class Sizes",
    description: "We maintain low student-to-teacher ratios to guarantee personalized attention and mentoring for every child.",
    delay: 0.2
  },
  {
    icon: CheckCircle,
    title: "Project-Based Learning",
    description: "Students don't just memorize theory; they build impressive portfolios of games, apps, and robots.",
    delay: 0.3
  },
  {
    icon: Shield,
    title: "Safe Environment",
    description: "A secure, monitored digital platform with robust cybersecurity practices built into the core curriculum.",
    delay: 0.4
  },
  {
    icon: Sparkles,
    title: "Gamified Learning",
    description: "Kids earn badges, points, and certificates as they progress. This gamified learning approach keeps motivation and engagement incredibly high.",
    delay: 0.5
  },
  {
    icon: Award,
    title: "Industry Mentors",
    description: "Learn directly from professionals working in top tech companies across Africa and beyond.",
    delay: 0.6
  }
];

const testimonials = [
  {
    name: "Mariam Akogo",
    role: "Parent of 10-year-old",
    content: "Coasted Code completely transformed my daughter's interest in math and logic. The AI-powered learning makes it fun and engaging! She built her first chatbot in just 4 weeks.",
    rating: 5,
    avatar: Users
  },
  {
    name: "Michael Nyini",
    role: "Student (14)",
    content: "The robotics classes are amazing! I never thought I could actually build a robot that responds to my code. My instructors are super helpful and the platform is so easy to use.",
    rating: 5,
    avatar: GraduationCap
  },
  {
    name: "Emma Minta",
    role: "School Administrator",
    content: "We integrated Coasted Code's clubs into our extracurriculars and the students love it. It's incredibly professional, well-structured, and gives them real-world tech skills.",
    rating: 5,
    avatar: Users
  }
];

export function HeroSection() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } }
  };

  return (
    <section className="relative pt-16 pb-12 sm:pt-24 sm:pb-20 lg:pt-32 lg:pb-32 px-4 sm:px-6 overflow-hidden">
      {/* Premium Background Elements handled globally */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-blue-400/10 dark:bg-blue-900/20 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 rounded-full bg-blue-400/10 dark:bg-blue-900/20 blur-3xl"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <div className="text-center max-w-4xl mx-auto mb-16 px-4">
            <motion.div variants={itemVariants}>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-800 text-blue-600 dark:text-blue-400 text-sm font-semibold mb-6 shadow-sm">
                <Sparkles className="w-4 h-4" />
                <span>Ghana's Premier AI & Tech Academy</span>
              </div>
            </motion.div>

            <motion.h1
              variants={itemVariants}
            >
              <div className="text-[2rem] xs:text-4xl sm:text-5xl lg:text-7xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.15] mb-6">
                Empowering Kids to <br className="hidden sm:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-600 dark:from-blue-400 dark:to-blue-400">
                  Build the Future
                </span>
              </div>
            </motion.h1>

            <motion.div
              variants={itemVariants}
            >
              <div className="text-lg sm:text-xl text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl mx-auto mb-10 font-medium">
                We provide hands-on, gamified learning in AI, Robotics, and Software Development for students aged 6-17. Our top priority is AI learning for kids, equipping your child with the skills to succeed globally.
              </div>
            </motion.div>

            <motion.div variants={itemVariants}>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/courses"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg shadow-lg shadow-blue-500/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <span>Explore Programs</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  href="/schools"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold text-lg hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:-translate-y-0.5 transition-all duration-300 shadow-sm"
                >
                  Partner with Us
                </Link>
              </div>
            </motion.div>
          </div>

          {/* Hero Features Cards - Premium SaaS Layout */}
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-24 px-4">
            {heroFeatures.map((feature, idx) => (
              <motion.div
                key={idx}
                variants={itemVariants}
              >
                <div className="group bg-white dark:bg-slate-900 rounded-2xl p-8 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-blue-200 dark:hover:border-slate-700 transition-all duration-300 hover:-translate-y-1 h-full">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} border shadow-inner flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <feature.icon className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">{feature.title}</h3>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Clean Stats Row */}
          <div className="pt-10 border-t border-slate-200 dark:border-slate-800 px-4">
            <motion.div variants={itemVariants}>
              <p className="text-center text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-8">Trusted by parents and schools</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
                {stats.map((stat, idx) => (
                  <div key={idx} className="text-center">
                    <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
                      {stat.number}
                    </div>
                    <div className="text-sm font-medium text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1.5">
                      <stat.icon className="w-4 h-4" />
                      <span>{stat.label}</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export function FeaturesSection() {
  return (
    <section className="py-24 px-6 relative z-10">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16 px-4">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white tracking-tight mb-6">
            The Coasted Code Advantage
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
            We don't just teach code; we build problem solvers. Our curriculum is designed to foster creativity, resilience, and technical brilliance.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 px-4">
          {features.map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: feature.delay }}
            >
              <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300 h-full">
                <div className="w-12 h-12 bg-blue-50 dark:bg-slate-800 rounded-xl flex items-center justify-center mb-6 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-slate-700">
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 tracking-tight">{feature.title}</h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TestimonialsSection() {
  return (
    <section className="py-24 px-6 relative overflow-hidden z-10">
      {/* Decorative blobs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-slate-50 dark:bg-slate-900 rounded-full blur-3xl opacity-50 pointer-events-none -mr-40 -mt-20"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16 px-4">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white tracking-tight mb-6">
            Hear From Our Community
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
            The impact of our programs speaks through the success and joy of our students and their families.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 px-4">
          {testimonials.map((testimonial, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: idx * 0.1 }}
            >
              <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 border border-slate-200 dark:border-slate-800 shadow-lg shadow-slate-200/20 dark:shadow-none flex flex-col h-full relative">
                {/* Quote mark decoration */}
                <div className="absolute top-6 right-8 text-6xl text-slate-100 dark:text-slate-800 font-serif leading-none opacity-50 select-none">"</div>

                <div className="flex gap-1 mb-6 relative z-10">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-blue-400 fill-blue-400" />
                  ))}
                </div>

                <blockquote className="text-slate-700 dark:text-slate-300 text-lg leading-relaxed mb-8 flex-grow relative z-10">
                  "{testimonial.content}"
                </blockquote>

                <div className="flex items-center gap-4 mt-auto border-t border-slate-100 dark:border-slate-800 pt-6">
                  <div className="w-12 h-12 bg-blue-50 dark:bg-slate-800 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-slate-700">
                    <testimonial.avatar className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white leading-tight">
                      {testimonial.name}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400 text-sm font-medium mt-1">
                      {testimonial.role}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CTASection() {
  return (
    <section className="py-24 px-6 relative z-10">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <div className="relative bg-slate-900 dark:bg-slate-900 rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-12 lg:p-20 overflow-hidden shadow-2xl">
            {/* Awesome Background gradient for the CTA */}
            <div className="absolute inset-0 opacity-40">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,#3b82f6_0%,transparent_50%)]"></div>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,#8b5cf6_0%,transparent_50%)]"></div>
            </div>

            <div className="relative z-10 max-w-3xl mx-auto text-center px-4">
              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight mb-4 sm:mb-6">
                Ready to Shape the Future?
              </h2>
              <p className="text-xl text-slate-300 leading-relaxed max-w-2xl mx-auto mb-10 font-medium">
                Join the thousands of students already learning to code and build incredible technology with Coasted Code Academy.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/courses"
                  className="w-full sm:w-auto px-10 py-4 rounded-xl bg-white text-slate-900 font-bold text-lg shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 group flex items-center justify-center gap-2"
                >
                  <span>Enroll Your Child</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="/contact"
                  className="w-full sm:w-auto px-10 py-4 rounded-xl bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700 text-white font-bold text-lg backdrop-blur-sm shadow-xl hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Contact Admissions</span>
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export function MathChallengeSection() {
  return (
    <section className="py-20 px-6 relative z-10 overflow-hidden">
      <div className="max-w-5xl mx-auto">
        <div className="relative rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 overflow-hidden shadow-2xl">
          {/* Background glow blobs */}
          <div className="absolute top-0 right-0 w-72 h-72 rounded-full bg-blue-600/20 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-72 h-72 rounded-full bg-indigo-600/20 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 px-5 py-8 sm:px-8 sm:py-12 md:px-14 md:py-14">
            {/* Left */}
            <div className="flex-1 text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/20 border border-blue-500/30 text-blue-300 text-xs font-semibold mb-5">
                <Brain className="w-3.5 h-3.5" />
                Free · No login required · 2 minutes
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white leading-tight mb-4">
                Train Your Brain with the<br className="hidden md:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400"> AI Maths Challenge</span>
              </h2>
              <p className="text-slate-400 text-base leading-relaxed mb-8 max-w-lg">
                7 adaptive questions. Real-time difficulty. A personalised AI performance report at the end — free for any child aged 6–17.
              </p>
              <div className="flex flex-col sm:flex-row items-center md:items-start gap-3">
                <Link
                  href="/math-challenge"
                  className="inline-flex items-center gap-2 px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl transition-all active:scale-95 shadow-lg shadow-blue-900/50 text-sm"
                >
                  <Play className="w-4 h-4 fill-white" />
                  Start the Challenge
                </Link>
                <div className="flex items-center gap-4 text-slate-400 text-xs">
                  {['Ages 6–17', 'Adaptive AI', 'Free Report'].map(t => (
                    <span key={t} className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3 text-green-400" />{t}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right — decorative score card */}
            <div className="flex-shrink-0 w-full max-w-[14rem] md:w-56">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur text-center">
                <div className="text-4xl mb-2">🏆</div>
                <p className="text-white font-extrabold text-lg">Maths Star</p>
                <p className="text-slate-400 text-xs mb-4">Score: 6 / 7</p>
                <div className="grid grid-cols-2 gap-2 text-center text-xs">
                  <div className="bg-white/5 rounded-xl py-2">
                    <p className="text-green-400 font-bold text-base">86%</p>
                    <p className="text-slate-500">Accuracy</p>
                  </div>
                  <div className="bg-white/5 rounded-xl py-2">
                    <p className="text-blue-400 font-bold text-base">48s</p>
                    <p className="text-slate-500">Time</p>
                  </div>
                </div>
                <div className="mt-3 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full w-[86%] bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// Default export for dynamic import
export default function HomePageSections() {
  return (
    <>
      <HeroSection />
      <FeaturesSection />
      <MathChallengeSection />
      <TestimonialsSection />
      <CTASection />
    </>
  );
}
