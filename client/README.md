# CareerUp â€“ Student Professional Networking, Jobs & Skill-Growth Platform

Built from the client documents (SRS, SDS, Traceability Matrix, Coding Standards, Features Overview):
React 19 + TypeScript, Tailwind CSS v4 and shadcn/ui components, React Router, Context API, jsPDF.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

Demo login: `anuj@careerup.dev` / `careerup123` (or register a new account).
Other seeded users (same password): riya@, devansh@, sneha@, aman@, priya@, karan@, meera@ `careerup.dev`.

## shadcn/ui components used

```bash
npx shadcn@latest add button card badge input textarea label field separator progress avatar \
  switch checkbox tabs dialog sheet select dropdown-menu table skeleton alert
```

The component files are already included in `src/components/ui`.

## Scope and how it maps to the SRS

All 23 screens and FR1â€“FR37, FR39â€“FR42 are implemented (FR38 Employer Dashboard is documented future scope).
Business rules are in `src/lib/rules.ts` (match %, skill gap, strength score, roadmap badges, points).
Rules enforced in `src/store/index.tsx`: only accepted connections can endorse (once per skill),
groups accept only the owner's connections, duplicate applications blocked, privacy modes
(only me / my college / everyone), saved-search alerts, private lists.

## Important: front-end only build

The SRS specifies Node/Express/MongoDB. This delivery is the complete React front end; the data layer
(`src/store`) persists to browser `localStorage` and stands in for the REST API, so the site runs with
no backend. Passwords are SHA-256 hashed client-side for the demo only and are NOT a replacement for
bcrypt + JWT (NFR2). To go to production, replace the store actions with Axios calls to the Express API
described in the SDS; the action names map one-to-one to the SDS endpoints.

Opportunity, course, event, hackathon and roadmap data is seeded manually (SRS assumption 2) in `src/data`.
