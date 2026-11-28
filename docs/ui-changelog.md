# Mission Gastrocare — UI Updates & Backup Changelog

This document tracks all frontend modifications made via visual reviews and Agentation feedback. Use this log to verify changes or revert any specific feature safely.

---

## 📅 Session: 18-19 November 2026

### 1. Top Emergency Banner (`src/components/EmergencyBanner.tsx`)
* **Changes**:
  * Removed static `OPD: 10 AM - 8 PM` label from the top bar.
  * Added circular **WhatsApp Booking** button (`#25D366`, 24px diameter) linking directly to reception WhatsApp with prefilled message.
  * Added circular **24x7 ER Call** button (`#FCC032`, 24px diameter) with phone receiver icon.
  * Aligned vertical baseline and spacing (`gap-2.5`, subtle `|` dividers) to match the neighboring *NABH Accredited Hospital* badge and *QR Portal* button.
* **How to Revert**:
  * Restore `src/components/EmergencyBanner.tsx` from git commit checkpoint:
    ```bash
    git checkout origin/Dev -- src/components/EmergencyBanner.tsx
    ```

---

### 2. Main Navigation Bar (`src/components/Navbar.tsx`)
* **Changes**:
  * Removed duplicate WhatsApp and Telephone icons from desktop CTA and mobile drawer to preserve clean, uncluttered navigation.
  * Maintained "Book Appointment" primary CTA button with emerald gradient.
* **How to Revert**:
  * ```bash
    git checkout origin/Dev -- src/components/Navbar.tsx
    ```

---

### 3. GastroCare Buddy Chatbot Widget (`src/components/AIChatWidget.tsx`)
* **Changes**:
  * Replaced the wide rectangular button with an **Apollo Assist-style 3D Multi-Sphere Floating Button**:
    * 4 radial-gradient orbs: Cyan, Teal, Deep Blue, and Glowing Orange.
    * Background: Soft light emerald gradient (`from-[#E8F6F3] via-[#D1EBE5] to-[#BDE3DB]`) with ring and pulse indicator.
  * Added interactive terracotta speech bubble (`#e07a5f`) with white text: *"Curious about your health? Ask us"* and a dismiss (`×`) button.
  * Rebranded persona:
    * Bot Name: **GastroCare Buddy** (formerly *GastroCare AI Triage*).
    * Subtitle: **Your Friendly Hospital & Health Guide** (formerly *Informational & Doctor Router*).
    * Initial Greeting: Warm welcome with guidance on OPD timings, symptoms, and procedure prep.
    * Input placeholder: *"Ask GastroCare Buddy about symptoms, doctor timings..."*
  * Updated Dr. Mistry OPD response in chat to `Mon - Fri (3:00 PM - 6:00 PM)`.
* **How to Revert**:
  * ```bash
    git checkout origin/Dev -- src/components/AIChatWidget.tsx
    ```

---

### 4. Hero Quick Consultation Booking (`src/components/HeroSlider.tsx`)
* **Changes**:
  * Removed misleading `<select>` dropdown and chevron arrow (since Dr. Mistry is the sole active consultant).
  * Added dedicated **Consulting Specialist Badge**:
    * Stethoscope emblem in medical emerald.
    * Doctor: **Dr. Jitendra Mistry**
    * Specialty: *Senior Gastroenterologist & GI Endoscopist*
    * Tag: *Lead Specialist*
  * Preserved other 4 doctors in code comments for instant reactivation when the hospital expands its roster.
* **How to Revert**:
  * ```bash
    git checkout origin/Dev -- src/components/HeroSlider.tsx
    ```

---

### 5. Appointment Booking Page (`src/components/AppointmentForm.tsx`)
* **Changes**:
  * Commented out the other 4 doctors in `doctorsList`, keeping Dr. Jitendra Mistry active.
* **How to Revert**:
  * ```bash
    git checkout origin/Dev -- src/components/AppointmentForm.tsx
    ```

---

### 6. Patient FAQ (`src/components/PatientFAQ.tsx`)
* **Changes**:
  * Initialized `openIndex` to `null` so all accordions start closed by default (opening only when clicked).
  * Updated OPD consultation answer to `Mon - Fri: 3:00 PM - 6:00 PM`.
* **How to Revert**:
  * ```bash
    git checkout origin/Dev -- src/components/PatientFAQ.tsx
    ```

---

### 7. Footer Social Media (`src/components/Footer.tsx`)
* **Changes**:
  * Added official YouTube channel link: `https://www.youtube.com/@drjitendramistry` with `target="_blank"` and `rel="noopener noreferrer"`.
* **How to Revert**:
  * ```bash
    git checkout origin/Dev -- src/components/Footer.tsx
    ```

---

### 8. Global OPD Timings Synchronization
* **Files Modified**:
  * `src/components/EmergencyBanner.tsx`
  * `src/components/GoogleMapLocation.tsx`
  * `src/pages/Contact.tsx`
  * `src/components/PatientFAQ.tsx`
  * `src/components/AIChatWidget.tsx`
* **Updated Timing**: `Monday - Friday: 3:00 PM - 6:00 PM` (formerly `10:00 AM - 8:00 PM`).

---

