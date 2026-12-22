// Verified YouTube video lessons + structured study notes, interview takeaways & code examples for all 24 CareerUp courses.
// Every videoId was verified live via YouTube's official oEmbed API.

export const COURSE_CONTENT = {
  'course-1': {
    videoId: 'bMknfKXIFA8',
    videoAuthor: 'freeCodeCamp.org',
    summary: 'Master modern React 19 architecture: declarative components, unidirectional data flow, hooks (useState, useEffect, useMemo, useRef), Context API, and scalable UI state patterns.',
    lessons: [
      {
        title: '1. Component Tree, JSX & Props',
        body: 'React renders UI as a pure function of state and props. Keep components small and composable, pass read-only props downward, and always supply stable unique `key` props when rendering lists so React reconciliation reuses DOM nodes efficiently.',
      },
      {
        title: '2. Hooks & Effect Lifecycle',
        body: 'Use `useState` for local state and `useEffect` strictly to synchronize with external systems (network APIs, timers, WebSockets, DOM listeners). Always return a cleanup function from `useEffect` to cancel subscriptions and avoid memory leaks or stale race conditions.',
      },
      {
        title: '3. Performance & Derived State',
        body: 'Avoid duplicating state that can be derived during render. Lift shared state to the lowest common ancestor, memoize expensive calculations with `useMemo`, and split heavy routes with `React.lazy` and `Suspense`.',
      },
    ],
    keyTakeaways: [
      'Props are immutable inputs; state owns changing data within a component.',
      'Never mutate state arrays/objects in placeâ€”create new references so React detects changes.',
      'Return cleanup callbacks from `useEffect` whenever attaching listeners or timers.',
      'Prefer deriving computed values during render over syncing state inside effects.',
    ],
    codeExample: `import { useEffect, useState } from 'react';

export function JobSearch({ query }: { query: string }) {
  const [jobs, setJobs] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch(\`/api/jobs?q=\${encodeURIComponent(query)}\`)
      .then((r) => r.json())
      .then((data) => { if (!cancelled) setJobs(data); });
    return () => { cancelled = true; };
  }, [query]);

  return <ul>{jobs.map((j) => <li key={j}>{j}</li>)}</ul>;
}`,
  },
  'course-2': {
    videoId: 'PkZNo7MFNFg',
    videoAuthor: 'freeCodeCamp.org',
    summary: 'Build rock-solid JavaScript mastery: lexical scope, closures, prototypes, the Event Loop (microtasks vs macrotasks), Promises, async/await, and modern ES2025 idioms.',
    lessons: [
      {
        title: '1. Execution Context, Scope & Closures',
        body: 'JavaScript uses lexical scopingâ€”functions remember the environment where they were defined even after the outer function finishes executing. Closures power encapsulation, memoization, currying, and React hooks.',
      },
      {
        title: '2. The Event Loop, Promises & Async/Await',
        body: 'JS executes synchronously on a single call stack while asynchronous I/O is handled by Web APIs / libuv. Promise callbacks (`.then`, `await`) run in the microtask queue BEFORE macrotasks (`setTimeout`), ensuring deterministic async scheduling.',
      },
      {
        title: '3. Immutability & Functional Array Methods',
        body: 'Prefer `const` by default and transform collections cleanly with `map`, `filter`, `reduce`, `some`, and `Object.entries`. Always use strict equality (`===`) to avoid implicit type coercion bugs.',
      },
    ],
    keyTakeaways: [
      'Microtasks (Promises) always drain before the next macrotask (`setTimeout`).',
      'Use `Promise.all` to run independent async operations concurrently instead of sequentially.',
      '`let` and `const` are block-scoped; `var` is function-scoped and hoisted with `undefined`.',
      'Closures retain references to outer lexical variablesâ€”watch out for accidental memory retention.',
    ],
    codeExample: `function createRateLimiter(limit: number) {
  let count = 0; // closed-over private state
  return () => {
    if (count >= limit) return false;
    count += 1;
    return true;
  };
}

const [profile, jobs] = await Promise.all([
  fetch('/api/me').then((r) => r.json()),
  fetch('/api/jobs').then((r) => r.json()),
]);`,
  },
  'course-3': {
    videoId: 'HGTJBPNC-Gw',
    videoAuthor: 'Bro Code',
    summary: 'Design accessible, responsive layouts with semantic HTML5 landmarks, CSS Flexbox, CSS Grid, fluid typography, custom properties, and mobile-first breakpoints.',
    lessons: [
      {
        title: '1. Semantic HTML5 & Accessibility (a11y)',
        body: 'Use semantic landmarks (`<header>`, `<nav>`, `<main>`, `<article>`, `<section>`, `<footer>`) and native controls (`<button>`, `<label>`, `<dialog>`). Semantic markup gives keyboard navigation, screen-reader support, and SEO for free.',
      },
      {
        title: '2. Box Model, Flexbox & CSS Grid',
        body: 'Always set `box-sizing: border-box` so padding and borders never blow up element widths. Use Flexbox for 1D alignment (navbars, pill bars, card footers) and CSS Grid (`grid-template-columns: repeat(auto-fit, minmax(260px, 1fr))`) for 2D responsive layouts.',
      },
      {
        title: '3. Design Tokens & Responsive Design',
        body: 'Centralize colors, spacing, and radii with CSS custom properties (`--primary`, `--radius`) to make dark mode and accent theming instantaneous without duplicating stylesheets.',
      },
    ],
    keyTakeaways: [
      'Flexbox excels at 1-dimensional rows/columns; CSS Grid excels at 2-dimensional page layouts.',
      'Use `rem` for typography and spacing so user browser font-size preferences scale cleanly.',
      'Every interactive icon button needs an `aria-label` and visible `:focus-visible` ring.',
      'Prefer CSS `gap` over fragile margins between flex/grid siblings.',
    ],
    codeExample: `.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.25rem;
}

.card {
  border-radius: 0.75rem;
  border: 1px solid var(--border);
  padding: 1.25rem;
}`,
  },
  'course-4': {
    videoId: 'Oe421EPjeBE',
    videoAuthor: 'freeCodeCamp.org',
    summary: 'Build fast, resilient REST APIs with Node.js and Express: non-blocking I/O, middleware pipelines, Zod request validation, JWT authentication, and centralized error handling.',
    lessons: [
      {
        title: '1. Node.js Non-Blocking Architecture',
        body: 'Node.js uses V8 plus libuv to handle thousands of concurrent I/O requests on a single event loop. Never block the event loop with synchronous crypto/file calls or heavy CPU loopsâ€”offload CPU work or use async APIs.',
      },
      {
        title: '2. Express Middleware & Router Modularity',
        body: 'Structure routes by domain (`core`, `network`, `career`, `launchpad`). Chain middleware cleanly: security headers -> CORS -> body parser -> WAF -> rate limiter -> auth guard -> Zod validator -> async controller -> centralized error handler.',
      },
      {
        title: '3. HTTP Semantics & Production Hardening',
        body: 'Return precise status codes (`201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, `423 Locked`, `429 Too Many Requests`) and never expose raw stack traces in production.',
      },
    ],
    keyTakeaways: [
      'Wrap async route handlers so rejected Promises automatically reach Express error middleware.',
      'Validate every incoming body/query with Zod before touching the database.',
      'Keep JWT secrets in environment variables and set explicit expiration windows.',
      'Set payload size limits (`express.json({ limit: "8mb" })`) to defend against memory DoS.',
    ],
    codeExample: `import express from 'express';
const router = express.Router();

router.post('/sprints', requireAuth, validate(logSprintSchema), async (req, res, next) => {
  try {
    const sprint = await SprintLog.create({ userId: req.me._id, ...req.body });
    res.status(201).json({ ok: true, sprint });
  } catch (err) {
    next(err);
  }
});`,
  },
  'course-5': {
    videoId: 'ofme2o29ngU',
    videoAuthor: 'Web Dev Simplified',
    summary: 'Learn document data modeling in MongoDB and Mongoose: embedding vs referencing, compound indexes, lean queries, atomic updates, and avoiding NoSQL operator injection.',
    lessons: [
      {
        title: '1. Document Modeling: Embed vs Reference',
        body: 'Embed tightly coupled, bounded sub-documents that are always read together (e.g. education entries, comments under a launch). Reference unbounded or independently queried collections (`Applications`, `Messages`, `Certificates`) with indexed foreign keys.',
      },
      {
        title: '2. Indexes & Query Performance',
        body: 'Add indexes on frequent filter and sort fields (`userId`, `email`, `createdAt`). Use `.lean()` on read-only Mongoose queries to return plain JS objects up to 3â€“5x faster with lower memory overhead.',
      },
      {
        title: '3. Atomic Operators & Safety',
        body: 'Use atomic update operators (`$set`, `$addToSet`, `$pull`, `$inc`) instead of read-modify-write loops to prevent race conditions. Strip keys starting with `$` from user input to block NoSQL injection.',
      },
    ],
    keyTakeaways: [
      'Data accessed together should be stored together unless the array can grow unboundedly.',
      'Always use `.lean()` and `.select()` projections to avoid fetching large or sensitive fields.',
      '`$addToSet` prevents duplicates atomically without race conditions.',
      'Unique indexes (`email: { unique: true }`) enforce invariants at the database engine level.',
    ],
    codeExample: `// Fast indexed read with lean() + projection
const openRoles = await Job.find({ category: 'Engineering' })
  .select('title company location skills live')
  .sort({ live: -1 })
  .limit(20)
  .lean();

// Atomic idempotent badge grant
await UserBadges.updateOne({ _id: userId }, { $addToSet: { names: 'React Quiz Pass' } }, { upsert: true });`,
  },
  'course-6': {
    videoId: '8hly31xKli0',
    videoAuthor: 'freeCodeCamp.org',
    summary: 'Crack technical coding interviews with core Data Structures & Algorithms: Big-O complexity, arrays, hash maps, sliding windows, trees, graphs, heaps, and dynamic programming.',
    lessons: [
      {
        title: '1. Big-O Analysis & Core Linear Patterns',
        body: 'Always quantify time and space complexity before coding. Master two-pointers, sliding window (O(n) subarray/substring problems), prefix sums, and monotonic stacksâ€”they cover over 40% of campus OA problems.',
      },
      {
        title: '2. Trees, Graphs & Shortest Paths',
        body: 'Use BFS (queue) for unweighted shortest paths and level-order traversals, DFS (recursion/stack) for connected components and cycle detection, topological sort for DAG scheduling, and Dijkstra (min-heap) for weighted graphs.',
      },
      {
        title: '3. Dynamic Programming & Greedy Intuition',
        body: 'Identify overlapping subproblems and optimal substructure. Start with top-down memoization (`dp[state]`), then convert to bottom-up tabulation to optimize space complexity.',
      },
    ],
    keyTakeaways: [
      'Hash maps trade O(n) extra memory to drop nested O(nÂ²) lookups down to O(n).',
      'Sliding window expands right to satisfy a constraint, then shrinks left to optimize.',
      'Binary search applies not just to sorted arrays, but to any monotonic answer space.',
      'Explain brute-force first in interviews, identify the bottleneck, then optimize cleanly.',
    ],
    codeExample: `// Longest substring without repeating characters â€” O(n) sliding window
int lengthOfLongestSubstring(const string& s) {
  unordered_map<char, int> lastSeen;
  int left = 0, best = 0;
  for (int right = 0; right < (int)s.size(); ++right) {
    if (lastSeen.count(s[right]) && lastSeen[s[right]] >= left)
      left = lastSeen[s[right]] + 1;
    lastSeen[s[right]] = right;
    best = max(best, right - left + 1);
  }
  return best;
}`,
  },
  'course-7': {
    videoId: 'bUHFg8CZFws',
    videoAuthor: 'System Design Interview',
    summary: 'Architect scalable distributed systems: load balancing, caching strategies, database sharding & replication, message queues, CDNs, rate limiting, and back-of-the-envelope capacity planning.',
    lessons: [
      {
        title: '1. Structured 4-Step System Design Framework',
        body: 'Clarify functional and non-functional requirements (latency, consistency vs availability, scale), estimate QPS and storage, sketch the high-level architecture (Clients -> CDN -> Load Balancer -> Stateless Services -> Cache/DB), then deep-dive bottlenecks.',
      },
      {
        title: '2. Caching, Replication & Sharding',
        body: 'Place Redis in front of read-heavy databases using cache-aside with TTLs and invalidation on writes. Scale reads with read replicas; scale writes via horizontal sharding with consistent hashing to minimize rebalancing.',
      },
      {
        title: '3. Async Queues, Rate Limiting & Resilience',
        body: 'Decouple slow tasks (emails, notifications, video transcoding, ATS syncs) using durable message queues (Kafka/SQS/BullMQ). Protect edge APIs with sliding-window or token-bucket rate limiters and circuit breakers.',
      },
    ],
    keyTakeaways: [
      'Keep application servers stateless so horizontal autoscaling behind a load balancer is trivial.',
      'Use idempotency keys on payment and write endpoints so retries never duplicate transactions.',
      'Understand CAP / PACELC tradeoffs: strong consistency vs low-latency availability.',
      'Always design observability (metrics, structured logs, distributed traces) from day one.',
    ],
    codeExample: `// Cache-aside pattern with Redis + MongoDB fallback
async function getCompanyHub(companyId) {
  const cached = await redis.get(\`company:\${companyId}\`);
  if (cached) return JSON.parse(cached);
  const doc = await Company.findById(companyId).lean();
  if (doc) await redis.set(\`company:\${companyId}\`, JSON.stringify(doc), 'EX', 300);
  return doc;
}`,
  },
  'course-8': {
    videoId: 'rfscVS0vtbw',
    videoAuthor: 'freeCodeCamp.org',
    summary: 'Go from Python fundamentals to production scripting and backend/ML readiness: data structures, list comprehensions, generators, type hints, virtual environments, and standard library tools.',
    lessons: [
      {
        title: '1. Pythonic Data Structures & Comprehensions',
        body: 'Master lists, tuples (immutable keys), sets (O(1) membership), and dicts (`collections.defaultdict`, `Counter`). Use list/dict comprehensions and generator expressions to keep transformations concise and memory-efficient.',
      },
      {
        title: '2. Functions, Decorators & Type Hints',
        body: 'Write clean modular functions with type annotations (`def rank_jobs(skills: list[str]) -> float:`), dataclasses for structured records, and context managers (`with open(...)`) for deterministic resource cleanup.',
      },
      {
        title: '3. Packaging, Virtual Environments & APIs',
        body: 'Always isolate project dependencies with `venv` or `uv`, pin versions in `pyproject.toml`/`requirements.txt`, and use `httpx` or `FastAPI` for clean async backend services.',
      },
    ],
    keyTakeaways: [
      'Dict and set lookups average O(1); checking `x in my_list` is O(n).',
      'Generators (`yield`) stream huge datasets lazily without loading everything into RAM.',
      'Never use mutable default arguments (`def f(items=[])`)â€”default to `None` instead.',
      'Use `Counter` and `heapq` from the standard library to solve interview problems cleanly.',
    ],
    codeExample: `from collections import Counter

def top_missing_skills(job_listings: list[list[str]], my_skills: set[str]) -> list[tuple[str, int]]:
    missing = Counter(
        skill for skills in job_listings for skill in skills if skill not in my_skills
    )
    return missing.most_common(5)`,
  },
  'course-9': {
    videoId: 'HXV3zeQKqGY',
    videoAuthor: 'freeCodeCamp.org',
    summary: 'Master relational databases and analytical SQL: JOINs, GROUP BY aggregations, Common Table Expressions (CTEs), Window Functions (`RANK`, `ROW_NUMBER`, `LAG`), and query execution plans.',
    lessons: [
      {
        title: '1. Relational Joins & Filtering',
        body: 'Understand the exact difference between `INNER JOIN` (matching rows only) and `LEFT JOIN` (keeps all left rows with NULLs for unmatched right rows). Filter joined right-table rows in `ON` vs `WHERE` carefully so you do not accidentally turn a `LEFT JOIN` into an `INNER JOIN`.',
      },
      {
        title: '2. Aggregations, HAVING & CTEs',
        body: '`WHERE` filters raw rows before grouping; `HAVING` filters grouped aggregates after `GROUP BY`. Break complex nested queries into readable Common Table Expressions (`WITH ranked AS (...)`).',
      },
      {
        title: '3. Window Functions & Indexing',
        body: 'Window functions (`ROW_NUMBER()`, `DENSE_RANK()`, `SUM() OVER (PARTITION BY ... ORDER BY ...)`) compute per-group rankings and running totals without collapsing rows. Inspect slow queries with `EXPLAIN ANALYZE`.',
      },
    ],
    keyTakeaways: [
      'Use `DENSE_RANK()` over `ROW_NUMBER()` when ties should share the same rank (e.g. 2nd highest salary).',
      'Composite indexes follow the leftmost-prefix ruleâ€”order columns by equality filters first, then ranges.',
      'Avoid `SELECT *` in production queries to enable covering indexes and smaller network payloads.',
      'Transactions (`BEGIN` / `COMMIT` / `ROLLBACK`) enforce ACID guarantees across multi-table updates.',
    ],
    codeExample: `WITH ranked_roles AS (
  SELECT company, title, ctc_lpa,
         DENSE_RANK() OVER (PARTITION BY company ORDER BY ctc_lpa DESC) AS rnk
  FROM openings
  WHERE active = TRUE
)
SELECT company, title, ctc_lpa
FROM ranked_roles
WHERE rnk <= 2;`,
  },
  'course-10': {
    videoId: '7eh4d6sabA0',
    videoAuthor: 'Programming with Mosh',
    summary: 'Understand core Machine Learning workflows end-to-end: feature engineering, bias-variance tradeoff, cross-validation, classification/regression models, evaluation metrics, and preventing data leakage.',
    lessons: [
      {
        title: '1. Supervised Learning & Data Splitting',
        body: 'Always split data into train, validation, and untouched test sets BEFORE fitting scalers, encoders, or imputersâ€”fitting preprocessing on the full dataset causes data leakage and inflated validation scores.',
      },
      {
        title: '2. Bias-Variance Tradeoff & Regularization',
        body: 'High bias means underfitting (model too simple); high variance means overfitting (memorizes training noise). Combat overfitting with more data, L1/L2 regularization, dropout, tree depth limits, and k-fold cross-validation.',
      },
      {
        title: '3. Choosing the Right Evaluation Metric',
        body: 'Accuracy misleads on imbalanced datasets (e.g. 99% non-fraud). Use Precision when false positives are costly, Recall when false negatives are costly, and F1 / PR-AUC to balance both.',
      },
    ],
    keyTakeaways: [
      'Always wrap preprocessing + model inside a scikit-learn `Pipeline` to eliminate data leakage.',
      'For time-series data, split chronologicallyâ€”never shuffle future data into training folds.',
      'Start with a simple interpretable baseline (Logistic Regression / Random Forest) before deep learning.',
      'Track feature distributions in production to catch data drift early.',
    ],
    codeExample: `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import cross_val_score

pipe = make_pipeline(StandardScaler(), RandomForestClassifier(n_estimators=200, max_depth=8, random_state=42))
f1_scores = cross_val_score(pipe, X_train, y_train, cv=5, scoring="f1")
print(f"Mean CV F1: {f1_scores.mean():.3f}")`,
  },
  'course-11': {
    videoId: 'Uszj_k0DGsg',
    videoAuthor: 'freeCodeCamp.org',
    summary: 'Collaborate like a senior engineer with Git & GitHub: branching strategies, atomic commits, rebasing vs merging, resolving conflicts cleanly, pull requests, and protecting secrets with `.gitignore`.',
    lessons: [
      {
        title: '1. Commits, Branches & Clean History',
        body: 'Git stores snapshots as a DAG of commits. Work on focused feature branches (`feat/google-oauth`), write conventional commit messages (`feat:`, `fix:`, `chore:`), and keep each pull request small and reviewable.',
      },
      {
        title: '2. Merge vs Rebase & Conflict Resolution',
        body: 'Use `git rebase main` on private feature branches to replay commits cleanly onto the latest `main`, and never rewrite history on shared public branches. Inspect diffs with `git diff --staged` before committing.',
      },
      {
        title: '3. Recovery Tools & Secret Hygiene',
        body: 'Use `git reflog` to rescue lost commits, `git bisect` to pinpoint regression commits in O(log n) steps, and always exclude `.env` and API keys via `.gitignore` before your very first commit.',
      },
    ],
    keyTakeaways: [
      'Never commit `.env`, API keys, `node_modules/`, or build artifacts to Git.',
      '`git fetch` updates remote tracking refs safely; `git pull` fetches and merges/rebases.',
      'Use `git revert` on shared branches instead of `git reset --hard` + force push.',
      'Small, atomic commits make code reviews and rollbacks painless.',
    ],
    codeExample: `git checkout -b feat/qr-certificates
git status
git add server/src client/src
git commit -m "feat: add verifiable QR certificates with JWS signing"
git push -u origin feat/qr-certificates`,
  },
  'course-12': {
    videoId: 'SOTamWNgDKc',
    videoAuthor: 'freeCodeCamp.org',
    summary: 'Learn AWS Cloud foundations and Linux operations: IAM least privilege, VPC networking, EC2, S3, RDS, CloudFront CDN, serverless Lambda, and the Well-Architected Framework.',
    lessons: [
      {
        title: '1. IAM Least Privilege & Shared Responsibility',
        body: 'AWS secures the physical infrastructure (Security OF the Cloud); you secure your IAM policies, data encryption, OS patches, and firewall rules (Security IN the Cloud). Never use the root account for daily workâ€”enable MFA and use scoped IAM roles.',
      },
      {
        title: '2. Core Compute, Storage & Networking',
        body: 'Use S3 for durable object storage + static assets behind CloudFront CDN, EC2/ECS/Fargate for containerized workloads, Lambda for event-driven serverless functions, and VPC private subnets + Security Groups to isolate databases.',
      },
      {
        title: '3. High Availability & Cost Optimization',
        body: 'Deploy across multiple Availability Zones (Multi-AZ) with Application Load Balancers and Auto Scaling Groups. Monitor spend with AWS Budgets and right-size instances early.',
      },
    ],
    keyTakeaways: [
      'Security Groups are stateful virtual firewalls; NACLs are stateless subnet-level rules.',
      'Prefer IAM Instance Roles / OIDC federation over hardcoded long-lived AWS access keys.',
      'Use S3 lifecycle rules and CloudFront caching to slash bandwidth and storage costs.',
      'Design for failure: automate backups, health checks, and multi-AZ failover.',
    ],
    codeExample: `{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["s3:GetObject", "s3:PutObject"],
    "Resource": "arn:aws:s3:::careerup-resumes/*"
  }]
}`,
  },
  'course-13': {
    videoId: '3c-iBn73dDE',
    videoAuthor: 'TechWorld with Nana',
    summary: 'Package and ship deterministic apps with Docker: images vs containers, multi-stage Dockerfiles, layer caching, Docker Compose for MERN + MongoDB stacks, and container security.',
    lessons: [
      {
        title: '1. Images, Layers & Fast Caching',
        body: 'A Docker image is a layered read-only blueprint; a container is a running isolated instance. Copy `package*.json` and run `npm ci` BEFORE copying your source code so Docker caches dependencies across rebuilds.',
      },
      {
        title: '2. Multi-Stage Builds & Minimal Attack Surface',
        body: 'Compile TypeScript/React in a builder stage, then copy only the compiled `dist/` and production dependencies into a slim `node:22-alpine` runtime image. Run as a non-root `USER node` in production.',
      },
      {
        title: '3. Docker Compose & Volumes',
        body: 'Define multi-container stacks (`api`, `mongodb`, `redis`) in `docker-compose.yml` with named volumes for database persistence and `/api/health` readiness healthchecks.',
      },
    ],
    keyTakeaways: [
      'Containers share the host OS kernel, making them far lighter and faster than full VMs.',
      'Always add `.dockerignore` (`node_modules`, `.env`, `.git`) to keep build contexts tiny and safe.',
      'Multi-stage builds shrink production images by 60â€“80% and remove dev compilers.',
      'Never bake secrets into `Dockerfile` `ENV` layersâ€”inject them at runtime.',
    ],
    codeExample: `FROM node:22-alpine AS deps
WORKDIR /app
COPY server/package*.json ./
RUN npm ci --omit=dev

FROM node:22-alpine
WORKDIR /app
USER node
COPY --from=deps /app/node_modules ./node_modules
COPY server/src ./src
EXPOSE 5000
CMD ["node", "src/index.js"]`,
  },
  'course-14': {
    videoId: '30LWjhZzg50',
    videoAuthor: 'freeCodeCamp.org',
    summary: 'Eliminate runtime bugs at compile time with TypeScript: structural typing, discriminated unions, generics, utility types (`Pick`, `Omit`, `Record`), narrowing, and strict compiler flags.',
    lessons: [
      {
        title: '1. Strict Mode & Discriminated Unions',
        body: 'Enable `strict: true` so null/undefined errors surface immediately. Model state machines and API results as discriminated unions (`{ ok: true; data: T } | { ok: false; error: string }`) so TypeScript exhaustively narrows every branch.',
      },
      {
        title: '2. Generics & Built-in Utility Types',
        body: 'Use generics (`async function fetchJson<T>(url: string): Promise<T>`) to preserve end-to-end type safety across reusable hooks and API helpers. Derive DTO types with `Partial<T>`, `Pick<T, K>`, `Omit<T, K>`, and `Record<K, V>`.',
      },
      {
        title: '3. Runtime Validation Boundary',
        body: 'TypeScript types erase at runtime! Pair TypeScript with Zod schemas at API and form boundaries so external JSON is validated before entering typed application code.',
      },
    ],
    keyTakeaways: [
      'Avoid `any`â€”use `unknown` and narrow safely with type guards (`typeof`, `in`, `instanceof`).',
      'Discriminated unions eliminate impossible UI states (like `loading: true` AND `error` simultaneously).',
      'Use `import type` with `verbatimModuleSyntax` for zero-overhead type imports.',
      'Combine Zod + TypeScript (`z.infer<typeof schema>`) for a single source of truth.',
    ],
    codeExample: `type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

function handleCert(res: ApiResult<{ id: string; score: number }>) {
  if (!res.ok) return console.error(res.error);
  console.log(\`Verified \${res.data.id} (\${res.data.score}%)\`);
}`,
  },
  'course-15': {
    videoId: 'jwCmIBJ8Jtc',
    videoAuthor: 'freeCodeCamp.org',
    summary: 'Craft cohesive product interfaces in Figma: Auto Layout, component variants, design tokens/variables, responsive constraints, interactive prototyping, and smooth developer handoff.',
    lessons: [
      {
        title: '1. Auto Layout & Spacing Systems',
        body: 'Build every card, button, and navbar using Auto Layout (Figmaâ€™s mirror of CSS Flexbox) on an 8px spacing scale (4, 8, 12, 16, 24, 32px) so frames resize fluidly across mobile and desktop viewports.',
      },
      {
        title: '2. Reusable Components, Variants & Variables',
        body: 'Turn repeated UI elements into master components with variants (`size`, `variant`, `state`) and bind colors/radii to Figma Variables so Light/Dark mode switching maps 1:1 to CSS custom properties.',
      },
      {
        title: '3. Prototyping & Accessibility Checks',
        body: 'Validate user flows with clickable interactive prototypes before writing code. Verify WCAG AA color contrast (â‰¥ 4.5:1 for body text) and generous touch targets (â‰¥ 44Ã—44px).',
      },
    ],
    keyTakeaways: [
      'Auto Layout + 8px grid translates directly into Tailwind utility classes (`gap-4`, `p-6`).',
      'Establish clear visual hierarchy using typography weight, size, and whitespaceâ€”not clutter.',
      'Design empty, loading, and error states alongside the happy path.',
      'Check WCAG AA contrast before finalizing brand accent colors.',
    ],
    codeExample: `/* Figma Design Tokens mapped directly to CSS variables */
:root {
  --color-brand: #059669;
  --space-card: 1.25rem;
  --radius-card: 0.75rem;
  --shadow-elevated: 0 12px 32px rgba(6, 78, 59, 0.12);
}`,
  },
  'course-16': {
    videoId: '7r4xVDI2vho',
    videoAuthor: 'Traversy Media',
    summary: 'Ship bug-free JavaScript & TypeScript with automated testing: unit vs integration tests, AAA structure (Arrange-Act-Assert), mocking async boundaries, edge-case coverage, and TDD habits.',
    lessons: [
      {
        title: '1. The Testing Trophy & AAA Pattern',
        body: 'Prioritize fast unit tests for pure business logic (e.g. skill gap matching, TOTP math) and integration/smoke tests for API endpoints. Structure every test clearly into Arrange (setup), Act (execute), and Assert (verify).',
      },
      {
        title: '2. Testing Async Code & Error Paths',
        body: 'Test failure modes as rigorously as happy paths: invalid inputs (`400`), unauthenticated requests (`401`), unauthorized edits (`403`/`404`), duplicate conflicts (`409`), and rate limits (`429`).',
      },
      {
        title: '3. Mocking Without Brittle Tests',
        body: 'Test observable behavior rather than private implementation details. Mock only external network/clock boundaries (`jest.fn()`, `jest.spyOn()`) and use an ephemeral in-memory database (`MongoMemoryServer`) for high-confidence backend tests.',
      },
    ],
    keyTakeaways: [
      'A good test fails only when behavior breaksâ€”not when you refactor internal code.',
      'Always test boundary inputs: empty arrays, 0, negative values, max lengths, and duplicates.',
      'In-memory integration tests catch schema, routing, and middleware bugs unit tests miss.',
      'Run your full test suite automatically in CI on every pull request.',
    ],
    codeExample: `describe('skillGap matcher', () => {
  test('computes accurate match percentage case-insensitively', () => {
    const res = skillGap(['react', 'Node.js'], { name: 'Full Stack', skills: ['React', 'Node.js', 'MongoDB', 'Git'] });
    expect(res.match).toBe(50);
    expect(res.missing).toEqual(['MongoDB', 'Git']);
  });
});`,
  },
  'course-17': {
    videoId: 'WlmKwIe9z1Q',
    videoAuthor: 'MIT OpenCourseWare',
    summary: 'Defend web apps from real-world exploits: Same-Origin Policy, CORS, XSS prevention (`DOMPurify`), CSRF defenses, clickjacking headers, secure cookies, and password hashing (`bcrypt`/`scrypt`).',
    lessons: [
      {
        title: '1. Browser Security Model: SOP, CORS & CSP',
        body: 'The Same-Origin Policy isolates sites by protocol, host, and port. Configure strict CORS allowlists (never `*` with credentials) and harden responses with `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, and `Strict-Transport-Security`.',
      },
      {
        title: '2. Stopping XSS & Injection Attacks',
        body: 'Never inject untrusted input into `innerHTML` or `dangerouslySetInnerHTML`. Sanitize user HTML with `DOMPurify` on the client and `xss` on the server, and use parameterized queries / Mongoose schemas to prevent SQL & NoSQL injection.',
      },
      {
        title: '3. Auth Hygiene: Password Hashing, 2FA & Lockouts',
        body: 'Hash passwords with slow salted algorithms (`bcrypt`/`scrypt`), protect sessions against brute-force with per-account lockouts (`423 Locked`), and offer RFC 6238 TOTP 2FA + WebAuthn passkeys.',
      },
    ],
    keyTakeaways: [
      'Defense in depth: combine WAF rules, Zod input validation, output sanitization, and least-privilege auth.',
      'Never leak `passHash`, MFA secrets, or private tokens in API responses.',
      'Always use constant-time comparison (`crypto.timingSafeEqual`) for OTPs and HMAC signatures.',
      'Validate file MIME types, extensions, and size limits on every upload endpoint.',
    ],
    codeExample: `import DOMPurify from 'dompurify';

// Safe client-side sanitization against XSS payloads
const safeBio = DOMPurify.sanitize(untrustedInput, {
  ALLOWED_TAGS: [],
  ALLOWED_ATTR: [],
});`,
  },
  'course-18': {
    videoId: 'wm5gMKuwSYk',
    videoAuthor: 'JavaScript Mastery',
    summary: 'Build full-stack React applications with Next.js App Router: React Server Components (RSC), streaming Suspense, Server Actions, caching/revalidation, dynamic routes, and SEO metadata.',
    lessons: [
      {
        title: '1. Server Components vs Client Components',
        body: 'Components in App Router are Server Components by defaultâ€”they fetch database records directly with zero client JS shipped. Opt into `' + "'use client'" + '` only at interactive leaf components that need hooks, browser APIs, or event handlers.',
      },
      {
        title: '2. Routing, Layouts & Streaming Suspense',
        body: 'Nested `layout.tsx` files preserve UI chrome across navigations without re-mounting. Wrap slow data panels in `<Suspense fallback={<Skeleton />}>` so the shell streams immediately for top Core Web Vitals (LCP/TTFB).',
      },
      {
        title: '3. Caching, ISR & Server Actions',
        body: 'Combine static rendering with tag-based revalidation (`revalidateTag`) and validate all Server Action mutations with Zod + session authorization checks just like public API routes.',
      },
    ],
    keyTakeaways: [
      'Push `"use client"` boundaries down the component tree to minimize client bundle size.',
      'Always verify auth & ownership inside every Server Actionâ€”never trust hidden form fields.',
      'Use `next/image` with explicit dimensions to eliminate Cumulative Layout Shift (CLS).',
      'Run independent server fetches in parallel via `Promise.all` to avoid request waterfalls.',
    ],
    codeExample: `// Next.js App Router Server Component with parallel fetching
export default async function CompanyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [company, jobs] = await Promise.all([getCompany(id), getOpenRoles(id)]);
  return <CompanyDetailView company={company} jobs={jobs} />;
}`,
  },
  'course-19': {
    videoId: '4YOpILi9Oxs',
    videoAuthor: 'Fireship',
    summary: 'Harden REST APIs against the OWASP API Security Top 10: BOLA/IDOR authorization checks, mass-assignment prevention, rate limiting, WAF rules, and RFC 7515 JWS cryptographic signing.',
    lessons: [
      {
        title: '1. Broken Object Level Authorization (BOLA / IDOR)',
        body: 'The #1 API vulnerability worldwide: always scope database mutations and private reads by BOTH resource ID and `req.me._id` (`findOneAndDelete({ _id: id, userId: req.me._id })`) so user A can never alter user Bâ€™s records.',
      },
      {
        title: '2. Mass Assignment & Schema Whitelisting',
        body: 'Never pass raw `req.body` directly into `User.updateOne(...)`â€”attackers can inject `isAdmin: true` or `$set` operators. Explicitly whitelist allowed fields with Zod schemas and block prototype pollution (`__proto__`).',
      },
      {
        title: '3. Cryptographic Integrity & Rate Limiting',
        body: 'Sign verifiable credentials and tokens with standard JWS (`panva/jose`), enforce tiered rate limits on auth and write routes, and log security events without storing raw PII.',
      },
    ],
    keyTakeaways: [
      'Every `GET`/`PATCH`/`DELETE` on a user-owned resource must enforce ownership in the DB query.',
      'Reject keys starting with `$` or `__proto__` at the middleware layer before Mongoose sees them.',
      'Apply stricter rate limits and account lockouts on `/api/auth/login` than general read endpoints.',
      'Verify external webhook and OAuth ID tokens cryptographically on the server.',
    ],
    codeExample: `// Prevent BOLA (IDOR) by scoping deletes strictly to the authenticated owner
router.delete('/certificates/:id', requireAuth, async (req, res) => {
  const deleted = await Certificate.findOneAndDelete({
    _id: req.params.id,
    userId: req.me._id,
  });
  if (!deleted) return res.status(404).json({ error: 'Not found.' });
  res.json({ ok: true });
});`,
  },
  'course-20': {
    videoId: 'A3jvoE0jGdE',
    videoAuthor: 'Bogdan Stashchuk',
    summary: 'Unlock fast server-side analytics in MongoDB using Aggregation Pipelines: `$match`, `$group`, `$project`, `$lookup`, `$unwind`, `$facet`, and index-friendly stage ordering.',
    lessons: [
      {
        title: '1. Pipeline Stages & Early `$match` Optimization',
        body: 'An aggregation pipeline transforms documents step by step. Always place `$match` and `$sort` as early as possible so MongoDB uses B-tree indexes before computing `$group` or `$lookup`.',
      },
      {
        title: '2. Grouping, Unwinding & Cross-Collection `$lookup`',
        body: 'Use `$unwind` to flatten arrays (such as `skills` across job listings), `$group` to compute counts/averages (`$sum`, `$avg`), and `$lookup` for server-side left outer joins without N+1 queries.',
      },
      {
        title: '3. Multi-Metric Dashboards with `$facet`',
        body: 'Compute paginated results AND total counts or category breakdowns in a single database round-trip using `$facet`.',
      },
    ],
    keyTakeaways: [
      'Filter with `$match` firstâ€”reducing documents early speeds up every downstream stage.',
      'Use `$project` to drop unneeded fields before `$sort` or `$group` to stay under memory limits.',
      '`$unwind` + `$group` makes top-skill leaderboards effortless in 10 lines.',
      'Inspect pipeline index usage with `.explain("executionStats")`.',
    ],
    codeExample: `// Top 5 most-requested skills across all live jobs in MongoDB
const topSkills = await Job.aggregate([
  { $match: { live: true } },
  { $unwind: '$skills' },
  { $group: { _id: '$skills', demand: { $sum: 1 } } },
  { $sort: { demand: -1 } },
  { $limit: 5 },
]);`,
  },
  'course-21': {
    videoId: 'X48VuDVv0do',
    videoAuthor: 'TechWorld with Nana',
    summary: 'Orchestrate resilient containerized workloads with Kubernetes: Pods, Deployments, Services, Ingress, ConfigMaps/Secrets, liveness & readiness probes, and Horizontal Pod Autoscaling.',
    lessons: [
      {
        title: '1. Control Plane, Nodes & Declarative YAML',
        body: 'Kubernetes continuously reconciles desired state (YAML manifests) with actual cluster state. Never run bare Pods in productionâ€”manage replicas and zero-downtime rolling updates through `Deployment` resources.',
      },
      {
        title: '2. Networking, Services & Probes',
        body: 'Pods have ephemeral IPs; expose stable virtual IPs with `Service` (`ClusterIP`, `LoadBalancer`) and HTTP routing with `Ingress`. Configure `readinessProbe` (when to send traffic) and `livenessProbe` (when to restart stuck containers) pointing at `/api/health`.',
      },
      {
        title: '3. Resource Limits, Secrets & Scaling',
        body: 'Always set CPU/memory `requests` and `limits` so Horizontal Pod Autoscalers (`HPA`) work predictably and noisy pods cannot starve a node. Inject secrets via mounted Secret volumes or external secret managers.',
      },
    ],
    keyTakeaways: [
      'Readiness probe failure removes a Pod from Service traffic; liveness probe failure restarts it.',
      'Debug `CrashLoopBackOff` with `kubectl describe pod` and `kubectl logs --previous`.',
      'Separate non-sensitive config (`ConfigMap`) from credentials (`Secret`).',
      'Rolling updates with `maxUnavailable: 0` enable zero-downtime deployments.',
    ],
    codeExample: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: careerup-api
spec:
  replicas: 3
  template:
    spec:
      containers:
        - name: api
          image: ghcr.io/anujkumar-rgb/careerup:latest
          readinessProbe:
            httpGet: { path: /api/health, port: 5000 }`,
  },
  'course-22': {
    videoId: 'ed8SzALpx1Q',
    videoAuthor: 'freeCodeCamp.org',
    summary: 'Design strongly-typed GraphQL APIs: Schema Definition Language (SDL), Queries, Mutations, Resolvers, solving the N+1 problem with DataLoader, and query depth/cost security limits.',
    lessons: [
      {
        title: '1. Schema-First Design & Type Safety',
        body: 'Define a clean graph of types, queries, and mutations in SDL so clients request the exact fields they needâ€”eliminating both over-fetching and multi-endpoint under-fetching.',
      },
      {
        title: '2. Solving N+1 Queries with DataLoader',
        body: 'Nested resolvers (e.g. fetching `author` for each of 50 posts) can fire 51 DB queries! Use `DataLoader` per-request to batch and deduplicate database lookups into a single `$in` query.',
      },
      {
        title: '3. Production GraphQL Security',
        body: 'Enforce maximum query depth and complexity limits, disable introspection in production if private, and apply field-level authorization checks inside resolvers.',
      },
    ],
    keyTakeaways: [
      'GraphQL shines when multiple clients (web, mobile) need different shapes of connected data.',
      'Always pair nested resolvers with DataLoader to prevent N+1 database meltdowns.',
      'Use cursor-based pagination (Connections) for stable infinite feeds.',
      'Guard public GraphQL endpoints with query depth limits and persisted queries.',
    ],
    codeExample: `type Student {
  id: ID!
  name: String!
  skills: [String!]!
  certificates: [Certificate!]!
}

type Query {
  student(id: ID!): Student
  verifyCertificate(id: ID!): Certificate
}`,
  },
  'course-23': {
    videoId: 'RBSGKlAvoiM',
    videoAuthor: 'freeCodeCamp.org',
    summary: 'Master visual Data Structures in Java from a Google engineer: dynamic arrays, linked lists, stacks, queues, priority queues (binary heaps), Union-Find (DSU), Fenwick trees, and balanced BSTs.',
    lessons: [
      {
        title: '1. Collections Framework & Complexity Tradeoffs',
        body: 'Pick the exact Java collection for the job: `ArrayDeque` (faster than legacy `Stack`), `HashMap` / `HashSet` for O(1) lookup, `TreeMap` for sorted range queries in O(log n), and `PriorityQueue` for top-K and scheduling problems.',
      },
      {
        title: '2. Priority Queues & Union-Find (Disjoint Set)',
        body: 'Binary heaps keep min/max accessible in O(1) with O(log n) push/pop. Union-Find with path compression + union by rank solves dynamic graph connectivity and Kruskalâ€™s MST in nearly O(1) amortized time.',
      },
      {
        title: '3. Trees, Tries & Graph Adjacency Lists',
        body: 'Use Tries for fast prefix autocomplete (`O(L)` per word) and adjacency lists (`Map<Integer, List<Edge>>`) for sparse graphs to keep memory proportional to `V + E`.',
      },
    ],
    keyTakeaways: [
      'Prefer `ArrayDeque` over `LinkedList` or `Stack` for stacks and queues in Java.',
      'Override both `equals()` and `hashCode()` whenever using custom objects as `HashMap` keys.',
      'Union-Find with path compression achieves inverse-Ackermann `O(Î±(n))` time.',
      'Min-heaps of size `k` find the top-K largest elements in `O(n log k)` time.',
    ],
    codeExample: `// Top-K highest matching jobs using a Min-Heap â€” O(n log k)
PriorityQueue<int[]> minHeap = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
for (int[] job : scoredJobs) {
    minHeap.offer(job);
    if (minHeap.size() > k) minHeap.poll();
}`,
  },
  'course-24': {
    videoId: 'yUOC-Y0f5ZQ',
    videoAuthor: 'Atlassian',
    summary: 'Think like a data-driven Product Manager: North Star metrics, AARRR funnel analysis, cohort retention curves, A/B experimentation, statistical significance, and user discovery.',
    lessons: [
      {
        title: '1. North Star Metric & AARRR Pirate Funnel',
        body: 'Align teams around one North Star Metric representing core delivered value (e.g. "Weekly students shipping verified career proof"). Track Acquisition, Activation, Retention, Referral, and Revenue to find the leakiest funnel stage.',
      },
      {
        title: '2. Cohort Retention & Guardrail Metrics',
        body: 'Headline signups hide churnâ€”measure Day-1, Day-7, and Day-30 cohort retention. Pair every primary experiment metric with guardrail metrics (latency, error rate, support tickets) so growth hacks never break user trust.',
      },
      {
        title: '3. Hypothesis-Driven A/B Experiments',
        body: 'State a falsifiable hypothesis, calculate minimum sample size beforehand, randomize cleanly, avoid peeking early at p-values, and ship changes based on measurable impact.',
      },
    ],
    keyTakeaways: [
      'Activation (first "Aha!" moment) is usually the highest-leverage driver of long-term retention.',
      'Distinguish vanity metrics (total page views) from actionable metrics (conversion & cohort retention).',
      'Always diagnose metric drops by segmenting: platform, geography, new vs returning, and recent releases.',
      'Combine quantitative funnel data with qualitative user interviews to learn *why*.',
    ],
    codeExample: `// AARRR Activation & Retention Cohort Snapshot
const activationRate = (usersCompletingFirstSprint / newSignups) * 100;
const day7Retention  = (cohortActiveOnDay7 / cohortSize) * 100;
const stickiness     = (dailyActiveUsers / monthlyActiveUsers) * 100;`,
  },
};
