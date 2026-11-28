import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Eye,
  Keyboard,
  Volume2,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  Sparkles,
  HelpCircle,
  Laptop
} from 'lucide-react';

export default function Accessibility() {
  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-8">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#164E43] via-[#1D5E54] to-[#2E7D72] text-white rounded-3xl p-8 sm:p-12 shadow-xl space-y-4">
        <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-emerald-100 text-xs font-bold uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4 text-emerald-300" />
          WCAG 2.1 Level AA Conformance
        </span>
        <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
          Digital Accessibility Statement
        </h1>
        <p className="text-emerald-100 text-xs sm:text-base max-w-2xl leading-relaxed">
          Mission Gastrocare is committed to providing a digitally inclusive, barrier-free healthcare web experience so every patient, family member, and caregiver can easily access clinical information, book doctor appointments, and navigate our hospital services.
        </p>
        <div className="pt-2 text-[11px] text-emerald-200 font-medium">
          Statement Date: 2026 | Reviewed &amp; Maintained by Hospital Clinical Informatics Team
        </div>
      </div>

      {/* Main Accessibility Content Card */}
      <div className="bg-white border border-[#A9C3C9] rounded-3xl p-6 sm:p-10 space-y-8 shadow-sm text-[#0F172A]">
        
        {/* Commitment Statement */}
        <div className="space-y-3">
          <h2 className="text-lg font-black text-[#1D5E54] flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#2E7D72]" />
            Our Universal Healthcare Access Commitment
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed font-medium">
            Healthcare information must be accessible to everyone. We actively engineer and audit our digital interfaces to align with the <strong className="text-[#0F172A]">World Wide Web Consortium (W3C) Web Content Accessibility Guidelines (WCAG) 2.1 Level AA</strong> standards, ensuring our platform is perceivable, operable, understandable, and robust for visitors of all abilities.
          </p>
        </div>

        {/* Core Accessibility Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] p-5 rounded-2xl space-y-2.5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E1F2EE] text-[#1D5E54] flex items-center justify-center shrink-0">
                <Keyboard className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#0F172A]">Full Keyboard Operability</h3>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Every appointment form, modal dialog, navigation link, and AI chat widget can be fully navigated using standard keyboard controls (<kbd className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-800 text-[10px] font-mono">Tab</kbd>, <kbd className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-800 text-[10px] font-mono">Shift+Tab</kbd>, <kbd className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-800 text-[10px] font-mono">Enter</kbd>, and <kbd className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-800 text-[10px] font-mono">Esc</kbd>).
            </p>
          </div>

          <div className="bg-[#F8FAFC] border border-[#E2E8F0] p-5 rounded-2xl space-y-2.5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E1F2EE] text-[#1D5E54] flex items-center justify-center shrink-0">
                <Eye className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#0F172A]">High Color Contrast &amp; Blur Shield</h3>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              All text meets or exceeds WCAG 4.5:1 color contrast ratios. Sensitive medical surgical photographs are shielded by default with our <strong className="text-[#0F172A]">Medical Discretion Blur Shield</strong>, giving patients control over viewing clinical imagery.
            </p>
          </div>

          <div className="bg-[#F8FAFC] border border-[#E2E8F0] p-5 rounded-2xl space-y-2.5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E1F2EE] text-[#1D5E54] flex items-center justify-center shrink-0">
                <Volume2 className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#0F172A]">Screen Reader Friendly Semantics</h3>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              We employ semantic HTML5 landmarks (<code className="text-[#1D5E54]">&lt;header&gt;</code>, <code className="text-[#1D5E54]">&lt;main&gt;</code>, <code className="text-[#1D5E54]">&lt;footer&gt;</code>, <code className="text-[#1D5E54]">&lt;nav&gt;</code>), explicit ARIA labels, descriptive image alt text, and form input associations for JAWS, NVDA, and VoiceOver screen readers.
            </p>
          </div>

          <div className="bg-[#F8FAFC] border border-[#E2E8F0] p-5 rounded-2xl space-y-2.5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E1F2EE] text-[#1D5E54] flex items-center justify-center shrink-0">
                <Laptop className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#0F172A]">Zoom &amp; Responsive Fluidity</h3>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Our layouts scale seamlessly up to 200% zoom without horizontal clipping, overlap, or loss of functionality across mobile smartphones, tablets, and desktop displays.
            </p>
          </div>

        </div>

        {/* Measures Taken by Hospital */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h2 className="text-lg font-black text-[#1D5E54] flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#2E7D72]" />
            Ongoing Testing &amp; Technical Measures
          </h2>
          <ul className="space-y-2 text-xs sm:text-sm text-[#475569] font-medium">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Routine automated accessibility scans with axe-core and Chrome Lighthouse auditing.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Manual keyboard-only navigation audits across all patient registration and appointment workflows.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Regular review of clinical terminology to maintain plain-language summaries for complex surgical procedures.</span>
            </li>
          </ul>
        </div>

        {/* Feedback & Contact Information */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h2 className="text-lg font-black text-[#1D5E54] flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#2E7D72]" />
            Feedback &amp; Accessibility Assistance
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed font-medium">
            We welcome your feedback on the accessibility of Mission Gastrocare. If you encounter any accessibility barrier or need information in an alternative format (large print, audio assistance, or assistance in Gujarati / Hindi / English), please reach out to our team:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="bg-[#E1F2EE] p-4 rounded-2xl border border-[#BDE3DB] space-y-1">
              <Phone className="w-5 h-5 text-[#1D5E54]" />
              <span className="block text-xs font-bold text-[#0F172A]">Telephone Support</span>
              <a href="tel:+919925329142" className="text-xs text-[#1D5E54] hover:underline font-semibold block">
                (+91) 99253 29142
              </a>
              <span className="text-[10px] text-[#64748B]">OPD Help Desk (3:00 PM - 6:00 PM)</span>
            </div>

            <div className="bg-[#E1F2EE] p-4 rounded-2xl border border-[#BDE3DB] space-y-1">
              <Mail className="w-5 h-5 text-[#1D5E54]" />
              <span className="block text-xs font-bold text-[#0F172A]">Email Inquiries</span>
              <a href="mailto:info@missiongastrocare.com" className="text-xs text-[#1D5E54] hover:underline font-semibold block">
                info@missiongastrocare.com
              </a>
              <span className="text-[10px] text-[#64748B]">Subject: Accessibility Feedback</span>
            </div>

            <div className="bg-[#E1F2EE] p-4 rounded-2xl border border-[#BDE3DB] space-y-1">
              <MapPin className="w-5 h-5 text-[#1D5E54]" />
              <span className="block text-xs font-bold text-[#0F172A]">In-Person Assistance</span>
              <span className="text-xs text-[#334155] font-semibold block">
                Doctor House, 19 Windward Park
              </span>
              <span className="text-[10px] text-[#64748B]">Jetalpur Road, Vadodara 390020</span>
            </div>
          </div>
        </div>

      </div>

      {/* Quick Navigation Footer */}
      <div className="flex items-center justify-between text-xs text-[#475569] px-2 font-medium">
        <Link to="/" className="text-[#1D5E54] hover:underline font-bold">
          ← Back to Hospital Home
        </Link>
        <Link to="/sitemap" className="text-[#1D5E54] hover:underline font-bold">
          View Hospital Site Map →
        </Link>
      </div>

    </div>
  );
}