# 🚀 Deployment & Environment Tracker — Mission Gastrocare

**Single Source of Truth for Live URLs, Branches, Backend/Database Status & Versions**  
_Last Updated: 2026-12-22_

> [!IMPORTANT]
> **Current Deployment Reality:** Both the **Frontend React SPAs (`v1` & `v2`)** and the **Express Backend (`server/`)** are live on **Render**, backed by **Supabase Managed PostgreSQL**. Ensure `VITE_API_BASE_URL` is set on the Static Site(s) so `/api/v1` calls route to `https://missiongastrocare-api.onrender.com`.

---

## 1. Environments & Deployments Overview

| Environment | Component | URL / Endpoint | Git Branch / Folder | Status | Notes |
| :--- | :--- | :--- | :--- | :---: | :--- |
| **Render Production (v1)** | Frontend SPA (Static Site) | `https://missiongastrocarehos-webapp.onrender.com` | `main` / `Dev` (`gastrocareWebapp`) | 🟢 **Live** | Original hero & UI; static-only (no cloud backend yet). |
| **Render Preview (v2)** | Frontend SPA (Static Site) | `https://missiongastrocarehos-webappv2.onrender.com` | `exp/hero-video-fullbleed` (`gastrocare-hero-a`) | 🟢 **Live** | Full-bleed hero video, Phosphor icons, unslop polish, split `ClinicalHorizonWave`, private admin slug `/mgc-clinic-desk`. |
| **Local Dev (Main)** | Frontend SPA (Vite) | `http://localhost:5173` | `feature/phase2-backend-supabase` (`gastrocareWebapp`) | 🟢 **Local** | Proxies `/api` → `http://localhost:5000`. |
| **Local Dev (Full-Bleed)** | Frontend SPA (Vite) | `http://localhost:5174` | `exp/hero-video-fullbleed` (`gastrocare-hero-a`) | 🟢 **Local** | Full-bleed video worktree; proxies `/api` → `http://localhost:5000`. |
| **Local Dev (Split Hero)** | Frontend SPA (Vite) | `http://localhost:5175` | `exp/hero-video-split` (`gastrocare-hero-b`) | 🟡 **Archive/Compare** | Split-screen hero comparison worktree. |
| **Backend API (`server/`)** | Node.js + Express + Prisma | `https://missiongastrocare-api.onrender.com` (`/api/v1`) | `exp/hero-video-fullbleed` (`server/`) | 🟢 **Live (Render)** | Render Web Service (Oregon, Free tier). Build: `npm install --include=dev && npm run build`. Powers `/auth/*`, `/appointments/*`, `/admin/*`, `/reviews`, `/careers/openings`. |
| **Database** | Supabase Managed PostgreSQL | Cloud TLS (via `server/.env`) | Migrations `0001`–`0003` | 🟢 **Live (Cloud)** | Seeded (`jitlap@gmail.com` SUPER_ADMIN, reviews, job openings) with RLS enabled. |

---

## 2. Why Admin Login (`/mgc-clinic-desk`) Fails on Render Right Now

- On Render, `missiongastrocarehos-webappv2.onrender.com` is a **Static Site** with no `VITE_API_BASE_URL` set and no deployed backend service.
- Requests to `/api/v1/auth/login` and `/api/v1/auth/me` hit the Static Site itself instead of Express, returning `200 OK` (empty/`0` bytes) or `404` HTML, which surfaces as `"Request failed with status 200"`.
- **What works on Render Static Site right now:** All public pages, full-bleed hero video, navigation, search modal (`⌘K`), WhatsApp deep-link flows, campus gallery, symptom checker, and static content.
- **What requires local backend (`localhost:5000`) or Phase 6 deployment:** Admin Portal (`/mgc-clinic-desk` / `/admin`), live DB slot availability, saving appointments/reviews to Supabase, and live job openings from DB.

---

## 3. Technical Specifications & Package Versions

### 3.1 Frontend (`package.json` — `gastrocare-webapp@0.1.0`)
| Package / Tool | Version | Purpose |
| :--- | :--- | :--- |
| `react` / `react-dom` | `^18.3.1` | Core UI runtime |
| `react-router-dom` | `^6.27.0` | Client-side SPA routing |
| `typescript` | `^5.6.3` | Strict TypeScript checking (`tsc`) |
| `vite` | `^5.4.10` | Dev server & production bundler |
| `tailwindcss` | `^3.4.14` | Utility-first styling |
| `framer-motion` | `^11.11.17` | UI & preloader motion |
| `@phosphor-icons/react` | `^2.1.10` | Primary icon set (`gastrocare-hero-a` & `gastrocareWebapp`) |
| `lucide-react` | `^0.454.0` | Legacy/fallback icons |
| `playwright` | `^1.63.0` | E2E browser testing |

