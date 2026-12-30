import React, { useState, useEffect } from 'react';
import { FacebookLogo as Facebook, LinkedinLogo as Linkedin, YoutubeLogo as Youtube, InstagramLogo as Instagram, ChatCircle as MessageCircle } from '@phosphor-icons/react';

interface SocialChannel {
  name: string;
  url: string;
  icon: React.ReactNode;
  brandBg: string;
  textCol: string;
  label: string;
  borderCol: string;
}

const socialChannels: SocialChannel[] = [
  {
    name: 'WhatsApp',
    url: 'https://wa.me/919925329142?text=Namaste%20Mission%20Gastrocare,%20I%20would%20like%20to%20inquire%20about%20a%20consultation.',
    icon: <MessageCircle className="w-5 h-5 fill-current" />,
    brandBg: 'hover:bg-[#25D366] hover:text-white hover:border-[#25D366]',
    textCol: 'text-[#25D366]',
    label: 'WhatsApp',
    borderCol: 'border-[#BDE3DB]',
  },
  {
    name: 'Instagram',
    url: 'https://www.instagram.com/missiongastrocare',
    icon: <Instagram className="w-5 h-5" />,
    brandBg: 'hover:bg-gradient-to-tr hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF] hover:text-white hover:border-[#DD2A7B]',
    textCol: 'text-[#E1306C]',
    label: 'Instagram',
    borderCol: 'border-slate-200',
  },
  {
    name: 'YouTube',
    url: 'https://www.youtube.com/@drjitendramistry',
    icon: <Youtube className="w-5 h-5" />,
    brandBg: 'hover:bg-[#FF0000] hover:text-white hover:border-[#FF0000]',
    textCol: 'text-[#FF0000]',
    label: 'YouTube',
    borderCol: 'border-slate-200',
  },
  {
    name: 'LinkedIn',
    url: 'https://www.linkedin.com/company/mission-gastrocare-vadodara',
    icon: <Linkedin className="w-5 h-5" />,
    brandBg: 'hover:bg-[#0A66C2] hover:text-white hover:border-[#0A66C2]',
    textCol: 'text-[#0A66C2]',
    label: 'LinkedIn',
    borderCol: 'border-slate-200',
  },
  {
    name: 'Facebook',
    url: 'https://www.facebook.com/p/Mission-Gastrocare-100068558808602/',
    icon: <Facebook className="w-5 h-5" />,
    brandBg: 'hover:bg-[#1877F2] hover:text-white hover:border-[#1877F2]',
    textCol: 'text-[#1877F2]',
    label: 'Facebook',
    borderCol: 'border-slate-200',
  },
];

export default function FloatingSocialDrawer() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const footer = document.getElementById('site-footer');
      
      let footerVisible = false;
      if (footer) {
        const rect = footer.getBoundingClientRect();
        footerVisible = rect.top <= window.innerHeight;
      }

      // Show drawer only when scrolled past hero threshold (>280px) AND footer is not visible
      if (scrollY > 280 && !footerVisible) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!isVisible) return null;

  return (
    <aside
      aria-label="Connect with Mission Gastrocare on Social Media"
      className="fixed left-0 top-1/2 -translate-y-1/2 z-40 hidden xl:flex flex-col gap-2.5 items-start select-none print:hidden"
    >
      {socialChannels.map((item) => (
        <a
          key={item.name}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`flex items-center h-10 w-11 hover:w-28 bg-white/95 backdrop-blur-md border-y border-r ${item.borderCol} rounded-r-full shadow-md ${item.textCol} ${item.brandBg} transition-all duration-300 ease-out overflow-hidden group cursor-pointer hover:shadow-lg`}
          aria-label={item.name}
          title={item.label}
        >
          {/* Icon Section (Stays anchored in the visible half-capsule) */}
          <div className="w-11 h-10 shrink-0 flex items-center justify-center">
            {item.icon}
          </div>

          {/* Drawer Slide-out Label (Slides out on hover) */}
          <span className="opacity-0 group-hover:opacity-100 whitespace-nowrap text-[11px] font-bold transition-opacity duration-200 pr-3">
            {item.label}
          </span>
        </a>
      ))}
    </aside>
  );
}
