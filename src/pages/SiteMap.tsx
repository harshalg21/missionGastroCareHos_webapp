import React from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  Stethoscope,
  Activity,
  Building2,
  Users,
  ShieldCheck,
  FileText,
  Calendar,
  HelpCircle,
  ArrowRight
} from 'lucide-react';

interface SiteMapSection {
  title: string;
  icon: React.ReactNode;
  description: string;
  links: {
    label: string;
    path: string;
    badge?: string;
    description?: string;
  }[];
}

const sitemapData: SiteMapSection[] = [
  {
    title: 'Clinical Specialties & Procedures',
    icon: <Activity className="w-5 h-5 text-[#2E7D72]" />,
    description: 'Advanced surgical & medical gastroenterology services in Vadodara.',
    links: [
      { label: 'Laparoscopic GI & Hernia Surgery', path: '/services#gi-surgery', description: 'Minimally invasive gallbladder, appendix & complex hernia repair' },
      { label: 'HPB & Liver Surgery', path: '/services#hpb', description: 'Liver resections, pancreatic surgery & biliary reconstructive care' },
      { label: 'Bariatric & Metabolic Weight Loss', path: '/services#bariatric', description: 'Sleeve gastrectomy & gastric bypass for obesity management' },
      { label: 'GI Oncology & Colorectal Cancer', path: '/services#gi-cancer', description: 'Multidisciplinary tumor board & gastrointestinal oncotherapy' },
      { label: 'Therapeutic Endoscopy & ERCP', path: '/services#endoscopy', description: 'Diagnostic endoscopy, colonoscopy, stenting & stone extraction' },
      { label: 'Pediatric GI & Emergency Surgery', path: '/services#pediatric', description: 'Pediatric gastrointestinal conditions & acute trauma response' },
    ],
  },
  {
    title: 'Doctors & Clinical Leadership',
    icon: <Stethoscope className="w-5 h-5 text-[#2E7D72]" />,
    description: 'Expert gastro surgeons, physicians, and clinical care team.',
    links: [
      { label: 'Specialist Doctors & Faculty Directory', path: '/doctors', description: 'Credentials, fellowship training, and OPD consultation schedules' },
      { label: 'Dr. Jitendra Mistry (Chief GI & Bariatric Surgeon)', path: '/doctors', badge: 'Chief Surgeon', description: 'Over 20+ years of high-volume surgical excellence in Vadodara' },
      { label: 'Doctor Admin & OPD Schedule Portal', path: '/admin', badge: 'Staff Only', description: 'Secure hospital scheduling and clinical schedule management' },
    ],
  },
  {
    title: 'Hospital Facilities & Infrastructure',
    icon: <Building2 className="w-5 h-5 text-[#2E7D72]" />,
    description: 'NABH-compliant clinical infrastructure & patient ward suites.',
    links: [
      { label: 'Facilities & Clinical Infrastructure Overview', path: '/facilities', description: 'Full facility tour and equipment specifications' },
      { label: 'Modular Operation Theaters (Class 100 HEPA)', path: '/facilities#ot', description: 'Laminar air flow suites for zero-infection surgery' },
      { label: 'Intensive Care Unit (ICU & HDU)', path: '/facilities#icu', description: 'Continuous hemodynamic monitoring & post-op resuscitation' },
      { label: 'Endoscopy & Colonoscopy Daycare Suite', path: '/facilities#endoscopy-suite', description: 'Dedicated recovery bays and high-definition Olympus towers' },
      { label: 'Inpatient Rooms (Deluxe, Private & Sharing)', path: '/facilities#rooms', description: 'Hygienic patient accommodation with dedicated nursing' },
      { label: '24x7 Pathology Lab & Hospital Pharmacy', path: '/facilities#diagnostics', description: 'Rapid automated blood gas, CBC, and emergency medicines' },
    ],
  },
  {
    title: 'Patient Care & Digital Services',
    icon: <Calendar className="w-5 h-5 text-[#2E7D72]" />,
    description: 'Direct booking, intelligent health triage, and patient support.',
    links: [
      { label: 'Book OPD Doctor Consultation', path: '/book-appointment', badge: 'Instant Confirmation', description: 'Select consulting doctor, date, and preferred morning/evening slot' },
      { label: 'GastroCare Buddy — AI Symptom Triage', path: '/ai-triage', badge: '24x7 Assistant', description: 'Interactive guidance for abdominal pain, acid reflux & prep instructions' },
      { label: 'Patient Rights & Responsibilities Charter', path: '/patient-rights', description: 'Informed consent, dignity, bill transparency, and visitor rules' },
      { label: 'About Mission Gastrocare Hospital', path: '/about', description: 'Hospital founding vision, clinical philosophy, and quality standards' },
      { label: 'Contact Us, Emergency Line & Directions', path: '/contact', description: 'Jetalpur Road address, phone numbers, and interactive Google Map' },
      { label: 'Hospital Media & Newsroom', path: '/media', description: 'Press coverage, academic publications, and health awareness drives' },
      { label: 'Careers & Clinical Openings', path: '/careers', badge: 'Hiring', description: 'Staff nurse, resident medical officer & OT technician positions' },
    ],
  },
  {
    title: 'Legal, Compliance & Accessibility',
    icon: <ShieldCheck className="w-5 h-5 text-[#2E7D72]" />,
    description: 'Statutory compliance, patient confidentiality & WCAG accessibility.',
    links: [
      { label: 'Terms & Conditions', path: '/terms-and-conditions', description: 'Website terms of use, medical disclaimers, and intellectual property' },
      { label: 'Privacy Policy', path: '/privacy-policy', description: 'Personal information protection compliant with DPDP Act 2023' },
      { label: 'Notice of Privacy Practices', path: '/patient-rights#privacy-practices', description: 'Handling of confidential diagnostic reports and electronic health records' },
      { label: 'Notice of Nondiscrimination', path: '/patient-rights#nondiscrimination', description: 'Equal clinical care regardless of race, gender, religion, or background' },
      { label: 'Digital Accessibility Statement', path: '/accessibility', badge: 'WCAG 2.1 AA', description: 'Accessibility standards, keyboard navigation & screen-reader support' },
      { label: 'Advertising & Sponsorship Policy', path: '/patient-rights#advertising-policy', description: 'Commitment to unbiased, evidence-based, sponsor-free medical advice' },
    ],
  },
];

