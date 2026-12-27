import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';

type LoaderPhase = 'crest' | 'expand' | 'collapse' | 'open' | 'done';

const SPEED = 1.75; // 0.5x silky pacing
const WORD_1 = 'MISSION'.split('');
const WORD_2 = 'GASTROCARE'.split('');
const CREST_SIZE = 104; // w-[104px]
const LOCKUP_GAP = 22;

export default function BrandPreloader() {
  const { pathname } = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const [wordmarkWidth, setWordmarkWidth] = useState(330);
  const [phase, setPhase] = useState<LoaderPhase>(() =>
    pathname.startsWith('/mgc-clinic-desk') ? 'done' : 'crest'
  );

  useEffect(() => {
    if (wordmarkRef.current) {
      setWordmarkWidth(wordmarkRef.current.offsetWidth || 330);
    }
  }, []);

  useEffect(() => {
    const isRevealed = phase === 'open' || phase === 'done';
    (window as Window & { __mgcPreloaderOpen?: boolean }).__mgcPreloaderOpen = isRevealed;
    if (isRevealed) {
      window.dispatchEvent(new Event('mgc:preloader-open'));
    }
  }, [phase]);

  useEffect(() => {
    if (phase === 'done') return;

    if (shouldReduceMotion) {
      const quickTimer = window.setTimeout(() => setPhase('done'), 250);
      return () => window.clearTimeout(quickTimer);
    }

    const t1 = window.setTimeout(() => setPhase('expand'), Math.round(780 * SPEED));
    const t2 = window.setTimeout(() => setPhase('collapse'), Math.round(1950 * SPEED));
    const t3 = window.setTimeout(() => setPhase('open'), Math.round(2400 * SPEED));
    const t4 = window.setTimeout(() => setPhase('done'), Math.round(3150 * SPEED));

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [shouldReduceMotion]);

  if (phase === 'done') return null;

  const showWordmark = phase === 'expand';
  const isOpening = phase === 'open';
  const crestExpandedX = -((wordmarkWidth + LOCKUP_GAP) / 2);
  const wordmarkExpandedLeft = (CREST_SIZE + LOCKUP_GAP - wordmarkWidth) / 2;

  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 1 }}
      animate={{ opacity: isOpening ? 0 : 1 }}
      transition={{ duration: 0.72 * SPEED, ease: [0.76, 0, 0.24, 1] }}
      style={{ willChange: 'opacity' }}
      className="fixed inset-0 z-[100] pointer-events-none select-none print:hidden overflow-hidden bg-gradient-to-br from-[#9BB6CA] via-[#A4BDB6] to-[#85ADAC]"
    >
      {/* Subtle Sunlight Lemon-Mist Radial Glow */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[580px] h-[580px] rounded-full opacity-65 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(246,240,176,0.3) 0%, rgba(214,226,204,0.16) 46%, transparent 72%)'
        }}
      />

      {/* GPU-Composited Expanding Iris Portal Wave */}
      <motion.div
        initial={{ scale: 0, opacity: 0.9 }}
        animate={isOpening ? { scale: 28, opacity: 1 } : { scale: 0, opacity: 0.9 }}
        transition={{ duration: 0.72 * SPEED, ease: [0.76, 0, 0.24, 1] }}
        style={{ willChange: 'transform, opacity' }}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full bg-[#CADBE0] shadow-[0_0_60px_rgba(30,78,121,0.22)]"
      />

      {/* Centered Liquid-Fill Crest + Jumping Wordmark Lockup */}
      <div className="relative z-10 w-full h-full flex items-center justify-center px-4">
        <motion.div
          animate={isOpening ? { scale: 1.12, opacity: 0 } : { scale: 1, opacity: 1 }}
          transition={{ duration: 0.42 * SPEED, ease: [0.22, 1, 0.36, 1] }}
          style={{ willChange: 'transform, opacity' }}
          className="relative flex items-center justify-center"
        >
          {/* Crest glides left smoothly via transform only when wordmark expands */}
          <motion.div
            animate={{ x: showWordmark ? crestExpandedX : 0 }}
            transition={{ duration: 0.48 * SPEED, ease: [0.22, 1, 0.36, 1] }}
            style={{ willChange: 'transform' }}
            className="relative flex items-center justify-center shrink-0"
          >
            {/* Outer Circular Arc Draw + Continuous Spin */}
            <motion.svg
              className="absolute -inset-3 w-[128px] h-[128px] pointer-events-none"
              viewBox="0 0 128 128"
              animate={{ rotate: 360 }}
              transition={{ duration: 2.4 * SPEED, repeat: Infinity, ease: 'linear' }}
              style={{ willChange: 'transform' }}
            >
              <circle
                cx="64"
                cy="64"
                r="58"
                fill="none"
                stroke="rgba(30, 78, 121, 0.16)"
                strokeWidth="3"
              />
              <motion.circle
                cx="64"
                cy="64"
                r="58"
                fill="none"
                stroke="#1E4E79"
                strokeWidth="3.5"
                strokeLinecap="round"
                initial={{ pathLength: 0.15 }}
                animate={{ pathLength: 0.85 }}
                transition={{ duration: 0.85 * SPEED, ease: [0.22, 1, 0.36, 1] }}
                transform="rotate(90 64 64)"
              />
            </motion.svg>

            {/* Circular Liquid Wave Container */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{
                scale: phase === 'collapse' ? [1, 1.07, 1] : 1,
                opacity: 1
              }}
              transition={{ duration: 0.55 * SPEED, ease: [0.22, 1, 0.36, 1] }}
              style={{ willChange: 'transform, opacity' }}
              className="relative w-[104px] h-[104px] rounded-full bg-[#E8F2F8]/90 border-[3px] border-[#1E4E79]/25 shadow-[0_12px_36px_rgba(13,34,56,0.14)] flex items-center justify-center overflow-hidden"
            >
              {/* Back Liquid Wave Layer (Translucent Mint-White) */}
              <motion.div
                initial={{ y: '105%' }}
                animate={{ y: '-8%' }}
                transition={{ duration: 0.85 * SPEED, ease: [0.22, 1, 0.36, 1] }}
                style={{ willChange: 'transform' }}
                className="absolute inset-0 pointer-events-none"
              >
                <motion.svg
                  viewBox="0 0 200 140"
                  preserveAspectRatio="none"
                  className="w-[200%] h-[135%] -mt-4"
                  animate={{ x: ['0%', '-50%'] }}
                  transition={{ duration: 1.5 * SPEED, repeat: Infinity, ease: 'linear' }}
                  style={{ willChange: 'transform' }}
                >
                  <path
                    d="M0,18 Q25,2 50,18 T100,18 T150,18 T200,18 L200,140 L0,140 Z"
                    fill="rgba(30, 78, 121, 0.22)"
                  />
                </motion.svg>
              </motion.div>

              {/* Front Liquid Wave Layer (Crisp Pure White) */}
              <motion.div
                initial={{ y: '110%' }}
                animate={{ y: '-6%' }}
                transition={{ duration: 0.9 * SPEED, delay: 0.06 * SPEED, ease: [0.22, 1, 0.36, 1] }}
                style={{ willChange: 'transform' }}
                className="absolute inset-0 pointer-events-none"
              >
                <motion.svg
                  viewBox="0 0 200 140"
                  preserveAspectRatio="none"
                  className="w-[200%] h-[135%] -mt-3"
                  animate={{ x: ['-50%', '0%'] }}
                  transition={{ duration: 1.25 * SPEED, repeat: Infinity, ease: 'linear' }}
                  style={{ willChange: 'transform' }}
                >
                  <path
                    d="M0,16 Q25,30 50,16 T100,16 T150,16 T200,16 L200,140 L0,140 Z"
                    fill="#FFFFFF"
                  />
                </motion.svg>
              </motion.div>

              {/* Mission Gastrocare Emblem Revealed Inside Filled Liquid Circle */}
              <motion.img
                src="/mgc-logo-icon.png"
                alt=""
                initial={{ opacity: 0, scale: 0.72 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.55 * SPEED, delay: 0.38 * SPEED, ease: [0.22, 1, 0.36, 1] }}
                style={{ willChange: 'transform, opacity' }}
                className="relative z-10 w-[76px] h-[76px] object-contain"
              />
            </motion.div>
          </motion.div>

          {/* Jumping Letters Brand Wordmark */}
          <motion.div
            ref={wordmarkRef}
            initial={false}
            animate={
              showWordmark
                ? { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, x: wordmarkExpandedLeft }
                : { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0, x: wordmarkExpandedLeft - 24 }
            }
            transition={{ duration: 0.48 * SPEED, ease: [0.22, 1, 0.36, 1] }}
            style={{ willChange: 'transform, opacity, clip-path' }}
            className="absolute left-1/2 whitespace-nowrap pointer-events-none"
          >
            <div className="flex flex-col text-left py-2">
              <div className="text-2xl sm:text-3xl font-black tracking-tight text-[#0D2238] leading-none flex items-center">
                <span className="inline-flex mr-2">
                  {WORD_1.map((ch, idx) => (
                    <motion.span
                      key={`w1-${idx}`}
                      animate={showWordmark ? { y: [0, -10, 0] } : { y: 0 }}
                      transition={{
                        duration: 0.45 * SPEED,
                        delay: (0.1 + idx * 0.04) * SPEED,
                        ease: 'easeOut'
                      }}
                      style={{ willChange: 'transform' }}
                      className="inline-block"
                    >
                      {ch}
                    </motion.span>
                  ))}
                </span>
                <span className="inline-flex text-[#134E46]">
                  {WORD_2.map((ch, idx) => (
                    <motion.span
                      key={`w2-${idx}`}
                      animate={showWordmark ? { y: [0, -10, 0] } : { y: 0 }}
                      transition={{
                        duration: 0.45 * SPEED,
                        delay: (0.38 + idx * 0.04) * SPEED,
                        ease: 'easeOut'
                      }}
                      style={{ willChange: 'transform' }}
                      className="inline-block"
                    >
                      {ch}
                    </motion.span>
                  ))}
                </span>
              </div>
              <span className="text-[11px] sm:text-xs font-semibold tracking-[0.12em] uppercase text-[#1E3446] mt-1.5">
                Institute of Gastroenterology &amp; GI Surgery
              </span>
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: showWordmark ? 1 : 0 }}
                transition={{ duration: 0.45 * SPEED, delay: 0.12 * SPEED, ease: 'easeOut' }}
                style={{ willChange: 'transform' }}
                className="h-0.5 w-full bg-gradient-to-r from-[#1E4E79] via-[#1D5E54] to-transparent origin-left mt-2 rounded-full"
              />
            </div>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