### 9. Cookie Banner "Manage Cookies" Preferences (`src/components/CookieBanner.tsx`)
* **Changes**:
  * Added a 3rd button: **"Manage Cookies"** with settings icon next to *Accept All* and *Decline*.
  * Clicking *Manage Cookies* smoothly unfolds an inline preferences accordion:
    * **Strictly Necessary Cookies** (Locked: *Always Active* for booking & security).
    * **Analytics Cookies** (Toggle switch for traffic & site metrics).
    * **Personalization & Assistant Cookies** (Toggle switch for GastroCare Buddy preferences).
  * Included **Save Preferences** and **Cancel** buttons with granular `localStorage` storage.
* **How to Revert**:
  * ```bash
    git checkout origin/Dev -- src/components/CookieBanner.tsx
    ```

---

### 10. Chatbot Speech Bubble Collapsibility & Session Persistence (`src/components/AIChatWidget.tsx`)
* **Changes**:
  * Decoupled the prompt text button from the close (`×`) button as distinct siblings to eliminate event bubbling bugs that prevented dismissal.
  * Added `handleDismissBubble` with `e.stopPropagation()` and `e.preventDefault()`.
  * Added session persistence (`sessionStorage.getItem('gastrocare_hide_chat_prompt')`) so when dismissed, it remains closed for the user's browsing session.
* **How to Revert**:
  * ```bash
    git checkout origin/Dev -- src/components/AIChatWidget.tsx
    ```

---

### 11. Mayo Clinic-Inspired Legal Compliance & Patient Rights Sub-Footer
* **Files Modified**:
  * `src/components/Footer.tsx`:
    * Added Mayo Clinic-style compliance sub-bar (`bg-[#0F172A]`, centered wrap, clean dividers) placed directly **above** the Harshal & Team signature bar with all 8 links:
      1. *Terms & Conditions* (`/terms-and-conditions`)
      2. *Privacy Policy* (`/privacy-policy`)
      3. *Notice of Privacy Practices* (`/patient-rights#privacy-practices`)
      4. *Notice of Nondiscrimination* (`/patient-rights#nondiscrimination`)
      5. *Digital Accessibility Statement* (`/accessibility`)
      6. *Advertising & Sponsorship Policy* (`/patient-rights#advertising-policy`)
      7. *Site Map* (`/sitemap`)
      8. *Manage Cookies* (Interactive button triggering `'open_cookie_preferences'`)
    * Positioned the Harshal & Team signature & copyright bar as the bottom-most anchor of the page.
    * **Gradient Integration & Separation Fade**: Merged both bottom sub-bars into a single continuous vertical gradient (`bg-gradient-to-b from-[#0F172A] via-[#09101F] to-[#050811]`) and replaced the harsh divider border with a soft faded horizon line (`h-px bg-gradient-to-r from-transparent via-[#334155]/60 to-transparent`).
    * **Mayo Clinic Typography Stack**: Configured `font-mayo` (`"Mayo Clinic Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`) across the entire footer, featuring 11.5px/12px font size, clean tracking, and authentic Mayo-style link underline transitions (`hover:underline underline-offset-4 decoration-[#94A3B8]/60`).
    * Adjusted horizontal gap (`gap-x-3.5 sm:gap-x-4 lg:gap-x-5`) and applied `whitespace-nowrap` so **Manage Cookies** sits seamlessly on the **same single line** as **Site Map** across desktop viewports.
    * Removed bright cyan highlight (`text-[#5EEAD4]` and underline) from *Manage Cookies*, styling it uniformly with all neighboring legal links (`hover:text-white transition-colors cursor-pointer`).
    * Cleaned Column 2 (*Quick Navigation*) by replacing generic legal links with *Hospital Site Map* while preserving all clinical navigation.
    * Fully preserved the existing 4-column layout and the signature badge (*Crafted with Love & Passion by Harshal & Team*).
  * `src/components/CookieBanner.tsx`:
    * Added custom event listener for `'open_cookie_preferences'` so clicking *Manage Cookies* in the footer re-opens the granular cookie preferences panel at any time.
  * `src/pages/SiteMap.tsx` *(New Page)*:
    * Complete, structured directory of clinical specialties, surgical programs, specialist doctors, facilities, patient services, and statutory compliance pages.
  * `src/pages/Accessibility.tsx` *(New Page)*:
    * Official WCAG 2.1 Level AA conformance statement covering keyboard operability, contrast ratios, screen reader support, medical discretion blur shields, and accessibility help desk contacts.
  * `src/pages/PatientRights.tsx`:
    * Added dedicated sections with anchor IDs `#privacy-practices`, `#nondiscrimination`, and `#advertising-policy`.
  * `src/App.tsx`:
    * Registered lazy routes for `/sitemap` and `/accessibility`.
* **How to Revert**:
  * ```bash
    git checkout origin/Dev -- src/components/Footer.tsx src/components/CookieBanner.tsx src/pages/PatientRights.tsx src/App.tsx
    rm src/pages/SiteMap.tsx src/pages/Accessibility.tsx
    ```

---

