# 🗺️ Master Implementation Plan — Mission Gastrocare

**Phased Execution & Delivery Roadmap (Single Source of Truth)**  
_Document Version: 2.1.0 | Last Updated: 2026-11-29_

> [!IMPORTANT]
> **Anti-Hallucination Ground Truth**: Any agent or developer reading this file MUST treat this checklist as the authoritative status of what actually exists in the repository versus what is still planned or simulated. Never claim a Phase 2–6 backend feature is live while it remains unchecked below.

---

## 1. Master 6-Phase Progress Tracker

|    Phase    | Title                                                    |         Status         | Completion | What Is Live Right Now                                                                                                                                                                                                                                                                                                                         |
| :---------: | :------------------------------------------------------- | :--------------------: | :--------: | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Phase 1** | **Frontend Platform, UX Polish & Clinical Verification** | 🟢 **Almost Complete** |  **~95%**  | Full React + Vite + Tailwind SPA, 17 explicit routes + `*` NotFound, glassmorphic navbar, `GlobalSearchModal` (`⌘K`), Hero Command Search Dock, `BackToTopButton`, hero-to-booking prefill, 1-page PDF receipt, CodeRabbit Phase 1 bug fixes.                                                                                                                                                                     |
| **Phase 2** | **Backend Workspace & PostgreSQL Database Setup**        |    🟢 **Complete**     |  **100%**  | `server/` Express + TypeScript + Prisma + Zod API live on Supabase PostgreSQL (`0001_init`, `0002_add_payment_mode_and_names`, `0003_add_ist_timestamps` migrations, RLS, partial unique indexes, seeded `jitlap@gmail.com`), Vite `/api` proxy, `src/lib/api.ts`, `npm run dev:all`, `postinstall`/`pretest`, & `npm run test:server` (10/10 pass).                                                |
| **Phase 3** | **Auth & Doctor Admin Security (JWT + RBAC)**            |   🟡 **In Progress**   |  **~85%**  | JWT cookie login (`/auth/login`, `/auth/logout`, `/auth/me`), live `isActive` DB check, CSRF origin guard, `/admin/appointments` + `PATCH /admin/appointments/:id/status`, **Doctors & Faculty** (`/admin/doctors`), **Staff & Roles RBAC** (`/admin/users`), **Doctor Leave Tracker** (`/admin/leaves`), **Job Openings CRUD** (`/admin/careers/openings`), & modular `AdminPortal.tsx` workspace (`mg_published_articles` local browser storage). Pending: admin CRUD for `Articles` & `PatientReview` moderation. |
| **Phase 4** | **Live OPD Booking, Razorpay & File Upload**             |   🟡 **In Progress**   |  **~35%**  | `AppointmentForm.tsx`, `ReviewSystem.tsx`, & `Careers.tsx` wired to live Supabase APIs (`GET /doctors`, `/appointments/available-slots`, `POST /appointments/book`, `GET`/`POST /reviews`, `GET /careers/openings` with `mailto:` + copy-summary application flow). Pending: `Careers.tsx` resume upload, `Contact.tsx`, `Footer.tsx` newsletter, Razorpay order/verify + webhook, & S3/R2 medical report uploads.                     |
| **Phase 5** | **AI Clinical Triage (Gemini) & Automated WhatsApp API** |   ⚪ **Not Started**   |   **0%**   | `AITriage.tsx` & `AIChatWidget.tsx` use rule-based responses; WhatsApp uses pre-filled `wa.me` deep link rather than Cloud API.                                                                                                                                                                                                                |
| **Phase 6** | **Cloud Deployment, Custom Domain & Production Cutover** |   ⚪ **Not Started**   |   **0%**   | Static SPA configured for Render (`render.yaml`, `_redirects`); API server deployment & live domain binding pending.                                                                                                                                                                                                                           |

