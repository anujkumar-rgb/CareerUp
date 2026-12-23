// Interactive System Design Studio (/system-design)
// Modeled on GitHub's highest-starred System Design repositories:
// donnemartin/system-design-primer (381k★), ByteByteGoHq/system-design-101 (91.9k★),
// karanpratapsingh/system-design (47.5k★), ashishps1/awesome-system-design-resources (44.1k★).
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calculator, CheckCircle2, Cpu, Database, ExternalLink, Globe, HardDrive, Layers, Network, Play,
  Server, Shield, Star, Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader } from '@/components/common';

interface ArchNode {
  id: string;
  label: string;
  sub: string;
  x: number;
  y: number;
  kind: 'edge' | 'compute' | 'data' | 'async';
  latency: string;
  scaling: string;
  failureMode: string;
  interviewTip: string;
}

interface ArchBlueprint {
  id: string;
  title: string;
  scale: string;
  summary: string;
  nodes: ArchNode[];
  edges: Array<[string, string, string]>;
  tradeoffs: string[];
}

const BLUEPRINTS: ArchBlueprint[] = [
  {
    id: 'careerup-mern',
    title: 'CareerUp Full-Stack Real-Time Platform',
    scale: '50k DAU · Multi-Region Ready',
    summary: 'Exact production architecture of CareerUp: React 19 SPA + CDN edge -> SafeLine WAF & Helmet -> Stateless Express + Socket.IO cluster -> MongoDB + Gemini AI + Greenhouse ATS Sync.',
    nodes: [
      { id: 'cdn', label: 'Client + Edge CDN', sub: 'React 19 · Vite · Three.js', x: 35, y: 120, kind: 'edge', latency: '15–40 ms TTFB', scaling: 'Global edge caching for static JS/CSS/WebGL bundles with immutable content hashes.', failureMode: 'Stale bundle mismatch after deploy -> solve with content-hashed filenames & no-cache index.html.', interviewTip: 'Always put static SPA assets behind a CDN so origin Node servers only handle API + WebSockets.' },
      { id: 'waf', label: 'SafeLine WAF + LB', sub: 'Rate Limit · TLS · Headers', x: 245, y: 120, kind: 'edge', latency: '2–5 ms', scaling: 'Horizontal L7 load balancing with sliding-window per-IP rate limiting & attack signature filtering.', failureMode: 'False-positive blocks on binary uploads -> skip base64 data URIs & enforce strict JSON schemas.', interviewTip: 'Block SQLi, NoSQLi ($gt/$where), XSS, and prototype pollution BEFORE requests hit business logic.' },
      { id: 'api', label: 'Express + Socket.IO', sub: 'JWT · Zod · JWS · 2FA', x: 465, y: 120, kind: 'compute', latency: '8–25 ms', scaling: 'Stateless JWT nodes scale horizontally; add Redis Adapter for Socket.IO cross-node broadcasts.', failureMode: 'Event-loop stalls from sync crypto -> use async bcrypt/jose and offload heavy jobs to queues.', interviewTip: 'Keep API pods stateless so Kubernetes HPA can autoscale seamlessly on CPU/latency.' },
      { id: 'mongo', label: 'MongoDB Cluster', sub: 'WiredTiger · Indexes', x: 690, y: 50, kind: 'data', latency: '2–12 ms', scaling: 'Replica set for HA + read replicas; compound ESR indexes on userId, email, createdAt.', failureMode: 'COLLSCAN on hot queries -> inspect with explain() and enforce bounded pagination.', interviewTip: 'Embed bounded subdocs (launch comments); reference unbounded collections (messages, certificates).' },
      { id: 'ai', label: 'Gemini AI + ATS', sub: 'Fast Failover · 12s Timeout', x: 690, y: 195, kind: 'async', latency: '1.5–4s', scaling: 'Model fallback chain (gemini-4-hydrogen -> flash-lite -> neon) + deterministic MERN fallback.', failureMode: 'Upstream 503 traffic spikes -> disable long SDK retry backoff and fail over immediately.', interviewTip: 'Wrap every external AI/ATS API with strict timeouts, circuit breakers, and graceful fallbacks.' },
    ],
    edges: [
      ['cdn', 'waf', 'HTTPS / WSS'],
      ['waf', 'api', 'Clean JSON'],
      ['api', 'mongo', 'Indexed CRUD'],
      ['api', 'ai', 'Tool Context'],
    ],
    tradeoffs: [
      'Stateless JWT vs Server Sessions: JWT scales horizontally with zero DB lookup; pair with short TTL + 2FA for high security.',
      'Socket.IO + TanStack Query invalidation (`state:sync`) keeps multi-tab UIs consistent without complex CRDT merge conflicts.',
      'JWS-HS256 (`panva/jose`) lets public QR verification prove certificate integrity in <1ms without external PKI round-trips.',
    ],
  },
  {
    id: 'url-shortener',
    title: 'URL Shortener (Bitly / TinyURL)',
    scale: '100M URLs/mo · 100:1 Read:Write',
    summary: 'Classic system-design-primer interview favorite: Base62 short code generation, Redis hot-key caching, 301 vs 302 redirects, and async click analytics.',
    nodes: [
      { id: 'client', label: 'Browser / Mobile', sub: 'GET /abc123', x: 35, y: 120, kind: 'edge', latency: '10–30 ms', scaling: 'Use HTTP 302 (Temporary) if you need accurate click analytics; HTTP 301 if minimizing server load.', failureMode: 'Hot viral link traffic spike -> absorb at edge CDN + Redis cluster.', interviewTip: 'Mention the 301 vs 302 analytics tradeoff right away — interviewers look for it!' },
      { id: 'lb', label: 'L7 Load Balancer', sub: 'Rate Limit + TLS', x: 245, y: 120, kind: 'edge', latency: '2 ms', scaling: 'Active-active Anycast load balancers distributing read redirects across regional pools.', failureMode: 'Abuse creating millions of spam links -> apply per-IP token-bucket write limits.', interviewTip: 'Separate read-redirect service from write-shortener service so bursts never degrade redirects.' },
      { id: 'svc', label: 'Shortener Service', sub: 'Base62 + Snowflake ID', x: 465, y: 120, kind: 'compute', latency: '5 ms', scaling: 'Pre-allocate ID ranges (Snowflake or ZooKeeper Key Gen Service) to avoid collision retries.', failureMode: 'Single counter DB contention -> allocate blocks of 10,000 IDs per app instance in memory.', interviewTip: '7 chars of Base62 (`[a-zA-Z0-9]`) yields 62^7 ≈ 3.5 trillion unique URLs.' },
      { id: 'redis', label: 'Redis Read Cache', sub: 'LRU · 20% Hot Keys', x: 690, y: 50, kind: 'data', latency: '< 1 ms', scaling: 'Consistent-hashed Redis cluster caching the hottest 20% of URLs (serves ~80% of traffic).', failureMode: 'Cache stampede on expired viral key -> use singleflight / request coalescing.', interviewTip: 'Cache-aside with TTL keeps p99 redirect latency under 10ms.' },
      { id: 'db', label: 'Sharded NoSQL DB', sub: 'Key-Value + Kafka', x: 690, y: 195, kind: 'async', latency: '4–10 ms', scaling: 'Shard by `short_code` hash (DynamoDB/Cassandra/MongoDB) + emit click events to Kafka asynchronously.', failureMode: 'Hot partition from sequential keys -> hash key prefix for uniform shard distribution.', interviewTip: 'Never write click-count increments synchronously on the redirect hot path!' },
    ],
    edges: [
      ['client', 'lb', 'HTTP GET/POST'],
      ['lb', 'svc', 'Route'],
      ['svc', 'redis', 'Cache Lookup'],
      ['svc', 'db', 'Persist + Events'],
    ],
    tradeoffs: [
      '301 Permanent Redirect saves origin bandwidth via browser caching, whereas 302 Temporary Redirect ensures every click hits analytics.',
      'Hash-based short codes (MD5/SHA256 truncated) risk collisions and require DB checks; distributed ID generators + Base62 are collision-free.',
    ],
  },
  {
    id: 'realtime-chat',
    title: 'Real-Time Chat (WhatsApp / Slack)',
    scale: '50M DAU · Persistent WebSockets',
    summary: 'Bidirectional low-latency messaging with stateful WebSocket gateways, presence heartbeats, message ordering via Snowflake IDs, and offline push delivery.',
    nodes: [
      { id: 'app', label: 'Web / Mobile App', sub: 'Persistent WSS', x: 35, y: 120, kind: 'edge', latency: '20 ms RTT', scaling: 'Maintain one persistent WebSocket per active device with exponential reconnect backoff.', failureMode: 'Flaky mobile networks -> add client-side message queue + idempotent `clientMsgId` dedupe.', interviewTip: 'Always assign a client UUID per message so retries never show duplicate bubbles.' },
      { id: 'gw', label: 'Chat WS Gateways', sub: 'Stateful Connections', x: 255, y: 120, kind: 'compute', latency: '3 ms', scaling: 'Each gateway holds ~50k–100k open sockets; service discovery maps `userId -> gatewayId` in Redis.', failureMode: 'Gateway node crash -> clients reconnect cleanly and fetch missed messages since `lastSeqId`.', interviewTip: 'Decouple connection management (WS Gateway) from business logic (Chat Service).' },
      { id: 'bus', label: 'Kafka / Redis Bus', sub: 'Partitioned by Room', x: 475, y: 120, kind: 'async', latency: '5–15 ms', scaling: 'Partition topics by `conversationId` to preserve strict per-chat message ordering.', failureMode: 'Large group fan-out (10k members) -> switch from fan-out-on-write to fan-out-on-read.', interviewTip: 'Explain fan-out-on-write (fast reads for small DMs) vs fan-out-on-read (huge channels).' },
      { id: 'store', label: 'Message Store', sub: 'Cassandra / Mongo', x: 690, y: 50, kind: 'data', latency: '5–12 ms', scaling: 'Clustered by `(conversation_id, message_id DESC)` for O(1) recent-history pagination.', failureMode: 'Hot celebrity group chat -> separate read replicas + cursor pagination.', interviewTip: 'Use time-sortable Snowflake IDs instead of local device clocks for consistent ordering.' },
      { id: 'push', label: 'Presence & Push', sub: 'Heartbeat TTL · FCM', x: 690, y: 195, kind: 'async', latency: '100–300 ms', scaling: 'Store online heartbeats in Redis with 30s TTL; route offline messages to APNs / FCM workers.', failureMode: 'Presence storm on mass reconnect -> throttle status broadcasts & query lazily.', interviewTip: 'Keep presence eventually consistent with TTL keys instead of writing to SQL.' },
    ],
    edges: [
      ['app', 'gw', 'WSS Frames'],
      ['gw', 'bus', 'Publish Msg'],
      ['bus', 'store', 'Persist'],
      ['bus', 'push', 'Offline Push'],
    ],
    tradeoffs: [
      'At-least-once delivery + client deduplication (`clientMsgId`) guarantees zero lost messages without expensive distributed 2PC.',
      'End-to-end encryption (Signal Protocol) protects privacy but moves search indexing to the client device.',
    ],
  },
  {
    id: 'payment-gateway',
    title: 'Idempotent Payment Gateway (Stripe / Razorpay)',
    scale: '5,000 TPS · Strong ACID Consistency',
    summary: 'Zero-double-charge financial architecture: idempotency keys, double-entry ledger, transactional outbox pattern, async webhooks with HMAC signatures, and reconciliation.',
    nodes: [
      { id: 'merchant', label: 'Checkout Client', sub: 'Idempotency-Key', x: 35, y: 120, kind: 'edge', latency: '30 ms', scaling: 'Client generates UUID `Idempotency-Key` per checkout click so network retries are 100% safe.', failureMode: 'Double-click or timeout retry -> server replays cached response for identical key.', interviewTip: 'Idempotency keys are mandatory on every financial `POST` endpoint.' },
      { id: 'pay', label: 'Payment API', sub: 'State Machine', x: 255, y: 120, kind: 'compute', latency: '15 ms', scaling: 'Strict state machine (`CREATED -> AUTHORIZED -> CAPTURED -> SETTLED`) with optimistic locking.', failureMode: 'Invalid state transitions -> enforce atomic `UPDATE ... WHERE status = expected`.', interviewTip: 'Never allow arbitrary status overwrites—encode legal transitions explicitly.' },
      { id: 'ledger', label: 'ACID SQL Ledger', sub: 'Double-Entry Rows', x: 475, y: 50, kind: 'data', latency: '8–20 ms', scaling: 'Append-only immutable double-entry ledger (every debit equals a credit; never `DELETE` rows).', failureMode: 'Partial write between ledger & event bus -> use Transactional Outbox table in same DB tx.', interviewTip: 'Store amounts as integer minor units (paise/cents), NEVER IEEE-754 floats!' },
      { id: 'psp', label: 'Bank / UPI / Card', sub: 'Circuit Breaker', x: 475, y: 195, kind: 'async', latency: '200–900 ms', scaling: 'Isolate external bank rails behind per-rail circuit breakers, timeouts, and retry queues.', failureMode: 'Bank gateway timeout -> mark `PENDING` and reconcile asynchronously via settlement files.', interviewTip: 'Handle ambiguous timeouts with reconciliation jobs rather than blind auto-retries.' },
      { id: 'hook', label: 'Webhook Worker', sub: 'HMAC-SHA256 Signed', x: 690, y: 120, kind: 'async', latency: 'Async', scaling: 'Deliver signed webhook payloads (`X-Signature`) with exponential backoff + dead-letter queue.', failureMode: 'Slow merchant endpoint -> enforce 5s webhook timeout and move to retry topic.', interviewTip: 'Sign webhooks with timestamp + HMAC-SHA256 to block replay attacks.' },
    ],
    edges: [
      ['merchant', 'pay', 'POST + Key'],
      ['pay', 'ledger', 'ACID Tx'],
      ['pay', 'psp', 'Authorize'],
      ['ledger', 'hook', 'Outbox Event'],
    ],
    tradeoffs: [
      'Choose CP (Strong Consistency via PostgreSQL Serializable/Read Committed + row locks) over AP for money movement.',
      'Transactional Outbox guarantees at-least-once webhook delivery without distributed two-phase commit across DB + Kafka.',
    ],
  },
];