- **Render Static Site Build Config:**
  - Build Command: `npm install && npm run build` (runs `tsc && vite build` + copies `dist/index.html` to `dist/404.html`)
  - Publish Directory: `dist`
  - SPA Rewrite: `/*` → `/index.html` (also mirrored in `public/_redirects`, `public/static.json`, `render.yaml`)

### 3.2 Backend (`server/package.json` — `gastrocare-server@1.0.0`)
| Package / Tool | Version | Purpose |
| :--- | :--- | :--- |
| `express` | `^4.21.2` | REST API server (`/api/v1`) |
| `@prisma/client` / `prisma` | `^5.22.0` | PostgreSQL ORM & migrations |
| `zod` | `^3.24.1` | Request & env schema validation |
| `jsonwebtoken` | `^9.0.2` | HttpOnly cookie JWT auth (`mgc_jwt`) |
| `bcryptjs` | `^2.4.3` | Password hashing (12 rounds) |
| `helmet` | `^8.0.0` | Security HTTP headers |
| `cors` | `^2.8.5` | Origin allowlist (`CORS_ORIGIN`) |
| `express-rate-limit` | `^7.5.0` | Route-level rate limiting |
| `tsx` / `typescript` | `^4.19.2` / `^5.7.2` | TypeScript runtime & compiler |

---

## 4. Environment Variables Reference

### 4.1 Frontend (Vite / Render Static Site)
| Variable | Local Default | Production (Phase 6) | Notes |
| :--- | :--- | :--- | :--- |
| `VITE_API_BASE_URL` | *(empty — uses Vite `/api` proxy)* | `https://missiongastrocare-api.onrender.com` | **No trailing slash, no `/api/v1`** (appended by `src/lib/api.ts`). |

### 4.2 Backend (`server/.env` / Render Web Service in Phase 6)
Defined in `server/src/config/env.ts`:
| Variable | Required in Prod | Default (Dev) | Purpose |
| :--- | :---: | :--- | :--- |
| `NODE_ENV` | Yes | `development` | Set to `production` on Render |
| `PORT` | No | `5000` | Render injects `PORT` automatically |
| `CORS_ORIGIN` | Yes | `http://localhost:5173` | Comma-separated frontend URLs (e.g. v1 + v2 Render URLs) |
| `TRUST_PROXY` | Recommended (`1`) | — | Required behind Render reverse proxy for rate-limiter client IP |
| `DATABASE_URL` | Yes | — | Supabase pooled connection string |
| `DIRECT_URL` | Yes | — | Supabase direct connection string (for Prisma migrations) |
| `JWT_SECRET` | Yes (≥16 chars) | — | Signing secret for `mgc_jwt` cookie |
| `JWT_EXPIRES_IN` | No | `2h` | Token lifetime (must include unit like `2h` or `7d`) |
| `LEAD_HMAC_SECRET` | Yes (≥16 chars) | — | HMAC secret for lead/booking integrity |
| `GEMINI_API_KEY` | Phase 5 | — | AI Clinical Triage (Phase 5) |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Phase 4 | — | Live OPD payments (Phase 4) |

---

## 5. Phase 6 Checklist (When Ready to Deploy Backend to Render)

1. Create a **Render Web Service** from the repo with **Root Directory** = `server`:
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
2. Add all required `server/.env` variables in Render (`NODE_ENV=production`, `TRUST_PROXY=1`, `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `LEAD_HMAC_SECRET`, `CORS_ORIGIN` including both Render frontend URLs).
3. **Cross-Origin Cookie & Proxy Readiness (Already Implemented):** `server/src/controllers/auth.controller.ts` already sets `sameSite: 'none', secure: true` in `production`, `server/src/app.ts` enables `trust proxy` (`1` hop) + CSRF origin guard against `CORS_ORIGIN`. (For custom domain cutover later, bind `missiongastrocare.com` + `api.missiongastrocare.com`.)
4. Set `VITE_API_BASE_URL` on the Render Static Site(s) to the live backend URL and redeploy with cache cleared.
5. Update this file with the live backend URL and deploy date.

---

## 6. Deployment Changelog

| Date | Version / Commit | Target | Summary |
| :--- | :--- | :--- | :--- |
| `2026-12-22` | `9e78d03` | Render v2 (`exp/hero-video-fullbleed`) | Initial v2 preview deploy (failed on missing `@phosphor-icons/react` in `package.json`). |
| `2026-12-22` | `3a65e57` | Render v2 (`exp/hero-video-fullbleed`) | Fixed `package.json` + `package-lock.json`; v2 Static Site built & went live. |
| `2026-12-22` | `ef770f2` | Render Backend (`missiongastrocare-api`) | Pinned `typescript ~5.7.2` + `--include=dev` build; backend live at `https://missiongastrocare-api.onrender.com`. |
