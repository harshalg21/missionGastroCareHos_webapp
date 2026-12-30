import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

export default function BackToTopButton() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [hasCookieConsent, setHasCookieConsent] = useState(() => {
    try {
      return Boolean(localStorage.getItem('gastrocare_cookie_consent'));
    } catch {
      return true;
    }
  });
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const syncConsent = () => {
      try {
        setHasCookieConsent(Boolean(localStorage.getItem('gastrocare_cookie_consent')));
      } catch {
        setHasCookieConsent(true);
      }
    };
    window.addEventListener('gastrocare_cookie_consent_changed', syncConsent);
    window.addEventListener('storage', syncConsent);
    return () => {
      window.removeEventListener('gastrocare_cookie_consent_changed', syncConsent);
      window.removeEventListener('storage', syncConsent);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      setProgress(ratio);
      // Show when user has scrolled past 55% of the page (or > 900px on long pages)
      setVisible(scrollY > 900 || (docHeight > 400 && ratio > 0.55));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const radius = 19;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocus={() => setIsHovered(true)}
          onBlur={() => setIsHovered(false)}
          aria-label="Back to top"
          title="Back to top"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.85 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.85 }}
          whileHover={shouldReduceMotion ? undefined : { y: -3, scale: 1.04 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 360, damping: 24 }}
          className={`fixed left-5 z-40 print:hidden group inline-flex items-center justify-center rounded-full bg-transparent p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5EEAD4] ${
            hasCookieConsent ? 'bottom-6' : 'bottom-44 sm:bottom-40'
          }`}
        >
          {/* Circular Scroll Progress Ring + Animated ArrowNarrowUp */}
          <span className="relative w-11 h-11 flex items-center justify-center shrink-0">
            <svg className="w-11 h-11 -rotate-90 drop-shadow-sm" viewBox="0 0 44 44" aria-hidden="true">
              <circle
                cx="22"
                cy="22"
                r={radius}
                fill="rgba(11,21,29,0.84)"
                stroke="rgba(29,94,84,0.45)"
                strokeWidth="2.75"
              />
              <circle
                cx="22"
                cy="22"
                r={radius}
                fill="none"
                stroke="#5EEAD4"
                strokeWidth="2.75"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset] duration-150 ease-out"
              />
            </svg>

            <motion.svg
              className="w-4 h-4 absolute text-[#5EEAD4] group-hover:text-white transition-colors"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              animate={
                shouldReduceMotion
                  ? undefined
                  : isHovered
                  ? { y: [0, -3.5, 0] }
                  : { y: 0 }
              }
              transition={{
                duration: 0.6,
                repeat: isHovered ? Infinity : 0,
                repeatType: 'loop',
                ease: 'easeInOut',
              }}
            >
              <path d="M12 19V5" />
              <path d="m7 10 5-5 5 5" />
            </motion.svg>
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
