# 🗺️ Master Implementation Plan — Mission Gastrocare

**Phased Execution & Delivery Roadmap (Single Source of Truth)**  
*Document Version: 2.0.0 | Last Updated: 2026-11-28*

> [!IMPORTANT]
> **Anti-Hallucination Ground Truth**: Any agent or developer reading this file MUST treat this checklist as the authoritative status of what actually exists in the repository versus what is still planned or simulated. Never claim a Phase 2–6 backend feature is live while it remains unchecked below.

---

## 1. Master 6-Phase Progress Tracker

| Phase | Title | Status | Completion | What Is Live Right Now |
| :---: | :--- | :---: | :---: | :--- |
| **Phase 1** | **Frontend Platform, UX Polish & Clinical Verification** | 🟢 **Almost Complete** | **~95%** | Full React + Vite + Tailwind SPA, 16 routes, glassmorphic navbar, hero-to-booking prefill, 1-page PDF receipt, CodeRabbit Phase 1 bug fixes. |
| **Phase 2** | **Backend Workspace & PostgreSQL Database Setup** | ⚪ **Not Started** | **0%** | No `server/` directory or live PostgreSQL database yet; schema & API contracts documented in `docs/database.md` & `docs/api.md`. |
| **Phase 3** | **Auth & Doctor Admin Security (JWT + RBAC)** | ⚪ **Not Started** | **0%** | `AdminPortal.tsx` uses frontend UI state only; no real JWT cookie login or backend middleware yet. |
| **Phase 4** | **Live OPD Booking, Slot Locking, Razorpay & File Upload** | ⚪ **Not Started** | **0%** | `AppointmentForm.tsx` simulates Razorpay & retains files locally in browser state; needs real backend APIs & S3/disk upload. |
| **Phase 5** | **AI Clinical Triage (Gemini) & Automated WhatsApp API** | ⚪ **Not Started** | **0%** | `AITriage.tsx` & `AIChatWidget.tsx` use rule-based responses; WhatsApp uses pre-filled `wa.me` deep link rather than Cloud API. |
| **Phase 6** | **Cloud Deployment, Custom Domain & Production Cutover** | ⚪ **Not Started** | **0%** | Static SPA configured for Render (`render.yaml`, `_redirects`); API server deployment & live domain binding pending. |

```mermaid
flowchart LR
    P1["Phase 1: Frontend UX & Polish (~95% Done)"] --> P2["Phase 2: Backend & PostgreSQL (0%)"]
    P2 --> P3["Phase 3: Auth & Admin RBAC (0%)"]
    P3 --> P4["Phase 4: Live Booking, Razorpay & S3 Upload (0%)"]
    P4 --> P5["Phase 5: Gemini AI & WhatsApp Cloud API (0%)"]
    P5 --> P6["Phase 6: Cloud Production & Custom Domain (0%)"]
```

---

## 2. Phase 1: Frontend Platform, UX Polish & Doctor Review (~95% Complete)

### ✅ Completed Deliverables (Verified in `src/`)
1. **Core Pages & SPA Routing (`src/App.tsx`, `src/pages/*`)**:
   - Implemented 16 routes (`/`, `/about`, `/services`, `/doctors`, `/facilities`, `/book-appointment`, `/ai-triage`, `/blog`, `/careers`, `/contact`, `/media`, `/admin`, `/patient-rights`, `/privacy-policy`, `/terms-and-conditions`, `/sitemap`, `/accessibility`) plus executive `/404` fallback.
   - Route-level code splitting via `React.lazy()` + `<Suspense>` and `<RouteErrorBoundary key={pathname}>` (resets automatically on navigation).
   - Render SPA fallback config (`public/_redirects`, `public/static.json`, `render.yaml`, `public/404.html`).
2. **Header, Banner & Navigation (`Navbar.tsx`, `EmergencyBanner.tsx`)**:
   - Glassmorphic dark frosted navbar (`#0B151D` backdrop blur, bold typography, rounded pill active state, vibrant CTA pill, keyboard-accessible Services dropdown) with rollback backup stored at `backups/pre_glassy_navbar/Navbar.tsx`.
   - Harmonized `max-w-[1560px]` Even Space Theory alignment across `EmergencyBanner` and `Navbar`.
