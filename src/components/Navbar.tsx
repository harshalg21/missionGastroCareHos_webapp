import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Activity, 
  Menu, 
  X, 
  ChevronDown, 
  Calendar, 
  Bot, 
  Stethoscope,
  Home,
  UserCheck,
  Building2,
  Video,
  Briefcase,
  Mail
} from 'lucide-react';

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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const location = useLocation();
  const pathname = location.pathname;

  const createRipple = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();
    setRipples((prev) => [...prev, { id, x, y }]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 650);
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`sticky top-0 z-40 transition-all duration-300 print:hidden ${
      isScrolled 
        ? 'bg-[#0B151D]/90 backdrop-blur-xl shadow-xl border-b border-white/10' 
        : 'bg-[#0E1B24]/85 backdrop-blur-md border-b border-white/10'
    }`}>
      <div className="max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
        <div className="flex items-center justify-between h-20 gap-4 xl:gap-8">
          
          {/* Logo & Brand Name (Official emblem cropped cleanly from MGC_Logo.png) */}
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <img 
              src="/mgc-logo-icon.png" 
              alt="Mission Gastrocare Official Emblem" 
              className="w-11 h-11 rounded-xl shadow-md group-hover:scale-105 transition-transform shrink-0 object-contain bg-white p-0.5 border border-white/20"
            />
            <div className="flex flex-col shrink-0">
              <span className="font-extrabold text-lg xl:text-xl tracking-tight text-white group-hover:text-teal-300 transition-colors leading-tight whitespace-nowrap">
                MISSION GASTROCARE
              </span>
              <span className="text-[10px] xl:text-[11px] text-slate-300 tracking-wide font-semibold mt-0.5 whitespace-nowrap">
                Institute of Gastroenterology &amp; GI Surgery
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links - Sleek Frosted Glass Capsule Bar with Bold Typography */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5 bg-white/5 backdrop-blur-md border border-white/10 rounded-full px-2 py-1.5 shadow-inner shrink-0">
            <Link 
              to="/" 
              className={`px-2.5 xl:px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                pathname === '/' 
                  ? 'text-white bg-white/20 border border-white/25 shadow-inner' 
                  : 'text-slate-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <Home className="w-3.5 h-3.5 shrink-0" />
              <span>Home</span>
            </Link>

            <Link 
              to="/about" 
              className={`px-2.5 xl:px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                pathname === '/about' 
                  ? 'text-white bg-white/20 border border-white/25 shadow-inner' 
                  : 'text-slate-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />
              <span>About</span>
            </Link>

            {/* Mega Menu Dropdown for Services */}
            <div 
              className="relative shrink-0"
              onMouseEnter={() => setServicesOpen(true)}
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
                className={`px-2.5 xl:px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  pathname?.startsWith('/services') 
                    ? 'text-white bg-white/20 border border-white/25 shadow-inner' 
                    : 'text-slate-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-xs bg-slate-300 shrink-0" />
                <span>Services</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 shrink-0 ${servicesOpen ? 'rotate-180 text-teal-300' : 'text-slate-300'}`} />
              </Link>

              {servicesOpen && (
                <div className="absolute top-full left-0 mt-2 w-96 bg-[#0B151D]/95 backdrop-blur-2xl border border-white/15 rounded-2xl shadow-2xl p-3 grid grid-cols-1 gap-1 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-3 py-1.5 text-xs font-bold text-teal-300 uppercase tracking-wider border-b border-white/10 mb-1 flex items-center justify-between">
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
              className={`px-2.5 xl:px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                pathname === '/doctors' 
                  ? 'text-white bg-white/20 border border-white/25 shadow-inner' 
                  : 'text-slate-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Doctors</span>
            </Link>

            <Link 
              to="/facilities" 
              className={`px-2.5 xl:px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                pathname === '/facilities' 
                  ? 'text-white bg-white/20 border border-white/25 shadow-inner' 
                  : 'text-slate-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 shrink-0" />
              <span>Facilities</span>
            </Link>

            <Link 
              to="/media" 
              className={`px-2.5 xl:px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                pathname === '/media' 
                  ? 'text-white bg-white/20 border border-white/25 shadow-inner' 
                  : 'text-slate-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <Video className="w-3.5 h-3.5 shrink-0" />
              <span>Media</span>
            </Link>

            <Link 
              to="/careers" 
              className={`px-2.5 xl:px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                pathname === '/careers' 
                  ? 'text-white bg-white/20 border border-white/25 shadow-inner' 
                  : 'text-slate-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5 shrink-0" />
              <span>Careers</span>
            </Link>

            <Link 
              to="/contact" 
              className={`px-2.5 xl:px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                pathname === '/contact' 
                  ? 'text-white bg-white/20 border border-white/25 shadow-inner' 
                  : 'text-slate-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span>Contact</span>
            </Link>
          </nav>

          {/* Action CTAs - Vibrant Pill Button matching Reference */}
          <div className="hidden lg:flex items-center shrink-0">
            <Link
              to="/book-appointment"
              onClick={createRipple}
              className="relative overflow-hidden group/cta flex items-center gap-2 px-5 xl:px-6 py-2.5 rounded-full font-bold text-xs xl:text-sm text-white bg-gradient-to-r from-[#FF5E5B] to-[#FF4545] transition-all duration-300 shadow-[0_4px_22px_rgba(255,94,91,0.45)] hover:shadow-[0_6px_28px_rgba(255,94,91,0.65)] hover:scale-105 active:scale-95 whitespace-nowrap shrink-0"
            >
              {/* Complementing Hover Sheen Shimmer Reflection */}
              <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover/cta:translate-x-full duration-1000 transition-transform pointer-events-none" />

              {/* Interactive Click Ripple Waves */}
              {ripples.map((ripple) => (
                <span
                  key={ripple.id}
                  className="absolute rounded-full bg-white/40 pointer-events-none animate-ping"
                  style={{
                    left: ripple.x - 12,
                    top: ripple.y - 12,
                    width: 24,
                    height: 24,
                  }}
                />
              ))}

              <Calendar className="w-4 h-4 stroke-[2.5] transition-transform duration-300 group-hover/cta:rotate-6 group-hover/cta:scale-110 relative z-10 shrink-0" />
              <span className="relative z-10 tracking-wide whitespace-nowrap">Book Appointment</span>
            </Link>
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex lg:hidden items-center gap-2">
            <Link
              to="/book-appointment"
              className="px-3 py-1.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#FF5E5B] to-[#FF4545] shadow-sm"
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
            className={`block px-3.5 py-2.5 rounded-xl text-base font-bold ${pathname === '/media' ? 'text-white bg-white/20 border border-white/25' : 'text-slate-200'}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            Media &amp; News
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
              className="flex items-center justify-center gap-2 w-full py-3 rounded-full font-bold text-white bg-gradient-to-r from-[#FF5E5B] to-[#FF4545] shadow-lg"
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
