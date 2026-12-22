import React from 'react';
import { Link } from 'react-router-dom';
import {
  Microscope,
  BookOpen,
  Users,
  ShieldCheck,
  ArrowRight,
  CalendarBlank
} from '@phosphor-icons/react';

const researchPillars = [
  {
    title: 'Surgical Outcome & Morbidity Audits',
    category: 'Clinical Governance',
    description:
      'Structured institutional audits tracking recovery milestones, length of stay, and post-operative safety across laparoscopic, HPB, and GI oncology procedures.',
    icon: ShieldCheck
  },
  {
    title: 'Minimally Invasive & Laparoscopic Techniques',
    category: 'Surgical Innovation',
    description:
      'Continuous refinement of 4K ultra-HD laparoscopic and endoscopic protocols to minimize surgical trauma, reduce pain, and support faster patient mobilization.',
    icon: Microscope
  },
  {
    title: 'Multidisciplinary GI Tumor Board',
    category: 'Academic Collaboration',
    description:
      'Collaborative case reviews uniting surgical gastroenterologists, medical oncologists, radiologists, and pathologists for evidence-based cancer staging.',
    icon: Users
  },
  {
    title: 'CME Workshops & Live Operative Sessions',
    category: 'Medical Education',
    description:
      'Academic knowledge sharing, clinical case presentations, and endoscopic training sessions led by Dr. Jitendra Mistry and visiting faculty.',
    icon: BookOpen
  }
];

export default function Research() {
  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 text-[#1E293B]">
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#1D5E54]">
          <span className="w-5 h-0.5 bg-[#1D5E54] shrink-0" />
          <span>Research &amp; Clinical Development</span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0F172A] tracking-tight">
          Advancing Evidence-Based GI Surgery &amp; Outcomes
        </h1>
        <p className="text-sm sm:text-base text-[#334155] leading-relaxed font-medium">
          At Mission Gastrocare, clinical care is backed by continuous outcome auditing, multidisciplinary tumor board protocols, and surgical education in Vadodara.
        </p>
      </div>

      {/* Research Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {researchPillars.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="bg-white border border-[#A9C3C9] rounded-3xl p-7 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#E1F2EE] border border-[#BDE3DB] text-[#1D5E54] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-semibold text-[#1D5E54] bg-[#E1F2EE] px-2.5 py-1 rounded-full border border-[#BDE3DB]">
                  {item.category}
                </span>
              </div>
              <h2 className="text-lg font-bold text-[#0F172A]">{item.title}</h2>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed font-medium">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Academic & Clinical Links */}
      <div className="bg-white border border-[#A9C3C9] rounded-3xl p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-sm">
        <div className="space-y-1.5 max-w-xl">
          <h3 className="text-xl font-bold text-[#0F172A]">
            Explore Patient Health Guides &amp; Academic Media
          </h3>
          <p className="text-xs sm:text-sm text-[#475569] font-medium">
            Read clinical advisories by Dr. Jitendra Mistry or schedule a specialist consultation at our Jetalpur campus.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            to="/media?tab=health-articles"
            className="px-5 py-3 rounded-xl bg-[#EBF0F5] border border-[#CFDAE6] text-[#1D5E54] font-bold text-xs flex items-center gap-2 hover:bg-[#DEE7F0] transition-colors"
          >
            <span>Read GI Health Blog</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/book-appointment"
            className="px-5 py-3 rounded-xl pastel-emerald-gradient text-white font-bold text-xs flex items-center gap-2 shadow-sm hover:opacity-95 transition-opacity"
          >
            <CalendarBlank className="w-4 h-4" />
            <span>Book OPD Consultation</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
