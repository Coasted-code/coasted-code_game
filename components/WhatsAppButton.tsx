'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { trackChatbotInteraction } from '@/components/GoogleAnalytics'; // We might want to rename this, but let's keep track definition if it exists or use standard GA

export default function WhatsAppButton() {
    const [isVisible, setIsVisible] = useState(false);
    const [isHovered, setIsHovered] = useState(false);

    useEffect(() => {
        // Delay the appearance slightly for a better entrance effect
        const timer = setTimeout(() => {
            setIsVisible(true);
        }, 1500);
        return () => clearTimeout(timer);
    }, []);

    const handleClick = () => {
        if (typeof window !== 'undefined') {
            // Optional: Track click if GoogleAnalytics allows it
            // trackEvent('whatsapp_click', 'engagement', 'whatsapp_chato');
            window.open('https://wa.me/233543845970', '_blank');
        }
    };

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.5, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.5, y: 20 }}
                    transition={{ type: "spring", stiffness: 260, damping: 20 }}
                    className="fixed bottom-6 right-6 z-50"
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => setIsHovered(false)}
                >
                    <button
                        onClick={handleClick}
                        className="relative flex items-center justify-center w-14 h-14 bg-green-500 text-white rounded-full shadow-lg hover:bg-green-600 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-green-500/30"
                        aria-label="Chat with us on WhatsApp"
                    >
                        <MessageCircle className="w-7 h-7" />

                        {/* Ping animation effect */}
                        <span className="absolute inline-flex w-full h-full rounded-full opacity-0 -z-10 bg-green-400 group-hover:animate-ping"></span>
                    </button>

                    <AnimatePresence>
                        {isHovered && (
                            <motion.div
                                initial={{ opacity: 0, x: 10, scale: 0.9 }}
                                animate={{ opacity: 1, x: 0, scale: 1 }}
                                exit={{ opacity: 0, x: 10, scale: 0.9 }}
                                transition={{ duration: 0.2 }}
                                className="absolute right-full mr-4 top-1/2 -translate-y-1/2 px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-xl whitespace-nowrap shadow-xl flex items-center gap-2"
                            >
                                <span>Chat with us on WhatsApp</span>
                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                {/* Arrow */}
                                <div className="absolute top-1/2 -mt-1 -right-1 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-4 border-l-slate-900"></div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
