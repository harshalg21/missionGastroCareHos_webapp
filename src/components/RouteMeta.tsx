import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

interface RouteMetaConfig {
  title: string;
  description: string;
  noIndex?: boolean;
}

const DEFAULT_META: RouteMetaConfig = {
  title: 'Mission Gastrocare | Best Gastroenterologist & GI Surgery Hospital in Vadodara',
  description:
    'Premier super-specialty hospital in Vadodara for Gastroenterology, Laparoscopic GI Surgery, HPB & Liver Care, Endoscopy, ERCP, and 24x7 GI Emergencies.'
};

const ROUTE_META_MAP: Record<string, RouteMetaConfig> = {
  '/': DEFAULT_META,
  '/about': {
    title: 'About Us & Clinical Governance | Mission Gastrocare Hospital Vadodara',
    description:
      'Learn about Mission Gastrocare Hospital in Vadodara, our NABH-accredited clinical protocols, multidisciplinary surgical faculty, and vision for super-specialty GI care.'
  },
  '/services': {
    title: 'GI Specialties & Surgical Services | Mission Gastrocare Hospital Vadodara',
    description:
      'Explore 12 super-specialty departments including Laparoscopic GI Surgery, HPB & Liver Surgery, Bariatric Surgery, GI Oncology, Endoscopy, and Therapeutic ERCP.'
  },
  '/doctors': {
    title: 'Gastroenterologists & GI Surgeons | Mission Gastrocare Hospital Vadodara',
    description:
      'Meet Dr. Jitendra Mistry and the specialist Gastroenterology, HPB Surgery, Endoscopy, and GI Critical Care faculty at Mission Gastrocare Hospital.'
  },
  '/facilities': {
    title: 'OT Suites, Endoscopy & GI ICU Facilities | Mission Gastrocare Hospital',
    description:
      'Tour our modular laminar-flow operating theatres, HD Endoscopy & ERCP suites, dedicated GI ICU/HDU, radiology, and patient rooms in Vadodara.'
  },
  '/book-appointment': {
    title: 'Book OPD Appointment or Teleconsultation | Mission Gastrocare Hospital',
    description:
      'Schedule an in-hospital OPD consultation or online video teleconsultation with Mission Gastrocare specialists in Vadodara.'
  },
  '/ai-triage': {
    title: 'AI Symptom Triage & Guidance | Mission Gastrocare Hospital Vadodara',
    description:
      'Interactive digestive symptom guidance with 24x7 emergency red-flag screening and specialist routing at Mission Gastrocare.'
  },
  '/media': {
    title: 'Health Advisories, Blog & Campus Gallery | Mission Gastrocare Hospital',
    description:
      'Read doctor-authored digestive health articles, hospital press coverage, and view the Mission Gastrocare clinical campus gallery.'
  },
  '/blog': {
    title: 'Doctor Health Advisories & GI Blog | Mission Gastrocare Hospital',
    description:
      'Evidence-based articles on gallstones, GERD, liver wellness, colonoscopy preparation, and minimally invasive GI surgery.'
  },
  '/research': {
    title: 'Clinical Research, Audits & CME | Mission Gastrocare Hospital',
    description:
      'Surgical outcome audits, minimally invasive GI research, multidisciplinary tumor board, and CME workshops at Mission Gastrocare.'
  },
  '/careers': {
    title: 'Careers & Medical Openings | Mission Gastrocare Hospital Vadodara',
    description:
      'Join our surgical, nursing, endoscopy, and hospital administration teams at Mission Gastrocare Hospital in Vadodara.'
  },
  '/contact': {
    title: 'Contact, Address & 24x7 GI Emergency | Mission Gastrocare Hospital',
    description:
      'Find Mission Gastrocare Hospital at Jetalpur Road, Vadodara. View OPD timings, 24x7 emergency helpline (+91) 99253 29142, and Google Maps directions.'
  },
  '/patient-rights': {
    title: 'Patient Rights & Responsibilities | Mission Gastrocare Hospital',
    description: 'Patient care charter, informed consent, privacy, and clinical safety rights at Mission Gastrocare Hospital.'
  },
  '/privacy-policy': {
    title: 'Privacy Policy & DPDP Compliance | Mission Gastrocare Hospital',
    description: 'How Mission Gastrocare Hospital protects patient data and clinical records under DPDP Act 2023.'
  },
  '/terms-and-conditions': {
    title: 'Terms & Conditions | Mission Gastrocare Hospital',
    description: 'Appointment booking, teleconsultation, and website usage terms for Mission Gastrocare Hospital.'
  },
  '/sitemap': {
    title: 'Hospital Directory & Sitemap | Mission Gastrocare Hospital',
    description: 'Complete navigation directory of all departments, doctors, patient guides, and policies at Mission Gastrocare.'
  },
  '/accessibility': {
    title: 'Accessibility Statement | Mission Gastrocare Hospital',
    description: 'Our commitment to WCAG 2.1 AA digital accessibility for all patients and caregivers.'
  },
  '/mgc-clinic-desk': {
    title: 'Staff Clinical Desk | Mission Gastrocare Hospital',
    description: 'Authorized hospital staff portal.',
    noIndex: true
  }
};

export default function RouteMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = ROUTE_META_MAP[pathname] || DEFAULT_META;
    document.title = meta.title;

    const setMetaTag = (attr: 'name' | 'property', key: string, content: string) => {
      let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    const canonicalUrl = `${window.location.origin}${pathname}`;
    setMetaTag('name', 'description', meta.description);
    setMetaTag('name', 'robots', meta.noIndex ? 'noindex, nofollow' : 'index, follow');
    setMetaTag('property', 'og:title', meta.title);
    setMetaTag('property', 'og:description', meta.description);
    setMetaTag('property', 'og:url', canonicalUrl);

    let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;
  }, [pathname]);

  return null;
}
