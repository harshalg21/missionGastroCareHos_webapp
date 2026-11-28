import React from 'react';
import { Phone, MapPin, ShieldAlert, Award } from 'lucide-react';
import QRCodeModal from './QRCodeModal';

export default function EmergencyBanner() {
  return (
    <div className="bg-[#1D5E54] text-slate-100 text-xs py-2 border-b border-[#164E43] shadow-inner print:hidden">
      <div className="max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 flex flex-col md:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-4 flex-wrap justify-center md:justify-start">
          <span className="flex items-center gap-1.5 font-semibold text-white">
            <ShieldAlert className="w-4 h-4 text-[#FDE047] animate-pulse" />
            24x7 Emergency GI Hotline:
            <a href="tel:+919925329142" className="hover:underline text-[#FDE047] font-extrabold ml-1">
              (+91) 99253 29142
            </a>
          </span>
          <span className="hidden sm:inline text-[#14473F]">|</span>
          <span className="flex items-center gap-1 text-[#E1F2EE]">
            <Phone className="w-3 h-3 text-[#BDE3DB]" />
            <a href="tel:02652393766" className="hover:underline">Landline: 0265-2393766</a>
          </span>
          <span className="hidden sm:inline text-[#14473F]">|</span>
          <span className="flex items-center gap-1 text-[#E1F2EE]">
            <MapPin className="w-3 h-3 text-[#FDE047]" />
            <span>Jetalpur, Vadodara, Gujarat</span>
          </span>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-medium text-[#E1F2EE]">
          <span className="flex items-center gap-1 bg-[#164E43] px-2 py-0.5 rounded text-[#BDE3DB] border border-[#2E7D72]">
            <Award className="w-3 h-3 text-[#FDE047]" />
            NABH Accredited Hospital
          </span>

          <span className="hidden sm:inline text-white/30 select-none">|</span>

          {/* Apollo-Style Circular WhatsApp & Telephone Buttons (Balanced Size & Symmetrical Padding) */}
          <div className="flex items-center gap-2.5 px-0.5">
            <a
              href="https://wa.me/919925329142?text=Namaste%20Mission%20Gastrocare,%20I%20would%20like%20to%20book%20an%20OPD%20appointment."
              target="_blank"
              rel="noopener noreferrer"
              className="w-6 h-6 rounded-full bg-[#25D366] hover:bg-[#20BD5A] flex items-center justify-center text-white shadow-sm hover:scale-110 active:scale-95 transition-all shrink-0"
              title="WhatsApp Quick Booking (+91 99253 29142)"
              aria-label="WhatsApp Quick Booking"
            >
              <svg className="w-3.5 h-3.5 fill-white" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.414-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.455 5.711 1.456h.005c6.554 0 11.89-5.336 11.893-11.893a11.82 11.82 0 00-3.48-8.413z"/>
              </svg>
            </a>

            <a
              href="tel:+919925329142"
              className="w-6 h-6 rounded-full bg-[#FCC032] hover:bg-[#F5B41E] flex items-center justify-center text-black shadow-sm hover:scale-110 active:scale-95 transition-all shrink-0"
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
