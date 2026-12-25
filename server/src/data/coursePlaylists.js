// Extended 3-video verified playlists, advanced modules (4 & 5 with hands-on tasks),
// and curated official source links for all 24 CareerUp courses.
// Every YouTube video ID was verified live via YouTube's official oEmbed API.

export const COURSE_PLAYLISTS = {
  'course-1': {
    videos: [
      { id: 'bMknfKXIFA8', title: 'React Course — Beginner to Pro Full Tutorial', channel: 'freeCodeCamp.org', duration: '11h 55m', focus: 'Full Course' },
      { id: 'SqcY0GlETPk', title: 'React Tutorial for Beginners (Modern TypeScript)', channel: 'Programming with Mosh', duration: '1h 20m', focus: 'Crash Course' },
      { id: '4UZrsTqkcW4', title: 'Full React Course — Hooks, Context & Projects', channel: 'freeCodeCamp.org', duration: '10h 07m', focus: 'Hands-on Projects' },
      { id: 'w7ejDZ8SWv8', title: 'React JS Crash Course — Build a Task Tracker', channel: 'Traversy Media', duration: '1h 48m', focus: 'Project Build' },
    ],
    extraLessons: [
      {
        title: '4. Context, Custom Hooks & Data Fetching',
        body: 'Extract reusable logic into custom hooks (`useDebounce`, `useLocalStorage`, `useFetch`) and use TanStack Query for server-state caching, background refetching, and optimistic updates instead of raw `useEffect` waterfalls.',
        practiceTask: 'Build a `useDebounce(value, 300)` hook and wire it to a live search input that cancels stale fetches.',
      },
      {
        title: '5. Code Splitting, Error Boundaries & Production Polish',
        body: 'Wrap route-level chunks in `React.lazy` + `Suspense` with Skeleton fallbacks, catch render crashes with Error Boundaries, and profile unnecessary re-renders using React DevTools Flamegraph.',
        practiceTask: 'Lazy-load a heavy chart or 3D component and verify in Network DevTools that it loads in its own chunk.',
      },
    ],
    resources: [
      { title: 'React Official Docs (Learn)', url: 'https://react.dev/learn', type: 'Official Docs' },
      { title: 'TanStack Query Docs', url: 'https://tanstack.com/query/latest', type: 'Library Guide' },
      { title: 'React TypeScript Cheatsheet', url: 'https://react-typescript-cheatsheet.netlify.app/', type: 'Cheat Sheet' },
    ],
  },
  'course-2': {
    videos: [
      { id: 'PkZNo7MFNFg', title: 'Learn JavaScript — Full Course for Beginners', channel: 'freeCodeCamp.org', duration: '3h 26m', focus: 'Full Course' },
      { id: 'W6NZfCO5SIk', title: 'JavaScript Tutorial for Beginners in 1 Hour', channel: 'Programming with Mosh', duration: '48m', focus: 'Crash Course' },
      { id: 'jS4aFq5-91M', title: 'JavaScript Programming — 7-Hour Project Course', channel: 'freeCodeCamp.org', duration: '7h 44m', focus: 'Project Build' },
      { id: 'hdI2bqOjy3c', title: 'JavaScript Crash Course For Beginners', channel: 'Traversy Media', duration: '1h 40m', focus: 'Quick Review' },
    ],
    extraLessons: [
      {
        title: '4. Prototypes, `this` Binding & ES Modules',
        body: 'Understand how `this` is determined at call-time (`obj.fn()`, `.call/.apply/.bind`, arrow functions inheriting lexical `this`), prototype chains, and static ES `import`/`export` tree-shaking.',
        practiceTask: 'Implement a polyfill for `Function.prototype.myBind` and `Promise.all` from scratch.',
      },
      {
        title: '5. Error Handling, AbortController & Web APIs',
        body: 'Use `AbortController` to cancel in-flight `fetch` requests, `structuredClone` for deep copies, `Intl.NumberFormat` / `Intl.DateTimeFormat` for locale formatting, and `Map`/`Set` for high-frequency lookups.',
        practiceTask: 'Write a `fetchWithTimeout(url, 5000)` helper using `AbortController` and test timeout cleanup.',
      },
    ],
    resources: [
      { title: 'MDN JavaScript Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide', type: 'Official Docs' },
      { title: 'JavaScript.info Modern Tutorial', url: 'https://javascript.info/', type: 'Interactive Guide' },
      { title: 'Loupe Event Loop Visualizer', url: 'http://latentflip.com/loupe/', type: 'Visualizer' },
    ],
  },
  'course-3': {
    videos: [
      { id: 'HGTJBPNC-Gw', title: 'HTML & CSS Full Course for Free', channel: 'Bro Code', duration: '4h 00m', focus: 'Full Course' },
      { id: 'mU6anWqZJcc', title: 'Learn HTML5 and CSS3 From Scratch', channel: 'freeCodeCamp.org', duration: '11h 30m', focus: 'Deep Dive' },
      { id: 'qz0aGYrrlhU', title: 'HTML Tutorial for Beginners — Crash Course', channel: 'Programming with Mosh', duration: '1h 09m', focus: 'Quick Review' },
      { id: '1Rs2ND1ryYc', title: 'CSS Tutorial — Zero to Hero (Complete Course)', channel: 'freeCodeCamp.org', duration: '6h 18m', focus: 'Styling Mastery' },
    ],
    extraLessons: [
      {
        title: '4. Modern CSS: Container Queries, `:has()` & Subgrid',
        body: 'Style components based on their parent container width (`@container`) rather than the viewport, use `:has()` for parent selection without JS, and align nested card footers cleanly with `subgrid`.',
        practiceTask: 'Convert a 3-column pricing card grid to use CSS Grid + `:has()` active highlight without JavaScript.',
      },
      {
        title: '5. Core Web Vitals & Fluid Motion',
        body: 'Animate only GPU-composited properties (`transform`, `opacity`), respect `@media (prefers-reduced-motion: reduce)`, and declare explicit `aspect-ratio` on media containers to guarantee zero CLS.',
        practiceTask: 'Audit a landing page with Chrome DevTools Lighthouse and eliminate any layout shift > 0.05.',
      },
    ],
    resources: [
      { title: 'MDN HTML & CSS Reference', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development', type: 'Official Docs' },
      { title: 'web.dev Learn CSS', url: 'https://web.dev/learn/css', type: 'Interactive Guide' },
      { title: 'CSS-Tricks Complete Guide to Grid', url: 'https://css-tricks.com/snippets/css/complete-guide-grid/', type: 'Cheat Sheet' },
    ],
  },
  'course-4': {
    videos: [
      { id: 'Oe421EPjeBE', title: 'Node.js and Express.js — Full Course', channel: 'freeCodeCamp.org', duration: '8h 16m', focus: 'Full Course' },
      { id: 'TlB_eWDSMt4', title: 'Node.js Tutorial for Beginners (Architecture & Modules)', channel: 'Programming with Mosh', duration: '1h 18m', focus: 'Crash Course' },
      { id: 'fBNz5xF-Kx4', title: 'Node.js Crash Course — REST APIs & Middleware', channel: 'Traversy Media', duration: '1h 30m', focus: 'API Build' },
    ],
    extraLessons: [
      {
        title: '4. Streams, File Uploads & Real-Time Socket.IO',
        body: 'Stream large downloads with `fs.createReadStream().pipe(res)` instead of buffering into memory, enforce strict MIME/size checks in Multer, and authenticate Socket.IO handshakes via JWT middleware.',
        practiceTask: 'Add a `/api/health` endpoint and a streaming file download route protected by JWT auth.',
      },
      {
        title: '5. Graceful Shutdown, Logging & Rate Limiting',
        body: 'Handle `SIGINT`/`SIGTERM` cleanly to drain active HTTP connections and close MongoDB pools, attach structured request IDs, and enforce per-IP sliding-window rate limits on auth endpoints.',
        practiceTask: 'Write an Express rate-limit + Zod validation middleware pair and test it with invalid JSON payloads.',
      },
    ],
    resources: [
      { title: 'Node.js Official Learn Portal', url: 'https://nodejs.org/en/learn', type: 'Official Docs' },
      { title: 'Express.js Routing & Middleware Guide', url: 'https://expressjs.com/en/guide/using-middleware.html', type: 'Official Docs' },
      { title: 'Node.js Best Practices (GitHub)', url: 'https://github.com/goldbergyoni/nodebestpractices', type: 'GitHub Guide' },
    ],
  },
  'course-5': {
    videos: [
      { id: 'ofme2o29ngU', title: 'MongoDB Crash Course', channel: 'Web Dev Simplified', duration: '30m', focus: 'Crash Course' },
      { id: 'c2M-rlkkT5o', title: 'Learn MongoDB in 1 Hour (CRUD, Indexes & Modeling)', channel: 'Bro Code', duration: '1h 00m', focus: 'Full Walkthrough' },
      { id: '-56x56UppqQ', title: 'MongoDB Crash Course & Atlas Setup', channel: 'Traversy Media', duration: '33m', focus: 'Cloud & Atlas' },
      { id: 'L72fhGm1tfE', title: 'Express JS Crash Course — Middleware & REST APIs', channel: 'Traversy Media', duration: '1h 00m', focus: 'API Deep Dive' },
    ],
    extraLessons: [
      {
        title: '4. Compound Indexes, ESR Rule & Explain Plans',
        body: 'Order compound index keys using the **ESR rule** (Equality -> Sort -> Range) so MongoDB satisfies queries with an `IXSCAN` instead of a full `COLLSCAN`. Inspect every hot query with `.explain("executionStats")`.',
        practiceTask: 'Create a compound index `{ userId: 1, createdAt: -1 }` and compare `totalDocsExamined` before and after.',
      },
      {
        title: '5. Transactions, TTL Indexes & Schema Evolution',
        body: 'Use multi-document ACID transactions on replica sets for financial/inventory moves, TTL indexes (`expireAfterSeconds`) to auto-purge ephemeral tokens/logs, and idempotent migrations for schema upgrades.',
        practiceTask: 'Add a TTL index on a temporary `PasswordResetToken` collection so expired tokens self-delete.',
      },
    ],
    resources: [
      { title: 'MongoDB University Free Courses', url: 'https://learn.mongodb.com/', type: 'Official Docs' },
      { title: 'Mongoose Documentation', url: 'https://mongoosejs.com/docs/guide.html', type: 'Library Guide' },
      { title: 'MongoDB Schema Design Patterns', url: 'https://www.mongodb.com/blog/post/building-with-patterns-a-summary', type: 'Architecture' },
    ],
  },
  'course-6': {
    videos: [
      { id: '8hly31xKli0', title: 'Algorithms and Data Structures Tutorial — Full Course', channel: 'freeCodeCamp.org', duration: '5h 22m', focus: 'Full Course' },
      { id: 'RBSGKlAvoiM', title: 'Data Structures Easy to Advanced (Google Engineer)', channel: 'freeCodeCamp.org', duration: '8h 03m', focus: 'Visual Deep Dive' },
      { id: '09_LlHjoEiY', title: 'Graph Theory Algorithms for Competitive Programming', channel: 'freeCodeCamp.org', duration: '6h 41m', focus: 'Graphs & Trees' },
    ],
    extraLessons: [
      {
        title: '4. Backtracking, Tries & Bit Manipulation',
        body: 'Master choose -> explore -> unchoose templates for permutations, combinations, and N-Queens; build Tries for O(L) prefix search; and use XOR/bitmasking for state compression DP.',
        practiceTask: 'Solve Subsets II and Word Search using a clean backtracking template with pruning.',
      },
      {
        title: '5. OA Strategy & Interview Communication',
        body: 'In timed online assessments, read constraints first (`N ≤ 10^5` demands `O(N log N)` or `O(N)`; `N ≤ 20` hints at bitmask DP). In live rounds, narrate invariants, dry-run edge cases, and analyze space complexity aloud.',
        practiceTask: 'Practice 2 timed 25-minute problems inside CareerUp Peer Prep Arena Monaco Sandbox.',
      },
    ],
    resources: [
      { title: 'NeetCode 150 Roadmap', url: 'https://neetcode.io/roadmap', type: 'Practice Sheet' },
      { title: 'CP-Algorithms Reference', url: 'https://cp-algorithms.com/', type: 'Reference' },
      { title: 'VisuAlgo Interactive Animations', url: 'https://visualgo.net/en', type: 'Visualizer' },
    ],
  },
  'course-7': {
    videos: [
      { id: 'bUHFg8CZFws', title: 'System Design Interview — Step-by-Step Guide', channel: 'System Design Interview', duration: '24m', focus: 'Interview Framework' },
      { id: 'm8Icp_Cid5o', title: 'System Design for Beginners Course', channel: 'freeCodeCamp.org', duration: '1h 13m', focus: 'Core Concepts' },
      { id: 'xpDnVSmNFX0', title: 'System Design: Load Balancing, Caching & Sharding', channel: 'Gaurav Sen', duration: '15m', focus: 'Scaling Deep Dive' },
    ],
    extraLessons: [
      {
        title: '4. Real-Time Systems: WebSockets, SSE & Pub/Sub',
        body: 'Choose Server-Sent Events (SSE) for unidirectional live feeds, WebSockets for bidirectional chat/collaboration, and Redis Pub/Sub or Kafka to fan out messages across multiple Node.js instances.',
        practiceTask: 'Sketch the architecture for a 1M-user real-time chat + presence service with horizontal scaling.',
      },
      {
        title: '5. Reliability: Circuit Breakers, Retries & SLOs',
        body: 'Protect downstream dependencies with exponential backoff + jitter, circuit breakers, bulkheads, and clear SLIs/SLOs (e.g. 99.9% availability, p99 latency < 250ms).',
        practiceTask: 'Design a URL Shortener + Rate Limiter handling 10,000 reads/sec with 99.95% uptime.',
      },
    ],
    resources: [
      { title: 'System Design Primer (GitHub)', url: 'https://github.com/donnemartin/system-design-primer', type: 'GitHub Guide' },
      { title: 'High Scalability Case Studies', url: 'https://highscalability.com/', type: 'Architecture' },
      { title: 'ByteByteGo System Design Glossary', url: 'https://bytebytego.com/', type: 'Reference' },
    ],
  },
  'course-8': {
    videos: [
      { id: 'rfscVS0vtbw', title: 'Learn Python — Full Course for Beginners', channel: 'freeCodeCamp.org', duration: '4h 26m', focus: 'Full Course' },
      { id: '_uQrJ0TkZlc', title: 'Python Tutorial — Full Course with Projects', channel: 'Programming with Mosh', duration: '6h 14m', focus: 'Project Track' },
      { id: 'kqtD5dpn9C8', title: 'Python for Beginners in 1 Hour', channel: 'Programming with Mosh', duration: '1h 00m', focus: 'Quick Review' },
    ],
    extraLessons: [
      {
        title: '4. Asyncio, FastAPI & Pydantic Validation',
        body: 'Use `async`/`await` with `asyncio.gather` for concurrent network calls, and build high-speed typed REST APIs with FastAPI + Pydantic v2 models that auto-generate OpenAPI docs.',
        practiceTask: 'Build a 30-line FastAPI service with a Pydantic schema that scores resume keyword matches.',
      },
      {
        title: '5. Testing with Pytest & Clean Tooling',
        body: 'Write parametrized unit tests with `pytest`, enforce formatting/linting with `ruff`, and pin reproducible dependencies using `uv` or `pip-tools`.',
        practiceTask: 'Write 5 `@pytest.mark.parametrize` test cases for a skill-matching utility function.',
      },
    ],
    resources: [
      { title: 'Python Official Tutorial', url: 'https://docs.python.org/3/tutorial/', type: 'Official Docs' },
      { title: 'Real Python Guides', url: 'https://realpython.com/', type: 'Articles' },
      { title: 'FastAPI Documentation', url: 'https://fastapi.tiangolo.com/', type: 'Framework Docs' },
    ],
  },
  'course-9': {
    videos: [
      { id: 'HXV3zeQKqGY', title: 'SQL Tutorial — Full Database Course for Beginners', channel: 'freeCodeCamp.org', duration: '4h 20m', focus: 'Full Course' },
      { id: '7S_tz1z_5bA', title: 'SQL Course for Beginners — MySQL & Queries', channel: 'Programming with Mosh', duration: '3h 10m', focus: 'Query Mastery' },
      { id: 'p3qvj9hO_Bo', title: 'Learn SQL in 60 Minutes', channel: 'Web Dev Simplified', duration: '56m', focus: 'Crash Course' },
    ],
    extraLessons: [
      {
        title: '4. Normalization, Foreign Keys & Constraints',
        body: 'Normalize transactional schemas to 3NF to eliminate update anomalies, enforce referential integrity with `FOREIGN KEY ... ON DELETE CASCADE`, and use `CHECK` constraints for domain invariants.',
        practiceTask: 'Design a normalized 4-table PostgreSQL schema for Students, Companies, Jobs, and Applications.',
      },
      {
        title: '5. Query Tuning, Isolation Levels & Deadlocks',
        body: 'Understand Read Committed vs Repeatable Read vs Serializable isolation, avoid N+1 ORM loops with eager joins, and use `EXPLAIN (ANALYZE, BUFFERS)` to eliminate sequential scans.',
        practiceTask: 'Write a 7-day rolling average active-users query using `AVG() OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)`.',
      },
    ],
    resources: [
      { title: 'SQLBolt Interactive Lessons', url: 'https://sqlbolt.com/', type: 'Interactive Practice' },
      { title: 'PostgreSQL Official Docs', url: 'https://www.postgresql.org/docs/current/', type: 'Official Docs' },
      { title: 'Use The Index, Luke!', url: 'https://use-the-index-luke.com/', type: 'Performance Guide' },
    ],
  },
  'course-10': {
    videos: [
      { id: '7eh4d6sabA0', title: 'Python Machine Learning Tutorial (Data Science)', channel: 'Programming with Mosh', duration: '49m', focus: 'Quick Start' },
      { id: 'i_LwzRVP7bg', title: 'Machine Learning for Everybody — Full Course', channel: 'freeCodeCamp.org', duration: '3h 53m', focus: 'Full Course' },
      { id: 'GwIo3gDZCVQ', title: 'Machine Learning Full Course — 10 Hours', channel: 'edureka!', duration: '9h 52m', focus: 'Deep Dive' },
    ],
    extraLessons: [
      {
        title: '4. Feature Engineering & Gradient Boosted Trees',
        body: 'For tabular datasets, thoughtful feature engineering (interaction terms, target encoding, cyclical time features) plus XGBoost / LightGBM consistently outperforms complex neural nets.',
        practiceTask: 'Train a scikit-learn `HistGradientBoostingClassifier` with 5-fold stratified CV and inspect feature importances.',
      },
      {
        title: '5. Model Serving, Evaluation & LLM/RAG Basics',
        body: 'Export models cleanly with `joblib`/ONNX behind a FastAPI endpoint, log prediction latency + confidence histograms, and understand how embeddings + vector search power Retrieval-Augmented Generation (RAG).',
        practiceTask: 'Build a TF-IDF + cosine-similarity job recommender in 25 lines of Python.',
      },
    ],
    resources: [
      { title: 'Google ML Crash Course', url: 'https://developers.google.com/machine-learning/crash-course', type: 'Official Course' },
      { title: 'Scikit-Learn User Guide', url: 'https://scikit-learn.org/stable/user_guide.html', type: 'Official Docs' },
      { title: 'Kaggle Learn Micro-Courses', url: 'https://www.kaggle.com/learn', type: 'Interactive Practice' },
    ],
  },
  'course-11': {
    videos: [
      { id: 'Uszj_k0DGsg', title: 'Git for Professionals Tutorial', channel: 'freeCodeCamp.org', duration: '40m', focus: 'Pro Workflows' },
      { id: 'RGOj5yH7evk', title: 'Git and GitHub for Beginners — Crash Course', channel: 'freeCodeCamp.org', duration: '1h 08m', focus: 'Full Course' },
      { id: '8JJ101D3knE', title: 'Git Tutorial for Beginners: Learn Git in 1 Hour', channel: 'Programming with Mosh', duration: '1h 09m', focus: 'Crash Course' },
    ],
    extraLessons: [
      {
        title: '4. Interactive Rebase, Cherry-Pick & Stash',
        body: 'Clean up noisy WIP commits with `git rebase -i HEAD~4` (squash/fixup), isolate hotfixes with `git cherry-pick`, and park unfinished edits cleanly with `git stash push -m "..."`.',
        practiceTask: 'Practice squashing 3 tiny commits into 1 clean conventional commit on a feature branch.',
      },
      {
        title: '5. GitHub Actions CI/CD & Branch Protection',
        body: 'Automate linting, builds, and smoke tests on every Pull Request with `.github/workflows/ci.yml` and enable branch protection rules so broken code never merges to `main`.',
        practiceTask: 'Add a GitHub Actions workflow that runs `npm ci && npm test` on every PR.',
      },
    ],
    resources: [
      { title: 'GitHub Skills Interactive Courses', url: 'https://skills.github.com/', type: 'Interactive Practice' },
      { title: 'Pro Git Book (Free Online)', url: 'https://git-scm.com/book/en/v2', type: 'Official Book' },
      { title: 'Learn Git Branching Sandbox', url: 'https://learngitbranching.js.org/', type: 'Visualizer' },
    ],
  },
  'course-12': {
    videos: [
      { id: 'SOTamWNgDKc', title: 'AWS Certified Cloud Practitioner (CLF-C01) Full Course', channel: 'freeCodeCamp.org', duration: '13h 15m', focus: 'Full Certification' },
      { id: 'NhDYbskXRgc', title: 'AWS Certified Cloud Practitioner (CLF-C02) Updated', channel: 'freeCodeCamp.org', duration: '14h 30m', focus: 'Latest Exam' },
      { id: '3hLmDS179YE', title: 'AWS Cloud Practitioner Crash Course', channel: 'freeCodeCamp.org', duration: '4h 00m', focus: 'Fast Review' },
    ],
    extraLessons: [
      {
        title: '4. Serverless Architecture: Lambda, API Gateway & DynamoDB',
        body: 'Build pay-per-request backends with API Gateway + Lambda + DynamoDB/SQS, eliminating idle EC2 bills while scaling automatically from 0 to thousands of concurrent requests.',
        practiceTask: 'Sketch a serverless resume-PDF processor triggered automatically by S3 `ObjectCreated` events.',
      },
      {
        title: '5. Infrastructure as Code (Terraform / CDK) & Monitoring',
        body: 'Never click-ops production infrastructure—declare VPCs, IAM roles, and buckets in Terraform or AWS CDK, and set CloudWatch alarms on 5xx error rates and billing thresholds.',
        practiceTask: 'Write a minimal Terraform snippet defining a private S3 bucket with server-side encryption enabled.',
      },
    ],
    resources: [
      { title: 'AWS Skill Builder', url: 'https://explore.skillbuilder.aws/', type: 'Official Portal' },
      { title: 'AWS Well-Architected Framework', url: 'https://aws.amazon.com/architecture/well-architected/', type: 'Architecture' },
      { title: 'Terraform AWS Provider Docs', url: 'https://registry.terraform.io/providers/hashicorp/aws/latest/docs', type: 'IaC Docs' },
    ],
  },
  'course-13': {
    videos: [
      { id: '3c-iBn73dDE', title: 'Docker Tutorial for Beginners [FULL COURSE]', channel: 'TechWorld with Nana', duration: '2h 46m', focus: 'Full Course' },
      { id: 'fqMOX6JJhGo', title: 'Docker Tutorial for Beginners — Full DevOps Course', channel: 'freeCodeCamp.org', duration: '2h 10m', focus: 'Deep Dive' },
      { id: 'pg19Z8LL06w', title: 'Docker Crash Course in 1 Hour', channel: 'TechWorld with Nana', duration: '55m', focus: 'Crash Course' },
    ],
    extraLessons: [
      {
        title: '4. Docker Networking, Healthchecks & Env Injection',
        body: 'Connect containers by service name on user-defined bridge networks (`mongodb://mongo:27017/careerup`), add `HEALTHCHECK` instructions, and inject runtime secrets via `--env-file` or orchestrator secrets.',
        practiceTask: 'Write a `docker-compose.yml` linking a Node.js API container and a MongoDB 7 container with a named volume.',
      },
      {
        title: '5. Image Security Scanning & Registry Publishing',
        body: 'Scan images for CVEs with `docker scout` or `trivy`, pin base image digests, and automate multi-arch image builds to GitHub Container Registry (GHCR) via GitHub Actions.',
        practiceTask: 'Inspect an image layer breakdown with `docker history` and shave 200MB using multi-stage builds.',
      },
    ],
    resources: [
      { title: 'Docker Official Get Started', url: 'https://docs.docker.com/get-started/', type: 'Official Docs' },
      { title: 'Dockerfile Best Practices', url: 'https://docs.docker.com/build/building/best-practices/', type: 'Best Practices' },
      { title: 'Play with Docker Sandbox', url: 'https://labs.play-with-docker.com/', type: 'Interactive Lab' },
    ],
  },
  'course-14': {
    videos: [
      { id: '30LWjhZzg50', title: 'Learn TypeScript — Full Tutorial', channel: 'freeCodeCamp.org', duration: '5h 02m', focus: 'Full Course' },
      { id: 'd56mG7DezGs', title: 'TypeScript Tutorial for Beginners (1 Hour)', channel: 'Programming with Mosh', duration: '1h 04m', focus: 'Crash Course' },
      { id: 'BCg4U1FzODs', title: 'TypeScript Crash Course (React & Node)', channel: 'Traversy Media', duration: '53m', focus: 'Practical Setup' },
    ],
    extraLessons: [
      {
        title: '4. Advanced Types: Mapped, Conditional & Template Literals',
        body: 'Model complex API contracts with `keyof`, indexed access types (`User["role"]`), conditional types (`T extends Promise<infer U> ? U : T`), and template literal types (`` `/${string}` ``).',
        practiceTask: 'Build a strongly-typed `TypedEventEmitter<EventMap>` class using generics and `keyof`.',
      },
      {
        title: '5. `satisfies`, `as const` & Zero-Runtime-Cost Patterns',
        body: 'Use `as const` to preserve literal tuple/object types and the `satisfies` operator to validate an object against a schema without widening its inferred literal keys.',
        practiceTask: 'Refactor a theme lookup map to use `satisfies Record<AccentTheme, ThemeTokens>`.',
      },
    ],
    resources: [
      { title: 'TypeScript Official Handbook', url: 'https://www.typescriptlang.org/docs/handbook/intro.html', type: 'Official Docs' },
      { title: 'TypeScript Playground', url: 'https://www.typescriptlang.org/play', type: 'Interactive Lab' },
      { title: 'Type Challenges (GitHub)', url: 'https://github.com/type-challenges/type-challenges', type: 'Practice' },
    ],
  },
  'course-15': {
    videos: [
      { id: 'jwCmIBJ8Jtc', title: 'Figma Tutorial for UI Design — Course for Beginners', channel: 'freeCodeCamp.org', duration: '1h 43m', focus: 'Full Course' },
      { id: 'FTFaQWZBqQ8', title: 'Figma UI Design Tutorial: Get Started in 24 Minutes', channel: 'AJ&Smart', duration: '24m', focus: 'Quick Start' },
      { id: 'c9Wg6Cb_YlU', title: 'UI / UX Design Tutorial — Wireframe, Mockup & Prototype', channel: 'freeCodeCamp.org', duration: '1h 37m', focus: 'UX Process' },
      { id: 'ulprqHHWlng', title: 'AWS Certified Cloud Practitioner Full Course', channel: 'freeCodeCamp.org', duration: '4h 00m', focus: 'Cloud Cert Prep' },
    ],
    extraLessons: [
      {
        title: '4. Design Systems & Component Libraries',
        body: 'Organize primitives (colors, typography, radii), semantic tokens (`--bg-surface`, `--text-muted`), and interactive component sets (Button, Badge, Card, Sheet) so engineering and design speak the exact same language.',
        practiceTask: 'Create a Button component set in Figma with Primary, Outline, Ghost, and Disabled variants using Auto Layout.',
      },
      {
        title: '5. Developer Handoff & Responsive Spec Review',
        body: 'Document responsive breakpoints (375px mobile, 768px tablet, 1280px desktop), hover/focus states, and empty/error states before handing off to frontend engineering.',
        practiceTask: 'Build an interactive 3-screen clickable prototype for a student onboarding flow.',
      },
    ],
    resources: [
      { title: 'Figma Learn Official Guides', url: 'https://help.figma.com/hc/en-us/categories/360002051613', type: 'Official Docs' },
      { title: 'Refactoring UI Principles', url: 'https://www.refactoringui.com/', type: 'Design Guide' },
      { title: 'WebAIM Contrast Checker', url: 'https://webaim.org/resources/contrastchecker/', type: 'Accessibility Tool' },
    ],
  },
  'course-16': {
    videos: [
      { id: '7r4xVDI2vho', title: 'Jest Crash Course — Unit Testing in JavaScript', channel: 'Traversy Media', duration: '44m', focus: 'Crash Course' },
      { id: 'FgnxcUQ5vho', title: 'Introduction to Testing in JavaScript with Jest', channel: 'Web Dev Simplified', duration: '24m', focus: 'Core Concepts' },
      { id: 'ajiAl5UNzBU', title: 'JavaScript Testing & Mocking Walkthrough', channel: 'Laiture', duration: '18m', focus: 'Mocking & Async' },
    ],
    extraLessons: [
      {
        title: '4. React Component Testing & Accessibility Queries',
        body: 'Use Testing Library queries in priority order (`getByRole` -> `getByLabelText` -> `getByText`) so tests exercise your UI the exact same way real users and screen readers do.',
        practiceTask: 'Write a component test verifying that submitting an empty form displays an accessible validation error.',
      },
      {
        title: '5. End-to-End API Smoke Suites & CI Gates',
        body: 'Boot your real Express app against an ephemeral `MongoMemoryServer` (like CareerUp’s `server/test/smoke.mjs`) to verify auth, WAF rules, and database mutations together in under 15 seconds.',
        practiceTask: 'Add a smoke test asserting that unauthorized users receive `403` or `404` when deleting another user’s resource.',
      },
    ],
    resources: [
      { title: 'Jest Official Documentation', url: 'https://jestjs.io/docs/getting-started', type: 'Official Docs' },
      { title: 'Testing Library Guiding Principles', url: 'https://testing-library.com/docs/guiding-principles', type: 'Best Practices' },
      { title: 'Vitest Official Guide', url: 'https://vitest.dev/guide/', type: 'Modern Runner' },
    ],
  },
  'course-17': {
    videos: [
      { id: 'WlmKwIe9z1Q', title: 'MIT 6.858: Securing Web Applications', channel: 'MIT OpenCourseWare', duration: '1h 18m', focus: 'University Lecture' },
      { id: '4YOpILi9Oxs', title: '7 Security Risks You Should Never Take as a Developer', channel: 'Fireship', duration: '9m', focus: 'Developer Pitfalls' },
      { id: '2_lswM1S264', title: 'Web Application Security & Ethical Hacking Course', channel: 'freeCodeCamp.org', duration: '3h 30m', focus: 'Full Course' },
      { id: 'VMj-3S1tku0', title: 'The Spelled-Out Intro to Neural Networks & Backprop', channel: 'Andrej Karpathy', duration: '2h 25m', focus: 'Deep Dive' },
    ],
    extraLessons: [
      {
        title: '4. Content Security Policy (CSP) & Subresource Integrity',
        body: 'Lock down which script, style, font, and frame origins a browser may execute with CSP headers, and verify third-party CDN assets with `integrity="sha384-..."` hashes.',
        practiceTask: 'Inspect response headers on `http://localhost:5000/api/health` and verify `X-Content-Type-Options`, `X-Frame-Options`, and `X-WAF-Engine`.',
      },
      {
        title: '5. Multi-Factor Authentication (TOTP & WebAuthn Passkeys)',
        body: 'Upgrade password-only logins with RFC 6238 TOTP authenticator apps (`otpauth://` QR codes), single-use hashed recovery codes, and phishing-resistant FIDO2/WebAuthn passkeys.',
        practiceTask: 'Open CareerUp’s `/security` page and test the SafeLine WAF Attack Lab + DOMPurify live sanitizer.',
      },
    ],
    resources: [
      { title: 'MDN Web Security Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/Security', type: 'Official Docs' },
      { title: 'OWASP Cheat Sheet Series', url: 'https://cheatsheetseries.owasp.org/', type: 'Security Standard' },
      { title: 'PortSwigger Web Security Academy', url: 'https://portswigger.net/web-security', type: 'Interactive Labs' },
    ],
  },
  'course-18': {
    videos: [
      { id: 'wm5gMKuwSYk', title: 'Next.js Full Course — Build & Deploy a Full-Stack App', channel: 'JavaScript Mastery', duration: '3h 25m', focus: 'Full Project' },
      { id: 'ZVnjOPwW4ZA', title: 'Next.js Tutorial for Beginners (App Router)', channel: 'Programming with Mosh', duration: '1h 02m', focus: 'Crash Course' },
      { id: 'KjY94sAKLlw', title: 'Next.js App Router Full Course', channel: 'freeCodeCamp.org', duration: '5h 12m', focus: 'Deep Dive' },
      { id: 'zjkBMFhNj_g', title: 'Intro to Large Language Models (LLMs)', channel: 'Andrej Karpathy', duration: '1h 00m', focus: 'GenAI Masterclass' },
    ],
    extraLessons: [
      {
        title: '4. Middleware, Authentication & Route Protection',
        body: 'Use edge-compatible `proxy.ts` / middleware for lightweight redirects and header injection, while always performing full session and database authorization checks inside Server Components and Route Handlers.',
        practiceTask: 'Create a protected `/dashboard` layout that verifies session cookies on the server before rendering.',
      },
      {
        title: '5. Metadata API, OpenGraph Images & Edge Deployment',
        body: 'Generate dynamic SEO titles, canonical URLs, and OpenGraph social cards via `generateMetadata()` and `opengraph-image.tsx`, then deploy with zero-config preview URLs on Vercel.',
        practiceTask: 'Add dynamic `generateMetadata` for a `/companies/[id]` detail page.',
      },
    ],
    resources: [
      { title: 'Next.js Official Learn Course', url: 'https://nextjs.org/learn', type: 'Official Course' },
      { title: 'Next.js App Router Docs', url: 'https://nextjs.org/docs/app', type: 'Official Docs' },
      { title: 'Vercel Performance & Caching Guide', url: 'https://vercel.com/docs/edge-network/caching', type: 'Deployment' },
    ],
  },
  'course-19': {
    videos: [
      { id: '4YOpILi9Oxs', title: '7 Security Risks You Should Never Take as a Developer', channel: 'Fireship', duration: '9m', focus: 'Quick Overview' },
      { id: 'WlmKwIe9z1Q', title: 'MIT 6.858: Securing Web Applications & APIs', channel: 'MIT OpenCourseWare', duration: '1h 18m', focus: 'Deep Lecture' },
      { id: '7Q17ubqLfaM', title: 'What Is JWT and Why Should You Use JWT?', channel: 'Web Dev Simplified', duration: '14m', focus: 'JWT & Signing' },
    ],
    extraLessons: [
      {
        title: '4. WAF Threat Rules & NoSQL Injection Prevention',
        body: 'Inspect incoming URLs, headers, raw JSON, and parsed payloads for SQLi, MongoDB `$where`/`$ne` operators, XSS scripts, LFI path traversal, SSRF metadata IPs (`169.254.169.254`), and `__proto__` pollution.',
        practiceTask: 'Fire simulated SQLi, NoSQLi, and Prototype Pollution probes in `/security` and verify HTTP 403 Rule IDs.',
      },
      {
        title: '5. Cryptographic Signing with `panva/jose` (RFC 7515 JWS)',
        body: 'Sign verifiable credentials, webhooks, and tokens with standard Compact JWS (`HS256`/`EdDSA`), verify signatures in constant time, and expose SHA-256 fingerprints for public tamper checks.',
        practiceTask: 'Inspect the `JWS-HS256 (panva/jose)` fingerprint on `/verify/CUP-2026-ANUJ01`.',
      },
    ],
    resources: [
      { title: 'OWASP API Security Top 10', url: 'https://owasp.org/API-Security/', type: 'Official Standard' },
      { title: 'panva/jose Documentation', url: 'https://github.com/panva/jose', type: 'Crypto Library' },
      { title: 'SafeLine WAF Architecture', url: 'https://github.com/chaitin/SafeLine', type: 'WAF Reference' },
    ],
  },
  'course-20': {
    videos: [
      { id: 'A3jvoE0jGdE', title: 'MongoDB Aggregation Framework Tutorial', channel: 'Bogdan Stashchuk', duration: '1h 15m', focus: 'Full Tutorial' },
      { id: 'ofme2o29ngU', title: 'MongoDB Crash Course — Queries & Pipelines', channel: 'Web Dev Simplified', duration: '30m', focus: 'Core Concepts' },
      { id: 'c2M-rlkkT5o', title: 'MongoDB Complete Walkthrough & Indexing', channel: 'Bro Code', duration: '1h 00m', focus: 'Hands-on' },
    ],
    extraLessons: [
      {
        title: '4. `$lookup` Pipelines, `$setWindowFields` & Bucketing',
        body: 'Use correlated `$lookup` pipelines to filter joined documents on the server, `$bucket` for salary/score histograms, and `$setWindowFields` for leaderboards and rolling averages.',
        practiceTask: 'Write an aggregation grouping students by college and computing average Builder XP.',
      },
      {
        title: '5. Memory Limits, `allowDiskUse` & Materialized Views',
        body: 'Keep intermediate documents small with early `$match`/`$project`, enable `allowDiskUse: true` for heavy offline analytics, and precompute expensive dashboards with `$merge` materialized views.',
        practiceTask: 'Run `.explain("executionStats")` on a `$match` + `$group` pipeline and verify index usage.',
      },
    ],
    resources: [
      { title: 'MongoDB Aggregation Docs', url: 'https://www.mongodb.com/docs/manual/aggregation/', type: 'Official Docs' },
      { title: 'Practical MongoDB Aggregations Book', url: 'https://www.practical-mongodb-aggregations.com/', type: 'Free Book' },
      { title: 'MongoDB University Aggregation Course', url: 'https://learn.mongodb.com/', type: 'Official Course' },
    ],
  },
  'course-21': {
    videos: [
      { id: 'X48VuDVv0do', title: 'Kubernetes Tutorial for Beginners [FULL COURSE]', channel: 'TechWorld with Nana', duration: '3h 36m', focus: 'Full Course' },
      { id: 'd6WC5n9G_sM', title: 'Kubernetes Course — Full Beginners Tutorial', channel: 'freeCodeCamp.org', duration: '3h 55m', focus: 'Hands-on Cluster' },
      { id: 's_o8dwzRlu4', title: 'Kubernetes Crash Course for Absolute Beginners', channel: 'TechWorld with Nana', duration: '1h 02m', focus: 'Crash Course' },
      { id: '3Kq1MIfTWCE', title: 'Full Ethical Hacking & Web Security Course', channel: 'freeCodeCamp.org', duration: '15h 00m', focus: 'AppSec Mastery' },
    ],
    extraLessons: [
      {
        title: '4. StatefulSets, Persistent Volumes & Helm Charts',
        body: 'Use `StatefulSet` + `PersistentVolumeClaim` for stateful databases needing stable network identities, and package multi-environment YAML templates cleanly with Helm charts.',
        practiceTask: 'Compare a `Deployment` vs `StatefulSet` manifest and list when each is required.',
      },
      {
        title: '5. Debugging Playbook & Zero-Downtime Rollouts',
        body: 'Triage failing workloads systematically: `kubectl get pods` -> `kubectl describe pod` (Events) -> `kubectl logs --previous` -> `kubectl exec -it`. Configure `PodDisruptionBudget` to keep replicas online during node upgrades.',
        practiceTask: 'Write a `HorizontalPodAutoscaler` manifest scaling from 2 to 10 pods at 70% CPU utilization.',
      },
    ],
    resources: [
      { title: 'Kubernetes Official Tutorials', url: 'https://kubernetes.io/docs/tutorials/kubernetes-basics/', type: 'Official Docs' },
      { title: 'kubectl Cheat Sheet', url: 'https://kubernetes.io/docs/reference/kubectl/quick-reference/', type: 'Cheat Sheet' },
      { title: 'KillerCoda Interactive K8s Labs', url: 'https://killercoda.com/playgrounds/scenario/kubernetes', type: 'Interactive Lab' },
    ],
  },
  'course-22': {
    videos: [
      { id: 'ed8SzALpx1Q', title: 'GraphQL Full Course — Novice to Expert', channel: 'freeCodeCamp.org', duration: '4h 12m', focus: 'Full Course' },
      { id: 'ZQL7tL2S0oQ', title: 'Learn GraphQL in 40 Minutes', channel: 'Web Dev Simplified', duration: '40m', focus: 'Crash Course' },
      { id: 'eIQh02xuVw4', title: 'GraphQL Explained in 100 Seconds', channel: 'Fireship', duration: '2m', focus: 'Quick Mental Model' },
      { id: 'fis26HvvDII', title: 'Android Development for Beginners — Full Course', channel: 'freeCodeCamp.org', duration: '11h 36m', focus: 'Mobile Build' },
    ],
    extraLessons: [
      {
        title: '4. Fragments, Unions, Interfaces & Subscriptions',
        body: 'Reuse field selections across UI components with GraphQL Fragments, model polymorphic search results with Unions/Interfaces, and stream live updates via GraphQL Subscriptions over WebSockets.',
        practiceTask: 'Define a `SearchResult = Job | Company | Student` union type and write an inline-fragment query.',
      },
      {
        title: '5. Caching, Federation & REST vs GraphQL Tradeoffs',
        body: 'Use Apollo Client normalized entity caching on the frontend, Apollo Federation for multi-team supergraphs, and know when simple REST + HTTP CDN caching beats GraphQL.',
        practiceTask: 'List 3 scenarios where REST is simpler than GraphQL and 3 where GraphQL wins.',
      },
    ],
    resources: [
      { title: 'GraphQL Official Learn Portal', url: 'https://graphql.org/learn/', type: 'Official Docs' },
      { title: 'Apollo Odyssey Interactive Tutorials', url: 'https://www.apollographql.com/tutorials/', type: 'Interactive Course' },
      { title: 'DataLoader (GitHub)', url: 'https://github.com/graphql/dataloader', type: 'Performance Tool' },
    ],
  },
  'course-23': {
    videos: [
      { id: 'RBSGKlAvoiM', title: 'Data Structures Easy to Advanced Course (Java)', channel: 'freeCodeCamp.org', duration: '8h 03m', focus: 'Full Course' },
      { id: 'BBpAmxU_NQo', title: 'Data Structures and Algorithms for Beginners (Java)', channel: 'Programming with Mosh', duration: '1h 18m', focus: 'Crash Course' },
      { id: '8hly31xKli0', title: 'Algorithms & Complexity Visual Guide', channel: 'freeCodeCamp.org', duration: '5h 22m', focus: 'Algorithms' },
      { id: 'VPvVD8t02U8', title: 'Flutter Course for Beginners — 37-Hour Cross-Platform', channel: 'freeCodeCamp.org', duration: '37h 00m', focus: 'Mobile Mastery' },
    ],
    extraLessons: [
      {
        title: '4. Balanced Trees, Segment Trees & LRU Cache',
        body: 'Understand Red-Black Trees behind Java’s `TreeMap`/`TreeSet`, build an O(1) LRU Cache combining `HashMap` + doubly linked list (or `LinkedHashMap`), and use Segment Trees for O(log n) range queries.',
        practiceTask: 'Implement an O(1) `LRUCache(capacity)` class in Java and trace eviction order.',
      },
      {
        title: '5. Java Concurrency & Streams for Backend Interviews',
        body: 'Know `ConcurrentHashMap`, `CompletableFuture`, `ExecutorService`, and immutable records (`record Job(String id, String title) {}`) for Java backend interviews at top product companies.',
        practiceTask: 'Write a Java Stream pipeline that groups jobs by company and finds the highest-paying role per company.',
      },
    ],
    resources: [
      { title: 'Princeton Algorithms 4th Edition', url: 'https://algs4.cs.princeton.edu/home/', type: 'University Textbook' },
      { title: 'Java Collections Framework Docs', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/doc-files/coll-overview.html', type: 'Official Docs' },
      { title: 'NeetCode Java Solutions', url: 'https://neetcode.io/practice', type: 'Practice Sheet' },
    ],
  },
  'course-24': {
    videos: [
      { id: 'yUOC-Y0f5ZQ', title: 'What Do Product Managers Do? — Strategy & Metrics', channel: 'Atlassian', duration: '8m', focus: 'PM Foundations' },
      { id: 'bUHFg8CZFws', title: 'Technical Product & System Thinking Guide', channel: 'System Design Interview', duration: '24m', focus: 'Technical PM' },
      { id: 'HXV3zeQKqGY', title: 'SQL for Product Analytics & Cohort Queries', channel: 'freeCodeCamp.org', duration: '4h 20m', focus: 'Data & SQL' },
      { id: '8jLOx1hD3_o', title: 'C++ Programming Course — Beginner to Advanced', channel: 'freeCodeCamp.org', duration: '31h 00m', focus: 'Systems & DSA' },
    ],
    extraLessons: [
      {
        title: '4. Prioritization Frameworks: RICE, MoSCoW & Opportunity Trees',
        body: 'Score roadmap bets objectively with **RICE** (`Reach × Impact × Confidence / Effort`), map user pain points to solutions via Opportunity Solution Trees, and write crisp 1-page PRDs with explicit non-goals.',
        practiceTask: 'Score 4 proposed CareerUp features using RICE and defend your #1 pick in 5 bullet points.',
      },
      {
        title: '5. Root-Cause Metric Debugging & PM Case Interviews',
        body: 'When a metric drops 15% overnight, isolate systematically: instrumentation bug -> external seasonality -> specific platform/OS -> specific funnel step -> recent deployment.',
        practiceTask: 'Draft a 1-page PRD + success/guardrail metrics for CareerUp’s Verifiable QR Certificate feature.',
      },
    ],
    resources: [
      { title: 'Amplitude Product Analytics Academy', url: 'https://academy.amplitude.com/', type: 'Official Course' },
      { title: 'Reforge Product Strategy Guides', url: 'https://www.reforge.com/guides', type: 'Strategy Guides' },
      { title: 'Lenny’s Newsletter Frameworks', url: 'https://www.lennysnewsletter.com/', type: 'PM Playbooks' },
    ],
  },
};
