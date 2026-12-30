import React from 'react';

interface NurseMascotIconProps {
  className?: string;
}

/**
 * Option L3 — AuraBot Nurse-Orb on Clinical Sky Cyan (#E8F2F8 -> #BFD4D9),
 * matched to Mission Gastrocare's emerald, obsidian, and coral palette.
 */
export default function NurseMascotIcon({ className = 'w-14 h-14' }: NurseMascotIconProps) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="mgcL3Bg" x1="10" y1="8" x2="70" y2="72" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E8F2F8" />
          <stop offset="100%" stopColor="#BFD4D9" />
        </linearGradient>
        <linearGradient id="mgcL3Shell" x1="18" y1="18" x2="62" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3A9D8F" />
          <stop offset="100%" stopColor="#164E43" />
        </linearGradient>
      </defs>

      {/* Clinical Sky Cyan Backdrop */}
      <circle cx="40" cy="40" r="39" fill="url(#mgcL3Bg)" />

      {/* Nurse Cap with Medical Cross */}
      <path
        d="M29 20.5L31.5 12.5C32 11.2 33.2 10.5 34.6 10.5H45.4C46.8 10.5 48 11.2 48.5 12.5L51 20.5Z"
        fill="#FFFFFF"
        stroke="#1D5E54"
        strokeWidth="1.3"
      />
      <rect x="38.8" y="12.8" width="2.4" height="5.6" rx="0.6" fill="#1D5E54" />
      <rect x="37.2" y="14.4" width="5.6" height="2.4" rx="0.6" fill="#1D5E54" />

      {/* Emerald Glass Capsule Head */}
      <rect
        x="18"
        y="19"
        width="44"
        height="37"
        rx="18.5"
        fill="url(#mgcL3Shell)"
        stroke="#164E43"
        strokeWidth="1.4"
      />

      {/* Obsidian Visor */}
      <rect x="23" y="26" width="34" height="21.5" rx="10.75" fill="#061815" />

      {/* Friendly Curved Eyes + Soft Coral Cheeks + Warm Smile */}
      <path d="M29.5 35.5C30.8 32.8 34.2 32.8 35.5 35.5" stroke="#5EEAD4" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M44.5 35.5C45.8 32.8 49.2 32.8 50.5 35.5" stroke="#5EEAD4" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="29" cy="39.5" rx="2.4" ry="1.3" fill="#FF4D4D" opacity="0.65" />
      <ellipse cx="51" cy="39.5" rx="2.4" ry="1.3" fill="#FF4D4D" opacity="0.65" />
      <path d="M35.5 40.5C37.3 43 42.7 43 44.5 40.5" stroke="#5EEAD4" strokeWidth="1.9" strokeLinecap="round" />

      {/* White Uniform + Coral Care-Cross Badge */}
      <path
        d="M22 76C24 63.5 30.5 58 40 58C49.5 58 56 63.5 58 76"
        fill="#FFFFFF"
        stroke="#A9C3C9"
        strokeWidth="1.2"
      />
      <circle cx="40" cy="66.5" r="4.5" fill="#FF4D4D" />
      <rect x="39.2" y="64" width="1.6" height="5" rx="0.5" fill="#FFFFFF" />
      <rect x="37.5" y="65.7" width="5" height="1.6" rx="0.5" fill="#FFFFFF" />
    </svg>
  );
}
