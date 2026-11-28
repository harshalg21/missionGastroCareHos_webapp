import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Calendar, 
  Stethoscope, 
  Award, 
  Phone,
  CheckCircle2,
  ShieldCheck,
  Star
} from 'lucide-react';

const heroContent = {
  title: "Advanced Laparoscopic GI Surgery & Endoscopy",
  subtitle: "Precision surgical treatments for complex digestive disorders, gallstones, liver, and hernia. Directed by Dr. Jitendra Mistry & Senior Surgical Faculty in Vadodara.",
  badge: "NABH Accredited Center of Clinical Excellence",
  highlights: ["15,000+ Successful Procedures", "92% Same-Day Discharge", "Zero Emergency Wait Time"]
};

function CursorGradientHeading() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [gradientPos, setGradientPos] = useState({ x: 50, y: 50, isHovered: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setGradientPos({ x, y, isHovered: true });
  };

  const handleMouseLeave = () => {
    setGradientPos({ x: 50, y: 50, isHovered: false });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative cursor-pointer select-none py-1 overflow-visible"
    >
      {/* Pure Text Gradient Blend Following the Cursor with Modern Editorial Hybrid Font Pairing */}
      <h1
        className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.26] pb-2.5 sm:pb-3 overflow-visible transition-all duration-300 ease-out"
        style={{
          backgroundImage: gradientPos.isHovered
            ? `radial-gradient(circle 260px at ${gradientPos.x}% ${gradientPos.y}%, #3A9D8F 0%, #2E7D72 35%, #1D5E54 65%, #0F172A 100%)`
            : 'none',
          WebkitBackgroundClip: gradientPos.isHovered ? 'text' : undefined,
          WebkitTextFillColor: gradientPos.isHovered ? 'transparent' : '#0F172A',
          color: gradientPos.isHovered ? 'transparent' : '#0F172A',
        }}
      >
        <span>Advanced </span>
        <span
          className={`font-serif italic font-normal tracking-normal transition-colors duration-300 inline-block ${
            gradientPos.isHovered ? 'text-inherit' : 'text-[#164E43]'
          }`}
        >
          laparoscopic
        </span>
        <span> GI Surgery &amp; Endoscopy</span>
        <span
          className={`font-sans font-black transition-colors duration-300 inline-block ${
            gradientPos.isHovered ? 'text-inherit' : 'text-[#2E7D72]'
          }`}
        >
          .
        </span>
      </h1>
    </div>
  );
}

function getLocalTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function HeroSlider() {
  const [heroMousePos, setHeroMousePos] = useState({ x: 50, y: 50, isHovered: false });
  const [patientName, setPatientName] = useState('');
  const [phoneVal, setPhoneVal] = useState('');
  const [phoneErrorMsg, setPhoneErrorMsg] = useState<string | null>(null);
  const [consultDate, setConsultDate] = useState(getLocalTodayIso);
  const heroRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();

  const handlePhoneKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!/[0-9]/.test(e.key) && !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      setPhoneErrorMsg('Numbers only (0-9)*');
      setTimeout(() => setPhoneErrorMsg(null), 2500);
    }
  };

  const handlePhoneBlur = () => {
    if (phoneVal && phoneVal.length < 10) {
      setPhoneErrorMsg('Enter a valid 10-digit number*');
    } else {
      setPhoneErrorMsg(null);
    }
  };

  const handleHeroFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneVal.length !== 10) {
      setPhoneErrorMsg('Enter a valid 10-digit number*');
      return;
    }

    navigate('/book-appointment', {
      state: {
        name: patientName,
        phone: phoneVal,
        date: consultDate,
        doctor: 'Dr. Jitendra Mistry'
      }
    });
  };

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setHeroMousePos({ x, y, isHovered: true });
  };

  const handleHeroMouseLeave = () => {
    setHeroMousePos({ x: 50, y: 50, isHovered: false });
  };

  return (
    <section 
      ref={heroRef}
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={handleHeroMouseLeave}
      className="relative bg-gradient-to-b from-[#CADBE0] via-[#BFD4D9] to-[#BFD4D9] text-[#1E293B] overflow-hidden pt-12 lg:pt-16 pb-8 lg:pb-10 group/hero"
    >
      
      {/* Dynamic Ambient Glowing Orbs */}
      <div className="absolute -top-20 -left-20 w-96 h-96 bg-[#2E7D72]/20 rounded-full blur-3xl pointer-events-none animate-pulse"></div>
      <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-[#3A9D8F]/20 rounded-full blur-3xl pointer-events-none"></div>

      {/* 🌟 Interactive Signature Emerald-Teal Cursor-Following Ambient Gradient Backdrop 🌟 */}
      <div 
        className="absolute inset-0 pointer-events-none transition-all duration-300 ease-out"
        style={{
          background: heroMousePos.isHovered
            ? `radial-gradient(circle 480px at ${heroMousePos.x}% ${heroMousePos.y}%, rgba(29, 94, 84, 0.28) 0%, rgba(46, 125, 114, 0.18) 35%, rgba(15, 23, 42, 0.08) 65%, transparent 80%)`
            : 'none'
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Hero Text Content */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Editorial Kicker / Eyebrow with Em-Dash Rule */}
            <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.18em] text-[#164E43]">
              <span className="w-6 h-[2px] bg-[#1D5E54] shrink-0" />
              <span>Center of Clinical Excellence &amp; GI Surgery</span>
            </div>

            {/* Pure Text Gradient Blend Following the Cursor */}
            <CursorGradientHeading />

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-[#334155] leading-relaxed font-medium max-w-xl">
              {heroContent.subtitle}
            </p>

            {/* Bullet Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              {heroContent.highlights.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs font-semibold text-[#1E293B] bg-white/90 backdrop-blur-md border border-[#A9C3C9] px-3.5 py-2.5 rounded-2xl shadow-sm hover:border-[#2E7D72] hover:-translate-y-1 transition-all">
                  <CheckCircle2 className="w-4 h-4 text-[#2E7D72] shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

          </div>

          {/* Right Column: Frosted Glass Appointment Card */}
          <div className="lg:col-span-5">
            <div className="bg-white/95 backdrop-blur-md border border-[#A9C3C9] p-6 sm:p-7 rounded-3xl shadow-xl space-y-4 text-[#1E293B] relative overflow-hidden">
              
              <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                <div className="flex items-center gap-2 text-[#0F172A] font-extrabold text-base">
                  <Stethoscope className="w-5 h-5 text-[#2E7D72]" />
                  <span>Quick Consultation Booking</span>
                </div>
              </div>

              <form onSubmit={handleHeroFormSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1">Consulting Specialist</label>
                  <div className="w-full bg-[#FAFBFB] border border-[#BDE3DB] rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 shadow-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-lg medical-emerald-gradient flex items-center justify-center text-white shrink-0 shadow-xs">
                        <Stethoscope className="w-3.5 h-3.5 text-white" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#164E43] leading-tight truncate">
                          Dr. Jitendra Mistry
                        </div>
                        <div className="text-[10px] text-[#475569] font-medium truncate">
                          Senior Gastroenterologist &amp; GI Endoscopist
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* Note: Other specialists retained for future multi-doctor rosters:
                  Dr. Saurabh Dey (GI & Laparoscopic Surgery)
                  Dr. Deepali Mistry (Consultant Gastroenterologist)
                  Dr. Himani Patel (HPB & Liver Specialist)
                  Dr. Parul Mistry (Critical Care & Anesthesia)
                  */}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#334155] mb-1">Patient Name</label>
                    <input
                      type="text"
                      placeholder="Full Name"
                      required
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      className="w-full bg-[#FAFBFB] border border-[#A9C3C9] rounded-xl px-3.5 py-2.5 text-xs text-[#1E293B] placeholder-[#94A3B8] focus:outline-none focus:border-[#2E7D72] font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334155] mb-1">Mobile Phone</label>
                    <div className="relative">
                      <input
                        type="tel"
                        inputMode="numeric"
                        pattern="[0-9]{10}"
                        maxLength={10}
                        placeholder="98765 43210"
                        required
                        value={phoneVal}
                        onChange={(e) => {
                          const cleaned = e.target.value.replace(/\D/g, '').slice(0, 10);
                          setPhoneVal(cleaned);
                          if (cleaned.length === 10) setPhoneErrorMsg(null);
                        }}
                        onBlur={handlePhoneBlur}
                        onKeyDown={handlePhoneKeyDown}
                        className={`w-full bg-[#FAFBFB] rounded-xl px-3.5 py-2.5 text-xs text-[#1E293B] placeholder-[#94A3B8] font-medium transition-all ${
                          phoneErrorMsg 
                            ? 'border border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-400/30 pr-8' 
                            : 'border border-[#A9C3C9] focus:outline-none focus:border-[#2E7D72] focus:ring-1 focus:ring-[#2E7D72]'
                        }`}
                      />
                      {phoneErrorMsg && (
                        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                          <span className="w-4 h-4 rounded-full bg-red-500 text-white flex items-center justify-center text-[11px] font-bold">
                            ×
                          </span>
                        </div>
                      )}
                    </div>
                    {phoneErrorMsg && (
                      <p className="text-[10px] text-red-500 font-medium mt-1 animate-in fade-in duration-200">
                        {phoneErrorMsg}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1">Preferred Consultation Date</label>
                  <input
                    type="date"
                    required
                    min={getLocalTodayIso()}
                    value={consultDate}
                    onChange={(e) => setConsultDate(e.target.value)}
                    className="w-full bg-[#FAFBFB] border border-[#A9C3C9] rounded-xl px-3.5 py-2.5 text-xs text-[#1E293B] focus:outline-none focus:border-[#2E7D72] font-medium"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-2xl font-bold text-white pastel-emerald-gradient hover:opacity-95 transition-all text-xs tracking-wide shadow-md active:scale-95 flex items-center justify-center gap-2 hover:-translate-y-0.5"
                >
                  <Calendar className="w-4 h-4 stroke-[2.5]" />
                  <span>Confirm Slot Selection</span>
                </button>
              </form>

              <div className="pt-2 text-center border-t border-slate-100">
                <p className="text-[11px] text-[#64748B] font-medium">
                  Prefer WhatsApp? <a href="https://wa.me/919925329142" target="_blank" rel="noopener noreferrer" className="text-[#1D5E54] font-bold hover:underline">Book via WhatsApp →</a>
                </p>
              </div>

            </div>
          </div>

        </div>

        {/* Floating Stats Cards */}
        <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-5 pt-8 border-t border-[#A9C3C9]">
          
          <div className="bg-white/90 backdrop-blur-md border border-[#A9C3C9] p-4.5 rounded-2xl text-center space-y-1 shadow-sm hover:-translate-y-1.5 transition-all duration-300 group">
            <div className="w-8 h-8 rounded-full bg-[#E1F2EE] text-[#1D5E54] flex items-center justify-center mx-auto mb-1 group-hover:scale-110 transition-transform">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <span className="text-2xl sm:text-3xl font-extrabold text-[#1D5E54]">20,000+</span>
            <p className="text-xs text-[#334155] font-semibold">Successful GI Surgeries</p>
          </div>

          <div className="bg-white/90 backdrop-blur-md border border-[#A9C3C9] p-4.5 rounded-2xl text-center space-y-1 shadow-sm hover:-translate-y-1.5 transition-all duration-300 group">
            <div className="w-8 h-8 rounded-full bg-[#E1F2EE] text-[#1D5E54] flex items-center justify-center mx-auto mb-1 group-hover:scale-110 transition-transform">
              <Award className="w-4 h-4" />
            </div>
            <span className="text-2xl sm:text-3xl font-extrabold text-[#1D5E54]">15+ Years</span>
            <p className="text-xs text-[#334155] font-semibold">Clinical Excellence</p>
          </div>

          <div className="bg-white/90 backdrop-blur-md border border-[#A9C3C9] p-4.5 rounded-2xl text-center space-y-1 shadow-sm hover:-translate-y-1.5 transition-all duration-300 group">
            <div className="w-8 h-8 rounded-full bg-[#E1F2EE] text-[#1D5E54] flex items-center justify-center mx-auto mb-1 group-hover:scale-110 transition-transform">
              <Star className="w-4 h-4 text-amber-500 fill-current" />
            </div>
            <span className="text-2xl sm:text-3xl font-extrabold text-[#1D5E54]">4.8★ Rating</span>
            <p className="text-xs text-[#334155] font-semibold">500+ Patient Reviews</p>
          </div>

          <div className="bg-white/90 backdrop-blur-md border border-[#A9C3C9] p-4.5 rounded-2xl text-center space-y-1 shadow-sm hover:-translate-y-1.5 transition-all duration-300 group">
            <div className="w-8 h-8 rounded-full bg-[#E1F2EE] text-[#1D5E54] flex items-center justify-center mx-auto mb-1 group-hover:scale-110 transition-transform">
              <Phone className="w-4 h-4 text-rose-600" />
            </div>
            <span className="text-2xl sm:text-3xl font-extrabold text-[#1D5E54]">24x7</span>
            <p className="text-xs text-[#334155] font-semibold">Emergency &amp; ICU Support</p>
          </div>

        </div>

      </div>
    </section>
  );
}

export { HeroSlider, HeroSlider as Heroslider };
