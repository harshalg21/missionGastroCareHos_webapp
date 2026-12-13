import React from 'react';
import { Link } from 'react-router-dom';
import HeroSlider from '@/components/HeroSlider';
import TaglineReveal from '@/components/TaglineReveal';
import ServiceCard from '@/components/ServiceCard';
import DoctorCard, { Doctor } from '@/components/DoctorCard';
import FacilityCard from '@/components/FacilityCard';
import ReviewSystem from '@/components/ReviewSystem';
import InsurancePartners from '@/components/InsurancePartners';
import GoogleMapLocation from '@/components/GoogleMapLocation';
import ClinicalHorizonWave from '@/components/ClinicalHorizonWave';
import PatientFAQ from '@/components/PatientFAQ';
import { 
  Stethoscope, 
  Activity, 
  ShieldCheck, 
  Award, 
  ArrowRight, 
  PhoneCall, 
  Building2,
  Microscope
} from 'lucide-react';

const homeServices = [
  {
    id: "gi-surgery",
    title: "GI Surgery & Laparoscopic",
    category: "Minimally Invasive",
    description: "Advanced laparoscopic surgeries for complex gastrointestinal disorders, hernia, gallbladder, and intestinal resection with minimal scar and fast recovery.",
    procedures: ["Laparoscopic Cholecystectomy", "Complex Hernia Repair", "Colorectal Surgery"],
    icon: <Activity className="w-6 h-6 text-[#1D5E54]" />
  },
  {
    id: "hpb",
    title: "Hepato-Pancreato-Biliary (HPB)",
    category: "Super Specialty",
    description: "Comprehensive surgical management of complex liver cirrhosis, pancreatic tumors, gallbladder cancer, and liver resection procedures.",
    procedures: ["Pancreaticoduodenectomy (Whipple)", "Liver Resection", "Bile Duct Reconstruction"],
    icon: <Stethoscope className="w-6 h-6 text-[#1D5E54]" />
  },
  {
    id: "bariatric",
    title: "Bariatric & Metabolic Surgery",
    category: "Weight Loss",
    description: "Laparoscopic sleeve gastrectomy & gastric bypass for morbid obesity, Type-2 Diabetes remission, and metabolic health restoration.",
    procedures: ["Sleeve Gastrectomy", "Roux-en-Y Gastric Bypass", "Metabolic Surgery"],
    icon: <Award className="w-6 h-6 text-[#1D5E54]" />
  },
  {
    id: "gi-cancer",
    title: "GI Cancer & Tumor Board",
    category: "Surgical Oncology",
    description: "Multidisciplinary tumor board protocol for gastric, esophageal, colon, pancreatic, and liver cancers with advanced staging and surgical care.",
    procedures: ["Oncology Staging", "Minimal Access GI Cancer Resection", "Multidisciplinary Care"],
    icon: <ShieldCheck className="w-6 h-6 text-[#1D5E54]" />
  },
  {
    id: "endoscopy",
    title: "Medical Gastroenterology & Endoscopy",
    category: "Diagnostic & Therapeutic",
    description: "High-definition diagnostic & therapeutic Endoscopy, Colonoscopy, Capsule Endoscopy, and ERCP for bile duct stones.",
    procedures: ["Therapeutic ERCP", "Polypectomy & ESD", "High-Def Colonoscopy"],
    icon: <Microscope className="w-6 h-6 text-[#1D5E54]" />
  },
  {
    id: "general-gi",
    title: "General GI & Emergency Care",
    category: "24x7 Emergency",
    description: "24x7 emergency response for acute intestinal obstruction, severe GI bleeding, perforation peritonitis, and acute abdomen.",
    procedures: ["Emergency Laparotomy", "GI Bleed Management", "Acute Abdomen Triage"],
    icon: <PhoneCall className="w-6 h-6 text-[#1D5E54]" />
  }
];

