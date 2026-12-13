import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  ArrowRight,
  Stethoscope,
  Building2,
  ShieldCheck,
  FileText,
  Sparkles,
  PhoneCall,
  Briefcase
} from 'lucide-react';
import { apiRequest } from '@/lib/api';

const OPEN_EVENT = 'mgc:open-global-search';

export function openGlobalSearch(initialQuery?: string) {
  window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: { query: initialQuery ?? '' } }));
}

type SearchCategory =
  | 'Services & Procedures'
  | 'Doctors'
  | 'Facilities & Wards'
  | 'Insurance & FAQs'
  | 'Health Articles'
  | 'Careers';

interface SearchItem {
  id: string;
  category: SearchCategory;
  title: string;
  subtitle: string;
  to: string;
  keywords: string;
}

const STATIC_INDEX: SearchItem[] = [
  // Services & Procedures (all 12)
  {
    id: 'svc-gi-surgery',
    category: 'Services & Procedures',
    title: 'GI Surgery & Laparoscopic Surgery',
    subtitle: 'Gallbladder, hernia, Nissen fundoplication, appendix, colorectal',
    to: '/services#gi-surgery',
    keywords: 'laparoscopy cholecystectomy gallbladder stone hernia reflux gerd acidity appendix colorectal'
  },
  {
    id: 'svc-hpb',
    category: 'Services & Procedures',
    title: 'Hepato-Pancreato-Biliary (HPB) Surgery',
    subtitle: 'Whipple procedure, liver resection, bile duct reconstruction',
    to: '/services#hpb',
    keywords: 'hpb liver pancreas pancreaticoduodenectomy whipple bile duct stricture jaundice'
  },
  {
    id: 'svc-bariatric',
    category: 'Services & Procedures',
    title: 'Bariatric & Metabolic Surgery',
    subtitle: 'Sleeve gastrectomy, Roux-en-Y gastric bypass, mini gastric bypass',
    to: '/services#bariatric',
    keywords: 'bariatric weight loss obesity diabetes sleeve gastrectomy bypass metabolic'
  },
  {
    id: 'svc-gi-cancer',
    category: 'Services & Procedures',
    title: 'Gastrointestinal Cancer Surgery',
    subtitle: 'Radical gastrectomy, colectomy, esophagectomy, surgical oncology',
    to: '/services#gi-cancer',
    keywords: 'cancer oncology tumor stomach colon rectal esophageal carcinoma'
  },
  {
    id: 'svc-endoscopy',
    category: 'Services & Procedures',
    title: 'Medical Gastroenterology & Endoscopy',
    subtitle: 'Upper GI endoscopy, HD colonoscopy, EMR, polypectomy, GI bleed care',
    to: '/services#endoscopy',
    keywords: 'endoscopy colonoscopy acidity ulcer ibs gastritis fatty liver nafld polypectomy bleeding'
  },
  {
    id: 'svc-ercp',
    category: 'Services & Procedures',
    title: 'Therapeutic ERCP & Pancreatic Care',
    subtitle: 'Bile duct stone extraction, biliary stenting, stricture dilatation',
    to: '/services#ercp',
    keywords: 'ercp bile duct stone stent pancreas obstructive jaundice'
  },
  {
    id: 'svc-general-gi',
    category: 'Services & Procedures',
    title: 'General GI & 24×7 Acute Care',
    subtitle: 'Emergency laparotomy, perforation repair, acute abdomen & pancreatitis',
    to: '/services#general-gi',
    keywords: 'emergency acute abdomen trauma perforation pancreatitis obstruction'
  },
  {
    id: 'svc-tumor-board',
    category: 'Services & Procedures',
    title: 'GI Oncology & Tumor Board',
    subtitle: 'Multidisciplinary cancer staging & neo-adjuvant protocol planning',
    to: '/services#tumor-board',
    keywords: 'tumor board multidisciplinary staging cancer'
  },
  {
    id: 'svc-icu',
    category: 'Services & Procedures',
    title: 'Intensive Care Unit (GI ICU)',
    subtitle: 'Ventilator support, hemodynamic monitoring, CRRT, post-op critical care',
    to: '/services#icu',
    keywords: 'icu intensive critical care ventilator crrt'
  },
  {
    id: 'svc-radiology',
    category: 'Services & Procedures',
    title: 'Radiology & Imaging Services',
    subtitle: 'Ultrasound, color Doppler, multi-slice CT abdomen, contrast X-ray',
    to: '/services#radiology',
    keywords: 'radiology ct scan ultrasound doppler x-ray imaging'
  },
  {
    id: 'svc-pain',
    category: 'Services & Procedures',
    title: 'Pain Management Services',
    subtitle: 'Celiac plexus block, PCA, epidural analgesia, chronic GI pain relief',
    to: '/services#pain',
    keywords: 'pain relief celiac plexus block epidural chronic abdomen pain'
  },
  {
    id: 'svc-pathology',
    category: 'Services & Procedures',
    title: 'Pathology & 24×7 In-House Pharmacy',
    subtitle: 'Biopsy histopathology, liver profile, tumor markers, 24×7 medicines',
    to: '/services#pathology',
    keywords: 'pathology lab blood test biopsy liver profile pharmacy medicines'
  },

  // Doctors
  {
    id: 'doc-jitendra',
    category: 'Doctors',
    title: 'Dr. Jitendra Mistry',
    subtitle: 'Director & Senior Gastroenterologist • OPD Mon–Fri (3:00–6:00 PM)',
    to: '/book-appointment',
    keywords: 'jitendra mistry director gastroenterologist ercp endoscopy ibd liver book opd'
  },
  {
    id: 'doc-saurabh',
    category: 'Doctors',
    title: 'Dr. Saurabh Dey',
    subtitle: 'Senior Consultant GI & Laparoscopic Surgeon (15+ yrs)',
    to: '/doctors',
    keywords: 'saurabh dey surgeon laparoscopic bariatric colorectal hernia'
  },
  {
    id: 'doc-deepali',
    category: 'Doctors',
    title: 'Dr. Deepali Mistry',
    subtitle: 'Consultant Gastroenterologist • GERD, IBS & Colonoscopy',
    to: '/doctors',
    keywords: 'deepali mistry gastroenterologist female gerd acidity ibs colonoscopy'
  },
  {
    id: 'doc-himani',
    category: 'Doctors',
    title: 'Dr. Himani Patel',
    subtitle: 'Consultant HPB & Liver Specialist • Liver & Pancreatic Surgery',
    to: '/doctors',
    keywords: 'himani patel hpb liver gallbladder pancreas surgery'
  },
  {
    id: 'doc-parul',
    category: 'Doctors',
    title: 'Dr. Parul Mistry',
    subtitle: 'Consultant Anesthesiologist & GI Critical Care',
    to: '/doctors',
    keywords: 'parul mistry anesthesia icu critical care sedation pain'
  },

  // Facilities & Wards
  {
    id: 'fac-ot',
    category: 'Facilities & Wards',
    title: 'Modular Operation Theatres',
    subtitle: '4K laparoscopic towers & sterile surgical infrastructure',
    to: '/facilities#modular-ot',
    keywords: 'modular ot operation theatre surgery laparoscopic'
  },
  {
    id: 'fac-endo',
    category: 'Facilities & Wards',
    title: 'Advanced Endoscopy & ERCP Suite',
    subtitle: 'Dedicated diagnostic & therapeutic endoscopy suite',
    to: '/facilities#endoscopy-suite',
    keywords: 'endoscopy suite ercp scope'
  },
  {
    id: 'fac-icu',
    category: 'Facilities & Wards',
    title: 'GI Intensive Care Unit (ICU & HDU)',
    subtitle: '24×7 intensivist-supervised critical care & wards',
    to: '/facilities#icu',
    keywords: 'icu hdu deluxe room semi private general ward admission'
  },
  {
    id: 'fac-opd',
    category: 'Facilities & Wards',
    title: 'OPD Clinics & Doctor House Location',
    subtitle: 'Doctor House, Jetalpur Road, Vadodara • Directions & timings',
    to: '/contact',
    keywords: 'location address jetalpur road vadodara opd timings contact phone'
  },

  // Insurance & FAQs
  {
    id: 'ins-tpa',
    category: 'Insurance & FAQs',
    title: 'Cashless Mediclaim & TPA Insurance Desk',
    subtitle: 'Star Health, HDFC ERGO, ICICI Lombard, Care, Niva Bupa & more',
    to: '/#insurance',
    keywords: 'insurance mediclaim cashless tpa star health hdfc ergo icici care niva bupa billing'
  },
  {
    id: 'faq-fasting',
    category: 'Insurance & FAQs',
    title: 'Endoscopy & ERCP Fasting Instructions',
    subtitle: '6–8 hours empty stomach guideline before procedure',
    to: '/#faq',
    keywords: 'fasting eat drink before endoscopy ercp preparation faq'
  },
  {
    id: 'faq-stay',
    category: 'Insurance & FAQs',
    title: 'Hospital Stay for Gallbladder / Hernia Surgery',
    subtitle: 'Typical 24–48 hour discharge timeline for laparoscopic surgery',
    to: '/#faq',
    keywords: 'discharge stay days gallbladder hernia surgery recovery faq'
  },

  // Quick Actions / Media
  {
    id: 'act-triage',
    category: 'Health Articles',
    title: 'GastroCare AI Symptom Triage',
    subtitle: 'Guided symptom checker for digestive & abdominal concerns',
    to: '/ai-triage',
    keywords: 'ai symptom checker triage stomach pain acidity bloating nausea'
  },
  {
    id: 'act-media',
    category: 'Health Articles',
    title: 'Health Articles, Press & Campus Gallery',
    subtitle: 'Patient awareness guides by Dr. Jitendra Mistry',
    to: '/media?tab=health-articles',
    keywords: 'articles blog news press gallery photos diet fatty liver monsoon'
  }
];