export default function SiteMap() {
  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-10">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#164E43] via-[#1D5E54] to-[#2E7D72] text-white rounded-3xl p-8 sm:p-12 shadow-xl space-y-4">
        <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-emerald-100 text-xs font-bold uppercase tracking-wider">
          <Compass className="w-4 h-4 text-emerald-300" />
          Hospital Navigation Directory
        </span>
        <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
          Website Site Map
        </h1>
        <p className="text-emerald-100 text-xs sm:text-base max-w-2xl leading-relaxed">
          Quickly discover and navigate all clinical specialties, specialist doctors, medical facilities, patient care resources, and legal compliance pages at Mission Gastrocare, Vadodara.
        </p>
      </div>

      {/* Grid of Sections */}
      <div className="space-y-8">
        {sitemapData.map((section, idx) => (
          <div
            key={idx}
            className="bg-white border border-[#A9C3C9] rounded-3xl p-6 sm:p-8 shadow-sm space-y-6"
          >
            <div className="flex items-start gap-4 border-b border-slate-100 pb-4">
              <div className="w-12 h-12 rounded-2xl bg-[#E1F2EE] border border-[#BDE3DB] flex items-center justify-center shrink-0">
                {section.icon}
              </div>
              <div>
                <h2 className="text-xl font-black text-[#0F172A] tracking-tight">{section.title}</h2>
                <p className="text-xs text-[#64748B] mt-0.5">{section.description}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {section.links.map((link, linkIdx) => (
                <Link
                  key={linkIdx}
                  to={link.path}
                  className="group flex flex-col justify-between p-3.5 rounded-2xl bg-[#F8FAFC] hover:bg-[#E1F2EE] border border-[#E2E8F0] hover:border-[#1D5E54] transition-all duration-200"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0F172A] group-hover:text-[#1D5E54] transition-colors leading-snug">
                        {link.label}
                      </span>
                      {link.badge && (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-[#1D5E54] text-white shrink-0">
                          {link.badge}
                        </span>
                      )}
                    </div>
                    {link.description && (
                      <p className="text-[11px] text-[#64748B] group-hover:text-[#334155] leading-relaxed">
                        {link.description}
                      </p>
                    )}
                  </div>
                  <div className="pt-2 flex items-center gap-1 text-[11px] font-bold text-[#1D5E54] opacity-0 group-hover:opacity-100 transition-opacity">
                    <span>Visit Page</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Accessibility Assistance Callout */}
      <div className="bg-[#1E293B] text-slate-200 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="text-base font-extrabold text-white flex items-center justify-center sm:justify-start gap-2">
            <HelpCircle className="w-4 h-4 text-[#5EEAD4]" />
            Need assistance finding clinical information?
          </h3>
          <p className="text-xs text-[#94A3B8]">
            Our hospital reception and OPD help desk are available Monday through Friday, 3:00 PM - 6:00 PM (24x7 Emergency).
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/contact"
            className="px-4 py-2 rounded-xl pastel-emerald-gradient text-white text-xs font-bold hover:opacity-95 transition-all shadow-sm"
          >
            Contact Help Desk
          </Link>
          <Link
            to="/accessibility"
            className="px-4 py-2 rounded-xl bg-[#334155] hover:bg-[#475569] text-white text-xs font-bold transition-colors"
          >
            Accessibility Statement
          </Link>
        </div>
      </div>

    </div>
  );
}