const doctors: Doctor[] = [
  {
    id: "doc-1",
    name: "Dr. Jitendra Mistry",
    role: "Director & Senior Gastroenterologist",
    qualifications: "MD, DM (Gastroenterology), Fellow Endoscopy",
    experience: "18+ Years",
    specialties: ["Therapeutic ERCP", "Advanced Endoscopy", "Inflammatory Bowel Disease (IBD)", "Liver Care"],
    opdDays: "Mon - Fri (3:00 PM - 6:00 PM)",
    bio: "Pioneer in therapeutic ERCP and diagnostic gastroenterology in Vadodara with over 15,000 successful endoscopic procedures.",
    photoUrl: "/doctors/Dr_Jitendra_Mistry.jpg",
    website: "http://drjitendramistry.com/index.html"
  },
  {
    id: "doc-2",
    name: "Dr. Saurabh Dey",
    role: "Senior Consultant GI & Laparoscopic Surgeon",
    qualifications: "MS, DNB (GI Surgery), FIAGES",
    experience: "15+ Years",
    specialties: ["Laparoscopic GI Surgery", "Bariatric Surgery", "Colorectal Surgery", "Hernia"],
    opdDays: "Mon - Fri (3:00 PM - 6:00 PM)",
    bio: "Expert laparoscopic and bariatric surgeon specializing in minimally invasive gastrointestinal and metabolic surgeries.",
    photoUrl: "/doctors/dr-saurabh.png"
  },
  {
    id: "doc-3",
    name: "Dr. Deepali Mistry",
    role: "Consultant Gastroenterologist",
    qualifications: "MD, DNB (Gastroenterology)",
    experience: "12+ Years",
    specialties: ["Functional Bowel Disorders", "GERD & Acidity", "Female GI Health", "Colonoscopy"],
    opdDays: "Mon - Fri (3:00 PM - 6:00 PM)",
    bio: "Specialist in functional digestive disorders, GERD management, ulcerative colitis, and preventive GI health.",
    photoUrl: "/doctors/dr-deepali.jpg"
  }
];

const homeFacilities = [
  {
    id: "modular-ot",
    title: "Modular Operation Theatres",
    category: "Sterile Operating Theater",
    description: "HEPA laminar airflow Operation Theatres equipped for advanced laparoscopic & open HPB procedures.",
    features: ["HEPA Laminar Airflow", "4K Laparoscopic Towers", "Sterile Infection Control"],
    icon: <Building2 className="w-6 h-6 stroke-[2.5]" />,
    imageUrl: "/facilities/modular-ot.jpg",
    href: "/media?tab=campus-gallery&filter=ot"
  },
  {
    id: "endoscopy-suite",
    title: "Endoscopy & ERCP Suite",
    category: "Diagnostic & ERCP",
    description: "High-Definition Olympus endoscopy & ERCP suites with video recording and sterilization.",
    features: ["Olympus NBI High-Def Scopes", "C-Arm Fluoroscopy ERCP", "Therapeutic Interventions"],
    icon: <Microscope className="w-6 h-6 stroke-[2.5]" />,
    imageUrl: "/facilities/endoscopy-suite.png",
    href: "/media?tab=campus-gallery&filter=endoscopy"
  },
  {
    id: "icu",
    title: "GI ICU & HDU",
    category: "24x7 Critical Care",
    description: "Dedicated high-dependency unit for post-operative monitoring and acute pancreatitis care.",
    features: ["Mechanical Ventilator Support", "24x7 Intensivist Supervision", "Post-Surgical ICU Recovery"],
    icon: <Activity className="w-6 h-6 stroke-[2.5]" />,
    imageUrl: "/facilities/icu.jpg",
    href: "/media?tab=campus-gallery&filter=icu"
  },
  {
    id: "radiology-lab",
    title: "CT Scan, Radiology & Pharmacy",
    category: "Advanced Diagnostics",
    description: "In-house pathology lab, CT scanning, digital radiology, ultrasound, and 24x7 emergency pharmacy.",
    features: ["Multi-Slice CT Scanner", "Color Doppler Ultrasound", "24x7 Emergency Pharmacy"],
    icon: <ShieldCheck className="w-6 h-6 stroke-[2.5]" />,
    imageUrl: "/facilities/ct-scan.jpg",
    href: "/media?tab=campus-gallery&filter=ct%20scan"
  }
];

