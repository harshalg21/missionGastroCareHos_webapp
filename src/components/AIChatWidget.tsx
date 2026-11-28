import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bot, 
  X, 
  Send
} from 'lucide-react';

interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  isEmergency?: boolean;
  options?: { label: string; action: string }[];
}

const emergencyKeywords = ['chest pain', 'severe bleeding', 'vomiting blood', 'unconscious', 'black stool', 'severe acute pain', 'faint'];

export default function AIChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [showPromptBubble, setShowPromptBubble] = useState(() => {
    try {
      return sessionStorage.getItem('gastrocare_hide_chat_prompt') !== 'true';
    } catch {
      return true;
    }
  });

  const handleDismissBubble = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setShowPromptBubble(false);
    try {
      sessionStorage.setItem('gastrocare_hide_chat_prompt', 'true');
    } catch {
      // Ignore storage access errors in restricted browser modes
    }
  };

  const [input, setInput] = useState('');
  const navigate = useNavigate();
  const menuRef = useRef<HTMLDivElement>(null);
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'bot',
      text: 'Namaste! I am your GastroCare Buddy. How can I help you today? You can ask me about doctor OPD timings (e.g. Dr. Jitendra Mistry), GI symptoms, procedure preparation (Endoscopy/ERCP), or hospital facilities in Vadodara.',
      options: [
        { label: 'Dr. Jitendra Mistry OPD Timings', action: 'jitendra_info' },
        { label: 'Book OPD Doctor Appointment', action: 'book_doctor' },
        { label: 'What is ERCP & Endoscopy?', action: 'ercp_info' },
        { label: 'Hospital Address & Map', action: 'location_info' }
      ]
    }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // Close chat when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSend = (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: text
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');

    const lowerText = text.toLowerCase();
    const isEmergency = emergencyKeywords.some(keyword => lowerText.includes(keyword));

    setTimeout(() => {
      if (isEmergency) {
        const emergencyBotMsg: Message = {
          id: (Date.now() + 1).toString(),
          sender: 'bot',
          isEmergency: true,
          text: '⚠️ EMERGENCY ALERT: Your symptoms may require immediate emergency medical attention. Please do not wait. Call 108 Emergency or contact our 24x7 Emergency Line (+91 99253 29142) or visit Mission Gastrocare ER immediately.',
          options: [
            { label: 'Call 24x7 Emergency Hotline', action: 'call_emergency' },
            { label: 'Book Immediate OPD Doctor', action: 'book_doctor' }
          ]
        };
        setMessages((prev) => [...prev, emergencyBotMsg]);
        return;
      }

      let replyText = "";
      let options: { label: string; action: string }[] | undefined = undefined;

      // Doctor Specific & OPD Timing Intent Recognition
      if (lowerText.includes('jitendra')) {
        replyText = "Dr. Jitendra Mistry is our Director & Senior Gastroenterologist (MD, DM Gastroenterology). His OPD Consultation timings are Monday to Friday from 03:00 PM to 06:00 PM. He specializes in Therapeutic ERCP, Advanced Endoscopy, Inflammatory Bowel Disease (IBD), and Liver Care.";
        options = [
          { label: 'Book Dr. Jitendra Mistry OPD', action: 'book_doctor' },
          { label: 'View ERCP Procedure Info', action: 'ercp_info' }
        ];
      } else if (lowerText.includes('saurabh')) {
        replyText = "Dr. Saurabh Dey is our Senior Consultant GI & Laparoscopic Surgeon (MS, DNB GI Surgery). His OPD Consultation timings are Monday to Friday from 03:00 PM to 06:00 PM. He specializes in laparoscopic GI surgery, bariatric weight loss, hernia, and colorectal procedures.";
        options = [
          { label: 'Book Dr. Saurabh Dey OPD', action: 'book_doctor' }
        ];
      } else if (lowerText.includes('deepali')) {
        replyText = "Dr. Deepali Mistry is our Consultant Gastroenterologist (MD, DNB Gastroenterology). Her OPD Consultation timings are Monday to Friday from 03:00 PM to 06:00 PM. She specializes in GERD, acidity, IBS, female digestive health, and diagnostic colonoscopy.";
        options = [
          { label: 'Book Dr. Deepali Mistry OPD', action: 'book_doctor' }
        ];
      } else if (lowerText.includes('himani')) {
        replyText = "Dr. Himani Patel is our HPB & Liver Specialist (MS, MCh HPB Surgery). Her OPD Consultation timings are Monday to Friday from 03:00 PM to 06:00 PM. She specializes in complex liver resection, pancreatic surgery, and GI oncology.";
        options = [
          { label: 'Book Dr. Himani Patel OPD', action: 'book_doctor' }
        ];
      } else if (lowerText.includes('timing') || lowerText.includes('timings') || lowerText.includes('hours') || lowerText.includes('schedule') || lowerText.includes('opd')) {
        replyText = "Mission Gastrocare Doctor OPD Consultation Schedules:\n\n• In-Person OPD: Mon - Fri (3:00 PM - 6:00 PM)\n• Dr. Jitendra Mistry (Gastroenterology): Mon - Fri (3:00 PM - 6:00 PM)\n• Dr. Saurabh Dey (GI & Laparoscopic Surgery): Mon - Fri (3:00 PM - 6:00 PM)\n• Dr. Deepali Mistry (Gastroenterology): Mon - Fri (3:00 PM - 6:00 PM)\n• Dr. Himani Patel (HPB & Liver): Mon - Fri (3:00 PM - 6:00 PM)\n• Online Teleconsultation: Timings to be decided upon booking\n• Emergency & ICU: 24x7 Open";
        options = [
          { label: 'Book OPD Consultation Online', action: 'book_doctor' },
          { label: 'Call Hospital Desk (0265-2393766)', action: 'call_emergency' }
        ];
      } else if (lowerText.includes('pain') || lowerText.includes('stomach') || lowerText.includes('acidity') || lowerText.includes('gerd') || lowerText.includes('gas') || lowerText.includes('bloat') || lowerText.includes('constipation')) {
        replyText = "Abdominal pain, acid reflux, or persistent digestive discomfort can stem from conditions such as GERD, gastritis, gallstones, or IBS. Our senior gastroenterologists evaluate these conditions using high-definition video endoscopy. Would you like to schedule an OPD consultation?";
        options = [
          { label: 'Book Doctor Appointment', action: 'book_doctor' },
          { label: 'View Endoscopy Info', action: 'ercp_info' }
        ];
      } else if (lowerText.includes('ercp') || lowerText.includes('endoscopy') || lowerText.includes('colonoscopy') || lowerText.includes('laparoscopy')) {
        replyText = "At Mission Gastrocare Vadodara, we perform therapeutic Endoscopy, Colonoscopy, and ERCP (Endoscopic Retrograde Cholangiopancreatography) for bile duct stones and pancreatic disorders in high-tech endoscopy suites under mild sedation. Fasting for 8 hours prior to procedure is required.";
        options = [
          { label: 'Book Endoscopy / ERCP Slot', action: 'book_doctor' }
        ];
      } else if (lowerText.includes('location') || lowerText.includes('address') || lowerText.includes('where') || lowerText.includes('reach') || lowerText.includes('map') || lowerText.includes('jetalpur')) {
        replyText = "Mission Gastrocare is located at 'Doctor House', 19 Windward Business Park, Jetalpur Road, Anandnagar, Haripura, Vadodara, Gujarat – 390020 (Landmark: Opposite Windward Park). Desk Line: 0265-2393766.";
        options = [
          { label: 'Get Directions on Google Maps', action: 'location_info' }
        ];
      } else {
        replyText = "Thank you for contacting Mission Gastrocare. I can assist you with doctor OPD timings (e.g. Dr. Jitendra Mistry), booking OPD appointments, GI procedure information, or emergency services. How can I help you?";
        options = [
          { label: 'Check Doctor OPD Timings', action: 'timing_info' },
          { label: 'Book OPD Appointment', action: 'book_doctor' }
        ];
      }

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: replyText,
        options: options
      };

      setMessages((prev) => [...prev, botMsg]);
    }, 500);
  };

  const handleOptionClick = (action: string) => {
    if (action === 'jitendra_info') handleSend('What is OPD timing for Dr. Jitendra Mistry?');
    else if (action === 'timing_info') handleSend('What are the doctor OPD timings?');
    else if (action === 'stomach_pain') handleSend('I have stomach pain and acidity issues');
    else if (action === 'ercp_info') handleSend('Tell me about ERCP and Endoscopy procedures');
    else if (action === 'location_info') window.open("https://www.google.com/maps/search/?api=1&query=Doctor+house+19+Windward+Business+Park+Jetalpur+Road+Anandnagar+Haripura+Vadodara+Gujarat+390020", "_blank");
    else if (action === 'book_doctor') { setIsOpen(false); navigate('/book-appointment'); }
    else if (action === 'call_emergency') window.location.href = 'tel:+919925329142';
    else handleSend(action);
  };

  return (
    <div ref={menuRef} className="fixed bottom-6 right-6 z-50 flex flex-col items-end print:hidden">
      
      {/* Global SVG Gradients for Apollo 3D AI Orbs */}
      <svg className="w-0 h-0 absolute pointer-events-none" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id="cyanOrb" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#A5F3FC" />
            <stop offset="35%" stopColor="#38BDF8" />
            <stop offset="75%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#0369A1" />
          </radialGradient>
          <radialGradient id="tealOrb" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#67E8F9" />
            <stop offset="45%" stopColor="#06B6D4" />
            <stop offset="85%" stopColor="#0E7490" />
            <stop offset="100%" stopColor="#155E75" />
          </radialGradient>
          <radialGradient id="deepBlueOrb" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="40%" stopColor="#0284C7" />
            <stop offset="80%" stopColor="#0F3B5F" />
            <stop offset="100%" stopColor="#0B2540" />
          </radialGradient>
          <radialGradient id="orangeOrb" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#FED7AA" />
            <stop offset="40%" stopColor="#FB923C" />
            <stop offset="80%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#C2410C" />
          </radialGradient>
          <filter id="orbGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#0284C7" floodOpacity="0.25" />
          </filter>
        </defs>
      </svg>

      {/* Apollo-Style Floating AI Assistant with Interactive Speech Bubble (Replicating Image 1) */}
      {!isOpen && (
        <div className="flex flex-col items-end group/assist select-none">
          {/* Terracotta Speech Bubble in #e07a5f */}
          {showPromptBubble && (
            <div className="relative mb-2.5 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="flex items-center gap-2.5 bg-[#e07a5f] hover:bg-[#d46a4e] text-white pl-4 pr-2 py-2 rounded-2xl shadow-lg transition-all hover:scale-105 group select-none">
                <button
                  type="button"
                  onClick={() => setIsOpen(true)}
                  className="text-xs sm:text-sm font-semibold tracking-tight text-white cursor-pointer text-left focus:outline-none"
                >
                  Curious about your health? Ask us
                </button>
                <button
                  type="button"
                  onClick={handleDismissBubble}
                  className="w-6 h-6 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center text-white transition-all shrink-0 cursor-pointer hover:scale-110 active:scale-90"
                  aria-label="Dismiss prompt"
                  title="Dismiss message"
                >
                  <X className="w-3.5 h-3.5 stroke-[2.5] pointer-events-none" />
                </button>
              </div>

              {/* Speech Bubble Arrow pointing to the orb */}
              <div className="absolute -bottom-2 right-6 w-0 h-0 border-l-[7px] border-l-transparent border-r-[7px] border-r-transparent border-t-[8px] border-t-[#e07a5f]" />
            </div>
          )}

          {/* 3D Multi-Sphere Assistant Button (with Soft Emerald Gradient Background) */}
          <button
            onClick={() => setIsOpen(true)}
            className="w-16 h-16 rounded-full bg-gradient-to-br from-[#E8F6F3] via-[#D1EBE5] to-[#BDE3DB] border-2 border-[#5EEAD4]/60 shadow-[0_10px_30px_rgba(29,94,84,0.25)] hover:shadow-[0_15px_35px_rgba(94,234,212,0.4)] flex items-center justify-center hover:scale-110 active:scale-95 transition-all relative cursor-pointer ring-4 ring-[#E8F6F3]/80"
            aria-label="GastroCare Buddy"
            title="Curious about your health? Chat with GastroCare Buddy"
          >
            {/* Active Status Pulse Ping */}
            <span className="absolute top-0 right-0 flex h-3.5 w-3.5 z-10">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-white"></span>
            </span>

            {/* 3D Multi-Sphere Graphic matching Image 1 */}
            <svg className="w-12 h-12 transition-transform duration-300 group-hover/assist:rotate-6" viewBox="0 0 72 72" fill="none">
              {/* Cyan Sphere (Left, largest) */}
              <circle cx="27" cy="41" r="16" fill="url(#cyanOrb)" filter="url(#orbGlow)" />

              {/* Teal Sphere (Top Middle) */}
              <circle cx="39" cy="29" r="12" fill="url(#tealOrb)" />

              {/* Deep Blue Sphere (Bottom Right) */}
              <circle cx="47" cy="46" r="14" fill="url(#deepBlueOrb)" />

              {/* Glowing Orange Sphere (Accent) */}
              <circle cx="49" cy="31" r="6" fill="url(#orangeOrb)" />
            </svg>
          </button>
        </div>
      )}

      {/* Chat Drawer / Modal */}
      {isOpen && (
        <div className="w-[92vw] sm:w-[420px] h-[580px] bg-white border border-slate-300 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 text-slate-800">
          
          {/* Drawer Header */}
          <div className="bg-[#061815] border-b border-[#164E43] px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#E8F6F3] via-[#D1EBE5] to-[#BDE3DB] flex items-center justify-center p-1 shadow-md ring-2 ring-emerald-400/40">
                <svg className="w-8 h-8" viewBox="0 0 72 72" fill="none">
                  <circle cx="27" cy="41" r="16" fill="url(#cyanOrb)" />
                  <circle cx="39" cy="29" r="12" fill="url(#tealOrb)" />
                  <circle cx="47" cy="46" r="14" fill="url(#deepBlueOrb)" />
                  <circle cx="49" cy="31" r="6" fill="url(#orangeOrb)" />
                </svg>
              </div>
              <div>
                <h3 className="text-white font-bold text-sm flex items-center gap-1.5">
                  GastroCare Buddy
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                </h3>
                <p className="text-[10px] text-[#5EEAD4] font-semibold">Your Friendly Hospital &amp; Health Guide</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-[#164E43] transition-colors"
              aria-label="Close Chat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Chat Messages Body */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-100/80 text-xs font-medium">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] p-3.5 rounded-2xl ${
                    msg.sender === 'user'
                      ? 'bg-[#1D5E54] text-white font-extrabold rounded-br-none shadow-md border border-[#164E43]'
                      : msg.isEmergency
                      ? 'bg-rose-50 border border-rose-200 text-rose-900 rounded-bl-none shadow-md font-bold'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-sm'
                  }`}
                >
                  <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>

                  {/* Medical Compliance Disclaimer Tag for Bot */}
                  {msg.sender === 'bot' && !msg.isEmergency && (
                    <span className="block mt-2 pt-2 border-t border-slate-100 text-[10px] text-slate-500 italic">
                      ⚠️ Informational only. Does not diagnose or prescribe.
                    </span>
                  )}
                </div>

                {/* Interactive Option Chips */}
                {msg.options && msg.options.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {msg.options.map((opt, i) => (
                      <button
                        key={i}
                        onClick={() => handleOptionClick(opt.action)}
                        className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#1D5E54] hover:text-white border border-[#A9C3C9] text-[#1D5E54] text-[11px] font-bold transition-all text-left shadow-sm"
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input Field */}
          <div className="p-3 bg-white border-t border-slate-200">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask GastroCare Buddy about symptoms, doctor timings..."
                className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#1D5E54] font-semibold"
              />
              <button
                type="submit"
                className="p-2.5 rounded-xl bg-[#1D5E54] hover:bg-[#164E43] text-white font-bold transition-colors shadow-sm"
                aria-label="Send Message"
              >
                <Send className="w-4 h-4 stroke-[2.5]" />
              </button>
            </form>
          </div>

        </div>
      )}
    </div>
  );
}