const CORE_BLOCKS = [
  { title: 'CAP & PACELC Theorem', badge: 'Consistency', desc: 'During a network partition (P), choose Strong Consistency (CP: payments, inventory) or High Availability (AP: feeds, DNS). When running normally (E), trade off Latency vs Consistency.' },
  { title: 'Consistent Hashing', badge: 'Sharding', desc: 'Maps servers and keys onto a hash ring with virtual nodes so adding/removing a shard only moves ~1/N of keys instead of rehashing the entire cache or database.' },
  { title: 'Caching Patterns', badge: 'Performance', desc: 'Cache-Aside (lazy load on miss), Write-Through (consistent but slower writes), Write-Behind (fast async flush). Guard against thundering herds with jittered TTLs and locks.' },
  { title: 'SQL vs NoSQL Selection', badge: 'Storage', desc: 'Pick PostgreSQL/SQL for multi-table ACID joins & strict schemas; pick MongoDB/DynamoDB for flexible documents, high write throughput, and natural horizontal sharding.' },
  { title: 'Rate Limiting Algorithms', badge: 'Edge Security', desc: 'Token Bucket (allows smooth bursts), Leaky Bucket (steady outflow), Sliding Window Log/Counter (accurate boundary enforcement like CareerUp SafeLine WAF).' },
  { title: 'Event-Driven Queues', badge: 'Decoupling', desc: 'Use Kafka/SQS/BullMQ to smooth write spikes, retry transient failures with dead-letter queues (DLQ), and decouple email, analytics, and AI processing from user latency.' },
];