### 12. Landing Page Design Skill: Uncluttered Hero & Section B11 Tagline Reveal
* **Files Modified**:
  * `src/components/HeroSlider.tsx`:
    * Removed auto-sliding timer (`setInterval`), carousel arrows, and dot navigation controls to eliminate visual jumping/distraction for patients.
    * Unified around one clear conversion primary action: **"Book OPD Doctor Consultation"** with prominent emerald gradient styling.
    * Paired with secondary emergency phone lifeline: **"24x7 ER: (+91) 99253 29142"**.
    * Grounded hero copy on specific clinical outcomes: *"15,000+ Successful Procedures"*, *"92% Same-Day Discharge"*, and *"Zero Emergency Wait Time"*.
  * `src/components/TaglineReveal.tsx` *(New Component)*:
    * Implemented mandatory **Section B11 Tagline Reveal**:
      *"Precision gastrointestinal surgery, therapeutic ERCP, and compassionate digestive care — engineered for faster recovery, zero hospital infections, and pain-free healing."*
    * Words start at 40% muted opacity and illuminate word-by-word into full bright white on scroll.
    * Throttled via `requestAnimationFrame` and respects `prefers-reduced-motion`.
  * `src/pages/Home.tsx`:
    * Rendered `<TaglineReveal />` between the Hero and Clinical Specialties.
* **How to Revert**:
  * ```bash
    git checkout origin/Dev -- src/components/HeroSlider.tsx src/pages/Home.tsx
    rm src/components/TaglineReveal.tsx
    ```

---

### 13. Agentation Feedback Fixes: Hero De-Clutter, Navbar Ripple & Tagline Bridge
* **Files Modified**:
  * `src/components/HeroSlider.tsx`:
    * Removed the 2 redundant action buttons from the left hero column to eliminate duplication with navbar and the quick consultation card.
    * Removed the harsh horizontal dividing line (`border-b border-[#A9C3C9]`) at the bottom of the hero.
  * `src/components/Navbar.tsx`:
    * Added physical click ripple effect with dynamic expanding wave circle from the exact click coordinate.
    * Added complementing hover effect with luminous sheen reflection sweep (`group-hover/cta:translate-x-full`) and emerald aura elevation shadow (`hover:shadow-[0_4px_22px_rgba(46,125,114,0.45)]`).
  * `src/pages/Home.tsx` & `src/components/TaglineReveal.tsx`:
    * Harmonized the visual transition between the Hero and the Tagline Reveal section.
    * Bridged the gap with `-mt-6 sm:-mt-8 relative z-20` so the Tagline card floats seamlessly over the hero baseline with `shadow-2xl` and `border border-white/20`.
  * `src/components/EmergencyBanner.tsx`:
    * Updated short hospital address from *"Alkapuri, Vadodara, Gujarat"* to *"Jetalpur, Vadodara, Gujarat"*.
* **How to Revert**:
  * ```bash
    git checkout origin/Dev -- src/components/HeroSlider.tsx src/components/Navbar.tsx src/pages/Home.tsx src/components/TaglineReveal.tsx src/components/EmergencyBanner.tsx
    ```

---

### 14. Premium Multi-Speciality Hospital Redesign (Apollo, Fortis & Cleveland Clinic Palette)
* **Goal**: Elevate entire website UI to world-class private hospital standard while strictly preserving the official emblem, logo, and brand identity.
* **Palette Tokens**:
  * Primary Brand: `#1C5C52` | Primary CTA: `#2F8F83` (hover: `#16665D`)
  * Dark Headings: `#17212F` | Body Text: `#475569` | Muted: `#64748B`
  * Page Background: `#F8FAFC` (replaces heavy slate `#BFD4D9`) | Surface: `#FFFFFF`
  * Soft Accents: Medical Blue `#EAF4F6` | Medical Teal `#E7F4F2`
  * Borders: `#D8E3E7` / `#E2E8F0` / `#E5E7EB`
  * Premium Gold Accent: `#D4A017` (strictly reserved for NABH accreditation, ratings, awards, and certifications)
* **Components & Sections Redesigned**:
  * `src/components/EmergencyBanner.tsx`: Top bar in `#14534B`, text `#F8FAFC`, gold `#D4A017` phone/location/clock icons.
  * `src/components/Navbar.tsx`: Crisp `#FFFFFF` surface with subtle drop shadow, `#17212F` navigation links, `#E7F4F2` active pills, and vibrant `#2F8F83` CTA with ripple and shimmer reflection.
  * `src/components/HeroSlider.tsx`: Light medical gradient background (`#F8FAFC` &rarr; `#EEF6F8` &rarr; `#DCECEF`), `#17212F` heading with cursor gradient, gold NABH badge, `#FFFFFF` quick appointment card with `#D8E3E7` borders, and 4 floating stat cards with gold star and clinical excellence icons.
  * `src/components/TaglineReveal.tsx`: Refined `#14534B` &rarr; `#1C5C52` &rarr; `#2F8F83` card with `#D4A017` gold NABH badge and word-by-word scroll reveal.
  * `src/pages/Home.tsx`: Section headings updated to `#17212F`, subtitles to `#475569`, borders to `#D8E3E7`, and seamless gradient fade eliminating the seam between Hero and TaglineReveal.
  * `src/components/ServiceCard.tsx`: Converted into a clean, luxury hospital card layout with a top image banner, `#E7F4F2` icon containers with `#2F8F83` icons, `#17212F` title, `#475569` text, and `#1C5C52` CTA.
  * `src/components/DoctorCard.tsx`: `#FFFFFF` surface with 24px rounded corners, `#17212F` doctor names, `#64748B` specialties, `#D4A017` gold experience badge, and `#2F8F83` flip bio prompts.
  * `src/components/FacilityCard.tsx`: Modern hospital infrastructure cards with `#FFFFFF` body, `#2F8F83` feature checkmarks, and `#E7F4F2` action buttons.
  * `src/components/Footer.tsx`: `#17212F` dark navy luxury backdrop, `#14534B` NABH bar with gold shield, `#C6D8DD` body text, and `#2F8F83` interactive link hovers.