export default function Home() {
  return (
    <div className="pb-16 bg-transparent text-[#1E293B]">
      
      {/* Hero Section */}
      <HeroSlider />

      {/* Seamless Integrated Tagline Reveal Section */}
      <div className="mt-4 sm:mt-6 mb-16 relative z-20">
        <TaglineReveal />
      </div>

      <div className="space-y-16">
        {/* 6 Core Homepage Specialties Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 border-b border-[#A9C3C9] pb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#1D5E54] mb-1">
              <span className="w-5 h-[1.5px] bg-[#1D5E54] shrink-0" />
              <span>Super-Specialty Excellence</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
              Comprehensive <span className="font-serif italic font-normal text-[#164E43]">Gastrointestinal</span> Services<span className="text-[#2E7D72]">.</span>
            </h2>
            <p className="text-xs text-[#475569] mt-1 max-w-2xl font-medium">
              From advanced therapeutic ERCP to laparoscopic cancer resections, Mission Gastrocare provides state-of-the-art digestive healthcare in Vadodara.
            </p>
          </div>
          <Link
            to="/services"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#A9C3C9] text-[#1D5E54] text-xs font-bold hover:bg-[#F0F7FA] transition-colors shadow-sm"
          >
            <span>View All Clinical Departments</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {homeServices.map((service) => (
            <ServiceCard key={service.id} {...service} />
          ))}
        </div>
      </section>

      {/* Specialist Doctor Roster Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 border-b border-[#A9C3C9] pb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#1D5E54] mb-1">
              <span className="w-5 h-[1.5px] bg-[#1D5E54] shrink-0" />
              <span>Renowned Medical Faculty</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
              Meet Our <span className="font-serif italic font-normal text-[#164E43]">Specialist</span> Doctors<span className="text-[#2E7D72]">.</span>
            </h2>
            <p className="text-xs text-[#475569] mt-1 max-w-2xl font-medium">
              Leading gastroenterologists, HPB surgeons, and critical care specialists committed to clinical precision and patient safety.
            </p>
          </div>
          <Link
            to="/doctors"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#A9C3C9] text-[#1D5E54] text-xs font-bold hover:bg-[#F0F7FA] transition-colors shadow-sm"
          >
            <span>View Doctor Profiles &amp; Schedules</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} />
          ))}
        </div>
      </section>

      {/* Hospital Facilities & Infrastructure Section with 2-State Hover Transform */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 border-b border-[#A9C3C9] pb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#1D5E54] mb-1">
              <span className="w-5 h-[1.5px] bg-[#1D5E54] shrink-0" />
              <span>State-of-the-Art Infrastructure</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
              Built for <span className="font-serif italic font-normal text-[#164E43]">High-Complexity</span> GI Procedures<span className="text-[#2E7D72]">.</span>
            </h2>
            <p className="text-xs text-[#475569] mt-1 max-w-2xl font-medium">
              Equipped with modular laminar airflow operation theatres, high-definition Olympus endoscopy towers, and dedicated GI intensive care units.
            </p>
          </div>
          <Link
            to="/facilities"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#A9C3C9] text-[#1D5E54] text-xs font-bold hover:bg-[#F0F7FA] transition-colors shadow-sm"
          >
            <span>Explore All Facilities &amp; Wards</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {homeFacilities.map((facility) => (
            <FacilityCard key={facility.id} {...facility} />
          ))}
        </div>
      </section>

      {/* Patient Reviews & Ratings System */}
      <section id="reviews" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <ReviewSystem />
      </section>

      {/* Cashless Mediclaim & Insurance TPA Partners Grid */}
      <section id="insurance" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <InsurancePartners />
      </section>

      {/* Google Maps Location & Directions Hub */}
      <section id="location" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <GoogleMapLocation />
      </section>

      {/* Patient FAQ Accordion */}
      <section id="faq" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <PatientFAQ />
      </section>

      {/* Bottom Interactive Clinical Horizon Bookend */}
      <ClinicalHorizonWave
        variant="bridge"
        thickness={2}
        badge="24×7 GI Emergency & OPD Care"
        className="w-full py-6"
      />

      </div>
    </div>
  );
}
