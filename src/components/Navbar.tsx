import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, LayoutGroup, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';
import { List as Menu, X, CaretDown as ChevronDown, CalendarBlank as Calendar, Stethoscope, Newspaper, Microscope, Info } from '@phosphor-icons/react';

// Bespoke Custom Non-Lucide SVG Icons for Navbar Navigation
const NavHomeIcon = () => (
  <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 10.5L12 3l9 7.5" />
    <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-5.5a1.5 1.5 0 0 1 1.5-1.5h1a1.5 1.5 0 0 1 1.5 1.5V21h4a1 1 0 0 0 1-1V9.5" />
  </svg>
);

const NavDoctorsIcon = () => (
  <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="7" r="4" />
    <path d="M5.5 21a6.5 6.5 0 0 1 13 0" />
    <path d="M12 14v4M10 16h4" />
  </svg>
);

const NavFacilitiesIcon = () => (
  <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="3" width="16" height="18" rx="2" />
    <path d="M9 21v-4h6v4M12 7v4M10 9h4" />
  </svg>
);

const NavMediaIcon = () => (
  <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <circle cx="8.5" cy="9.5" r="1.5" fill="currentColor" stroke="none" />
    <path d="m21 15-4.5-4.5a1.5 1.5 0 0 0-2.1 0L7 18" />
  </svg>
);

const mediaMenuList = [
  {
    title: "Hospital Campus Gallery",
    href: "/media?tab=campus-gallery",
    desc: "OT Suites, ICU, Endoscopy & Surgical Infrastructure Photos"
  },
  {
    title: "Press Coverage & News",
    href: "/media?tab=press-coverage",
    desc: "Surgical milestones, media features & community camps"
  }
];