* **Backup & Instant Revert Protocol**:
  * A full physical copy of all pre-redesign source files is securely archived at `backups/pre_palette_redesign/`.
  * To restore the previous design in a single command:
  * Restored to previous design upon user request via:
    ```powershell
    Copy-Item -Recurse -Force backups\pre_palette_redesign\* .
    ```
  * **Current State**: Successfully reverted back to previous design. All original styles, colors, and components restored.

---

### 15. Modern Editorial Typography & Hybrid Font Pairing
* **Goal**: Implement the Modern Editorial typography pattern (high-contrast italic serif accent word, overline em-dash kicker, and colored accent period) while keeping the interactive cursor radial hover effect 100% active.
* **Applied Areas**:
  1. `src/components/HeroSlider.tsx`:
     - Overline Kicker with Em-Dash Rule: `— CENTER OF CLINICAL EXCELLENCE & GI SURGERY` in uppercase tracked typography.
     - Headline Hybrid Pairing: *"Advanced **laparoscopic** GI Surgery & Endoscopy."* (`laparoscopic` rendered in elegant high-contrast Playfair italic serif, with a branded `#2E7D72` accent dot).
     - Hover Glow Preservation: The interactive cursor radial gradient remains 100% active across both the sans and serif words upon mouse movement.
  2. `src/components/TaglineReveal.tsx`:
     - Overline Kicker with Em-Dash Rule: `— NABH CLINICAL QUALITY PHILOSOPHY`.
     - Word-by-word scroll reveal emphasizes *"compassionate"* and *"pain-free"* in italic serif typography with a glowing accent period dot at the end.
  3. `src/pages/Home.tsx`:
     - Em-dash rules integrated into section eyebrow headers for unified aesthetic hierarchy.
* **Backup & Instant Revert Protocol**:
  - Pristine backup of `index.html`, `tailwind.config.ts`, `src/components/HeroSlider.tsx`, `src/components/TaglineReveal.tsx`, and `src/pages/Home.tsx` is stored at `backups/pre_editorial_typography/`.
  - To revert immediately:
    ```powershell
    Copy-Item -Recurse -Force backups\pre_editorial_typography\* .
    ```

---

### 16. Clinical Refinement & Anti-Slop Sanitization (Agentation Review Iteration)
* **Goal**: Address all 9 visual and clinical review points: eliminate artificial AI generator tropes, update hospital OPD timings project-wide, clean doctor card surfaces, expand editorial typography across all homepage sections, and add a dockable social media drawer on scroll.
* **Key Enhancements**:
  1. **HeroSlider Badge Clean-up**:
     - Removed the "Instant Slots" badge and sparkle icons that conveyed unrealistic tech buzzword aesthetics.
     - Removed the "Lead Specialist" badge from the consultation preview card.
  2. **OPD Consultation Timings Standardization**:
     - Updated hospital-wide OPD consultation hours to **3:00 PM - 6:00 PM** across `Footer.tsx`, `SiteMap.tsx`, `Accessibility.tsx`, `AIChatWidget.tsx`, `Doctors.tsx`, and `Home.tsx`.
     - `AppointmentForm.tsx` now offers 3:00 PM - 6:00 PM slots for in-person consultations, while designating online teleconsultation timings as to be decided via coordinator contact.
  3. **Doctor Card Streamlining (`DoctorCard.tsx`)**:
     - Removed the front OPD timings bar (`doctor.opdDays`) for a cleaner presentation of clinical qualifications and specialties.
     - Removed the "Book OPD Consultation" button from the back of the card, retaining official clinical portals (`drjitendramistry.com`) and verified faculty badges.
  4. **Full Landing Page Editorial Typography**:
     - Extended the Modern Editorial pattern (sans-serif bold text + italic serif accent + branded accent period `.`) across all homepage sections:
       - *Comprehensive **Gastrointestinal** Services.*
       - *Meet Our **Specialist** Doctors.*
       - *Built for **High-Complexity** GI Procedures.*
       - *Patient Ratings & **Clinical Feedback** System.*
       - *Empanelled **Insurance** & TPA Partners.*
       - *Visit **Mission Gastrocare** Vadodara.*
       - *Frequently Asked **Patient Questions**.*
  5. **Left-Docked Social Media Drawer (`FloatingSocialDrawer.tsx`)**:
     - Appears smoothly on the left margin (`fixed left-0 top-1/2 -translate-y-1/2 z-40`) once scrolled past 280px.
     - Automatically hides when the user reaches the footer (`#site-footer`).
     - Features quick access to WhatsApp, Facebook, LinkedIn, YouTube, and Direct Call with a collapse/expand toggle.
  6. **Hero-to-Tagline Seamless Boundary**:
     - Refactored `HeroSlider` bottom gradient to smoothly blend into the page backdrop, eliminating the harsh horizontal line and overlapping gap.
  7. **QR Portal & Global Anti-Slop Sanitization**:
     - Removed `<Sparkles>` star icons from `QRCodeModal.tsx`, `Services.tsx`, `SiteMap.tsx`, and `Accessibility.tsx`, replacing them with authentic medical and informational icons (`HelpCircle`, `HeartPulse`, `ShieldCheck`).
