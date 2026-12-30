import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MagnifyingGlass as Search, Play, Pause, Star } from '@phosphor-icons/react';
import { openGlobalSearch } from './GlobalSearchModal';
import OdometerNumber from './OdometerNumber';

const heroContent = {
  subtitle:
    'Precision surgical treatments for complex digestive disorders, gallstones, liver, and hernia. Directed by Dr. Jitendra Mistry & Senior Surgical Faculty in Vadodara.'
};

function HeroHeading() {
  return (
    <div className="py-1">
      <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight leading-[1.12] pb-1 text-white">
        <span>Advanced </span>
        <span className="font-serif font-normal tracking-normal text-[#5EEAD4]">
          laparoscopic
        </span>
        <span> GI Surgery &amp; Endoscopy</span>
      </h1>
    </div>
  );
}

export default function HeroSlider() {
  const [isVideoPaused, setIsVideoPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      setPrefersReducedMotion(mq.matches);
      if (mq.matches) {
        setIsVideoPaused(true);
        videoRef.current?.pause();
      }
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  const toggleVideoPlayback = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setIsVideoPaused(false);
    } else {
      vid.pause();
      setIsVideoPaused(true);
    }
  };

  return (
    <section className="relative bg-[#061815] text-white overflow-hidden pt-28 lg:pt-32 pb-8 lg:pb-10 min-h-[640px] flex flex-col justify-between">
      {/* Full-Bleed Background Video Layer */}
      {!prefersReducedMotion ? (
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/videos/hero-poster.jpg"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
        >
          <source src="/videos/hero-loop.mp4" type="video/mp4" />
        </video>
      ) : (
        <img
          src="/videos/hero-poster.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
        />
      )}

      {/* Directional Clinical Emerald Scrim (protects WCAG AA contrast on left + bottom metrics) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, rgba(6,24,21,0.92) 0%, rgba(11,46,40,0.82) 48%, rgba(6,24,21,0.28) 100%)'
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-44 pointer-events-none bg-gradient-to-t from-[#061815]/95 via-[#061815]/60 to-transparent"
      />

      {/* Accessible Pause/Play Toggle (Pinned to Top-Right Corner) */}
      {!prefersReducedMotion && (
        <button
          type="button"
          onClick={toggleVideoPlayback}
          aria-label={isVideoPaused ? 'Play background video' : 'Pause background video'}
          className="absolute top-24 right-4 sm:top-24 sm:right-6 z-20 inline-flex items-center justify-center w-9 h-9 rounded-full bg-black/45 hover:bg-black/65 border border-white/20 text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5EEAD4]"
        >
          {isVideoPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
        </button>
      )}

      {/* Main Hero Content */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-2xl space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 text-xs font-semibold tracking-wide text-[#5EEAD4]">
              <span className="w-6 h-0.5 bg-[#5EEAD4] shrink-0" />
              <span>Center of Clinical Excellence &amp; GI Surgery</span>
            </div>

            <HeroHeading />

            <p className="text-base sm:text-[17px] text-slate-200 leading-relaxed font-medium max-w-xl">
              {heroContent.subtitle}
            </p>
          </div>

          {/* Interactive Command Search Dock */}
          <div className="bg-white/95 rounded-2xl border border-white/30 shadow-xl overflow-hidden max-w-xl">
            <button
              type="button"
              onClick={() => openGlobalSearch()}
              className="w-full px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-white transition-colors text-left group"
            >
              <span className="flex items-center gap-3 text-xs sm:text-[13px] text-slate-500 truncate font-medium">
                <span className="w-8 h-8 rounded-lg bg-[#E1F2EE] text-[#1D5E54] flex items-center justify-center shrink-0">
                  <Search className="w-4 h-4" />
                </span>
                <span className="truncate">Search symptoms, ERCP, Dr. Mistry, cashless TPA...</span>
              </span>
              <span className="px-3.5 py-1.5 rounded-lg emerald-glow-btn text-white text-[11px] font-bold shrink-0 transition-all">
                Search · ⌘K
              </span>
            </button>

            <div className="px-4 py-2 bg-gradient-to-r from-[#103B34] to-[#1D5E54] flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-semibold text-[#5EEAD4] text-[11px] mr-0.5">
                  Explore:
                </span>
                {[
                  { label: 'ERCP & Endoscopy', query: 'ERCP' },
                  { label: 'GI & HPB Surgery', query: 'Surgery' },
                  { label: 'Cashless TPA', query: 'Cashless' }
                ].map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => openGlobalSearch(chip.query)}
                    className="px-2.5 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-[11px] font-semibold transition-colors"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => navigate('/ai-triage')}
                className="px-2.5 py-0.5 rounded-full bg-[#5EEAD4]/15 border border-[#5EEAD4]/35 font-bold text-[#5EEAD4] hover:bg-[#5EEAD4]/25 hover:text-white transition-colors whitespace-nowrap"
              >
                AI Symptom Triage →
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Architectural Trust Metrics */}
        <div className="mt-14 pt-8 pb-2 border-t border-white/15">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-white/15">
            <div className="px-5 py-4 md:py-1 text-center">
              <div className="mx-auto mb-2.5 w-5 h-0.5 rounded-full bg-[#5EEAD4]/60" />
              <div className="text-3xl sm:text-4xl font-bold tracking-tight text-white tabular-nums">
                <OdometerNumber value="20,000+" delayMs={100} />
              </div>
              <p className="mt-1.5 text-xs font-semibold text-emerald-100">Successful GI Surgeries</p>
              <p className="text-[11px] text-slate-300 mt-0.5">Laparoscopic &amp; HPB</p>
            </div>

            <div className="px-5 py-4 md:py-1 text-center">
              <div className="mx-auto mb-2.5 w-5 h-0.5 rounded-full bg-[#5EEAD4]/60" />
              <div className="text-3xl sm:text-4xl font-bold tracking-tight text-white tabular-nums">
                <OdometerNumber value="15+ Yrs" delayMs={200} />
              </div>
              <p className="mt-1.5 text-xs font-semibold text-emerald-100">Clinical Excellence</p>
              <p className="text-[11px] text-slate-300 mt-0.5">Vadodara &amp; Gujarat</p>
            </div>

            <div className="px-5 py-4 md:py-1 text-center">
              <div className="mx-auto mb-2.5 w-5 h-0.5 rounded-full bg-amber-400/70" />
              <div className="text-3xl sm:text-4xl font-bold tracking-tight text-white tabular-nums inline-flex items-center justify-center gap-1">
                <OdometerNumber value="4.8" delayMs={300} />
                <Star className="w-6 h-6 text-amber-400 fill-amber-400" />
              </div>
              <p className="mt-1.5 text-xs font-semibold text-emerald-100">Verified Patient Rating</p>
              <p className="text-[11px] text-slate-300 mt-0.5">500+ Patient Reviews</p>
            </div>

            <div className="px-5 py-4 md:py-1 text-center">
              <div className="mx-auto mb-2.5 w-5 h-0.5 rounded-full bg-[#5EEAD4]/60" />
              <div className="text-3xl sm:text-4xl font-bold tracking-tight text-white tabular-nums">
                <OdometerNumber value="24×7" delayMs={400} />
              </div>
              <p className="mt-1.5 text-xs font-semibold text-emerald-100">Emergency &amp; GI ICU</p>
              <p className="text-[11px] text-slate-300 mt-0.5">Round-the-Clock Triage</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