const servicesList = [
  { title: "GI Surgery & Laparoscopic", href: "/services#gi-surgery", desc: "Advanced minimally invasive gastrointestinal surgeries" },
  { title: "Hepato-Pancreato-Biliary (HPB)", href: "/services#hpb", desc: "Specialized liver, gallbladder & pancreatic procedures" },
  { title: "Bariatric & Metabolic Surgery", href: "/services#bariatric", desc: "Surgical weight loss & metabolic syndrome management" },
  { title: "GI Cancer Surgery & Tumor Board", href: "/services#gi-cancer", desc: "Comprehensive oncology care & multi-specialty tumor board" },
  { title: "Medical Gastroenterology & Endoscopy", href: "/services#endoscopy", desc: "Diagnostic & therapeutic endoscopy, colonoscopy, ERCP" },
  { title: "General GI & Emergency Care", href: "/services#general-gi", desc: "24x7 acute abdomen, hernia & trauma care" }
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [hoveredNavTab, setHoveredNavTab] = useState<string | null>(null);
  const location = useLocation();
  const pathname = location.pathname;
  const isBlogTab = pathname === '/media' && location.search.includes('health-articles');
  const isHome = pathname === '/';
  const isSolid = !isHome || isScrolled || isHovered || servicesOpen || mediaOpen || mobileMenuOpen;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`sticky top-0 z-40 transition-colors duration-300 print:hidden ${
        isHome ? '-mb-20 ' : ''
      }${
        isSolid
          ? 'bg-[#0B151D]/95 backdrop-blur-xl shadow-xl border-b border-white/10'
          : 'bg-gradient-to-b from-black/55 via-black/25 to-transparent border-b border-white/10'
      }`}
    >
      <div className="max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
        <div className="flex items-center justify-between h-20 gap-2 sm:gap-4 xl:gap-8">
          
          {/* Logo & Brand Name (Official emblem cropped cleanly from MGC_Logo.png) */}
          <Link to="/" className="flex items-center gap-2 sm:gap-3 group min-w-0">
            <img 
              src="/mgc-logo-icon.png" 
              alt="Mission Gastrocare Official Emblem" 
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl shadow-md shrink-0 object-contain bg-white p-0.5 border border-white/20"
            />
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-base sm:text-lg xl:text-xl tracking-tight text-white group-hover:text-teal-300 transition-colors leading-tight whitespace-nowrap truncate">
                MISSION GASTROCARE
              </span>
              <span className="text-[9px] sm:text-[10px] xl:text-[11px] text-slate-300 tracking-wide font-semibold mt-0.5 whitespace-nowrap truncate">
                Institute of Gastroenterology &amp; GI Surgery
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links with Gliding Active & Hover Pill */}
          <LayoutGroup id="navbar-desktop-tabs">
          <nav
            className="hidden lg:flex items-center gap-1 xl:gap-1.5 px-1 py-1 shrink-0"
            onMouseLeave={() => setHoveredNavTab(null)}
          >
            <Link 
              to="/" 
              onMouseEnter={() => setHoveredNavTab('home')}
              className={`relative px-2.5 xl:px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                pathname === '/' ? 'text-white' : 'text-slate-200 hover:text-white'
              }`}
            >
              <NavTabPills active={pathname === '/'} hovered={hoveredNavTab === 'home'} />
              <span className="relative z-10 flex items-center gap-1.5"><NavHomeIcon /><span>Home</span></span>
            </Link>

            <Link 
              to="/about" 
              onMouseEnter={() => setHoveredNavTab('about')}
              className={`relative px-2.5 xl:px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                pathname === '/about' ? 'text-white' : 'text-slate-200 hover:text-white'
              }`}
            >
              <NavTabPills active={pathname === '/about'} hovered={hoveredNavTab === 'about'} />
              <span className="relative z-10 flex items-center gap-1.5"><Info className="w-3.5 h-3.5 shrink-0" /><span>About</span></span>
            </Link>

            {/* Mega Menu Dropdown for Services */}
            <div 
              className="relative shrink-0"
              onMouseEnter={() => { setServicesOpen(true); setHoveredNavTab('services'); }}
              onMouseLeave={() => setServicesOpen(false)}
              onFocus={() => setServicesOpen(true)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                  setServicesOpen(false);
                }
              }}
            >
              <Link 
                to="/services"
                aria-haspopup="true"
                aria-expanded={servicesOpen}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setServicesOpen(false);
                }}
                className={`relative px-2.5 xl:px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                  pathname?.startsWith('/services') ? 'text-white' : 'text-slate-200 hover:text-white'
                }`}
              >
                <NavTabPills active={Boolean(pathname?.startsWith('/services'))} hovered={hoveredNavTab === 'services'} />
                <span className="relative z-10 flex items-center gap-1.5">
                  <Stethoscope className="w-3.5 h-3.5 shrink-0" />
                  <span>Services</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 shrink-0 ${servicesOpen ? 'rotate-180 text-teal-300' : 'text-slate-300'}`} />
                </span>
              </Link>

              {servicesOpen && (
                <div className="absolute top-full left-0 mt-2 w-96 bg-[#0B151D]/95 backdrop-blur-2xl border border-white/15 rounded-2xl shadow-2xl p-3 grid grid-cols-1 gap-1 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-3 py-1.5 text-xs font-semibold text-teal-300 border-b border-white/10 mb-1 flex items-center justify-between">
                    <span>Clinical Departments</span>
                    <Stethoscope className="w-3.5 h-3.5 text-teal-300" />
                  </div>
                  {servicesList.map((service, idx) => (
                    <Link
                      key={idx}
                      to={service.href}
                      className="p-2.5 rounded-xl hover:bg-white/10 transition-colors group flex flex-col"
                      onClick={() => setServicesOpen(false)}
                    >
                      <span className="text-sm font-semibold text-white group-hover:text-teal-300 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                        {service.title}
                      </span>
                      <span className="text-xs text-slate-300 mt-0.5 line-clamp-1 font-medium">
                        {service.desc}
                      </span>
                    </Link>
                  ))}
                  <div className="pt-2 border-t border-white/10 mt-1">
                    <Link 
                      to="/services" 
                      className="block text-center text-xs font-bold text-teal-300 hover:text-teal-200 py-1"
                      onClick={() => setServicesOpen(false)}
                    >
                      View All Clinical Services →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link 
              to="/doctors" 
              onMouseEnter={() => setHoveredNavTab('doctors')}
              className={`relative px-2.5 xl:px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                pathname === '/doctors' ? 'text-white' : 'text-slate-200 hover:text-white'
              }`}
            >
              <NavTabPills active={pathname === '/doctors'} hovered={hoveredNavTab === 'doctors'} />
              <span className="relative z-10 flex items-center gap-1.5"><NavDoctorsIcon /><span>Doctors</span></span>
            </Link>

            <Link 
              to="/facilities" 
              onMouseEnter={() => setHoveredNavTab('facilities')}
              className={`relative px-2.5 xl:px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                pathname === '/facilities' ? 'text-white' : 'text-slate-200 hover:text-white'
              }`}
            >
              <NavTabPills active={pathname === '/facilities'} hovered={hoveredNavTab === 'facilities'} />
              <span className="relative z-10 flex items-center gap-1.5"><NavFacilitiesIcon /><span>Facilities</span></span>
            </Link>

            {/* Mega Menu Dropdown for Media */}
            <div 
              className="relative shrink-0"
              onMouseEnter={() => { setMediaOpen(true); setHoveredNavTab('media'); }}
              onMouseLeave={() => setMediaOpen(false)}
              onFocus={() => setMediaOpen(true)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                  setMediaOpen(false);
                }
              }}
            >
              <Link 
                to="/media"
                state={{ fromNavbar: true }}
                aria-haspopup="true"
                aria-expanded={mediaOpen}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setMediaOpen(false);
                }}
                className={`relative px-2.5 xl:px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                  pathname?.startsWith('/media') && !isBlogTab ? 'text-white' : 'text-slate-200 hover:text-white'
                }`}
              >
                <NavTabPills active={Boolean(pathname?.startsWith('/media') && !isBlogTab)} hovered={hoveredNavTab === 'media'} />
                <span className="relative z-10 flex items-center gap-1.5">
                  <NavMediaIcon />
                  <span>Media</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 shrink-0 ${mediaOpen ? 'rotate-180 text-teal-300' : 'text-slate-300'}`} />
                </span>
              </Link>

              {mediaOpen && (
                <div className="absolute top-full left-0 mt-2 w-80 bg-[#0B151D]/95 backdrop-blur-2xl border border-white/15 rounded-2xl shadow-2xl p-3 grid grid-cols-1 gap-1 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-3 py-1.5 text-xs font-semibold text-teal-300 border-b border-white/10 mb-1 flex items-center justify-between">
                    <span>Media &amp; Health Hub</span>
                    <NavMediaIcon />
                  </div>
                  {mediaMenuList.map((item, idx) => (
                    <Link
                      key={idx}
                      to={item.href}
                      state={{ fromNavbar: true }}
                      className="p-2.5 rounded-xl hover:bg-white/10 transition-colors group flex flex-col"
                      onClick={() => setMediaOpen(false)}
                    >
                      <span className="text-sm font-semibold text-white group-hover:text-teal-300 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                        {item.title}
                      </span>
                      <span className="text-xs text-slate-300 mt-0.5 line-clamp-1 font-medium">
                        {item.desc}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link 
              to="/media?tab=health-articles" 
              state={{ fromNavbar: true }}
              onMouseEnter={() => setHoveredNavTab('blog')}
              className={`relative px-2.5 xl:px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                isBlogTab || pathname === '/blog' ? 'text-white' : 'text-slate-200 hover:text-white'
              }`}
            >
              <NavTabPills active={Boolean(isBlogTab || pathname === '/blog')} hovered={hoveredNavTab === 'blog'} />
              <span className="relative z-10 flex items-center gap-1.5"><Newspaper className="w-3.5 h-3.5 shrink-0" /><span>Blog</span></span>
            </Link>

            <Link 
              to="/research" 
              onMouseEnter={() => setHoveredNavTab('research')}
              className={`relative px-2.5 xl:px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                pathname === '/research' ? 'text-white' : 'text-slate-200 hover:text-white'
              }`}
            >
              <NavTabPills active={pathname === '/research'} hovered={hoveredNavTab === 'research'} />
              <span className="relative z-10 flex items-center gap-1.5"><Microscope className="w-3.5 h-3.5 shrink-0" /><span>Research</span></span>
            </Link>
          </nav>
          </LayoutGroup>

          {/* Action CTAs - Vibrant Pill Button with Magnetic Cursor Pull */}
          <MagneticBookButton />

          {/* Mobile Hamburger Button */}
          <div className="flex lg:hidden items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              to="/book-appointment"
              className="px-3 py-1.5 rounded-full text-xs font-semibold text-white bg-[#FF4D4D] hover:bg-[#E63E3E] transition-colors shadow-sm"
            >
              Book
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 focus:outline-none"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0B151D]/98 backdrop-blur-2xl border-b border-white/10 px-4 pt-3 pb-6 space-y-2 animate-in slide-in-from-top duration-200 shadow-2xl max-h-[85vh] overflow-y-auto">
          <Link
            to="/"
            className={`block px-3.5 py-2.5 rounded-xl text-base font-bold ${pathname === '/' ? 'text-white bg-white/20 border border-white/25' : 'text-slate-200'}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            Home
          </Link>
          <Link
            to="/about"
            className={`block px-3.5 py-2.5 rounded-xl text-base font-bold ${pathname === '/about' ? 'text-white bg-white/20 border border-white/25' : 'text-slate-200'}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            About Hospital
          </Link>
          <Link
            to="/services"
            className={`block px-3.5 py-2.5 rounded-xl text-base font-bold ${pathname?.startsWith('/services') ? 'text-white bg-white/20 border border-white/25' : 'text-slate-200'}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            Specialties &amp; Services
          </Link>
          <Link
            to="/doctors"
            className={`block px-3.5 py-2.5 rounded-xl text-base font-bold ${pathname === '/doctors' ? 'text-white bg-white/20 border border-white/25' : 'text-slate-200'}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            Doctor Team
          </Link>
          <Link
            to="/facilities"
            className={`block px-3.5 py-2.5 rounded-xl text-base font-bold ${pathname === '/facilities' ? 'text-white bg-white/20 border border-white/25' : 'text-slate-200'}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            Facilities
          </Link>
          <Link
            to="/media"
            state={{ fromNavbar: true }}
            className={`block px-3.5 py-2.5 rounded-xl text-base font-bold ${pathname === '/media' ? 'text-white bg-white/20 border border-white/25' : 'text-slate-200'}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            Media &amp; News
          </Link>
          <Link
            to="/media?tab=health-articles"
            state={{ fromNavbar: true }}
            className={`block px-3.5 py-2.5 rounded-xl text-base font-bold ${isBlogTab ? 'text-white bg-white/20 border border-white/25' : 'text-slate-200'}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            Blog
          </Link>
          <Link
            to="/research"
            className={`block px-3.5 py-2.5 rounded-xl text-base font-bold ${pathname === '/research' ? 'text-white bg-white/20 border border-white/25' : 'text-slate-200'}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            Research &amp; Development
          </Link>
          <Link
            to="/careers"
            className={`block px-3.5 py-2.5 rounded-xl text-base font-bold ${pathname === '/careers' ? 'text-white bg-white/20 border border-white/25' : 'text-slate-200'}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            Careers &amp; Job Openings
          </Link>
          <Link
            to="/contact"
            className={`block px-3.5 py-2.5 rounded-xl text-base font-bold ${pathname === '/contact' ? 'text-white bg-white/20 border border-white/25' : 'text-slate-200'}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            Contact Us
          </Link>

          <div className="pt-4 border-t border-white/10">
            <Link
              to="/book-appointment"
              className="flex items-center justify-center gap-2 w-full py-3 rounded-full font-semibold text-white bg-[#FF4D4D] hover:bg-[#E63E3E] transition-colors shadow-md"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Calendar className="w-5 h-5" />
              Book Appointment Now
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

function NavTabPills({ active, hovered }: { active: boolean; hovered: boolean }) {
  const prefersReducedMotion = useReducedMotion();
  const spring = prefersReducedMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 420, damping: 32 };

  return (
    <>
      {hovered && !active && (
        <motion.span
          layoutId="navbar-hover-pill"
          transition={spring}
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-white/10 pointer-events-none"
        />
      )}
      {active && (
        <motion.span
          layoutId="navbar-active-pill"
          transition={spring}
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-white/20 border border-white/25 shadow-inner pointer-events-none"
        />
      )}
    </>
  );
}

function MagneticBookButton() {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 22, mass: 0.45 });
  const y = useSpring(rawY, { stiffness: 320, damping: 22, mass: 0.45 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !ref.current) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const rect = ref.current.getBoundingClientRect();
    const offsetX = e.clientX - (rect.left + rect.width / 2);
    const offsetY = e.clientY - (rect.top + rect.height / 2);
    rawX.set(Math.max(-10, Math.min(10, offsetX * 0.28)));
    rawY.set(Math.max(-7, Math.min(7, offsetY * 0.34)));
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="hidden lg:flex items-center shrink-0 p-2 -m-2"
    >
      <motion.div style={prefersReducedMotion ? undefined : { x, y, willChange: 'transform' }}>
        <Link
          to="/book-appointment"
          className="relative overflow-hidden group/cta flex items-center gap-2 px-5 xl:px-6 py-2.5 rounded-full font-semibold text-xs xl:text-sm text-white bg-[#FF4D4D] hover:bg-[#E63E3E] transition-colors duration-200 shadow-md active:scale-95 whitespace-nowrap shrink-0"
        >
          <Calendar className="w-4 h-4 stroke-[2] relative z-10 shrink-0" />
          <span className="relative z-10 tracking-wide whitespace-nowrap">Book Appointment</span>
        </Link>
      </motion.div>
    </div>
  );
}
