import React from 'react';

interface NurseMascotIconProps {
  className?: string;
}

/**
 * Refined, clinical-grade SVG nurse mascot tailored to Mission Gastrocare's
 * emerald (#1D5E54 / #5EEAD4) and soft medical-cyan (#E1F2EE) palette.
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
        <linearGradient id="mgcNurseBg" x1="10" y1="8" x2="70" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E1F2EE" />
          <stop offset="100%" stopColor="#BFD4D9" />
        </linearGradient>
        <linearGradient id="mgcScrubs" x1="20" y1="52" x2="60" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2E7D72" />
          <stop offset="100%" stopColor="#164E43" />
        </linearGradient>
        <linearGradient id="mgcHair" x1="22" y1="18" x2="58" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id="mgcCap" x1="26" y1="10" x2="54" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E1F2EE" />
        </linearGradient>
      </defs>

      {/* Soothing clinical backdrop */}
      <circle cx="40" cy="40" r="39" fill="url(#mgcNurseBg)" />

      {/* Emerald clinical scrubs / shoulders */}
      <path
        d="M15 76C17.5 60.5 27.5 53 40 53C52.5 53 62.5 60.5 65 76"
        fill="url(#mgcScrubs)"
      />
      {/* Crisp white collar V-neck */}
      <path d="M32 53.5L40 64L48 53.5" fill="#FFFFFF" stroke="#BDE3DB" strokeWidth="1.2" strokeLinejoin="round" />

      {/* Neck */}
      <rect x="35.5" y="47" width="9" height="8" rx="4" fill="#F2C8A8" />

      {/* Hair back silhouette */}
      <path
        d="M23 36C23 24.5 30.5 18 40 18C49.5 18 57 24.5 57 36V44C57 47.5 54.5 50 51.5 50H28.5C25.5 50 23 47.5 23 44V36Z"
        fill="url(#mgcHair)"
      />

      {/* Ears */}
      <circle cx="25.5" cy="37.5" r="3" fill="#E8B896" />
      <circle cx="54.5" cy="37.5" r="3" fill="#E8B896" />

      {/* Face */}
      <rect x="26.5" y="23" width="27" height="26.5" rx="13" fill="#F6D2B5" />

      {/* Soft parted hair bangs */}
      <path
        d="M26.5 31C28.5 24.5 34.5 22 40.5 22C47 22 52 25 53.5 31C49 27.5 44.5 26.5 40 28C35.5 26.5 30.5 28 26.5 31Z"
        fill="url(#mgcHair)"
      />

      {/* Refined Clinical Nurse Cap */}
      <path
        d="M27.5 22.5L30.5 12.5C31.1 10.9 32.6 10 34.3 10H45.7C47.4 10 48.9 10.9 49.5 12.5L52.5 22.5C48.5 21 31.5 21 27.5 22.5Z"
        fill="url(#mgcCap)"
        stroke="#1D5E54"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Medical Cross Emblem on Cap */}
      <rect x="38.6" y="13" width="2.8" height="7" rx="0.8" fill="#1D5E54" />
      <rect x="36.5" y="15.1" width="7" height="2.8" rx="0.8" fill="#1D5E54" />

      {/* Expressive, calm eyes + subtle brows */}
      <path d="M31.5 33.2C32.5 32.2 34.5 32.2 35.5 33.2" stroke="#1E293B" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M44.5 33.2C45.5 32.2 47.5 32.2 48.5 33.2" stroke="#1E293B" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="33.5" cy="36.5" r="2.1" fill="#0F172A" />
      <circle cx="46.5" cy="36.5" r="2.1" fill="#0F172A" />
      <circle cx="34.2" cy="35.8" r="0.7" fill="#FFFFFF" />
      <circle cx="47.2" cy="35.8" r="0.7" fill="#FFFFFF" />

      {/* Subtle warm cheeks */}
      <ellipse cx="30.5" cy="40.5" rx="2.3" ry="1.2" fill="#F4A28C" opacity="0.45" />
      <ellipse cx="49.5" cy="40.5" rx="2.3" ry="1.2" fill="#F4A28C" opacity="0.45" />

      {/* Gentle, reassuring smile */}
      <path
        d="M36.2 42.5C37.4 44.3 42.6 44.3 43.8 42.5"
        stroke="#7C3F2C"
        strokeWidth="1.7"
        strokeLinecap="round"
      />

      {/* Sleek Stethoscope */}
      <path
        d="M27.5 55.5C27.5 62.5 31.5 67 40 67C48.5 67 52.5 62.5 52.5 55.5"
        stroke="#E2E8F0"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="40" cy="67.5" r="3" fill="#5EEAD4" stroke="#0F172A" strokeWidth="1.3" />
    </svg>
  );
}
