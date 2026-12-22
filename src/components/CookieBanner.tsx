import React, { useState, useEffect } from 'react';
import { ShieldCheck, Cookie, X, SlidersHorizontal as Settings2 } from '@phosphor-icons/react';

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [analyticsCookies, setAnalyticsCookies] = useState(true);
  const [functionalCookies, setFunctionalCookies] = useState(true);

  const syncPreferencesFromStorage = () => {
    try {
      const consent = localStorage.getItem('gastrocare_cookie_consent');
      if (consent) {
        const parsed = JSON.parse(consent);
        if (typeof parsed.analytics === 'boolean') setAnalyticsCookies(parsed.analytics);
        if (typeof parsed.functional === 'boolean') setFunctionalCookies(parsed.functional);
      }
    } catch {
      // Ignore malformed storage JSON
    }
  };

  useEffect(() => {
    syncPreferencesFromStorage();
    const consent = localStorage.getItem('gastrocare_cookie_consent');
    if (!consent) {
      const timer = setTimeout(() => setVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    const handleOpenPreferences = () => {
      syncPreferencesFromStorage();
      setVisible(true);
      setShowPreferences(true);
    };
    window.addEventListener('open_cookie_preferences', handleOpenPreferences);
    return () => {
      window.removeEventListener('open_cookie_preferences', handleOpenPreferences);
    };
  }, []);

  const handleAccept = () => {
    localStorage.setItem('gastrocare_cookie_consent', JSON.stringify({ necessary: true, analytics: true, functional: true }));
    setVisible(false);
    window.dispatchEvent(new Event('gastrocare_cookie_consent_changed'));
  };

  const handleDecline = () => {
    localStorage.setItem('gastrocare_cookie_consent', JSON.stringify({ necessary: true, analytics: false, functional: false }));
    setVisible(false);
    window.dispatchEvent(new Event('gastrocare_cookie_consent_changed'));
  };

  const handleSavePreferences = () => {
    localStorage.setItem('gastrocare_cookie_consent', JSON.stringify({ necessary: true, analytics: analyticsCookies, functional: functionalCookies }));
    setVisible(false);
    window.dispatchEvent(new Event('gastrocare_cookie_consent_changed'));
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-md z-50 animate-in slide-in-from-bottom-5 duration-300 print:hidden">
      <div className="bg-[#1E293B] border border-[#334155] rounded-2xl p-4 shadow-2xl text-slate-100 flex items-start gap-3 relative">
        <div className="w-10 h-10 rounded-xl bg-[#164E43] border border-[#2E7D72] flex items-center justify-center text-[#5EEAD4] shrink-0">
          <Cookie className="w-5 h-5" />
        </div>

        <div className="space-y-2 text-xs flex-1 min-w-0">
          <div className="flex items-center gap-1.5 font-bold text-white">
            <span>Patient Privacy &amp; Cookies</span>
            <ShieldCheck className="w-4 h-4 text-[#5EEAD4]" />
          </div>
          <p className="text-[#94A3B8] leading-relaxed font-medium">
            Mission Gastrocare uses cookies to optimize appointment booking and triage experience. We respect patient data security compliant with DPDP rules.
          </p>

          <div className="flex items-center gap-2 pt-1 flex-wrap">
            <button
              onClick={handleAccept}
              className="px-3.5 py-1.5 rounded-lg pastel-emerald-gradient text-white font-bold text-xs hover:opacity-95 transition-all shadow-sm active:scale-95"
            >
              Accept All
            </button>
            <button
              onClick={handleDecline}
              className="px-3 py-1.5 rounded-lg bg-[#334155] text-slate-300 font-bold text-xs hover:bg-[#475569] transition-colors active:scale-95"
            >
              Decline
            </button>
            <button
              type="button"
              onClick={() => setShowPreferences(!showPreferences)}
              className="px-3 py-1.5 rounded-lg border border-[#475569] hover:border-[#5EEAD4] text-[#5EEAD4] hover:text-white font-semibold text-xs transition-colors active:scale-95 flex items-center gap-1"
            >
              <Settings2 className="w-3.5 h-3.5" />
              <span>Manage Cookies</span>
            </button>
          </div>

          {/* Granular Cookie Preferences Accordion */}
          {showPreferences && (
            <div className="mt-3 pt-3 border-t border-[#334155] space-y-2.5 animate-in fade-in duration-200">
              <div className="flex items-center justify-between text-[11px] p-2 rounded-lg bg-[#0F172A]/70 border border-[#334155]/60">
                <div className="pr-2">
                  <span className="font-bold text-white block">Strictly Necessary</span>
                  <span className="text-[#94A3B8] text-[10px]">Required for appointment booking &amp; security</span>
                </div>
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800 shrink-0">
                  Always Active
                </span>
              </div>

              <div className="flex items-center justify-between text-[11px] p-2 rounded-lg bg-[#0F172A]/70 border border-[#334155]/60">
                <div className="pr-2">
                  <span className="font-bold text-white block">Analytics Cookies</span>
                  <span className="text-[#94A3B8] text-[10px]">Anonymous metrics to optimize patient experience</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={analyticsCookies}
                  onClick={() => setAnalyticsCookies(!analyticsCookies)}
                  className={`w-9 h-5 rounded-full p-0.5 transition-colors shrink-0 ${analyticsCookies ? 'bg-[#1D5E54]' : 'bg-[#475569]'}`}
                  aria-label="Toggle analytics cookies"
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform ${analyticsCookies ? 'translate-x-4' : 'translate-x-0'}`} />
                </button>
              </div>

              <div className="flex items-center justify-between text-[11px] p-2 rounded-lg bg-[#0F172A]/70 border border-[#334155]/60">
                <div className="pr-2">
                  <span className="font-bold text-white block">Personalization &amp; Assistant</span>
                  <span className="text-[#94A3B8] text-[10px]">Remembers GastroCare Buddy chat preferences</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={functionalCookies}
                  onClick={() => setFunctionalCookies(!functionalCookies)}
                  className={`w-9 h-5 rounded-full p-0.5 transition-colors shrink-0 ${functionalCookies ? 'bg-[#1D5E54]' : 'bg-[#475569]'}`}
                  aria-label="Toggle functional cookies"
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform ${functionalCookies ? 'translate-x-4' : 'translate-x-0'}`} />
                </button>
              </div>

              <div className="pt-1 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPreferences(false)}
                  className="px-3 py-1 rounded-lg text-slate-400 hover:text-white font-medium text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSavePreferences}
                  className="px-3.5 py-1.5 rounded-lg bg-[#164E43] hover:bg-[#2E7D72] border border-[#2E7D72] text-[#5EEAD4] hover:text-white font-bold text-xs transition-all shadow-sm"
                >
                  Save Preferences
                </button>
              </div>
            </div>
          )}
        </div>

        <button
          onClick={() => setVisible(false)}
          className="absolute top-3 right-3 text-slate-400 hover:text-white"
          aria-label="Dismiss Cookie Banner"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