const POPULAR_CHIPS = [
  { label: 'ERCP & Bile Duct', query: 'ERCP' },
  { label: 'Acidity & GERD', query: 'Acidity' },
  { label: 'Cashless TPA', query: 'Cashless' },
  { label: 'Dr. Jitendra Mistry', query: 'Mistry' },
  { label: '24×7 Emergency', query: 'bleeding' }
];

const URGENT_KEYWORDS = ['bleeding', 'blood', 'vomit blood', 'emergency', 'severe pain', 'unconscious', 'black stool'];

function CategoryIcon({ category }: { category: SearchCategory }) {
  switch (category) {
    case 'Doctors':
      return <Stethoscope className="w-4 h-4 text-[#1D5E54]" />;
    case 'Facilities & Wards':
      return <Building2 className="w-4 h-4 text-[#1D5E54]" />;
    case 'Insurance & FAQs':
      return <ShieldCheck className="w-4 h-4 text-[#1D5E54]" />;
    case 'Careers':
      return <Briefcase className="w-4 h-4 text-[#1D5E54]" />;
    case 'Health Articles':
      return <FileText className="w-4 h-4 text-[#1D5E54]" />;
    default:
      return <Sparkles className="w-4 h-4 text-[#1D5E54]" />;
  }
}

export default function GlobalSearchModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [dynamicItems, setDynamicItems] = useState<SearchItem[]>([]);
  const fetchedArticlesRef = useRef(false);
  const fetchedJobsRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<{ query?: string }>).detail;
      if (detail?.query !== undefined) {
        setQuery(detail.query);
      }
      setActiveIndex(0);
      setIsOpen(true);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener(OPEN_EVENT, onOpen);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const controller = new AbortController();
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);

    if (!fetchedArticlesRef.current) {
      apiRequest<{ articles: Array<{ id: string; title: string; summary?: string; category?: string }> }>(
        '/articles',
        { signal: controller.signal }
      )
        .then((res) => {
          if (!active) return;
          fetchedArticlesRef.current = true;
          const artItems: SearchItem[] = res.articles.map((art) => ({
            id: `art-${art.id}`,
            category: 'Health Articles',
            title: art.title,
            subtitle: art.summary || art.category || 'Published clinical article',
            to: `/media?tab=health-articles&article=${encodeURIComponent(art.id)}`,
            keywords: `${art.title} ${art.category || ''} ${art.summary || ''}`
          }));
          setDynamicItems((prev) => [
            ...prev.filter((item) => !item.id.startsWith('art-')),
            ...artItems
          ]);
        })
        .catch(() => {
          // Allow retry on next modal open
        });
    }

    if (!fetchedJobsRef.current) {
      apiRequest<{ openings: Array<{ id: string; title: string; department: string; jobType: string }> }>(
        '/careers/openings',
        { signal: controller.signal }
      )
        .then((res) => {
          if (!active) return;
          fetchedJobsRef.current = true;
          const jobItems: SearchItem[] = res.openings.map((job) => ({
            id: `job-${job.id}`,
            category: 'Careers',
            title: `${job.title} (${job.department})`,
            subtitle: `${job.jobType} • View & Apply on Careers`,
            to: '/careers',
            keywords: `career job hiring ${job.title} ${job.department} ${job.jobType}`
          }));
          setDynamicItems((prev) => [
            ...prev.filter((item) => !item.id.startsWith('job-')),
            ...jobItems
          ]);
        })
        .catch(() => {
          // Allow retry on next modal open
        });
    }

    return () => {
      active = false;
      controller.abort();
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen]);

  const allItems = useMemo(() => [...STATIC_INDEX, ...dynamicItems], [dynamicItems]);

  const trimmedQuery = query.trim().toLowerCase();
  const isUrgent = useMemo(
    () => trimmedQuery.length > 0 && URGENT_KEYWORDS.some((kw) => trimmedQuery.includes(kw)),
    [trimmedQuery]
  );

  const filteredItems = useMemo(() => {
    if (!trimmedQuery) {
      return allItems.slice(0, 6);
    }
    const tokens = trimmedQuery.split(/\s+/).filter(Boolean);
    return allItems.filter((item) => {
      const haystack = `${item.title} ${item.subtitle} ${item.keywords} ${item.category}`.toLowerCase();
      return tokens.every((tok) => haystack.includes(tok));
    });
  }, [allItems, trimmedQuery]);

  const grouped = useMemo(() => {
    const map = new Map<SearchCategory, SearchItem[]>();
    for (const item of filteredItems) {
      const list = map.get(item.category) ?? [];
      if (list.length < 4) {
        list.push(item);
        map.set(item.category, list);
      }
    }
    return Array.from(map.entries());
  }, [filteredItems]);

  const flatSelectable = useMemo(() => grouped.flatMap(([, items]) => items), [grouped]);

  useEffect(() => {
    if (activeIndex >= flatSelectable.length) {
      setActiveIndex(0);
    }
  }, [flatSelectable.length, activeIndex]);

  useEffect(() => {
    if (!isOpen) return;
    itemRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, isOpen]);

  const handleSelect = (to: string) => {
    setIsOpen(false);
    setQuery('');
    const hashIndex = to.indexOf('#');
    const targetPath = hashIndex === -1 ? to : to.slice(0, hashIndex) || '/';
    const targetId = hashIndex === -1 ? '' : to.slice(hashIndex + 1);
    const alreadyOnSameHash =
      hashIndex !== -1 &&
      window.location.pathname === targetPath &&
      window.location.hash === `#${targetId}`;

    navigate(to);
    if (alreadyOnSameHash && targetId) {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleDialogKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab' || !dialogRef.current) return;
    const focusables = Array.from(
      dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]):not([tabindex="-1"]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (flatSelectable.length > 0) {
        setActiveIndex((prev) => (prev + 1) % flatSelectable.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (flatSelectable.length > 0) {
        setActiveIndex((prev) => (prev - 1 + flatSelectable.length) % flatSelectable.length);
      }
    } else if (e.key === 'Enter' && flatSelectable[activeIndex]) {
      e.preventDefault();
      handleSelect(flatSelectable[activeIndex].to);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mission Gastrocare Global Search"
      className="fixed inset-0 z-[100] bg-slate-950/55 backdrop-blur-sm flex items-start justify-center p-4 sm:pt-16"
      onClick={() => setIsOpen(false)}
    >
      <div
        ref={dialogRef}
        onKeyDown={handleDialogKeyDown}
        className="w-full max-w-2xl max-h-[calc(100vh-2rem)] sm:max-h-[calc(100vh-6rem)] flex flex-col rounded-3xl bg-white border border-[#A9C3C9] shadow-2xl overflow-hidden text-[#1E293B]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100 shrink-0">
          <Search className="w-5 h-5 text-[#1D5E54] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={true}
            aria-controls="global-search-listbox"
            aria-activedescendant={
              flatSelectable[activeIndex] ? `global-search-opt-${flatSelectable[activeIndex].id}` : undefined
            }
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Search symptoms, ERCP, doctors, cashless TPA, facilities..."
            className="w-full text-sm text-[#0F172A] placeholder-slate-400 focus:outline-none font-medium"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveIndex(0);
                inputRef.current?.focus();
              }}
              className="text-xs font-bold text-slate-400 hover:text-slate-700"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close global search"
            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Popular Quick Chips */}
        <div className="px-5 py-2.5 bg-[#F8FAFC] border-b border-slate-100 flex flex-wrap items-center gap-1.5 shrink-0">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mr-1">
            Popular:
          </span>
          {POPULAR_CHIPS.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={() => {
                setQuery(chip.query);
                setActiveIndex(0);
                inputRef.current?.focus();
              }}
              className="px-2.5 py-1 rounded-full bg-white hover:bg-[#1D5E54] hover:text-white border border-slate-200 text-[11px] font-semibold text-[#164E43] transition-colors"
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* Results Body */}
        <div
          id="global-search-listbox"
          role="listbox"
          aria-label="Search results"
          className="p-4 flex-1 min-h-0 overflow-y-auto space-y-4"
        >
          {isUrgent && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-rose-900">
                <strong className="block text-rose-700 text-sm">24×7 GI Emergency Triage</strong>
                <span>For active GI bleeding or severe acute abdominal pain, call our emergency desk immediately.</span>
              </div>
              <a
                href="tel:+919099953766"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shrink-0"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Call +91 90999 53766</span>
              </a>
            </div>
          )}

          {flatSelectable.length === 0 ? (
            <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-slate-200 text-center space-y-3">
              <p className="text-sm font-bold text-[#0F172A]">
                No exact match for &ldquo;{query.trim()}&rdquo;
              </p>
              <p className="text-xs text-[#475569] max-w-md mx-auto">
                Not sure which GI specialty fits your symptoms? Use our guided AI Symptom Triage or book an OPD slot with Dr. Jitendra Mistry.
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleSelect('/ai-triage')}
                  className="px-4 py-2 rounded-xl bg-[#1D5E54] hover:bg-[#164E43] text-white text-xs font-bold"
                >
                  Open AI Symptom Triage →
                </button>
                <button
                  type="button"
                  onClick={() => handleSelect('/book-appointment')}
                  className="px-4 py-2 rounded-xl bg-white border border-[#A9C3C9] hover:border-[#1D5E54] text-[#164E43] text-xs font-bold"
                >
                  Book OPD Appointment
                </button>
              </div>
            </div>
          ) : (
            grouped.map(([category, items]) => (
              <div key={category} className="space-y-1.5">
                <div className="px-2 text-[10px] font-extrabold uppercase tracking-wider text-[#1D5E54]">
                  {category}
                </div>
                <div className="space-y-1">
                  {items.map((item) => {
                    const idx = flatSelectable.findIndex((x) => x.id === item.id);
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={item.id}
                        id={`global-search-opt-${item.id}`}
                        role="option"
                        aria-selected={isActive}
                        tabIndex={-1}
                        ref={(el) => {
                          itemRefs.current[idx] = el;
                        }}
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => handleSelect(item.to)}
                        className={`w-full text-left px-3 py-2.5 rounded-2xl flex items-center justify-between gap-3 transition-colors ${
                          isActive ? 'bg-[#E1F2EE] text-[#0F172A]' : 'hover:bg-slate-50 text-[#1E293B]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                            <CategoryIcon category={item.category} />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#0F172A] truncate">{item.title}</div>
                            <div className="text-[11px] text-[#475569] truncate">{item.subtitle}</div>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#1D5E54] shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Shortcut Hint */}
        <div className="px-5 py-2.5 bg-[#F8FAFC] border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 shrink-0">
          <span>Use ↑ ↓ to navigate · Enter to open</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
}
