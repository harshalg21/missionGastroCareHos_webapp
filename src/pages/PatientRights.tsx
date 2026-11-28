import React from 'react';
import { ShieldCheck, FileText, CheckCircle2, AlertCircle, Heart, Lock, UserCheck } from 'lucide-react';

export default function PatientRights() {
  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#164E43] via-[#1D5E54] to-[#2E7D72] text-white rounded-3xl p-8 sm:p-12 shadow-xl relative overflow-hidden">
        <div className="max-w-3xl space-y-4 relative z-10">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-emerald-100 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            NABH Clinical Quality Charter
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            Patient Rights &amp; Responsibilities
          </h1>
          <p className="text-emerald-100 text-sm sm:text-base leading-relaxed">
            At Mission Gastrocare, we uphold the highest ethical standards of patient dignity, informed consent, medical privacy, and transparent clinical care.
          </p>
        </div>
      </div>

      {/* Grid of Rights & Responsibilities */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Patient Rights */}
        <div className="bg-white border border-[#A9C3C9] rounded-3xl p-7 shadow-sm space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="w-12 h-12 rounded-2xl bg-[#E1F2EE] text-[#1D5E54] flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-[#0F172A]">Your Rights as a Patient</h2>
              <p className="text-xs text-[#64748B]">Guaranteed under hospital clinical governance</p>
            </div>
          </div>

          <div className="space-y-4 text-xs text-[#334155]">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-[#2E7D72] shrink-0 mt-0.5" />
              <div>
                <strong className="block text-[#0F172A] font-bold">Right to Information &amp; Diagnosis:</strong>
                <span>Clear explanation of your medical condition, proposed surgical procedures, risks, and treatment costs.</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-[#2E7D72] shrink-0 mt-0.5" />
              <div>
                <strong className="block text-[#0F172A] font-bold">Right to Informed Consent:</strong>
                <span>Right to give or withhold consent prior to any endoscopy, ERCP, or surgical procedure.</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-[#2E7D72] shrink-0 mt-0.5" />
              <div>
                <strong className="block text-[#0F172A] font-bold">Right to Privacy &amp; Confidentiality:</strong>
                <span>Complete privacy during medical examinations and protection of medical records &amp; diagnostic scans.</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-[#2E7D72] shrink-0 mt-0.5" />
              <div>
                <strong className="block text-[#0F172A] font-bold">Right to Second Opinion:</strong>
                <span>Freedom to seek a second medical opinion from any specialist physician or surgeon.</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-[#2E7D72] shrink-0 mt-0.5" />
              <div>
                <strong className="block text-[#0F172A] font-bold">Right to Itemized Billing:</strong>
                <span>Transparent itemized billing breakdown for OPD consultations, room tariff, OT charges, and medicines.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Patient Responsibilities */}
        <div className="bg-white border border-[#A9C3C9] rounded-3xl p-7 shadow-sm space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="w-12 h-12 rounded-2xl bg-[#E1F2EE] text-[#1D5E54] flex items-center justify-center">
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-[#0F172A]">Patient &amp; Visitor Responsibilities</h2>
              <p className="text-xs text-[#64748B]">Helping us maintain a safe clinical environment</p>
            </div>
          </div>

          <div className="space-y-4 text-xs text-[#334155]">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-[#0F172A] font-bold">Accurate Medical History:</strong>
                <span>Provide complete details of past medical conditions, allergies, current medications, and previous surgeries.</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-[#0F172A] font-bold">Adherence to Fasting &amp; Clinical Prep:</strong>
                <span>Follow mandatory 6-8 hour fasting instructions before Endoscopy, Colonoscopy, or Laparoscopic procedures.</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-[#0F172A] font-bold">Respect Hospital Rules &amp; Timings:</strong>
                <span>Observe visiting hours (4:00 PM - 7:00 PM), maintain quiet in ICU zones, and refrain from smoking inside hospital premises.</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-[#0F172A] font-bold">Financial Responsibilities:</strong>
                <span>Clear admission deposits and insurance pre-authorization documentation in a timely manner.</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Compliance Notices: Privacy Practices, Nondiscrimination, Advertising */}
      <div className="space-y-6 pt-4">
        
        {/* Notice of Privacy Practices */}
        <div id="privacy-practices" className="scroll-mt-24 bg-white border border-[#A9C3C9] rounded-3xl p-7 shadow-sm space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <div className="w-10 h-10 rounded-xl bg-[#E1F2EE] text-[#1D5E54] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[#0F172A]">Notice of Privacy Practices</h2>
              <p className="text-xs text-[#64748B]">Clinical health records &amp; DPDP compliance</p>
            </div>
          </div>
          <div className="text-xs text-[#475569] leading-relaxed space-y-2">
            <p>
              This Notice describes how clinical, endoscopic, and personal health information about you may be used and disclosed, and how you can obtain access to this information under the Digital Personal Data Protection (DPDP) Act 2023 and NABH clinical governance protocols.
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-700">
              <li><strong>Electronic Health Records (EHR):</strong> Your diagnostic reports, endoscopic video captures, biopsy pathology results, and surgical summaries are stored on encrypted, access-restricted medical servers.</li>
              <li><strong>Permitted Disclosures:</strong> Information is shared solely with consulting physicians directly involved in your care, referral specialists upon your consent, or government public health bodies where legally mandated.</li>
              <li><strong>Patient Record Access:</strong> You have the legal right to inspect and obtain certified physical or digital copies of your complete case history and medical records within 72 hours of a formal request (in accordance with NMC Code of Medical Ethics Regulation 1.3.2), as well as upon discharge.</li>
            </ul>
          </div>
        </div>

        {/* Notice of Nondiscrimination */}
        <div id="nondiscrimination" className="scroll-mt-24 bg-white border border-[#A9C3C9] rounded-3xl p-7 shadow-sm space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <div className="w-10 h-10 rounded-xl bg-[#E1F2EE] text-[#1D5E54] flex items-center justify-center shrink-0">
              <Heart className="w-5 h-5 text-rose-600" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[#0F172A]">Notice of Nondiscrimination &amp; Equal Care</h2>
              <p className="text-xs text-[#64748B]">Commitment to clinical equity and dignity</p>
            </div>
          </div>
          <div className="text-xs text-[#475569] leading-relaxed space-y-2">
            <p>
              Mission Gastrocare complies with applicable civil rights laws and medical ethics codes. We do not discriminate, exclude, or treat individuals differently on the basis of race, color, national origin, age, disability, sex, religion, language, or socioeconomic status.
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-700">
              <li><strong>Language &amp; Communication Aids:</strong> Free communication assistance, including multilingual support in Gujarati, Hindi, and English, is provided to all patients and their families.</li>
              <li><strong>Physical Accessibility:</strong> Wheelchair ramps, tactile corridors, and step-free examination facilities are maintained across all OPD and inpatient wards.</li>
              <li><strong>Grievance Redressal:</strong> If you believe Mission Gastrocare has failed to provide these services or discriminated in any manner, you may contact our Patient Relations Officer at <a href="tel:+919925329142" className="text-[#1D5E54] font-bold hover:underline">(+91) 99253 29142</a>.</li>
            </ul>
          </div>
        </div>

        {/* Advertising & Sponsorship Policy */}
        <div id="advertising-policy" className="scroll-mt-24 bg-white border border-[#A9C3C9] rounded-3xl p-7 shadow-sm space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <div className="w-10 h-10 rounded-xl bg-[#E1F2EE] text-[#1D5E54] flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5 text-[#1D5E54]" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[#0F172A]">Advertising &amp; Sponsorship Policy</h2>
              <p className="text-xs text-[#64748B]">Editorial independence and evidence-based clinical guidance</p>
            </div>
          </div>
          <div className="text-xs text-[#475569] leading-relaxed space-y-2">
            <p>
              Mission Gastrocare is an independent specialty hospital. We believe that clinical trust is sacred:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-700">
              <li><strong>Zero Paid Endorsements:</strong> We do not accept commercial advertisements, paid pharmaceutical endorsements, or sponsored health content on our website or within our AI triage assistant.</li>
              <li><strong>Physician-Authored Information:</strong> All medical educational materials, symptom guides, and procedure overviews are created and validated directly by our credentialed gastrointestinal specialists.</li>
              <li><strong>Clinical Neutrality:</strong> Surgical recommendations and medical devices used (stents, clips, staplers) are selected purely on surgical indication and patient safety, free from commercial influence.</li>
            </ul>
          </div>
        </div>

      </div>

    </div>
  );
}