```mermaid
flowchart LR
    P1["Phase 1: Frontend UX & Polish (~95% Done)"] --> P2["Phase 2: Backend & PostgreSQL (100% Complete)"]
    P2 --> P3["Phase 3: Auth & Admin RBAC (~85% In Progress)"]
    P3 --> P4["Phase 4: Live Booking, Razorpay & S3 Upload (~30% In Progress)"]
    P4 --> P5["Phase 5: Gemini AI & WhatsApp Cloud API (0%)"]
    P5 --> P6["Phase 6: Cloud Production & Custom Domain (0%)"]
```

---

## 2. Phase 1: Frontend Platform, UX Polish & Doctor Review (~95% Complete)

### ✅ Completed Deliverables (Verified in `src/`)

1. **Core Pages & SPA Routing (`src/App.tsx`, `src/pages/*`)**:
   - Implemented 17 explicit routes (`/`, `/about`, `/services`, `/doctors`, `/facilities`, `/book-appointment`, `/ai-triage`, `/blog`, `/careers`, `/contact`, `/media`, `/admin`, `/patient-rights`, `/privacy-policy`, `/terms-and-conditions`, `/sitemap`, `/accessibility`) plus `*` executive NotFound fallback.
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

- [ ] Replace placeholder GA4 ID (`G-MGCGA4TAG`) in `index.html` with Dr. Mistry's live Google Analytics 4 measurement ID when provided, and fire GA4 events from `ReviewSystem.tsx` (`review_modal_opened`, `review_submitted`, `review_helpful_clicked`, `review_filter_selected`) & `Media.tsx` (`article_viewed`).
- [ ] Add toast notification feedback on Inquiry / Newsletter submission (`Contact.tsx`, `Footer.tsx` replacing browser `alert()`).
- [ ] Convert large facility JPEG images in `public/facilities/` to `.webp` for faster mobile LCP.
- [x] Sync CodeRabbit's backend security/schema notes into `docs/api.md` and `docs/database.md` (with **Supabase PostgreSQL** selected as the Phase 2 database).

---

## 3. Phase 2: Backend Workspace & PostgreSQL Database Setup (100% Complete)

### ✅ Completed in Phase 2 (`feature/phase2-backend-supabase`)

- [x] **Initialize `server/` Workspace**: Node.js + Express (`4.21.2`) + TypeScript (`strict: true`), `zod`, `cors`, `helmet`, `express-rate-limit`, `cookie-parser`, `dotenv`, `@prisma/client`, `bcryptjs`, `jsonwebtoken`.
- [x] **Hardened Prisma Schema & Baseline SQL Migration**: Implemented all 12 models in `server/prisma/schema.prisma` + BOM-free `server/prisma/migrations/0001_init/migration.sql` with partial unique indexes (`unique_active_slot_booking`, `unique_successful_payment_per_appointment`), canonical `HH:mm` slot check constraint, and Supabase RLS + `anon`/`authenticated` privilege revocation.
- [x] **Security & Concurrency Hardening**: Resolved all 24 CodeRabbit findings (CSRF origin guard, live `isActive` DB check in `authenticateJwt`, strict calendar date validation, `Serializable` booking transactions, atomic status CAS + `AuditLog`, redacted error logging, bounded 10s shutdown).
- [x] **Local Frontend + Backend Tooling**: Added Vite `/api` -> `http://localhost:5000` dev proxy (`vite.config.ts`), typed `src/lib/api.ts` client, `npm run dev:all` (`scripts/dev-all.mjs`), and automated Express API tests (`npm run test:server` -> `server/tests/api.test.ts`).
- [x] **Supabase Live & Seeded**: Created `server/.env`, ran `prisma:deploy` & `prisma:seed` against Supabase PostgreSQL (verified `"database": "connected"` + seeded `jitlap@gmail.com`, reviews, & job openings).
- [x] **Frontend Core Wiring**: Connected `AppointmentForm.tsx`, `ReviewSystem.tsx`, and `AdminPortal.tsx` to live `/api/v1` endpoints via `src/lib/api.ts`.

