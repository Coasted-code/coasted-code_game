"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Mail, Phone, MapPin, MessageCircle, Instagram, Twitter, Linkedin, Github } from "lucide-react";
import Logo from "./Logo";

const footerLinks = {
  programs: [
    { name: "Junior Program (6-10)", href: "/courses" },
    { name: "Intermediate Program (11-14)", href: "/courses" },
    { name: "Advanced Program (15-18)", href: "/courses" },
    { name: "Summer Bootcamps", href: "/courses" },
  ],
  support: [
    { name: "Student Login", href: "/student-login" },
    { name: "For Schools", href: "/schools" },
    { name: "Contact Us", href: "/contact" },
    { name: "Help Center", href: "#" },
  ],
  company: [
    { name: "About Us / Team", href: "/team" },
    { name: "Careers", href: "#" },
    { name: "Privacy Policy", href: "#" },
    { name: "Terms of Service", href: "#" },
  ],
};

const socialLinks = [
  { icon: Instagram, href: "#", label: "Instagram" },
  { icon: Twitter, href: "#", label: "Twitter" },
  { icon: Linkedin, href: "#", label: "LinkedIn" },
  { icon: Github, href: "#", label: "Github" },
];

export default function Footer() {
  return (
    <footer className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white border-t border-slate-200 dark:border-slate-800 relative z-10 overflow-hidden">
      {/* Decorative gradient blur at top */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-50"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8">

          {/* Brand Column (takes 2 cols on lg) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-2"
          >
            <div className="flex items-center gap-3 mb-6">
              <Logo className="h-10 w-auto" />
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400">
                Coasted Code
              </span>
            </div>
            <p className="text-slate-600 dark:text-slate-400 mb-8 leading-relaxed max-w-sm">
              Ghana's AI and Robotics school for kids aged 6–17. In-person labs, live online classes, and school partnerships — reaching students across Ghana and beyond.
            </p>
            <div className="flex flex-wrap gap-4">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/30 dark:hover:text-blue-400 transition-all duration-300 hover:scale-110"
                  aria-label={social.label}
                >
                  <social.icon className="w-4.5 h-4.5" />
                </a>
              ))}
            </div>
          </motion.div>

          {/* Programs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <h3 className="font-bold text-slate-900 dark:text-white mb-6 text-sm uppercase tracking-wider">Programs</h3>
            <ul className="space-y-4">
              {footerLinks.programs.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-sm font-medium flex items-center group"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mr-2 opacity-0 -ml-3.5 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300"></span>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Support */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h3 className="font-bold text-slate-900 dark:text-white mb-6 text-sm uppercase tracking-wider">Support</h3>
            <ul className="space-y-4">
              {footerLinks.support.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-sm font-medium flex items-center group"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mr-2 opacity-0 -ml-3.5 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300"></span>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Company */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <h3 className="font-bold text-slate-900 dark:text-white mb-6 text-sm uppercase tracking-wider">Company</h3>
            <ul className="space-y-4">
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-sm font-medium flex items-center group"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mr-2 opacity-0 -ml-3.5 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300"></span>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* Contact Info Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="my-12 py-8 px-6 sm:px-10 rounded-3xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6 md:gap-4 shadow-sm"
        >
          <div className="flex flex-col sm:flex-row gap-6 sm:gap-10">
            <a href="mailto:info@coastedcode.com" className="flex items-center gap-3 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors group">
              <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shadow-sm group-hover:shadow-md transition-all group-hover:-translate-y-0.5 border border-slate-100 dark:border-slate-700">
                <Mail className="w-4.5 h-4.5 text-blue-600 dark:text-blue-400" />
              </div>
              <span className="font-medium text-sm">info@coastedcode.com</span>
            </a>
            <a href="https://wa.me/233543845970" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-slate-600 dark:text-slate-300 hover:text-green-600 dark:hover:text-green-400 transition-colors group">
              <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shadow-sm group-hover:shadow-md transition-all group-hover:-translate-y-0.5 border border-slate-100 dark:border-slate-700">
                <MessageCircle className="w-4.5 h-4.5 text-green-600 dark:text-green-400" />
              </div>
              <span className="font-medium text-sm">+233 54 384 5970</span>
            </a>
          </div>
          <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
            <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shadow-sm border border-slate-100 dark:border-slate-700">
              <MapPin className="w-4.5 h-4.5 text-slate-500 dark:text-slate-400" />
            </div>
            <span className="font-medium text-sm">Legon, Greater Accra, Ghana</span>
          </div>
        </motion.div>

        {/* Bottom */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left pt-6 border-t border-slate-200 dark:border-slate-800"
        >
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            &copy; {new Date().getFullYear()} Coasted Code Academy. All rights reserved.
          </p>
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <span>Designed with</span>
            <span className="text-red-500 animate-pulse">❤️</span>
            <span>for the future of Ghana.</span>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