* **Backup & Instant Revert Protocol**:
  - Pristine copies of all affected files are archived at `backups/pre_slop_cleanup/`.
  - To revert the changes in one command:
    ```powershell
    Copy-Item -Recurse -Force backups\pre_slop_cleanup\* .
    ```

---

### 17. Fine-Tuning: Single-Line Legal Footer, Dark Neon Drawer & Interactive Review Ratings
* **Goal**: Address Agentation review feedback on footer alignment, social drawer hover and theme, review rating interactivity, and tagline section background aesthetics.
* **Key Enhancements**:
  1. **Footer Single-Line Legal Alignment (`Footer.tsx`)**:
     - Standardized legal compliance links to clean terminology with `lg:flex-nowrap`, keeping all 8 items (Terms & Conditions, Privacy Policy, Privacy Practices, Nondiscrimination, Accessibility, Advertising Policy, Sitemap, and Manage Cookies) aligned on a single row across desktop screens.
  2. **Dark Theme Hover Social Drawer (`FloatingSocialDrawer.tsx`)**:
     - Converted drawer to dark hospital luxury green (`#061815`) matching the site's dark surfaces.
     - **Auto-expand on hover**: Drawer expands smoothly on mouse hover and tucks back into a subtle tab on mouse leave.
     - **Neon Glow Icons**: Added vivid neon drop-shadows and hover borders for WhatsApp (`#25D366`), Facebook (`#38BDF8`), LinkedIn (`#60A5FA`), YouTube (`#F87171`), and Phone Helpline (`#5EEAD4`).
     - **Mobile Optimization**: On mobile devices (`md:hidden`), replaced edge drawer with an unobtrusive thumb-floating speed-dial button at bottom-left that expands on tap, preventing viewport blockage and accidental touches.
  3. **Interactive Review Rating Stars (`ReviewSystem.tsx`)**:
     - Fixed star rating functionality: users can now click any star (1–5) directly on any patient review card to rate and endorse it with live amber glow feedback (`You rated: X★`).
     - Upgraded the "Write Patient Review" modal to use an interactive 5-star rating selector with hover preview and dynamic description labels instead of a static dropdown.
  4. **Tagline Card Bioluminescent Cursor Spotlight (`TaglineReveal.tsx`)**:
     - Added an interactive mouse-following luminous spotlight (`radial-gradient` tracking cursor coordinates) across the dark emerald card.

---

### 18. Apollo Hospitals-Inspired Floating Quick-Action Dock
* **Goal**: Replace the artificial glowing green dot and boxy drawer with Apollo Hospital's signature floating circular dock pattern.
* **Key Enhancements**:
  1. **Removed Tech Slop Glowing Dot**:
     - Eliminated the pulsing green indicator light entirely.
  2. **Apollo-Style Circular Collapse/Expand Button**:
     - Replaced the tab with an authentic circular button (`w-8 h-8 rounded-full bg-[#1D5E54] border border-white/60`) featuring clean `<ChevronLeft>` / `<ChevronRight>` arrows.
  3. **Apollo Signature Extended Pill ("Get Expert Opinion")**:
     - Modeled directly on Apollo Hospitals: soft medical cyan background (`bg-[#E1F2EE]`), Stethoscope icon in surgical emerald, bold typography, and a circular teal arrow button that links directly to `/book-appointment`.
  4. **Clean Floating Circular Action Tiles**:
     - Floating circular action buttons for WhatsApp (`#25D366`), 24x7 Emergency Helpline (`rose-600`), YouTube clinical videos (`#FF0000`), LinkedIn, and Facebook.
     - On hover, reveals clean Apollo-style rounded badges instead of aggressive neon overlays.
  5. **Mobile Touch Architecture**:
     - On mobile screens, displays a thumb-accessible floating circle at `bottom-6 left-4` that opens an Apollo-style clean touch menu, ensuring zero obstruction of mobile reading.

---

### 19. Half-Capsule Floating Social Tabs (Hover Drawer Effect)
* **Goal**: Refactor social drawer to individual horizontal half-capsule tabs flushed against the screen border, remove appointment buttons, and ensure zero items are open by default.
* **Key Enhancements**:
  1. **Exclusively Social Channels**:
     - Kept strictly to official social channels: WhatsApp, Instagram (`@missiongastrocare`), YouTube, LinkedIn, and Facebook.
     - Removed all appointment/clinical opinion buttons from this component.
  2. **Resting State (Closed by Default)**:
     - All tabs sit tucked against the left margin (`left-0`), showing only their rounded right half (half-capsule shape: `rounded-r-full`, `w-12`).
  3. **Hover Drawer Expansion**:
     - On hover, each individual half-capsule smoothly slides out horizontally (`hover:w-44`) with crisp label fade-in (`WhatsApp Chat`, `Instagram`, `YouTube Videos`, `LinkedIn`, `Facebook`).
     - On mouse leave, retracts smoothly back to its half-capsule resting width.

---

### 20. Hero Quick Consultation Form Validation
* **Goal**: Prevent past date selection and restrict mobile number input strictly to digits.
* **Key Enhancements**:
  1. **Date Picker Minimum Bound**:
     - Added `min={new Date().toISOString().split('T')[0]}` to `<input type="date">` in `HeroSlider.tsx`, disabling all past dates.
  2. **Numeric Mobile Input Restriction**:
     - Configured `inputMode="numeric"`, `pattern="[0-9]{10}"`, `maxLength={10}`, and applied `onInput` + `onKeyDown` sanitizers in both `HeroSlider.tsx` and `AppointmentForm.tsx` to reject alphabetic/symbol keystrokes, ensuring only 10-digit mobile numbers are accepted.