---

## 4. Phase 3: Authentication & Doctor Admin Security (~85% In Progress)

### Scope & Deliverables

1. **Bcrypt Password Hashing**: 12 salt rounds with Zod validation enforcing 72-byte max password length.
2. **Cookie-Based JWT Sessions**: `HttpOnly`, `Secure`, `SameSite=Strict` cookies (`mgc_jwt`) via `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`.
3. **Role-Based Access Control (RBAC)**:
   - Middleware guarding `/api/v1/admin/*` for `SUPER_ADMIN`, `DOCTOR`, and `RECEPTIONIST`.
   - Doctor-scoped data isolation (`where: { doctorId: req.user.doctorId }`) preventing cross-doctor patient leakage.
4. **Connect `AdminPortal.tsx`**: Replace hardcoded frontend demo state with real authenticated API requests.

---

## 5. Phase 4: Live OPD Booking, Razorpay Payments & File Uploads (~30% In Progress)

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
2. **Automated WhatsApp Business Cloud API (Option C — Saved Roadmap)**:
   - **Outbound Auto-Confirmations**: Trigger Meta WhatsApp Cloud API (or BSP: Interakt / Gupshup / WATI) webhook immediately after booking confirmation or reception status update in `/admin` to send an automated WhatsApp booking slip (`MGC-XXXXXX`), OPD time, and hospital Google Maps link directly to `+91 <patientPhone>`.
   - **Inbound Two-Way WhatsApp Booking Bot**: Add `POST /api/v1/webhooks/whatsapp` with interactive list buttons (*Choose Doctor $\rightarrow$ Choose Date $\rightarrow$ Pick Live Available Slot from Supabase*) so patients can complete bookings inside WhatsApp chat. **Important Ghost-Row Fix**: Because `wa.me` links cannot confirm whether a user actually pressed Send, saving `source: "WHATSAPP"` to `appointments` *before* opening `wa.me` (current `HeroSlider.tsx` Hybrid Option B) can leave abandoned `PENDING` rows if visitors close WhatsApp unsent. In the next phase, either switch `HeroSlider.tsx` to pure pre-filled `wa.me` (no DB write on click) / quarantine+expire `WHATSAPP` leads, or persist bookings only inside the `POST /api/v1/webhooks/whatsapp` handler after an actual incoming message arrives.
   - **Prerequisites**: Dedicated WABA phone number, Meta Business Verification, and pre-approved WhatsApp message templates.

---

## 7. Phase 6: Cloud Deployment & Custom Domain Cutover (Planned — 0%)

### Scope & Deliverables

1. **Deploy `server/` Web Service on Render** with production environment variables, strict CORS allowlist, and health checks.
2. **Production Frontend Build**: Point `VITE_API_BASE_URL` to live backend API; run Playwright E2E suite (`tests/e2e/playwright_live_runner.mjs`) and `npm run build`.
3. **Custom Hospital Domain, GA4 Analytics & SSL**: Bind custom domain (e.g. `missiongastrocare.com`), verify HTTPS certificates, connect `GET /api/v1/admin/analytics/overview` to Google Analytics 4 Data API (`@google-analytics/data`) + Google Places Reviews sync so `/admin` displays live reader & review analytics (zero hardcoded/mock reader counts), submit `sitemap.xml` to Google Search Console, and conduct final Dr. Jitendra Mistry sign-off.
4. **Parked UX Enhancement — Full-Bleed Hero Background Video (`HeroSlider.tsx`)**: Once hospital admin provides official hospital/OT footage, compress with FFmpeg (`< 3–4 MB` + poster + `prefers-reduced-motion` fallback), replace the Hero Quick Consultation card with an AIG-style full-bleed video hero behind the heading & `⌘K` dock, and relocate `Book via WhatsApp` to a Hero CTA modal or `/book-appointment`.