3. **Hero Quick Consultation & Booking Funnel (`HeroSlider.tsx` &rarr; `BookAppointment.tsx` &rarr; `AppointmentForm.tsx`)**:
   - Controlled quick-booking card forwarding Patient Name, Phone, Date, and Doctor via React Router `location.state` (keeping patient PII out of URLs).
   - Automatic prefilling into `/book-appointment` with graceful blank state for direct visits.
   - Local IST calendar date helper (`getLocalTodayIso`) preventing UTC midnight date drift.
   - Numeric mobile phone validation (`Ctrl+V` paste-safe) with red border, circular `×` icon, and sub-input error caption; positive integer Age bounds (`1–120`).
   - Functional drag-and-drop & multi-file medical report selector (10MB cap) and interactive 3-option payment selector (`UPI`, `Card`, `Pay at Hospital Counter` — clearly marked as demo mode in Phase 1).
   - Auto-reset of `selectedSlot` when toggling between `In-Hospital OPD` and `Online Teleconsultation`.
4. **1-Page Branded Print/PDF OPD Slip & WhatsApp Deep Link (`AppointmentForm.tsx`, `src/index.css`)**:
   - `@media print` isolation (`print:hidden` across banner, navbar, footer, floating widgets, and action buttons).
   - Print-only Mission Gastrocare letterhead, structured receipt table, consultation-specific arrival instructions, priority slot variability note, and personalized PDF save filename (`Appointment_Receipt_<Ref>_<Patient>`).
   - Dynamic `wa.me` click-to-chat message pre-filled with booking details + `"Back to Home Page"` button.
5. **Hospital Modules & Accessibility**:
   - Categorized Campus Photo Gallery (`src/pages/Media.tsx`) with Medical Discretion Blur Shield, live keyword search, and `onerror = null` image fallback loop protection.
   - 3D Doctor Flip Cards (`DoctorCard.tsx`) with keyboard accessibility (`role="button"`, `tabIndex={0}`, Enter/Space) and official Dr. Mistry portal link.
   - Floating Social Half-Capsule Drawer (`FloatingSocialDrawer.tsx` with WhatsApp, Instagram, YouTube, LinkedIn, Facebook, compact `hover:w-28`).
   - Standardized OPD schedule (**Mon–Fri, 3:00 PM – 6:00 PM**) across `Home.tsx`, `Doctors.tsx`, `AIChatWidget.tsx`, `AppointmentForm.tsx`, `Footer.tsx`, `Contact.tsx`, `GoogleMapLocation.tsx`, `PatientFAQ.tsx`, `SiteMap.tsx`, and `index.html`.
   - Fixed `ReviewSystem.tsx` star hover preview isolation and 1-vote helpful guard; DPDP-compliant `CookieBanner.tsx` with `role="switch"` and persisted state restoration; NMC Regulation 1.3.2 72-hour request phrasing in `PatientRights.tsx`; valid Schema.org `"Hospital"` type in `index.html`.
   - Configured `.coderabbit.yaml` to ignore `backups/**`, `.agents/**`, `dist/`, `node_modules/`, and `scratch/`.

### ⏳ Remaining in Phase 1 (~5% Left — Before Phase 2)
- [ ] Replace placeholder GA4 ID (`G-MGCGA4TAG`) in `index.html` with Dr. Mistry's live Google Analytics 4 measurement ID when provided.
- [ ] Add toast notification feedback on Inquiry / Newsletter submission (`Contact.tsx`, `Footer.tsx` replacing browser `alert()`).
- [ ] Convert large facility JPEG images in `public/facilities/` to `.webp` for faster mobile LCP.
- [ ] *(Docs sync)* Incorporate CodeRabbit security/schema recommendations into `docs/api.md` (restore `/api/v1/reviews` docs, remove client-trusted `amount`) and `docs/database.md` (default `feePaid = 0`, keyed HMAC for `ipHash`, allow multiple payment attempts per appointment, preserve ledger records on deletion) before starting Phase 2.

---

## 3. Phase 2: Backend Workspace & PostgreSQL Database Setup (Planned — 0%)

### Scope & Deliverables
1. **Initialize `server/` Workspace**:
   - Node.js + Express + TypeScript (`tsconfig.json`), `zod`, `cors`, `helmet`, `express-rate-limit`, `dotenv`, `@prisma/client`, `bcryptjs`, `jsonwebtoken`.
2. **Provision PostgreSQL**:
   - Managed PostgreSQL instance on Render, Neon, or Supabase; configure `DATABASE_URL` in `server/.env`.
