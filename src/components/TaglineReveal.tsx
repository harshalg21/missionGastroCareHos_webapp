import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import ClinicalHorizonWave, { ClinicalHorizonDockNodes } from './ClinicalHorizonWave';

const TAGLINE_TEXT = "Precision gastrointestinal surgery, therapeutic ERCP, and compassionate digestive care — engineered for faster recovery, zero hospital infections, and pain-free healing.";

export default function TaglineReveal() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeWordsCount, setActiveWordsCount] = useState(0);
  const [cardMousePos, setCardMousePos] = useState({ x: 50, y: 50, isHovered: false });
  const words = TAGLINE_TEXT.split(' ');

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setCardMousePos({ x, y, isHovered: true });
  };

  const handleMouseLeave = () => {
    setCardMousePos({ x: 50, y: 50, isHovered: false });
  };

  useEffect(() => {
    // Respect reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setActiveWordsCount(words.length);
      return;
    }

    let rafId: number | null = null;

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        if (!sectionRef.current) return;
        const rect = sectionRef.current.getBoundingClientRect();
        const windowHeight = window.innerHeight;

        // Start reveal when section enters 75% of viewport; finish when top reaches 25% of viewport
        const startTrigger = windowHeight * 0.75;
        const endTrigger = windowHeight * 0.25;

        if (rect.top > startTrigger) {
          setActiveWordsCount(0);
        } else if (rect.top < endTrigger) {
          setActiveWordsCount(words.length);
        } else {
          const progress = (startTrigger - rect.top) / (startTrigger - endTrigger);
          const clamped = Math.max(0, Math.min(1, progress));
          const count = Math.round(clamped * words.length);
          setActiveWordsCount(count);
        }
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial check on mount

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [words.length]);

  return (
    <section
      ref={sectionRef}
      className="w-full"
      aria-label="Hospital Mission & Clinical Quality Standard"
    >
      <ClinicalHorizonWave variant="spotlight" className="w-full py-6 sm:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative">
            <ClinicalHorizonDockNodes />
            <div
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className="bg-gradient-to-br from-[#164E43] via-[#1D5E54] to-[#2E7D72] text-white rounded-3xl p-8 sm:p-12 shadow-2xl border border-white/20 relative overflow-hidden backdrop-blur-md group/tagline cursor-default"
            >
        {/* Subtle decorative background glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-400/10 rounded-full blur-2xl pointer-events-none" />

        {/* 🌟 Interactive Signature Bioluminescent Spotlight Following Cursor 🌟 */}
        <div 
          className="absolute inset-0 pointer-events-none transition-all duration-300 ease-out"
          style={{
            background: cardMousePos.isHovered
              ? `radial-gradient(circle 420px at ${cardMousePos.x}% ${cardMousePos.y}%, rgba(94, 234, 212, 0.24) 0%, rgba(46, 125, 114, 0.14) 40%, transparent 75%)`
              : 'none'
          }}
        />

        <div className="relative z-10 max-w-4xl space-y-6">
          {/* Eyebrow kicker with Em-Dash Rule */}
          <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.2em] text-emerald-200">
            <span className="w-6 h-[2px] bg-emerald-400 shrink-0" />
            <ShieldCheck className="w-4 h-4 text-emerald-300" />
            <span>NABH Clinical Quality Philosophy</span>
          </div>

          {/* Large Type Tagline with Word-by-Word Scroll Reveal & Modern Editorial Pairing */}
          <div className="text-2xl sm:text-4xl lg:text-[40px] font-black leading-[1.25] tracking-tight">
            {words.map((rawWord, idx) => {
              const isRevealed = idx < activeWordsCount;
              const cleanWord = rawWord.replace(/[.,]/g, '');
              const isSerifAccent = cleanWord.toLowerCase() === 'compassionate' || cleanWord.toLowerCase() === 'pain-free';
              const hasTrailingPeriod = rawWord.endsWith('.');
              const displayWord = hasTrailingPeriod ? rawWord.slice(0, -1) : rawWord;

              return (
                <span
                  key={idx}
                  className={`inline-block mr-2 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isSerifAccent ? 'font-serif italic font-normal tracking-normal' : ''
                  } ${
                    isRevealed
                      ? isSerifAccent
                        ? 'text-emerald-200 drop-shadow-sm opacity-100 scale-100'
                        : 'text-white drop-shadow-sm opacity-100 scale-100'
                      : 'text-emerald-200/30 opacity-40 scale-[0.98]'
                  }`}
                >
                  {displayWord}
                  {hasTrailingPeriod && (
                    <span className={isRevealed ? 'text-emerald-400 font-sans font-black' : 'text-emerald-400/40'}>.</span>
                  )}
                </span>
              );
            })}
          </div>

          {/* Subtext description */}
          <p className="text-xs sm:text-sm text-emerald-100/90 max-w-2xl font-medium leading-relaxed pt-2 border-t border-white/10">
            Every procedure at Mission Gastrocare is governed by strict infection-control standards, board-certified surgical oversight, and patient-first transparency.
          </p>
        </div>
            </div>
          </div>
        </div>
      </ClinicalHorizonWave>
    </section>
  );
}
