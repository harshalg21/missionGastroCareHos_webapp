import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, MapPin, ShieldWarning as ShieldAlert, Briefcase, Envelope } from '@phosphor-icons/react';
import QRCodeModal from './QRCodeModal';

export default function EmergencyBanner() {
  return (
    <div className="bg-[#246E63] text-slate-100 text-xs py-2 border-b border-[#1D5E54] shadow-inner print:hidden">
      <div className="max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 flex flex-col md:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-4 flex-wrap justify-center md:justify-start">
          <span className="flex items-center gap-1.5 font-semibold text-white">
            <ShieldAlert className="w-4 h-4 text-[#FDE047]" />
            24x7 Emergency GI Hotline:
            <a href="tel:+919925329142" className="hover:underline text-[#FDE047] font-bold ml-1 tabular-nums">
              (+91) 99253 29142
            </a>
          </span>
          <span className="hidden sm:inline text-[#14473F]">|</span>
          <a
            href="https://www.google.com/maps/search/?api=1&query=Doctor+house+19+Windward+Business+Park+Jetalpur+Road+Anandnagar+Haripura+Vadodara+Gujarat+390020"
            target="_blank"
            rel="noopener noreferrer"
            title="Open Mission Gastrocare location & directions in Google Maps"
            className="flex items-center gap-1 text-[#E1F2EE] hover:text-white hover:underline transition-colors"
          >
            <MapPin className="w-3 h-3 text-[#FDE047] shrink-0" />
            <span>Jetalpur, Vadodara, Gujarat</span>
          </a>
          <span className="hidden sm:inline text-[#14473F]">|</span>
          <span className="flex items-center gap-1.5 text-[#E1F2EE]">
            <img src="/nabh-logo.png" alt="NABH Accredited" className="w-4 h-4 rounded-full object-contain shrink-0" />
            <span>NABH Accredited Hospital</span>
          </span>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-medium text-[#E1F2EE]">
          <Link
            to="/careers"
            className="hidden sm:inline-flex items-center gap-1 text-[#E1F2EE] hover:text-white hover:underline transition-colors"
          >
            <Briefcase className="w-3.5 h-3.5 text-[#BDE3DB] shrink-0" />
            <span>Careers</span>
          </Link>
          <span className="hidden sm:inline text-[#14473F] select-none">|</span>
          <Link
            to="/contact"
            className="hidden sm:inline-flex items-center gap-1 text-[#E1F2EE] hover:text-white hover:underline transition-colors"
          >
            <Envelope className="w-3.5 h-3.5 text-[#BDE3DB] shrink-0" />
            <span>Contact</span>
          </Link>
          <span className="hidden sm:inline text-white/30 select-none">|</span>

          {/* Apollo-Style Circular WhatsApp & Telephone Buttons (Balanced Size & Symmetrical Padding) */}
          <div className="flex items-center gap-2.5 px-0.5">
            <a
              href="https://wa.me/919925329142?text=Namaste%20Mission%20Gastrocare,%20I%20would%20like%20to%20book%20an%20OPD%20appointment."
              target="_blank"
              rel="noopener noreferrer"
              className="w-6 h-6 rounded-full bg-[#25D366] hover:bg-[#20BD5A] flex items-center justify-center text-white shadow-sm active:scale-95 transition-colors shrink-0"
              title="WhatsApp Quick Booking (+91 99253 29142)"
              aria-label="WhatsApp Quick Booking"
            >
              <svg className="w-3.5 h-3.5 fill-white" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.414-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.455 5.711 1.456h.005c6.554 0 11.89-5.336 11.893-11.893a11.82 11.82 0 00-3.48-8.413z"/>
              </svg>
            </a>

            <a
              href="tel:+919925329142"
              className="w-6 h-6 rounded-full bg-[#FCC032] hover:bg-[#F5B41E] flex items-center justify-center text-black shadow-sm active:scale-95 transition-colors shrink-0"
              title="Call 24x7 Emergency Line (+91 99253 29142)"
              aria-label="Call Emergency Line"
            >
              <Phone className="w-3 h-3 fill-black text-black stroke-[2.5]" />
            </a>
          </div>

          <span className="hidden sm:inline text-[#14473F] select-none">|</span>

          <QRCodeModal variant="banner" />
        </div>
      </div>
    </div>
  );
}