const LATENCY_NUMBERS = [
  ['L1 cache reference', '0.5 ns', 'CPU'],
  ['Main memory (RAM) reference', '100 ns', 'RAM'],
  ['Redis in-memory lookup (same DC)', '0.5 ms', 'Cache'],
  ['SSD random read', '0.15 ms', 'Disk'],
  ['MongoDB / Postgres indexed query', '2 – 10 ms', 'Database'],
  ['Same-datacenter network round-trip', '0.5 ms', 'Network'],
  ['Cross-continent HTTPS round-trip', '150 ms', 'Global'],
];

const TOP_REPOS = [
  { repo: 'donnemartin/system-design-primer', stars: 381209, role: '#1 System Design guide, flashcards & scalability tradeoffs', url: 'https://github.com/donnemartin/system-design-primer' },
  { repo: 'shadcn-ui/ui', stars: 131368, role: '#1 Accessible React UI component system (Tailwind + Radix)', url: 'https://github.com/shadcn-ui/ui' },
  { repo: 'tailwindlabs/tailwindcss', stars: 99288, role: '#1 Utility-first CSS design token & styling engine (installed v4)', url: 'https://github.com/tailwindlabs/tailwindcss' },
  { repo: 'ByteByteGoHq/system-design-101', stars: 91865, role: '#2 Visual architecture diagrams & real-world system breakdowns', url: 'https://github.com/ByteByteGoHq/system-design-101' },
  { repo: 'karanpratapsingh/system-design', stars: 47537, role: '#3 Production system design course & architectural patterns', url: 'https://github.com/karanpratapsingh/system-design' },
  { repo: 'ashishps1/awesome-system-design-resources', stars: 44056, role: '#4 Curated system design concepts, papers & interview prep', url: 'https://github.com/ashishps1/awesome-system-design-resources' },
  { repo: 'emilkowalski/sonner', stars: 13579, role: 'Installed stacked spring-animated toast notification library', url: 'https://github.com/emilkowalski/sonner' },
  { repo: 'dip/cmdk', stars: 13381, role: 'Installed Ctrl+K / ⌘K global command palette menu', url: 'https://github.com/dip/cmdk' },
];