---

### 21. Mobile Phone Input: Sleek, Minimal & Symmetrical Layout
* **Goal**: Eliminate visual hodgepodge, overlapping text, and clunky badges by restoring clean, symmetrical styling matching the "Patient Name" field.
* **Key Enhancements**:
  1. **Removed Clunky Badges & Overlapping Spans**:
     - Removed the overlapping `+91` span and the `10 Digits` badge.
  2. **Clean Label & Symmetrical Dimensions**:
     - Set label to `Mobile Phone (Numbers only)` with identical padding (`px-3.5 py-2.5`) to "Patient Name".
  3. **Subtle Amber Border Highlight on Invalid Keystroke**:
     - When any non-numeric key is typed, the input border softly glows in amber (`border-amber-500 ring-2 ring-amber-200`) for 1.2s without altering the layout.

---

### 22. Standard Form Error UI: Red Highlight Border & Sub-Input Error Message
* **Goal**: Implement the standard error state pattern (as per reference screenshot) with a red border, circular error mark, and sub-input text.
* **Key Enhancements**:
  1. **Red Highlight Border**:
     - When an invalid non-numeric key is typed or an incomplete number is entered, the input highlights with a crisp red border: `border border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-400/30`.
  2. **Circular `×` Error Indicator**:
     - Embedded a small red circular `×` icon at the right edge of the input.
  3. **Sub-Input Error Message**:
     - Renders a clean red error notice directly below the input: `Numbers only (0-9)*` or `Enter a valid 10-digit number*`.

---

### 23. Form Prefilling & Glassmorphic Navigation Bar Redesign
* **Goal**: Seamlessly pass patient details from the Hero Quick Consultation card into `/book-appointment`, and upgrade the desktop navigation to a sleek frosted glassmorphism bar with bolder typography based on user reference screenshot.
* **Key Enhancements**:
  1. **Hero &rarr; Booking Page Data Flow (`HeroSlider.tsx` &rarr; `BookAppointment.tsx` &rarr; `AppointmentForm.tsx`)**:
     - Controlled state added in `HeroSlider.tsx` for `patientName`, `phoneVal`, `consultDate`, and specialist (`Dr. Jitendra Mistry`).
     - On clicking "Confirm Slot Selection", values are forwarded via URL query parameters and React Router location state:
       `navigate(/book-appointment?name=...&phone=...&date=...&doctor=..., { state: { ... } })`.
     - In `BookAppointment.tsx`, `useSearchParams` and `useLocation` extract parameters and forward them as props: `initialDoctor`, `initialName`, `initialPhone`, `initialDate`.
     - In `AppointmentForm.tsx`, fields are pre-initialized with these values. When moving to Step 2 ("Patient Details"), the patient's name and phone number are already prefilled, accompanied by a clean green clinical pill indicator (`Prefilled from Consultation Card`).
     - Directly visiting `/book-appointment` (e.g. from the navbar) gracefully initializes all fields to blank / default without any error or indicator.
  2. **Glassmorphic Navigation Bar & Bolder Typography (`Navbar.tsx`)**:
     - Modeled directly after the user's reference screenshot (`media_1795697555171_e5f8f198.png`):
       - Translucent obsidian/dark glass backdrop: `bg-[#0B151D]/90 backdrop-blur-xl border-b border-white/10 shadow-xl`.
       - High-contrast white brand title: `MISSION GASTROCARE` in `text-white font-extrabold` with emerald hover, accompanied by `text-slate-300` clinical subtitle.
       - Floating frosted glass nav capsule: `bg-white/5 border border-white/10 backdrop-blur-md rounded-full px-2 py-1.5 shadow-inner`.
       - Active item frosted pill highlight: `bg-white/20 border border-white/25 text-white font-bold rounded-full px-4 py-1.5 shadow-inner` with small iconography.
       - Bold link typography: `text-slate-200 hover:text-white font-bold text-xs xl:text-sm`.
       - Vibrant rounded-full CTA pill button: `bg-gradient-to-r from-[#FF5E5B] to-[#FF4545] text-white font-bold rounded-full shadow-[0_4px_22px_rgba(255,94,91,0.45)]` matching the reference image.
       - Dark frosted glass mega menu dropdown for Services: `bg-[#0B151D]/95 backdrop-blur-2xl border border-white/15 text-white shadow-2xl`.
  3. **Revert / Rollback Readiness**:
     - Full physical file backup created at `backups/pre_glassy_navbar/Navbar.tsx`.
     - Revert command (PowerShell):
       ```powershell
       Copy-Item -Force backups\pre_glassy_navbar\Navbar.tsx src\components\Navbar.tsx
       ```

---

