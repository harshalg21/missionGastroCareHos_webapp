import React from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Clock,
  ShieldCheck,
  Instagram,
  Facebook,
  Linkedin,
  Youtube,
  Send
} from 'lucide-react';

export default function Footer() {
  return (
    <footer id="site-footer" className="bg-[#1E293B] text-[#CBD5E1] text-sm font-mayo print:hidden">
      {/* Top Accreditation & Emergency Banner */}
      <div className="bg-[#E1F2EE] border-b border-[#BDE3DB] py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white border border-[#BDE3DB] flex items-center justify-center text-[#1D5E54] shadow-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-[#0F172A] font-extrabold text-base">NABH Accredited Gastro Care Hospital</h4>
              <p className="text-xs text-[#334155] font-medium">Adhering to strict international clinical protocols &amp; patient safety standards.</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="tel:+919925329142"
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm transition-colors shadow-sm"
            >
              <Phone className="w-4 h-4 animate-bounce" />
              <span>Emergency 24x7: (+91) 99253 29142</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main 4-Column Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

        {/* Col 1: About Hospital */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <img
              src="/mgc-logo-icon.png"
              alt="Mission Gastrocare Official Emblem"
              className="w-10 h-10 rounded-xl shadow-sm object-contain bg-white p-0.5 border border-[#BDE3DB]"
            />
            <span className="font-extrabold text-lg tracking-tight text-white">
              MISSION GASTROCARE
            </span>
          </div>
          <p className="text-xs text-[#94A3B8] leading-relaxed font-medium">
            Vadodara&apos;s premier super-specialty hospital for Gastroenterology, Hepato-Pancreato-Biliary (HPB) Surgery, Bariatric Surgery, GI Oncology &amp; Advanced Endoscopy.
          </p>
          <div className="pt-2 flex items-center gap-3">
            <a
              href="https://www.instagram.com/missiongastrocare"
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 rounded-lg bg-[#334155] border border-[#475569] flex items-center justify-center text-[#E2E8F0] hover:text-[#5EEAD4] hover:border-[#5EEAD4] transition-colors"
              aria-label="Instagram"
            >
              <Instagram className="w-4 h-4" />
            </a>
            <a
              href="https://www.facebook.com/p/Mission-Gastrocare-100068558808602/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 rounded-lg bg-[#334155] border border-[#475569] flex items-center justify-center text-[#E2E8F0] hover:text-[#5EEAD4] hover:border-[#5EEAD4] transition-colors"
              aria-label="Facebook"
            >
              <Facebook className="w-4 h-4" />
            </a>
            <a
              href="https://www.linkedin.com/company/mission-gastrocare-vadodara"
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 rounded-lg bg-[#334155] border border-[#475569] flex items-center justify-center text-[#E2E8F0] hover:text-[#5EEAD4] hover:border-[#5EEAD4] transition-colors"
              aria-label="LinkedIn"
            >
              <Linkedin className="w-4 h-4" />
            </a>
            <a
              href="https://www.youtube.com/@drjitendramistry"
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 rounded-lg bg-[#334155] border border-[#475569] flex items-center justify-center text-[#E2E8F0] hover:text-[#EF4444] hover:border-[#EF4444] transition-colors"
              aria-label="Dr. Jitendra Mistry YouTube Channel"
            >
              <Youtube className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Col 2: Quick Links */}
        <div>
          <h5 className="text-white font-bold text-sm uppercase tracking-wider mb-4 border-b border-[#334155] pb-2">
            Quick Navigation
          </h5>
          <ul className="space-y-2 text-xs font-medium">
            <li>
              <Link to="/about" className="hover:text-[#5EEAD4] transition-colors">About Our Hospital</Link>
            </li>
            <li>
              <Link to="/doctors" className="hover:text-[#5EEAD4] transition-colors">Specialist Doctors Team</Link>
            </li>
            <li>
              <Link to="/services" className="hover:text-[#5EEAD4] transition-colors">Specialties &amp; Procedures</Link>
            </li>
            <li>
              <Link to="/facilities" className="hover:text-[#5EEAD4] transition-colors">Facilities &amp; Ward Rooms</Link>
            </li>
            <li>
              <Link to="/media" className="hover:text-[#5EEAD4] transition-colors">Media &amp; News Coverage</Link>
            </li>
            <li>
              <Link to="/careers" className="hover:text-[#5EEAD4] transition-colors text-[#5EEAD4] font-bold">Careers &amp; Openings</Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-[#5EEAD4] transition-colors">Contact Us &amp; Maps</Link>
            </li>
            <li>
              <Link to="/patient-rights" className="hover:text-[#5EEAD4] transition-colors">Patient Charter &amp; Rights</Link>
            </li>
            <li>
              <Link to="/sitemap" className="hover:text-[#5EEAD4] transition-colors text-[#5EEAD4]">Hospital Site Map</Link>
            </li>
            <li>
              <Link to="/admin" className="hover:text-[#5EEAD4] transition-colors text-emerald-400 font-semibold flex items-center gap-1">
                <span>Doctor Admin Portal 🔒</span>
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 3: Key Clinical Services */}
        <div>
          <h5 className="text-white font-bold text-sm uppercase tracking-wider mb-4 border-b border-[#334155] pb-2">
            Clinical Specialties
          </h5>
          <ul className="space-y-2.5 text-xs font-medium">
            <li>
              <Link to="/services#gi-surgery" className="hover:text-[#5EEAD4] transition-colors">Laparoscopic GI Surgery</Link>
            </li>
            <li>
              <Link to="/services#hpb" className="hover:text-[#5EEAD4] transition-colors">HPB &amp; Liver Surgery</Link>
            </li>
            <li>
              <Link to="/services#bariatric" className="hover:text-[#5EEAD4] transition-colors">Bariatric &amp; Weight Loss</Link>
            </li>
            <li>
              <Link to="/services#gi-cancer" className="hover:text-[#5EEAD4] transition-colors">GI Oncology &amp; Tumor Board</Link>
            </li>
            <li>
              <Link to="/services#endoscopy" className="hover:text-[#5EEAD4] transition-colors">Therapeutic Endoscopy &amp; ERCP</Link>
            </li>
            <li>
              <Link to="/facilities#icu" className="hover:text-[#5EEAD4] transition-colors">Intensive Care Unit (ICU)</Link>
            </li>
          </ul>
        </div>

        {/* Col 4: Contact & Hospital Address */}
        <div className="space-y-3 font-medium">
          <h5 className="text-white font-bold text-sm uppercase tracking-wider border-b border-[#334155] pb-2">
            Hospital Contact
          </h5>

          <div className="flex items-start gap-2.5 text-xs">
            <MapPin className="w-4 h-4 text-[#5EEAD4] shrink-0 mt-0.5" />
            <a
              href="https://maps.google.com/?q=Mission+Gastrocare+Vadodara"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#5EEAD4] transition-colors"
            >
              &quot;Doctor House&quot;, 19 Windward Park, Jetalpur Road, Vadodara 390020
            </a>
          </div>

          <div className="flex items-center gap-2.5 text-xs">
            <Phone className="w-4 h-4 text-[#5EEAD4] shrink-0" />
            <div className="flex flex-col">
              <a href="tel:+919925329142" className="hover:text-[#5EEAD4] font-bold">(+91) 99253 29142</a>
              <a href="tel:02652393766" className="hover:text-[#5EEAD4]">0265-2393766</a>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-xs">
            <Clock className="w-4 h-4 text-[#5EEAD4] shrink-0" />
            <span>OPD: 3:00 PM - 6:00 PM (24x7 Emergency)</span>
          </div>

          {/* Newsletter Signup */}
          <div className="pt-2">
            <p className="text-[11px] font-semibold text-[#CBD5E1] mb-2">Subscribe for GI Health Updates</p>
            <form onSubmit={(e) => { e.preventDefault(); alert('Thank you for subscribing to Mission Gastrocare Health Tips!'); }} className="flex gap-1.5">
              <input
                type="email"
                placeholder="Enter email address"
                required
                className="w-full bg-[#334155] border border-[#475569] rounded-lg px-3 py-1.5 text-xs text-white placeholder-[#94A3B8] focus:outline-none focus:border-[#5EEAD4]"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg pastel-emerald-gradient text-white font-bold text-xs shrink-0 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>

      </div>

      {/* Merged Mayo Clinic-Inspired Legal Compliance & Signature Footer Area */}
      <div className="bg-gradient-to-b from-[#0F172A] via-[#09101F] to-[#050811] border-t border-[#334155]/60 font-mayo text-[#94A3B8] antialiased">
        {/* Tier 1: Mayo Clinic-Style Compliance & Patient Legal Rights */}
        <div className="py-3.5 px-4 sm:px-6 lg:px-8 text-[11px] sm:text-[11.5px] lg:text-xs">
          <div className="max-w-7xl mx-auto flex flex-wrap lg:flex-nowrap items-center justify-center gap-x-2 sm:gap-x-3 lg:gap-x-3.5 xl:gap-x-4 gap-y-1.5 text-center font-normal tracking-wide">
            <Link to="/terms-and-conditions" className="hover:text-white hover:underline underline-offset-4 decoration-[#94A3B8]/60 transition-colors whitespace-nowrap shrink-0">
              Terms &amp; Conditions
            </Link>
            <span className="text-[#334155] hidden sm:inline" aria-hidden="true">•</span>
            <Link to="/privacy-policy" className="hover:text-white hover:underline underline-offset-4 decoration-[#94A3B8]/60 transition-colors whitespace-nowrap shrink-0">
              Privacy Policy
            </Link>
            <span className="text-[#334155] hidden sm:inline" aria-hidden="true">•</span>
            <Link to="/patient-rights#privacy-practices" className="hover:text-white hover:underline underline-offset-4 decoration-[#94A3B8]/60 transition-colors whitespace-nowrap shrink-0">
              Privacy Practices
            </Link>
            <span className="text-[#334155] hidden sm:inline" aria-hidden="true">•</span>
            <Link to="/patient-rights#nondiscrimination" className="hover:text-white hover:underline underline-offset-4 decoration-[#94A3B8]/60 transition-colors whitespace-nowrap shrink-0">
              Nondiscrimination Notice
            </Link>
            <span className="text-[#334155] hidden sm:inline" aria-hidden="true">•</span>
            <Link to="/accessibility" className="hover:text-white hover:underline underline-offset-4 decoration-[#94A3B8]/60 transition-colors whitespace-nowrap shrink-0">
              Accessibility Statement
            </Link>
            <span className="text-[#334155] hidden sm:inline" aria-hidden="true">•</span>
            <Link to="/patient-rights#advertising-policy" className="hover:text-white hover:underline underline-offset-4 decoration-[#94A3B8]/60 transition-colors whitespace-nowrap shrink-0">
              Advertising Policy
            </Link>
            <span className="text-[#334155] hidden sm:inline" aria-hidden="true">•</span>
            <Link to="/sitemap" className="hover:text-white hover:underline underline-offset-4 decoration-[#94A3B8]/60 transition-colors whitespace-nowrap shrink-0">
              Site Map
            </Link>
            <span className="text-[#334155] hidden sm:inline" aria-hidden="true">•</span>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('open_cookie_preferences'))}
              className="hover:text-white hover:underline underline-offset-4 decoration-[#94A3B8]/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Manage Cookies
            </button>
          </div>
        </div>

        {/* Faded Horizon Gradient Line of Separation */}
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-px w-full bg-gradient-to-r from-transparent via-[#334155]/60 to-transparent" />
        </div>

        {/* Tier 2: Legal Copyright & Harshal & Team Signature Branding */}
        <div className="py-4 px-4 sm:px-6 lg:px-8 text-xs">
          <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-4">

            {/* Left: Copyright */}
            <p className="shrink-0 font-normal text-center lg:text-left text-[#94A3B8] text-[11.5px] sm:text-xs">
              © {new Date().getFullYear()} Mission Gastrocare, Vadodara. All rights reserved.
            </p>

            {/* Center: Harshal & Team Signature Branding Badge */}
            <div className="flex items-center gap-2.5 group/signature cursor-default px-4 py-1.5 rounded-full bg-[#1E293B]/60 border border-[#334155]/80 hover:border-[#5EEAD4] hover:bg-[#0B2E28] hover:shadow-[0_0_20px_rgba(94,234,212,0.3)] transition-all duration-300 backdrop-blur-sm">
              <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#5EEAD4]"></span>
              </span>
              <p className="text-slate-300 font-semibold text-xs tracking-wide transition-colors group-hover/signature:text-white flex items-center gap-1.5">
                <span>Crafted with</span>
                <span className="inline-block group-hover/signature:scale-125 group-hover/signature:rotate-12 transition-transform duration-300">💛</span>
                <span>Love &amp;</span>
                <span className="inline-block group-hover/signature:scale-125 group-hover/signature:-rotate-12 transition-transform duration-300">🔥</span>
                <span>Passion by</span>
                <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-emerald-300 to-teal-200 group-hover/signature:from-amber-200 group-hover/signature:via-emerald-200 group-hover/signature:to-white text-xs tracking-wider group-hover/signature:drop-shadow-[0_0_10px_rgba(94,234,212,0.6)] transition-all">
                  Harshal &amp; Team
                </span>
                <span className="inline-block group-hover/signature:scale-125 transition-transform duration-300">✨</span>
              </p>
            </div>

            {/* Right: Quick Links */}
            <div className="flex items-center gap-3 text-[#94A3B8] text-[11.5px] sm:text-xs font-normal shrink-0">
              <span>NABH Accredited</span>
              <span className="text-[#334155]">•</span>
              <Link to="/patient-rights" className="hover:text-[#5EEAD4] transition-colors">Patient Charter</Link>
              <span className="text-[#334155]">•</span>
              <Link to="/careers" className="hover:text-[#5EEAD4] transition-colors">Careers</Link>
              <span className="text-[#334155]">•</span>
              <Link to="/contact" className="hover:text-[#5EEAD4] transition-colors">Contact</Link>
            </div>

          </div>
        </div>
      </div>
    </footer>
  );
}
