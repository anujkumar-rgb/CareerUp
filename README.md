# CareerUp Launchpad — Full-Stack MERN Student Career Platform

[![CareerUp CI](https://github.com/anujkumar-rgb/CareerUp/actions/workflows/ci.yml/badge.svg)](https://github.com/anujkumar-rgb/CareerUp/actions/workflows/ci.yml)
![Stack: MERN](https://img.shields.io/badge/Stack-MongoDB%20%7C%20Express%20%7C%20React%2019%20%7C%20Node.js-059669)
![License: Free & Open Source](https://img.shields.io/badge/Cost-100%25%20Free%20%26%20Open%20Source-0ea5e9)

> **Cloud Counselage Global Professional Internship (GPI) — Live Project: Full Stack Development**  
> **Problem Statement**: *Unavailability of a Professional Networking Platform for Higher Education Students for Continuous Professional Development.*

---

## Architecture Overview

```mermaid
flowchart LR
  U[Student Browser / PWA] -->|HTTPS + React 19 SPA| F[React + Vite + Tailwind v4 + Three.js]
  F -->|REST API + JWT + Google OAuth| E[Express 4 + SafeLine WAF + Zod]
  F <-->|WebSockets| S[Socket.IO Real-Time Sync]
  E --> M[(MongoDB / Mongoose)]
  E --> AI[CareerPilot AI Agent\nGemini + 9 MongoDB Tools]
  E --> CERT[Auto-Certification Engine\npanva/jose JWS-HS256 + QR]
  E --> DOCS[Interactive OpenAPI 3.0\n/api/docs]
```

---

## GPI Problem Statement Traceability Matrix

| Requirement | Implementation in CareerUp |
|---|---|
| **Single Page Application (SPA)** | React 19 + `react-router-dom` lazy-loaded routes + Express SPA fallback |
| **React Core Features** | JSX/TSX, Tailwind v4 styling, typed props, Context API (`StoreProvider`), Fragments, Router, Hooks (`useState`, `useEffect`, `useMemo`, `useRef`, `useCallback`, `useContext`) |
| **Login / Register** | `/login`, `/signup`, JWT + `bcryptjs`, Google OAuth 2.0, RFC 6238 TOTP 2FA, WebAuthn passkeys, brute-force lockout |
| **Search Bar & Title (Logo)** | Sticky top bar with branded `CareerUp Launchpad` logo, debounced global search (`/search`), and `Ctrl+K` Command Palette (`cmdk`) |
| **Profile Section** | Avatar & PDF resume uploads (`Multer`), Education, Experience, Skills + Three.js 3D Skill Graph, Projects, Privacy modes, PDF Resume Builder |
| **Create Groups with Connections** | Private **Connection Groups** (`/communities?tab=groups`, linked directly from `My Network`) restricted exclusively to accepted connections |
| **Lists in Personal Accounts** | Private **My Lists** (`/lists`) for both **People** (Mentors/Recruiters) and **Listings** (Jobs, Internships, Courses, Hackathons) |
| **Profile Endorsements** | Peer skill & project-stack endorsements enforced server-side for accepted connections only |
| **Jobs, Internships & Student Form** | 32 jobs, 22 internships, 40 companies, live ATS sync, **Student Application & Registration Detail Form**, and Kanban `Application Tracker` |
| **Continuous Learning** | 24 courses (72 verified YouTube videos, 120 modules), 9 Role Roadmaps, Skill Gap analyzer, server-graded Quizzes, Monaco Coding Sandbox, System Design Studio |
| **100% Free & Open-Source** | MIT/Apache/BSD dependencies only; CareerPilot AI works on Gemini free tier and falls back to a 100% free local MongoDB agent |

---

## Standout Engineering Features

- **Organization-Only Automatic QR & JWS Certificates (`/certificates`, `/verify/:id`)**: Students cannot self-mint or delete credentials. Completing a course, passing a server-graded quiz (≥80%), or finishing 100% of a roadmap automatically mints a `panva/jose` `JWS-HS256` signed certificate with a real scannable QR code and vector PDF/PNG export.
- **Interactive OpenAPI 3.0 Explorer (`/api/docs`, `/api/openapi.json`)**: Test live REST endpoints directly in the browser with no external tooling.
- **Installable Progressive Web App (PWA)**: Web App Manifest, Service Worker caching, and automatic Offline Mode banner.
- **SafeLine-Inspired Security Shield (`/security`)**: WAF middleware blocking SQLi, NoSQLi, XSS, Prototype Pollution, LFI, and scanner UAs, paired with `helmet`, `DOMPurify`, and `express-rate-limit`.
- **Automated CI Pipeline**: `.github/workflows/ci.yml` builds the TypeScript/Vite frontend and runs all **20 end-to-end MongoDB API checks** (`server/test/smoke.mjs`).

---

## Quick Start (Local Development)

```bash
# 1. Install & build the React frontend
cd client && npm install && npm run build

# 2. Install & start the Express + embedded MongoDB server (zero external DB setup needed)
cd ../server && npm install && npm run dev:memory
```

Open **`http://localhost:5000`** (Demo account: `anuj@careerup.dev` / `careerup123`)  
Interactive API Docs: **`http://localhost:5000/api/docs`**

---

## Free Cloud Deployment

- **Option A — Render.com (All-in-One, includes Socket.IO)**: Connect this repo on [render.com](https://render.com) using the included `render.yaml` and set `MONGODB_URI` (from MongoDB Atlas M0 Free Tier) + `JWT_SECRET`.
- **Option B — Vercel (Frontend + Serverless Express API)**: Connect this repo on [vercel.com](https://vercel.com) using the included `vercel.json` + `api/index.js` and set `MONGODB_URI` + `JWT_SECRET`.