3. **Implement Hardened Prisma Schema (`prisma/schema.prisma`)**:
   - Implement models from `docs/database.md` (`User`, `Doctor`, `DoctorLeave`, `Appointment`, `PaymentTransaction`, `JobOpening`, `JobApplication`, `PatientReview`, `Article`, `GalleryImage`, `InboundLeadEvent`, `AuditLog`).
   - Enforce: `Appointment.feePaid @default(0)`, canonical 24h/standardized slot keys, separate migration file for partial unique index (`status != 'CANCELLED'`), non-cascading `PaymentTransaction` accounting preservation, and keyed HMAC-SHA256 for lead IP pseudonymization.
   - Maintain strict separation between `npx prisma db push` (prototyping) and `npx prisma migrate dev` / `deploy`.

---

## 4. Phase 3: Authentication & Doctor Admin Security (Planned — 0%)

### Scope & Deliverables
1. **Bcrypt Password Hashing**: 12 salt rounds with Zod validation enforcing 72-byte max password length.
2. **Cookie-Based JWT Sessions**: `HttpOnly`, `Secure`, `SameSite=Strict` cookies (`mgc_jwt`) via `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`.
3. **Role-Based Access Control (RBAC)**:
   - Middleware guarding `/api/v1/admin/*` for `SUPER_ADMIN`, `DOCTOR`, and `RECEPTIONIST`.
   - Doctor-scoped data isolation (`where: { doctorId: req.user.doctorId }`) preventing cross-doctor patient leakage.
4. **Connect `AdminPortal.tsx`**: Replace hardcoded frontend demo state with real authenticated API requests.

---

## 5. Phase 4: Live OPD Booking, Razorpay Payments & File Uploads (Planned — 0%)

### Scope & Deliverables
1. **Slot Conflict Prevention & Booking API**:
   - `GET /api/v1/appointments/available-slots` & `POST /api/v1/appointments/book` with atomic partial unique index locking (`409 Conflict` if booked) and automatic slot reopening on cancellation.
   - Honeypot check + IP rate limiting (10/hr).
2. **Secure Razorpay Integration**:
   - `POST /api/v1/payments/create-order`: Server looks up `doctor.consultationFee` directly from PostgreSQL (never trusting client `amount`).
   - `POST /api/v1/payments/verify` + Webhook reconciliation handler (recovering captured gateway payments even if DB commit initially fails) + HMAC-SHA256 signature verification.
3. **Real Medical Report Uploads**:
   - `POST /api/v1/appointments/:bookingRef/reports` using `multer` + object storage (S3 / Cloudflare R2 / Cloudinary) with MIME-type & 10MB file size validation.
4. **Live Contact, Newsletter, Careers & Reviews APIs**:
   - Connect `Contact.tsx`, `Footer.tsx` newsletter (`POST /api/v1/newsletter/subscribe`), `Careers.tsx` resume upload, and `ReviewSystem.tsx` (`GET`/`POST /api/v1/reviews`).

---

## 6. Phase 5: AI Clinical Triage & Automated WhatsApp Gateway (Planned — 0%)

### Scope & Deliverables
1. **Gemini AI Backend Proxy (`POST /api/v1/ai/triage`)**:
   - Keep Gemini API key strictly on the server; add IP rate limit (5 req / 10 min) and mandatory clinical urgency disclaimer.
   - Connect `AIChatWidget.tsx` and `AITriage.tsx` to live backend endpoint.
2. **Automated WhatsApp Business Cloud API**:
   - Trigger Meta Cloud API / Gupshup / Interakt webhook immediately after booking confirmation to send automated WhatsApp booking slip PDF + hospital Google Maps link directly to `+91 <patientPhone>`.

---

## 7. Phase 6: Cloud Deployment & Custom Domain Cutover (Planned — 0%)

### Scope & Deliverables
1. **Deploy `server/` Web Service on Render** with production environment variables, strict CORS allowlist, and health checks.
2. **Production Frontend Build**: Point `VITE_API_BASE_URL` to live backend API; run Playwright E2E suite (`tests/e2e/playwright_live_runner.mjs`) and `npm run build`.
3. **Custom Hospital Domain & SSL**: Bind custom domain (e.g. `missiongastrocare.com`), verify HTTPS certificates, submit `sitemap.xml` to Google Search Console, and conduct final Dr. Jitendra Mistry sign-off.
