# CareerUp â€” Student Career Launchpad (MERN + Three.js + Gemini AI + Enterprise Security)

**CareerUp** is a full-stack **MERN** (MongoDB, Express, React 19, TypeScript, Node.js) student career launchpad designed around proof of work rather than vanity feeds.

## Key Features
- **Command Center & 3D Technical Visuals**: Interactive Three.js WebGL `CyberMeshCanvas` and `SkillGraph3D` (`UnrealBloomPass` + camera fly-to), Recharts analytics, XP/Streak HUD, and Emerald / Violet / Coral themes.
- **CareerPilot AI Student Agent (`/agent` + Floating Copilot)**: Hybrid tool-calling career agent with 9 real MongoDB read/write tools (skill gap, live jobs, company playbooks, resume audit, 7-day study plans, sprint logging, tracker saving) + live **Google Gemini 4 Hydrogen** (`@google/genai`) synthesis with fast failover.
- **Verifiable Certificates & Real Scannable QR Codes (`/certificates` & `/verify/:id`)**: Generate official certificates for any required career field with print-ready vector PDF & HD PNG downloads, real scannable QR codes (Live Verification URL + Same-Wi-Fi Mobile LAN + Offline Student Details), and **RFC 7515 Compact JWS (`panva/jose`)** cryptographic signatures verified publicly at `/verify/:id`.
- **40+ Real Companies & Live Greenhouse ATS Sync (`/companies`)**: Real company logos, fresher CTC/stipend guides, and live Greenhouse ATS job/internship sync (`POST /api/companies/sync-live`).
- **Ship Launchpad, Peer Prep Arena & Placement Playbooks**: Project launches with boosts/reviews, 1-on-1 mock interviews, resume roasts, embedded **Monaco VS Code Live Coding Sandbox**, and company interview playbooks.
- **Interactive Learning Hub & Roadmaps (`/learning` & `/roadmap`)**: 24 verified embedded YouTube video lessons (freeCodeCamp, MIT OpenCourseWare, TechWorld with Nana, Fireship, etc.) paired with structured written topic study notes, key interview takeaways, and copyable code examples.
- **Google OAuth 2.0 + Enterprise Security Shield (`/login`, `/signup`, `/security`)**: Sign in with Google (`google-auth-library` + Google Identity Services) alongside [SECURITY.md](./SECURITY.md) â€” powered by GitHub's highest-starred security & verification ecosystem (`OWASP`, `authelia/authelia`, `chaitin/SafeLine`, `cure53/DOMPurify`, `helmetjs/helmet`, `panva/jose`, `leizongmin/js-xss`).

## Quick Start

```bash
# 1. Install dependencies
cd server && npm install
cd ../client && npm install

# 2. Build the React frontend
npm run build

# 3. Configure optional Gemini AI & Google OAuth keys in server/.env (copy from server/.env.example)
# GEMINI_API_KEY=your-key
# GEMINI_MODEL=gemini-4-hydrogen
# GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com

# 4. Run full stack (zero-install embedded persistent MongoDB)
cd ../server && npm run dev:memory

# 5. Run automated end-to-end API & security smoke tests
npm test
```

Open `http://localhost:5000` (demo login: `anuj@careerup.dev` / `careerup123`).