### 24. Even Space Theory: Banner & Navbar Alignment & Spacing Optimization
* **Goal**: Eliminate visual congestion between the center navigation items and the "Book Appointment" CTA button by expanding the header container, shifting the brand logo to the left, harmonizing margins with the Emergency Banner, and preventing button text wrapping.
* **Key Enhancements**:
  1. **Harmonized Container Dimensions (`max-w-[1560px]`)**:
     - Expanded both `EmergencyBanner.tsx` and `Navbar.tsx` from `max-w-7xl` (1280px) to `max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12`.
     - Guaranteed pixel-perfect vertical alignment between the Emergency GI Hotline on the banner and the Hospital logo on the navbar (left edge), and between the QR modal on the banner and the CTA button on the navbar (right edge).
  2. **Even Space Theory Spacing**:
     - Utilizing `justify-between gap-4 xl:gap-8` on the parent container naturally pushes the logo to the left boundary and the CTA button to the right boundary, leaving generous, equidistant breathing room (~110px+) on either side of the center navigation capsule.
  3. **Prevention of Button Wrapping (`whitespace-nowrap shrink-0`)**:
     - Enforced `whitespace-nowrap shrink-0` on both the "Book Appointment" CTA button and individual navigation items to prevent awkward two-line wrapping on standard desktop viewports (e.g. 1528×732).

---

### 25. Floating Social Drawer: Compact Stretch & Overlap Elimination
* **Goal**: Prevent the floating left drawer from overlapping or intruding onto page cards (such as the Tagline card) when hovered.
* **Key Enhancements**:
  1. **Reduced Hover Stretch (`hover:w-28` / 112px down from `w-44` / 176px)**:
     - Slimmed the hover width by 64px, ensuring the expanded drawer stops 44px+ before reaching the card border on desktop viewports.
  2. **Streamlined Concise Brand Labels**:
     - Trimmed bulky suffixes ("WhatsApp Chat" &rarr; "WhatsApp", "YouTube Videos" &rarr; "YouTube") so text fits cleanly at `text-[11px] font-bold` within 112px without truncation.
  3. **Compact Half-Capsule Resting State (`w-11 h-10`)**:
     - Hugs the left viewport boundary cleanly while retaining frictionless clickability and smooth CSS transition.

---

### 26. Multi-Step Booking Form: Mobile Phone Highlighted Error State Alignment
* **Goal**: Replicate the exact red highlight border, circular error indicator (`×`), and sub-input error message from the Hero consultation form into the `/book-appointment` form (`AppointmentForm.tsx`).
* **Key Enhancements**:
  1. **Error State & Real-time Validation**:
     - Added `phoneErrorMsg` state in `AppointmentForm.tsx`.
     - Non-numeric keystrokes trigger instant notification: `Numbers only (0-9)*` (auto-clears in 2.5s).
     - On blur or step continuation (from Step 2 to Step 3), incomplete numbers (< 10 digits) display: `Enter a valid 10-digit number*`.
     - Valid 10-digit inputs automatically dismiss any active error state.
  2. **Identical Visual Design**:
     - Highlighted red input border and focus ring: `border border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-400/30 pr-8`.
     - Red circular `×` icon badge vertically centered at the right edge of the input.
     - Red caption message underneath: `text-[10px] text-red-500 font-medium mt-1 animate-in fade-in duration-200`.

---

### 27. Patient Age Input: Strict Positive Integer Validation & Negative Rejection
* **Goal**: Completely prevent negative numbers and invalid characters from being entered into the Age field on `/book-appointment`.
* **Key Enhancements**:
  1. **Negative Keystroke Interception (`onKeyDown`)**:
     - Explicitly intercepted and rejected `-`, `+`, `e`, `E`, and `.` keystrokes via `e.preventDefault()`, preventing any minus sign from ever being entered.
  2. **HTML5 Numerical Bounds (`min={1}`, `max={120}`, `inputMode="numeric"`)**:
     - Established physiological bounds ($1 \le \text{age} \le 120$) and bound spinner arrows to positive ranges only.
  3. **Sanitized Value Parsing (`onChange`)**:
     - Strips non-digit characters (`val.replace(/\D/g, '')`) and enforces integer cap ($\le 120$) even if pasted from the clipboard.

---

### 28. Functional Medical Report Drag-and-Drop File Upload
* **Goal**: Convert the static placeholder file upload box in `AppointmentForm.tsx` into a fully functional, interactive drag-and-drop & file browser report uploader.
* **Key Enhancements**:
  1. **Multi-Format Browser & Drag-and-Drop**:
     - Hidden `<input type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx" />` triggered on click or keyboard `Enter`/`Space`.
     - Full drag-and-drop event pipeline (`onDragOver`, `onDragLeave`, `onDrop`) with live visual scale and border highlight feedback (`border-[#2E7D72] bg-[#E1F2EE] scale-[1.01]`).
  2. **File Size Validation (10MB Cap) & De-duplication**:
     - Automatically validates individual file sizes against a 10MB limit; surfaces a friendly red notice if exceeded.
     - Prevents duplicate uploads of the same report.
  3. **Interactive Attachment List & Removal**:
     - Renders attached reports with file icon, truncated file name, size in KB, and individual removal button (`×`).
  4. **Multi-Step Continuity**:
     - Displays attached reports count in Step 3 (Payment Summary) and on the final confirmed booking slip.
     - Resets cleanly when booking a new appointment.

---

### 29. Post-Booking Completion UX & Dynamic WhatsApp Slip Integration
* **Goal**: Provide standard post-booking completion navigation (Home page routing, Print/PDF slip) and dynamic WhatsApp slip integration.
* **Key Enhancements**:
  1. **Return to Home Page Action**:
     - Embedded prominent `<Link to="/" ...>` with Home icon allowing patients to exit cleanly back to the home page once their appointment is confirmed.
  2. **Native Print & PDF Download (`window.print()`)**:
     - Added "Print / Download Slip" button allowing instant printing or PDF saving of the verified appointment slip.
  3. **Dynamic WhatsApp Booking Slip**:
     - Upgraded the static link into a dynamic, prefilled WhatsApp message encoding the patient's name, doctor, reference number, and date/slot directly into the chat URL.

