import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Calendar, 
  Stethoscope, 
  Search,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { openGlobalSearch } from './GlobalSearchModal';
import { apiRequest, ApiClientError } from '../lib/api';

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
        className="text-4xl sm:text-5xl lg:text-[54px] font-black tracking-tight leading-[1.15] pb-2 overflow-visible transition-all duration-300 ease-out"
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
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
}

function buildWhatsAppBookingUrl(params: {
  bookingRef?: string;
  patientName: string;
  phone: string;
  opdDate: string;
}): string {
  const lines = [
    'Hello Mission Gastrocare, I would like to request an Online / Coordinator-Scheduled consultation.',
    params.bookingRef ? `• Booking Ref: ${params.bookingRef}` : null,
    `• Patient Name: ${params.patientName}`,
    `• Mobile: ${params.phone}`,
    `• Preferred Date: ${params.opdDate}`
  ].filter(Boolean);
  return `https://wa.me/919925329142?text=${encodeURIComponent(lines.join('\n'))}`;
}

export default function HeroSlider() {
  const [heroMousePos, setHeroMousePos] = useState({ x: 50, y: 50, isHovered: false });
  const [patientName, setPatientName] = useState('');
  const [phoneVal, setPhoneVal] = useState('');
  const [phoneErrorMsg, setPhoneErrorMsg] = useState<string | null>(null);
  const [consultDate, setConsultDate] = useState(getLocalTodayIso);
  const [defaultDoctorId, setDefaultDoctorId] = useState<string | null>(null);
  const [waLoading, setWaLoading] = useState(false);
  const [waError, setWaError] = useState<string | null>(null);
  const [waResult, setWaResult] = useState<{ key: string; bookingRef: string; waUrl: string } | null>(null);
  const heroRef = useRef<HTMLElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const lastWaSubmissionKeyRef = useRef<string | null>(null);
  const currentWaKey = `${patientName.trim().toLowerCase()}|${phoneVal}|${consultDate}`;
  const currentWaKeyRef = useRef(currentWaKey);
  currentWaKeyRef.current = currentWaKey;
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    apiRequest<{ doctors: Array<{ id: string; name: string }> }>('/doctors')
      .then((res) => {
        const docs = res?.doctors;
        if (!active || !Array.isArray(docs) || docs.length === 0) return;
        const mistry = docs.find((d) => d.name.toLowerCase().includes('jitendra mistry'));
        if (mistry) {
          setDefaultDoctorId(mistry.id);
        }
      })
      .catch(() => {
        // Silently defer; handleWhatsAppBooking will retry or fall back gracefully
      });
    return () => {
      active = false;
    };
  }, []);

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

  const handleWhatsAppBooking = async () => {
    setWaError(null);
    setWaResult(null);
    const trimmedName = patientName.trim();

    if (trimmedName.length < 2) {
      setWaError('Enter your name above so we can save your request & pre-fill WhatsApp.');
      nameInputRef.current?.focus();
      return;
    }

    if (!/^[0-9]{10}$/.test(phoneVal)) {
      setPhoneErrorMsg('Enter a valid 10-digit number*');
      setWaError('Enter a valid 10-digit mobile number above to continue on WhatsApp.');
      phoneInputRef.current?.focus();
      return;
    }

    const submissionKey = `${trimmedName.toLowerCase()}|${phoneVal}|${consultDate}`;
    if (lastWaSubmissionKeyRef.current === submissionKey) {
      const matchingExisting = waResult?.key === submissionKey ? waResult : null;
      const directUrl =
        matchingExisting?.waUrl ||
        buildWhatsAppBookingUrl({
          bookingRef: matchingExisting?.bookingRef !== 'DIRECT' ? matchingExisting?.bookingRef : undefined,
          patientName: trimmedName,
          phone: phoneVal,
          opdDate: consultDate
        });
      setWaError(
        'This request was already submitted. Opening WhatsApp directly to avoid duplicate bookings.'
      );
      setWaResult({ key: submissionKey, bookingRef: matchingExisting?.bookingRef ?? 'DIRECT', waUrl: directUrl });
      window.open(directUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    setWaLoading(true);
    try {
      let doctorId = defaultDoctorId;
      if (!doctorId) {
        const res = await apiRequest<{ doctors: Array<{ id: string; name: string }> }>('/doctors');
        const docs = res?.doctors ?? [];
        const mistry = docs.find((d) => d.name.toLowerCase().includes('jitendra mistry'));
        if (mistry) {
          doctorId = mistry.id;
          setDefaultDoctorId(doctorId);
        }
      }

      if (!doctorId) {
        if (currentWaKeyRef.current !== submissionKey) return;
        const fallbackUrl = buildWhatsAppBookingUrl({
          patientName: trimmedName,
          phone: phoneVal,
          opdDate: consultDate
        });
        window.open(fallbackUrl, '_blank', 'noopener,noreferrer');
        setWaResult({ key: submissionKey, bookingRef: 'DIRECT', waUrl: fallbackUrl });
        return;
      }

      const booked = await apiRequest<{ bookingRef: string; opdDate: string }>(
        '/appointments/book',
        {
          method: 'POST',
          body: JSON.stringify({
            patientName: trimmedName,
            phone: phoneVal,
            doctorId,
            opdDate: consultDate,
            slotTime: 'Timing to be decided (Coordinator Call)',
            consultType: 'ONLINE',
            paymentMode: 'COUNTER',
            source: 'WHATSAPP',
            symptoms: 'Requested Online / Coordinator-Scheduled consultation via Website WhatsApp Quick Handoff'
          })
        }
      );

      lastWaSubmissionKeyRef.current = submissionKey;
      const waUrl = buildWhatsAppBookingUrl({
        bookingRef: booked.bookingRef,
        patientName: trimmedName,
        phone: phoneVal,
        opdDate: booked.opdDate || consultDate
      });

      setWaResult({ key: submissionKey, bookingRef: booked.bookingRef, waUrl });
      if (currentWaKeyRef.current !== submissionKey) return;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      const isUncertainOutcome =
        !(err instanceof ApiClientError) ||
        err.status === 0 ||
        err.status === 408 ||
        err.status >= 500 ||
        err.code === 'REQUEST_TIMEOUT' ||
        err.code === 'API_ERROR';
      if (isUncertainOutcome) {
        lastWaSubmissionKeyRef.current = submissionKey;
      }
      if (currentWaKeyRef.current !== submissionKey) return;
      const fallbackUrl = buildWhatsAppBookingUrl({
        patientName: trimmedName,
        phone: phoneVal,
        opdDate: consultDate
      });
      setWaError(
        err instanceof Error
          ? `${err.message} — You can still open WhatsApp with your details pre-filled.`
          : 'Could not save to queue right now — you can still open WhatsApp directly.'
      );
      setWaResult({ key: submissionKey, bookingRef: 'DIRECT', waUrl: fallbackUrl });
    } finally {
      setWaLoading(false);
    }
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 lg:items-stretch">
          
          {/* Left Column: Hero Text Content */}
          <div className="lg:col-span-7 flex flex-col justify-center gap-6 py-2">
            <div className="space-y-4">
              {/* Editorial Kicker / Eyebrow with Em-Dash Rule */}
              <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.18em] text-[#164E43]">
                <span className="w-6 h-[2px] bg-[#1D5E54] shrink-0" />
                <span>Center of Clinical Excellence &amp; GI Surgery</span>
              </div>

              {/* Pure Text Gradient Blend Following the Cursor */}
              <CursorGradientHeading />

              {/* Subtitle */}
              <p className="text-base sm:text-[17px] text-[#334155] leading-relaxed font-medium max-w-2xl">
                {heroContent.subtitle}
              </p>
            </div>

            {/* Craft 1A — Compact Signature Contrast Command Search Dock (secondary to Headline & Booking Card) */}
            <div className="w-full max-w-xl rounded-2xl bg-white/90 backdrop-blur-md border border-white/90 shadow-md overflow-hidden">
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
                <span className="px-3.5 py-1.5 rounded-lg bg-[#1D5E54] group-hover:bg-[#164E43] text-white text-[11px] font-bold shrink-0 transition-colors">
                  Search · ⌘K
                </span>
              </button>

              <div className="px-4 py-2 bg-gradient-to-r from-[#103B34] to-[#1D5E54] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-bold text-[#5EEAD4] uppercase tracking-wider text-[10px] mr-0.5">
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
                  className="font-bold text-[#5EEAD4] hover:text-white hover:underline transition-colors whitespace-nowrap"
                >
                  AI Symptom Triage →
                </button>
              </div>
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
                      ref={nameInputRef}
                      type="text"
                      placeholder="Full Name"
                      required
                      value={patientName}
                      onChange={(e) => {
                        setPatientName(e.target.value);
                        if (waError) setWaError(null);
                      }}
                      className="w-full bg-[#FAFBFB] border border-[#A9C3C9] rounded-xl px-3.5 py-2.5 text-xs text-[#1E293B] placeholder-[#94A3B8] focus:outline-none focus:border-[#2E7D72] font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334155] mb-1">Mobile Phone</label>
                    <div className="relative">
                      <input
                        ref={phoneInputRef}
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
                          if (waError) setWaError(null);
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

              <div className="pt-2 text-center border-t border-slate-100 space-y-1.5">
                <p className="text-[11px] text-[#64748B] font-medium">
                  Prefer WhatsApp?{' '}
                  <button
                    type="button"
                    onClick={handleWhatsAppBooking}
                    disabled={waLoading}
                    className="text-[#1D5E54] font-bold hover:underline inline-flex items-center gap-1 disabled:opacity-60"
                  >
                    {waLoading ? (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin" />
                        <span>Saving &amp; opening WhatsApp...</span>
                      </>
                    ) : (
                      <span>Book via WhatsApp →</span>
                    )}
                  </button>
                </p>

                {waError && (
                  <p className="text-[10px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 font-medium">
                    {waError}
                  </p>
                )}

                {waResult && waResult.key === currentWaKey && (
                  <div className="text-[10px] text-[#164E43] bg-[#E1F2EE] border border-[#BDE3DB] rounded-lg px-2.5 py-1.5 font-semibold flex items-center justify-center gap-1.5 flex-wrap">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#1D5E54] shrink-0" />
                    <span>
                      {waResult.bookingRef !== 'DIRECT'
                        ? `Saved Ref: ${waResult.bookingRef}`
                        : 'WhatsApp message ready'}
                    </span>
                    <a
                      href={waResult.waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-bold text-[#1D5E54] hover:text-[#0F172A]"
                    >
                      Open WhatsApp Chat →
                    </a>
                  </div>
                )}
              </div>

            </div>
          </div>

        </div>

        {/* Open Architectural Trust Metrics (Box-free, Spectrum-inspired) */}
        <div className="mt-16 pt-10 pb-2 border-t border-[#1D5E54]/15">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[#1D5E54]/15">
            <div className="group px-5 py-4 md:py-1 text-center transition-transform duration-200 hover:-translate-y-0.5">
              <div className="mx-auto mb-2.5 w-5 h-0.5 rounded-full bg-[#2E7D72]/40 group-hover:w-8 group-hover:bg-[#1D5E54] transition-all" />
              <div className="text-3xl sm:text-4xl font-black tracking-tight text-[#164E43] tabular-nums">
                20,000+
              </div>
              <p className="mt-1.5 text-xs font-semibold text-[#334155]">Successful GI Surgeries</p>
              <p className="text-[11px] text-[#475569]/80 mt-0.5">Laparoscopic &amp; HPB</p>
            </div>

            <div className="group px-5 py-4 md:py-1 text-center transition-transform duration-200 hover:-translate-y-0.5">
              <div className="mx-auto mb-2.5 w-5 h-0.5 rounded-full bg-[#2E7D72]/40 group-hover:w-8 group-hover:bg-[#1D5E54] transition-all" />
              <div className="text-3xl sm:text-4xl font-black tracking-tight text-[#164E43] tabular-nums">
                15+ Yrs
              </div>
              <p className="mt-1.5 text-xs font-semibold text-[#334155]">Clinical Excellence</p>
              <p className="text-[11px] text-[#475569]/80 mt-0.5">Vadodara &amp; Gujarat</p>
            </div>

            <div className="group px-5 py-4 md:py-1 text-center transition-transform duration-200 hover:-translate-y-0.5">
              <div className="mx-auto mb-2.5 w-5 h-0.5 rounded-full bg-amber-500/50 group-hover:w-8 group-hover:bg-amber-500 transition-all" />
              <div className="text-3xl sm:text-4xl font-black tracking-tight text-[#164E43] tabular-nums">
                4.8<span className="text-amber-500">★</span>
              </div>
              <p className="mt-1.5 text-xs font-semibold text-[#334155]">Verified Patient Rating</p>
              <p className="text-[11px] text-[#475569]/80 mt-0.5">500+ Patient Reviews</p>
            </div>

            <div className="group px-5 py-4 md:py-1 text-center transition-transform duration-200 hover:-translate-y-0.5">
              <div className="mx-auto mb-2.5 w-5 h-0.5 rounded-full bg-[#2E7D72]/40 group-hover:w-8 group-hover:bg-[#1D5E54] transition-all" />
              <div className="text-3xl sm:text-4xl font-black tracking-tight text-[#164E43] tabular-nums">
                24×7
              </div>
              <p className="mt-1.5 text-xs font-semibold text-[#334155]">Emergency &amp; GI ICU</p>
              <p className="text-[11px] text-[#475569]/80 mt-0.5">Round-the-Clock Triage</p>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}

export { HeroSlider, HeroSlider as Heroslider };