const NODE_COLORS: Record<ArchNode['kind'], { fill: string; stroke: string; badge: string }> = {
  edge: { fill: '#ecfdf5', stroke: '#059669', badge: 'Edge / Client' },
  compute: { fill: '#eff6ff', stroke: '#2563eb', badge: 'Compute / API' },
  data: { fill: '#f5f3ff', stroke: '#7c3aed', badge: 'Data / Cache' },
  async: { fill: '#fff7ed', stroke: '#ea580c', badge: 'Async / External' },
};

export default function SystemDesign() {
  const [bpId, setBpId] = useState(BLUEPRINTS[0].id);
  const blueprint = BLUEPRINTS.find((b) => b.id === bpId) ?? BLUEPRINTS[0];
  const [selectedNodeId, setSelectedNodeId] = useState(blueprint.nodes[0].id);

  // Back-of-the-envelope capacity estimator state
  const [dauK, setDauK] = useState(500); // 500k DAU
  const [reqPerUser, setReqPerUser] = useState(25);
  const [payloadKb, setPayloadKb] = useState(4);
  const [readRatio, setReadRatio] = useState(90); // 90% reads, 10% writes

  const activeNode = blueprint.nodes.find((n) => n.id === selectedNodeId) ?? blueprint.nodes[0];

  const calc = useMemo(() => {
    const dau = dauK * 1000;
    const dailyReqs = dau * reqPerUser;
    const avgQps = Math.round(dailyReqs / 86400);
    const peakQps = avgQps * 3;
    const readQps = Math.round((peakQps * readRatio) / 100);
    const writeQps = Math.max(1, peakQps - readQps);
    const bandwidthMbps = ((peakQps * payloadKb * 8) / 1024).toFixed(1);
    const dailyWriteGb = (((dailyReqs * (100 - readRatio)) / 100) * payloadKb) / (1024 * 1024);
    const fiveYearTb = ((dailyWriteGb * 365 * 5) / 1024).toFixed(2);
    const cacheGb = Math.max(1, Math.round(dailyWriteGb * 0.2 * 30));
    return { avgQps, peakQps, readQps, writeQps, bandwidthMbps, dailyWriteGb: dailyWriteGb.toFixed(1), fiveYearTb, cacheGb };
  }, [dauK, reqPerUser, payloadKb, readRatio]);

  return (
    <>
      <PageHeader
        title="System Design Studio"
        subtitle="Interactive architecture blueprints, capacity planning calculator, and core scaling building blocks — modeled on GitHub's highest-starred System Design & UI/UX repositories."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success" className="gap-1.5 font-mono text-xs">
              <Layers className="size-3.5" /> 381k ★ Primer Inspired
            </Badge>
            <Button size="sm" variant="outline" asChild>
              <Link to="/learning?course=course-7">
                <Play className="size-3.5" /> Watch System Design Videos
              </Link>
            </Button>
          </div>
        }
      />

      <Tabs defaultValue="blueprints" className="flex flex-col gap-5">
        <TabsList className="w-fit flex-wrap">
          <TabsTrigger value="blueprints"><Network className="size-3.5" /> Interactive Blueprints</TabsTrigger>
          <TabsTrigger value="estimator"><Calculator className="size-3.5" /> Capacity Calculator</TabsTrigger>
          <TabsTrigger value="blocks"><Server className="size-3.5" /> Building Blocks & Top Repos</TabsTrigger>
        </TabsList>

        {/* TAB 1: Interactive Visual Architecture Blueprints */}
        <TabsContent value="blueprints" className="flex flex-col gap-5">
          <div className="flex flex-wrap gap-2">
            {BLUEPRINTS.map((b) => (
              <Button
                key={b.id}
                size="sm"
                variant={bpId === b.id ? 'default' : 'outline'}
                className="rounded-full"
                onClick={() => {
                  setBpId(b.id);
                  setSelectedNodeId(b.nodes[0].id);
                }}
              >
                {b.title}
              </Button>
            ))}
          </div>

          <div className="grid gap-5 xl:grid-cols-[1.45fr_1fr]">
            <Card>
              <CardHeader className="pb-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="text-base">{blueprint.title}</CardTitle>
                  <Badge variant="secondary" className="font-mono text-[11px]">{blueprint.scale}</Badge>
                </div>
                <CardDescription>{blueprint.summary}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {/* Clean Interactive SVG System Diagram */}
                <div className="overflow-x-auto rounded-xl border bg-slate-950 p-3">
                  <svg viewBox="0 0 885 280" className="h-auto min-w-[680px] w-full" role="img" aria-label={`${blueprint.title} architecture diagram`}>
                    <defs>
                      <marker id="sd-arrow" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
                        <polygon points="0 0, 8 3.5, 0 7" fill="#34d399" />
                      </marker>
                    </defs>

                    {/* Subtle engineering grid */}
                    <pattern id="sd-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(148,163,184,0.08)" strokeWidth="1" />
                    </pattern>
                    <rect width="885" height="280" fill="url(#sd-grid)" rx="8" />

                    {/* Edges */}
                    {blueprint.edges.map(([fromId, toId, label]) => {
                      const from = blueprint.nodes.find((n) => n.id === fromId);
                      const to = blueprint.nodes.find((n) => n.id === toId);
                      if (!from || !to) return null;
                      const x1 = from.x + 158;
                      const y1 = from.y + 30;
                      const x2 = to.x - 4;
                      const y2 = to.y + 30;
                      const mx = (x1 + x2) / 2;
                      const my = (y1 + y2) / 2 - 8;
                      return (
                        <g key={`${fromId}-${toId}`}>
                          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#34d399" strokeWidth="2" strokeDasharray="5 3" markerEnd="url(#sd-arrow)" />
                          <text x={mx} y={my} textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="ui-monospace, monospace">
                            {label}
                          </text>
                        </g>
                      );
                    })}

                    {/* Interactive Architecture Nodes */}
                    {blueprint.nodes.map((node) => {
                      const col = NODE_COLORS[node.kind];
                      const isSelected = activeNode.id === node.id;
                      return (
                        <g
                          key={node.id}
                          onClick={() => setSelectedNodeId(node.id)}
                          style={{ cursor: 'pointer' }}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedNodeId(node.id); }}
                        >
                          <rect
                            x={node.x}
                            y={node.y}
                            width={158}
                            height={62}
                            rx={12}
                            fill={isSelected ? col.fill : '#0f172a'}
                            stroke={col.stroke}
                            strokeWidth={isSelected ? 3 : 1.6}
                          />
                          <text
                            x={node.x + 12}
                            y={node.y + 26}
                            fill={isSelected ? '#0f172a' : '#f8fafc'}
                            fontSize="12.5"
                            fontWeight="700"
                            fontFamily="system-ui, sans-serif"
                          >
                            {node.label}
                          </text>
                          <text
                            x={node.x + 12}
                            y={node.y + 45}
                            fill={isSelected ? '#334155' : '#94a3b8'}
                            fontSize="10"
                            fontFamily="ui-monospace, monospace"
                          >
                            {node.sub}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <p className="text-xs text-muted-foreground">
                  Click any node in the diagram above to inspect its latency budget, scaling strategy, failure mode, and interview tip.
                </p>

                <div className="rounded-xl border bg-muted/35 p-3.5">
                  <p className="mb-1.5 text-xs font-bold text-primary uppercase tracking-wide">Key Architectural Tradeoffs</p>
                  <ul className="flex flex-col gap-1.5 text-xs leading-relaxed">
                    {blueprint.tradeoffs.map((t) => (
                      <li key={t} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Right: Selected Component Inspector */}
            <Card className="h-fit border-primary/30">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="outline" className="font-mono text-[10px]">{NODE_COLORS[activeNode.kind].badge}</Badge>
                  <Badge variant="success" className="font-mono text-[11px]">{activeNode.latency}</Badge>
                </div>
                <CardTitle className="text-lg">{activeNode.label}</CardTitle>
                <CardDescription className="font-mono text-xs">{activeNode.sub}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3.5 text-xs leading-relaxed">
                <div className="rounded-lg border bg-muted/40 p-3">
                  <p className="mb-1 flex items-center gap-1.5 font-bold text-foreground">
                    <Zap className="size-3.5 text-primary" /> Scaling Strategy
                  </p>
                  <p className="text-muted-foreground">{activeNode.scaling}</p>
                </div>
                <div className="rounded-lg border bg-muted/40 p-3">
                  <p className="mb-1 flex items-center gap-1.5 font-bold text-foreground">
                    <Shield className="size-3.5 text-destructive" /> Failure Mode & Mitigation
                  </p>
                  <p className="text-muted-foreground">{activeNode.failureMode}</p>
                </div>
                <div className="rounded-lg border border-primary/25 bg-primary/5 p-3">
                  <p className="mb-1 flex items-center gap-1.5 font-bold text-primary">
                    <Cpu className="size-3.5" /> Interview Power Tip
                  </p>
                  <p className="text-foreground">{activeNode.interviewTip}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* TAB 2: Interactive Capacity & Latency Calculator */}
        <TabsContent value="estimator" className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Calculator className="size-4 text-primary" /> Back-of-the-Envelope Capacity Estimator
              </CardTitle>
              <CardDescription>Adjust traffic assumptions to compute QPS, bandwidth, storage, and Redis cache sizing in real time.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <label htmlFor="sd-dau">Daily Active Users (DAU)</label>
                  <span className="font-mono text-primary">{dauK >= 1000 ? `${(dauK / 1000).toFixed(1)}M` : `${dauK}k`} users</span>
                </div>
                <input id="sd-dau" type="range" min={10} max={5000} step={10} value={dauK} onChange={(e) => setDauK(Number(e.target.value))} className="w-full" />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <label htmlFor="sd-rpu">Requests per User / Day</label>
                  <span className="font-mono text-primary">{reqPerUser} req/day</span>
                </div>
                <input id="sd-rpu" type="range" min={5} max={200} step={5} value={reqPerUser} onChange={(e) => setReqPerUser(Number(e.target.value))} className="w-full" />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <label htmlFor="sd-kb">Avg Payload Size</label>
                  <span className="font-mono text-primary">{payloadKb} KB</span>
                </div>
                <input id="sd-kb" type="range" min={1} max={64} step={1} value={payloadKb} onChange={(e) => setPayloadKb(Number(e.target.value))} className="w-full" />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <label htmlFor="sd-rw">Read : Write Traffic Ratio</label>
                  <span className="font-mono text-primary">{readRatio}% Read / {100 - readRatio}% Write</span>
                </div>
                <input id="sd-rw" type="range" min={50} max={99} step={1} value={readRatio} onChange={(e) => setReadRatio(Number(e.target.value))} className="w-full" />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  ['Average QPS', calc.avgQps.toLocaleString(), Globe],
                  ['Peak QPS (3x)', calc.peakQps.toLocaleString(), Zap],
                  ['Peak Read / Write', `${calc.readQps} / ${calc.writeQps}`, Server],
                  ['Peak Bandwidth', `${calc.bandwidthMbps} Mbps`, Network],
                  ['5-Year Storage', `${calc.fiveYearTb} TB`, HardDrive],
                  ['Redis Cache (20%)', `${calc.cacheGb} GB`, Database],
                ].map(([label, val, Icon]) => {
                  const Ic = Icon as typeof Zap;
                  return (
                    <div key={String(label)} className="rounded-xl border bg-muted/40 p-3">
                      <p className="flex items-center gap-1 text-[11px] text-muted-foreground"><Ic className="size-3 text-primary" /> {String(label)}</p>
                      <p className="mt-1 font-mono text-base font-extrabold text-foreground">{String(val)}</p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Latency Numbers Every Engineer Should Know</CardTitle>
              <CardDescription>Reference benchmarks from Jeff Dean & system-design-primer</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {LATENCY_NUMBERS.map(([op, time, tier]) => (
                <div key={op} className="flex items-center justify-between rounded-lg border px-3 py-2 text-xs">
                  <span className="font-medium">{op}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[10px]">{tier}</Badge>
                    <span className="w-20 text-right font-mono font-bold text-primary">{time}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: Core Building Blocks & Top-Starred GitHub Repos */}
        <TabsContent value="blocks" className="flex flex-col gap-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CORE_BLOCKS.map((b) => (
              <Card key={b.title}>
                <CardContent className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold">{b.title}</p>
                    <Badge variant="secondary" className="text-[10px]">{b.badge}</Badge>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">{b.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Top-Starred UI/UX & System Design GitHub Repositories Powering CareerUp</CardTitle>
              <CardDescription>Verified live via GitHub star rankings</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {TOP_REPOS.map((r) => (
                <a
                  key={r.repo}
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col gap-1.5 rounded-xl border p-3.5 transition-colors hover:border-primary/60 hover:bg-muted/30"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-primary">{r.repo}</span>
                    <Badge variant="secondary" className="gap-1 font-mono text-[11px]">
                      <Star className="size-3 fill-amber-400 text-amber-500" /> {r.stars.toLocaleString()}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{r.role}</p>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-primary">
                    View on GitHub <ExternalLink className="size-3" />
                  </span>
                </a>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}