---

### 30. Official 1-Page Print & PDF Hospital Appointment Receipt
* **Goal**: Eliminate messy multi-page website printouts (which previously included the navbar, floating chat orb, footer, and washed-out buttons across 3 pages) and generate an official, branded 1-page A4 clinical appointment receipt.
* **Key Enhancements**:
  1. **Global Chrome Isolation (`print:hidden`)**:
     - Hidden non-receipt UI elements during print across `EmergencyBanner`, `Navbar`, `Footer`, `AIChatWidget`, `FloatingSocialDrawer`, `CookieBanner`, `BookAppointment` headers/callouts, and action buttons.
  2. **Print Color & Page Geometry (`@media print` in `index.css`)**:
     - Set `@page { size: A4 portrait; margin: 12mm; }`, clean white background, and `print-color-adjust: exact` so brand teal headers and badges render cleanly without fading.
  3. **Print-Only Hospital Letterhead & Verification Footer (`AppointmentForm.tsx`)**:
     - Added an official Mission Gastrocare hospital letterhead (`hidden print:flex`) with emblem, Vadodara address, emergency lines, and OPD hours.
     - Enriched the confirmation table with Consulting Specialist, Scheduled Slot, and Consultation Type.
     - Added patient arrival instructions and a digital verification stamp (`hidden print:block`) at the bottom of the 1-page slip.

---

### 31. Clinical Slot Variability Notice, Custom PDF Filename & Interactive Payment Selector
* **Goal**: Enhance receipt accuracy and Step 3 payment interactivity.
* **Key Enhancements**:
  1. **Highlighted Consultation Timing Note**:
     - Added an amber highlight note box explaining that the scheduled slot is a priority appointment time and actual consultation timing may vary slightly depending on ongoing procedures or prior patients.
  2. **Personalized PDF Save Filename (`handlePrintReceipt`)**:
     - Temporarily updates `document.title` to `Appointment_Receipt_<BookingRef>_<PatientName>` during print export so browsers default to a clean, personalized filename instead of the website's SEO page title, restoring automatically via `afterprint`.
  3. **Interactive Payment Method Cards (UPI, Card, Hospital Counter)**:
     - Converted all 3 payment option cards into interactive buttons with tailored helper instructions, optional UPI ID input, dynamic button text, and accurate payment status on the receipt (`Paid via UPI`, `Paid via Card`, or `Pay at Hospital Counter`).

---

### 32. Phase 1 Hardening & CodeRabbit Audit Fixes
* **Goal**: Resolve all genuine frontend bugs, privacy gaps, accessibility gaps, and schedule mismatches flagged during CodeRabbit static review, and exclude backup snapshots from future scans.
* **Key Enhancements**:
  1. **Keyboard & Date Hardening (`HeroSlider.tsx`, `AppointmentForm.tsx`, `BookAppointment.tsx`)**:
     - Preserved `Ctrl+V` / `Cmd+V` paste and `Enter`/`Home`/`End` navigation in mobile phone inputs.
     - Replaced UTC `toISOString()` dates with `getLocalTodayIso()` so midnight IST bookings never drift to yesterday.
     - Removed Patient Name & Phone from booking query parameters (`HeroSlider` now forwards PII solely via React Router `location.state`).
     - Added `doctorsList` validation fallback for `initialDoctor`, auto-reset `selectedSlot` when toggling `Online Teleconsultation`, added online-specific print instructions, and clarified Phase 1 demo mode labels on simulated payment/file selection.
  2. **UI & Accessibility Fixes (`ReviewSystem.tsx`, `CookieBanner.tsx`, `QRCodeModal.tsx`, `Navbar.tsx`, `App.tsx`)**:
     - Fixed `ReviewSystem.tsx` star hover condition (`hoverCardStar?.id !== rev.id`) so hovering one card no longer blanks stars on sibling cards.
     - Restored saved `localStorage` cookie preferences in `CookieBanner.tsx` and added `role="switch"` + `aria-checked`.
     - Added keyboard `onFocus`/`onBlur`/`Escape` handling to Navbar Services dropdown, async `try/catch` + modal close button focus in `QRCodeModal.tsx`, and `key={pathname}` on `RouteErrorBoundary` in `App.tsx`.
  3. **Clinical Schedule, SEO, Compliance & Repo Hygiene**:
     - Standardized OPD hours strictly to **Mon–Fri (3:00 PM – 6:00 PM)** across `Home.tsx`, `Doctors.tsx`, `AIChatWidget.tsx` (including safe `sessionStorage` `try/catch`), `AppointmentForm.tsx`, `Contact.tsx`, `GoogleMapLocation.tsx`, `PatientFAQ.tsx`, `SiteMap.tsx`, and `index.html` Schema.org metadata.
     - Updated `PatientRights.tsx` to state 72 hours from formal request per NMC Regulation 1.3.2, fixed Schema.org `@type: "Hospital"` in `index.html`, excluded `!**/backups/**` in `.coderabbit.yaml`, and expanded `docs/plan.md` into the full 6-phase ground-truth roadmap.
















