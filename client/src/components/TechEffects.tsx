// Developer-Grade Technical UI Effects (zero extra npm dependencies, GPU-composited, reduced-motion safe):
// 1) DecryptedText (React Bits style hex/cipher scramble on scroll-in & hover)
// 2) HudFrame (Cosmic UI / Aceternity corner crosshairs + rotating laser Border Beam)
// 3) AnimatedArchitectureBeams (Magic UI style glowing MERN + AI + QR data pipeline diagram)
// 4) LiveBootTerminal (Magic UI / scificn style animated CLI production telemetry terminal)
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import {
  CheckCircle2, Cpu, Database, Globe2, Lock, RotateCcw, Server, ShieldCheck, Terminal,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const CIPHER_CHARS = '0123456789ABCDEF#/_<>:';

/** Scrambles text through technical hex/cipher characters before locking left-to-right. */
export function DecryptedText({
  text,
  className,
  triggerOnHover = true,
}: {
  text: string;
  className?: string;
  triggerOnHover?: boolean;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(text);
  const timerRef = useRef<number | null>(null);

  const runDecrypt = useCallback(() => {
    if (reduced) {
      setDisplay(text);
      return;
    }
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    let step = 0;
    const total = text.length;
    timerRef.current = window.setInterval(() => {
      step += 0.65;
      const locked = Math.floor(step);
      if (locked >= total) {
        setDisplay(text);
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        return;
      }
      const next = text
        .split('')
        .map((ch, i) => {
          if (ch === ' ' || ch === '·' || i < locked) return ch;
          return CIPHER_CHARS[(i * 7 + Math.floor(step * 3)) % CIPHER_CHARS.length];
        })
        .join('');
      setDisplay(next);
    }, 26);
  }, [text, reduced]);

  useEffect(() => {
    if (inView) runDecrypt();
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, [inView, runDecrypt]);

  return (
    <span
      ref={ref}
      onMouseEnter={triggerOnHover ? runDecrypt : undefined}
      className={cn('inline-block', className)}
    >
      {display}
    </span>
  );
}

/** Technical HUD Frame with crisp corner crosshairs & orbiting laser Border Beam. */
export function HudFrame({
  children,
  label,
  className,
}: {
  children: ReactNode;
  label?: string;
  className?: string;
}) {
  return (
    <div className={cn('relative overflow-hidden rounded-2xl p-[1px]', className)}>
      {/* Rotating Laser Border Beam */}
      <div
        aria-hidden="true"
        className="animate-border-beam pointer-events-none absolute -inset-[120%] opacity-65"
        style={{
          background:
            'conic-gradient(from 0deg, transparent 0deg, transparent 305deg, rgba(52, 211, 153, 0.95) 338deg, rgba(251, 191, 36, 0.75) 352deg, transparent 360deg)',
        }}
      />

      <div className="relative z-10 h-full overflow-hidden rounded-[15px] border border-white/10 bg-[#070c13] text-slate-100">
        {/* Corner HUD Brackets */}
        <span aria-hidden="true" className="pointer-events-none absolute top-2 left-2 h-2.5 w-2.5 border-t border-l border-emerald-400/70" />
        <span aria-hidden="true" className="pointer-events-none absolute top-2 right-2 h-2.5 w-2.5 border-t border-r border-emerald-400/70" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 h-2.5 w-2.5 border-b border-l border-emerald-400/70" />
        <span aria-hidden="true" className="pointer-events-none absolute right-2 bottom-2 h-2.5 w-2.5 border-r border-b border-emerald-400/70" />

        {label && (
          <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.02] px-4 py-2 font-mono text-[10px] tracking-[0.18em] text-emerald-300 uppercase">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
              {label}
            </span>
            <span className="text-slate-500">SYS::OK</span>
          </div>
        )}

        <div className="relative z-10 p-5">{children}</div>
      </div>
    </div>
  );
}

/* ---------- Animated Architecture Data-Flow Beams (Magic UI style) ---------- */
type ArchNodeId = 'react' | 'webgl' | 'api' | 'mongo' | 'gemini' | 'jws';

const ARCH_NODES: Record<ArchNodeId, { title: string; sub: string; detail: string }> = {
  react: { title: 'React 19 + Vite', sub: 'SPA + Edge Cache', detail: 'SWR instant hydration & lazy chunks' },
  webgl: { title: 'Three.js WebGL', sub: '3D Globe & Bloom', detail: '60fps GPU telemetry & skill topology' },
  api: { title: 'Express + WAF', sub: 'Zero-Trust Core', detail: 'Helmet CSP, Zod validation, RBAC & rate limits' },
  mongo: { title: 'MongoDB Atlas', sub: 'AWS Mumbai', detail: 'Pooled Mongoose persistence & TTL OTPs' },
  gemini: { title: 'Gemini AI Pilot', sub: 'Server-Only Key', detail: 'ATS scoring, outreach & study roadmaps' },
  jws: { title: 'JWS-HS256 QR', sub: 'Org-Signed Certs', detail: 'Tamper-proof public /verify/:id credentials' },
};

export function AnimatedArchitectureBeams() {
  const [activeNode, setActiveNode] = useState<ArchNodeId>('api');
  const activeInfo = ARCH_NODES[activeNode];

  const nodeBtn = (id: ArchNodeId, Icon: React.ElementType, accentClass = 'text-emerald-300') => {
    const selected = activeNode === id;
    return (
      <button
        type="button"
        onClick={() => setActiveNode(id)}
        onMouseEnter={() => setActiveNode(id)}
        aria-pressed={selected}
        className={cn(
          'relative z-10 flex w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all',
          selected
            ? 'border-emerald-400/75 bg-emerald-500/15 shadow-[0_0_20px_rgba(16,185,129,0.28)]'
            : 'border-white/12 bg-slate-900/90 hover:border-white/30',
        )}
      >
        <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/8', accentClass)}>
          <Icon className="size-4" />
        </span>
        <span className="min-w-0">
          <span className="block truncate font-mono text-[11px] font-bold text-white">{ARCH_NODES[id].title}</span>
          <span className="block truncate font-mono text-[9px] text-slate-400">{ARCH_NODES[id].sub}</span>
        </span>
      </button>
    );
  };

  return (
    <HudFrame label="LIVE SYSTEM TOPOLOGY · ANIMATED DATA BEAMS">
      <div className="relative">
        {/* Desktop SVG Animated Glowing Circuit Beams */}
        <svg
          viewBox="0 0 600 220"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden h-full w-full sm:block"
        >
          {/* Base circuit traces */}
          <g fill="none" stroke="rgba(148,163,184,0.2)" strokeWidth="1.5">
            <path d="M 160 58 C 215 58, 225 110, 260 110" />
            <path d="M 160 162 C 215 162, 225 110, 260 110" />
            <path d="M 340 110 C 375 110, 390 40, 440 40" />
            <path d="M 340 110 C 385 110, 395 110, 440 110" />
            <path d="M 340 110 C 375 110, 390 180, 440 180" />
          </g>

          {/* Animated glowing laser data packets */}
          <g fill="none" strokeWidth="2.4" strokeLinecap="round">
            <path d="M 160 58 C 215 58, 225 110, 260 110" stroke="#34d399" className="animate-beam-flow" />
            <path d="M 160 162 C 215 162, 225 110, 260 110" stroke="#38bdf8" className="animate-beam-flow-rev" />
            <path d="M 340 110 C 375 110, 390 40, 440 40" stroke="#34d399" className="animate-beam-flow" />
            <path d="M 340 110 C 385 110, 395 110, 440 110" stroke="#fbbf24" className="animate-beam-flow-rev" />
            <path d="M 340 110 C 375 110, 390 180, 440 180" stroke="#a78bfa" className="animate-beam-flow" />
          </g>
        </svg>

        {/* 3-Column Node Grid */}
        <div className="relative z-10 grid items-center gap-4 sm:grid-cols-[1fr_0.95fr_1fr]">
          <div className="flex flex-col gap-4">
            {nodeBtn('react', Globe2, 'text-emerald-300')}
            {nodeBtn('webgl', Cpu, 'text-sky-300')}
          </div>

          <div className="flex flex-col items-center justify-center">
            {nodeBtn('api', Server, 'text-emerald-400')}
          </div>

          <div className="flex flex-col gap-3">
            {nodeBtn('mongo', Database, 'text-emerald-300')}
            {nodeBtn('gemini', ShieldCheck, 'text-amber-300')}
            {nodeBtn('jws', Lock, 'text-violet-300')}
          </div>
        </div>
      </div>

      {/* Live Selected Node Spec Readout */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 font-mono text-[11px]">
        <span className="text-emerald-300">[{activeInfo.title}]</span>
        <span className="text-slate-300">{activeInfo.detail}</span>
      </div>
    </HudFrame>
  );
}

/* ---------- Live Animated Engineering Boot Terminal ---------- */
const BOOT_LINES = [
  { prefix: 'db', text: 'MongoDB Atlas (ap-south-1) pooled connection ready · 14ms', tone: 'text-emerald-300' },
  { prefix: 'sec', text: 'Helmet strict CSP + 2yr HSTS Preload + SafeLine WAF active', tone: 'text-sky-300' },
  { prefix: 'edu', text: '83+ curated videos · 14 server-graded mock exams synced', tone: 'text-emerald-300' },
  { prefix: 'cert', text: 'JWS-HS256 cryptographic QR certificate verifier online', tone: 'text-amber-300' },
  { prefix: 'ci', text: 'GitHub Actions CI: 20/20 smoke tests passed · edge p95 12ms', tone: 'text-emerald-400' },
];

export function LiveBootTerminal() {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const reduced = useReducedMotion();
  const [visibleCount, setVisibleCount] = useState(reduced ? BOOT_LINES.length : 0);
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      setVisibleCount(BOOT_LINES.length);
      return;
    }
    setVisibleCount(0);
    const timers: number[] = [];
    BOOT_LINES.forEach((_, idx) => {
      const id = window.setTimeout(() => setVisibleCount(idx + 1), 220 + idx * 320);
      timers.push(id);
    });
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [inView, runId, reduced]);

  return (
    <HudFrame label="PRODUCTION DIAGNOSTICS CLI">
      <div ref={ref} className="flex flex-col gap-3 font-mono text-xs">
        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2 text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1.5 text-slate-200">
            <Terminal className="size-3.5 text-emerald-400" /> careerup@vercel-edge:~$ npm run verify:prod
          </span>
          <button
            type="button"
            onClick={() => setRunId((r) => r + 1)}
            aria-label="Re-run diagnostics terminal"
            className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] text-slate-300 transition hover:border-emerald-400/50 hover:text-white"
          >
            <RotateCcw className="size-3" /> Re-run
          </button>
        </div>

        <div className="flex min-h-[144px] flex-col gap-2">
          {BOOT_LINES.slice(0, visibleCount).map((line) => (
            <motion.div
              key={`${runId}-${line.prefix}`}
              initial={reduced ? undefined : { opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-start gap-2 text-[11px] leading-relaxed"
            >
              <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-400" />
              <span className="shrink-0 rounded bg-white/8 px-1.5 text-[10px] text-slate-400 uppercase">{line.prefix}</span>
              <span className={line.tone}>{line.text}</span>
            </motion.div>
          ))}
          <div className="mt-auto flex items-center gap-1.5 pt-1 text-[11px] text-slate-400">
            <span className="text-emerald-400">$</span>
            <span>{visibleCount >= BOOT_LINES.length ? 'All systems nominal · ready for launch' : 'Running live checks...'}</span>
            <span className="inline-block h-3.5 w-1.5 animate-pulse bg-emerald-400" aria-hidden="true" />
          </div>
        </div>
      </div>
    </HudFrame>
  );
}
