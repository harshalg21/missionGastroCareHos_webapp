import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

interface LiquidPageLoaderProps {
  mode: 'fallback' | 'transition';
}

const ROUTE_LABELS: Record<string, string> = {
  '/mgc-clinic-desk': 'Loading Doctor Admin Portal...',
  '/research': 'Loading Research & Development...',
  '/book-appointment': 'Loading OPD Booking Wizard...',
  '/doctors': 'Loading Surgical Faculty...',
  '/services': 'Loading Clinical Services...',
  '/facilities': 'Loading Hospital Facilities...',
  '/media': 'Loading Media & Health Hub...',
  '/careers': 'Loading Careers & Openings...',
  '/ai-triage': 'Loading AI Symptom Triage...',
  '/about': 'Loading Hospital Overview...',
  '/contact': 'Loading Contact & Directions...'
};

function getRouteLabel(pathname: string, search = ''): string {
  if (pathname === '/media' && search.includes('tab=health-articles')) {
    return 'Loading Blog & Health Articles...';
  }
  return ROUTE_LABELS[pathname] || 'Loading Page...';
}

export default function LiquidPageLoader({ mode }: LiquidPageLoaderProps) {
  const { pathname, search, state } = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const isInitialMountRef = useRef(true);
  const prevPathRef = useRef(pathname);
  const prevSearchRef = useRef(search);
  const [visible, setVisible] = useState(mode === 'fallback');
  const [percent, setPercent] = useState(mode === 'fallback' ? 12 : 0);

  // Fallback mode: progress smoothly up to 92% while React.lazy chunk resolves
  useEffect(() => {
    if (mode !== 'fallback') return;
    setVisible(true);
    setPercent(12);

    const start = performance.now();
    let rafId = 0;
    const tick = (now: number) => {
      const elapsed = now - start;
      const next = Math.min(92, Math.round(12 + (1 - Math.exp(-elapsed / 260)) * 80));
      setPercent(next);
      if (next < 92) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [mode]);

  // Transition mode: brief ~650ms 0% -> 100% liquid sweep on internal route navigation
  // (also triggers when switching between Media and Blog via Navbar, but NOT on in-page Media tabs)
  useEffect(() => {
    if (mode !== 'transition') return;
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      prevPathRef.current = pathname;
      prevSearchRef.current = search;
      return;
    }

    const fromNavbar = Boolean((state as { fromNavbar?: boolean } | null)?.fromNavbar);
    const pathChanged = pathname !== prevPathRef.current;
    const navbarQueryChanged = search !== prevSearchRef.current && fromNavbar;

    prevPathRef.current = pathname;
    prevSearchRef.current = search;

    if (!pathChanged && !navbarQueryChanged) {
      return;
    }

    if (shouldReduceMotion) {
      setVisible(false);
      return;
    }

    setVisible(true);
    setPercent(0);
    const DURATION_MS = 620;
    const start = performance.now();
    let rafId = 0;
    let hideTimer = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / DURATION_MS);
      // Smooth ease-out curve for crisp 0% -> 100% fill
      const eased = 1 - Math.pow(1 - progress, 2.4);
      setPercent(Math.round(eased * 100));

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        hideTimer = window.setTimeout(() => setVisible(false), 120);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (hideTimer) window.clearTimeout(hideTimer);
    };
  }, [mode, pathname, search, state, shouldReduceMotion]);

  const waveTopOffset = `${Math.max(-6, 102 - percent * 1.08)}%`;
  const label = getRouteLabel(pathname, search);

  if (mode === 'fallback') {
    return (
      <div
        className="min-h-[52vh] flex flex-col items-center justify-center py-16 px-4 bg-[#BFD4D9]"
        aria-label={label}
      >
        <LiquidMedallion percent={percent} waveTopOffset={waveTopOffset} label={label} />
      </div>
    );
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={`route-loader-${pathname}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          style={{ willChange: 'opacity' }}
          aria-hidden="true"
          className="fixed inset-0 top-20 z-30 bg-[#BFD4D9]/92 backdrop-blur-md flex flex-col items-center justify-center pointer-events-none select-none print:hidden"
        >
          <LiquidMedallion percent={percent} waveTopOffset={waveTopOffset} label={label} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function LiquidMedallion({
  percent,
  waveTopOffset,
  label
}: {
  percent: number;
  waveTopOffset: string;
  label: string;
}) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative flex items-center justify-center">
        {/* Subtle Spinning Outer Ring */}
        <motion.svg
          className="absolute -inset-2.5 w-[116px] h-[116px] pointer-events-none"
          viewBox="0 0 116 116"
          animate={{ rotate: 360 }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
          style={{ willChange: 'transform' }}
        >
          <defs>
            <linearGradient id="liquidRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1E4E79" />
              <stop offset="100%" stopColor="#1D5E54" />
            </linearGradient>
          </defs>
          <circle
            cx="58"
            cy="58"
            r="52"
            fill="none"
            stroke="rgba(29, 94, 84, 0.16)"
            strokeWidth="2.5"
          />
          <circle
            cx="58"
            cy="58"
            r="52"
            fill="none"
            stroke="url(#liquidRingGrad)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="88 240"
          />
        </motion.svg>

        {/* Circular Liquid-Filling Medallion */}
        <div className="relative w-24 h-24 rounded-full bg-[#164E43]/90 border-[3px] border-[#1D5E54]/40 shadow-[0_12px_36px_rgba(22,78,67,0.22)] flex items-center justify-center overflow-hidden">
          {/* Back Mint-Teal Wave */}
          <div
            className="absolute inset-0 pointer-events-none transition-transform duration-75 ease-out"
            style={{ transform: `translateY(${waveTopOffset})` }}
          >
            <motion.svg
              viewBox="0 0 200 140"
              preserveAspectRatio="none"
              className="w-[200%] h-[135%] -mt-4"
              animate={{ x: ['0%', '-50%'] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
              style={{ willChange: 'transform' }}
            >
              <path
                d="M0,18 Q25,2 50,18 T100,18 T150,18 T200,18 L200,140 L0,140 Z"
                fill="rgba(94, 234, 212, 0.5)"
              />
            </motion.svg>
          </div>

          {/* Front Crisp White Wave */}
          <div
            className="absolute inset-0 pointer-events-none transition-transform duration-75 ease-out"
            style={{ transform: `translateY(${waveTopOffset})` }}
          >
            <motion.svg
              viewBox="0 0 200 140"
              preserveAspectRatio="none"
              className="w-[200%] h-[135%] -mt-3"
              animate={{ x: ['-50%', '0%'] }}
              transition={{ duration: 1.15, repeat: Infinity, ease: 'linear' }}
              style={{ willChange: 'transform' }}
            >
              <path
                d="M0,16 Q25,30 50,16 T100,16 T150,16 T200,16 L200,140 L0,140 Z"
                fill="#FFFFFF"
              />
            </motion.svg>
          </div>

          {/* Mission Gastrocare Crest */}
          <img
            src="/mgc-logo-icon.png"
            alt=""
            className="relative z-10 w-[68px] h-[68px] object-contain"
          />
        </div>
      </div>

      {/* Live XX% Readout + Route Label */}
      <div className="mt-5 flex flex-col items-center">
        <span className="text-2xl font-bold tracking-tight text-[#164E43] tabular-nums">
          {percent}%
        </span>
        <span className="text-xs font-semibold text-[#1D5E54]/80 mt-1">
          {label}
        </span>
      </div>
    </div>
  );
}
