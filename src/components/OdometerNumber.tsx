import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';

interface OdometerNumberProps {
  /** Formatted string containing digits and optional punctuation/suffix (e.g. "20,000+", "4.8", "15+ Yrs") */
  value: string;
  /** Optional base delay in ms after preloader reveal before rolling starts */
  delayMs?: number;
}

const DOUBLE_DIGITS = [
  '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',
  '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'
];

/**
 * Mechanical slot-roller odometer that smoothly scrolls each numeric digit
 * through a full cycle into its final position once the page is revealed and visible.
 */
export default function OdometerNumber({ value, delayMs = 120 }: OdometerNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.25 });
  const prefersReducedMotion = useReducedMotion();
  const [preloaderOpen, setPreloaderOpen] = useState<boolean>(() =>
    Boolean((window as Window & { __mgcPreloaderOpen?: boolean }).__mgcPreloaderOpen)
  );
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (preloaderOpen) return;
    const onOpen = () => setPreloaderOpen(true);
    window.addEventListener('mgc:preloader-open', onOpen);
    // Safety fallback in case preloader is absent on a route
    const fallback = window.setTimeout(() => setPreloaderOpen(true), 5000);
    return () => {
      window.removeEventListener('mgc:preloader-open', onOpen);
      window.clearTimeout(fallback);
    };
  }, [preloaderOpen]);

  useEffect(() => {
    if (!isInView || !preloaderOpen || prefersReducedMotion) return;
    const timer = window.setTimeout(() => setStarted(true), delayMs);
    return () => window.clearTimeout(timer);
  }, [isInView, preloaderOpen, prefersReducedMotion, delayMs]);

  let digitIndex = 0;

  return (
    <span ref={ref} className="inline-flex items-baseline tabular-nums" aria-label={value}>
      {value.split('').map((char, i) => {
        const isDigit = char >= '0' && char <= '9';
        if (!isDigit) {
          return (
            <span key={`sym-${i}`} aria-hidden="true" className="inline-block">
              {char === ' ' ? '\u00A0' : char}
            </span>
          );
        }

        const targetDigit = Number(char);
        const staggerMs = digitIndex * 80;
        digitIndex += 1;

        if (prefersReducedMotion) {
          return (
            <span key={`dig-${i}`} aria-hidden="true" className="inline-block">
              {char}
            </span>
          );
        }

        return (
          <span
            key={`dig-${i}`}
            aria-hidden="true"
            className="relative inline-block h-[1.08em] overflow-hidden align-baseline"
          >
            <span
              className="flex flex-col leading-[1.08em] will-change-transform transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: started ? `translateY(-${(10 + targetDigit) * 5}%)` : 'translateY(0%)',
                transitionDelay: `${staggerMs}ms`
              }}
            >
              {DOUBLE_DIGITS.map((d, idx) => (
                <span key={`${d}-${idx}`} className="block h-[1.08em] leading-[1.08em]">
                  {d}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
