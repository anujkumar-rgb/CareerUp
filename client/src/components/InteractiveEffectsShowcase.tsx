// Interactive 10-Effect Showcase inspired by @ryannaghib's "10 website effects AI won't add unless you ASK":
// #1 Glass Shatter, #2 Silk Page, #3 Flashlight Mode trigger, #4 Pour Scroll, #5 Pond Ripple trigger,
// #6 Photo Trail, #7 Sunset Scroll (in ScrollShowcase), #8 Follow Text, #9 Tactile Paper Book Flip, #10 Liquid Glass.
import { useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import {
  BookOpen, ChevronLeft, ChevronRight, Droplets, Flashlight, RotateCcw, Sparkles, Waves,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LUXURY_EASE, SPRING_SNAPPY, SPRING_WEIGHTED } from '@/components/MotionPrimitives';
import { triggerWaterDrop } from '@/components/WaterDropOverlay';

/* ---------- #1 Glass Shatter Geometry (16 interlocking crystalline polygons) ---------- */
const SHARDS = [
  { id: 0, clip: 'polygon(0% 0%, 28% 0%, 22% 48%, 0% 38%)', dx: -95, dy: -65, rot: -38 },
  { id: 1, clip: 'polygon(28% 0%, 54% 0%, 48% 42%, 22% 48%)', dx: -32, dy: -90, rot: -22 },
  { id: 2, clip: 'polygon(54% 0%, 78% 0%, 74% 46%, 48% 42%)', dx: 38, dy: -88, rot: 26 },
  { id: 3, clip: 'polygon(78% 0%, 100% 0%, 100% 42%, 74% 46%)', dx: 102, dy: -58, rot: 42 },
  { id: 4, clip: 'polygon(0% 38%, 22% 48%, 18% 74%, 0% 72%)', dx: -115, dy: 12, rot: -48 },
  { id: 5, clip: 'polygon(22% 48%, 48% 42%, 44% 72%, 18% 74%)', dx: -44, dy: 24, rot: -24 },
  { id: 6, clip: 'polygon(48% 42%, 74% 46%, 70% 76%, 44% 72%)', dx: 48, dy: 28, rot: 30 },
  { id: 7, clip: 'polygon(74% 46%, 100% 42%, 100% 74%, 70% 76%)', dx: 118, dy: 18, rot: 46 },
  { id: 8, clip: 'polygon(0% 72%, 18% 74%, 26% 100%, 0% 100%)', dx: -98, dy: 96, rot: -55 },
  { id: 9, clip: 'polygon(18% 74%, 44% 72%, 52% 100%, 26% 100%)', dx: -34, dy: 115, rot: -28 },
  { id: 10, clip: 'polygon(44% 72%, 70% 76%, 76% 100%, 52% 100%)', dx: 36, dy: 118, rot: 34 },
  { id: 11, clip: 'polygon(70% 76%, 100% 74%, 100% 100%, 76% 100%)', dx: 105, dy: 98, rot: 52 },
];

function GlassShatterTile() {
  const [shattered, setShattered] = useState(false);

  return (
    <div className="relative flex h-64 flex-col justify-between overflow-hidden rounded-2xl border border-white/15 bg-[#080e16] p-5 text-white">
      {/* Revealed reward beneath the glass */}
      <div className="relative z-0 flex h-full flex-col items-center justify-center gap-2 text-center">
        <Badge className="border-emerald-400/40 bg-emerald-500/20 font-mono text-[10px] text-emerald-300 uppercase">
          Glass Broken · Proof Unlocked
        </Badge>
        <p className="font-editorial text-3xl text-white">
          90+ ATS <span className="italic text-emerald-300">Shortlist</span>
        </p>
        <p className="max-w-xs text-xs text-slate-300">
          Verified QR credentials, real MERN builds, and zero paywalls.
        </p>
        {shattered && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setShattered(false)}
            className="mt-1 rounded-full border-white/25 bg-white/10 text-xs text-white hover:bg-white/20"
          >
            <RotateCcw className="size-3.5" /> Reassemble Glass
          </Button>
        )}
      </div>

      {/* Shatterable Crystalline Glass Pane (12 shards) */}
      <div
        role="button"
        tabIndex={shattered ? -1 : 0}
        aria-label={shattered ? 'Glass pane shattered' : 'Click to shatter glass pane'}
        onClick={() => { if (!shattered) setShattered(true); }}
        onKeyDown={(e) => { if (!shattered && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setShattered(true); } }}
        className={`absolute inset-0 z-10 ${shattered ? 'pointer-events-none' : 'cursor-pointer'}`}
      >
        {SHARDS.map((s) => (
          <motion.div
            key={s.id}
            style={{ clipPath: s.clip }}
            animate={
              shattered
                ? { x: s.dx, y: s.dy, rotate: s.rot, scale: 0.78, opacity: 0 }
                : { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }
            }
            transition={
              shattered
                ? { duration: 0.78, ease: [0.16, 1, 0.3, 1] }
                : { type: 'spring', stiffness: 220, damping: 24 }
            }
            className="absolute inset-0 border border-white/25 bg-gradient-to-br from-white/25 via-emerald-300/10 to-slate-900/75 backdrop-blur-md will-change-transform"
          />
        ))}

        {!shattered && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center">
            <span className="rounded-full border border-white/30 bg-black/45 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-emerald-300 uppercase backdrop-blur-xs">
              01 · Glass Shatter
            </span>
            <p className="font-editorial text-2xl text-white drop-shadow">
              Break the <span className="italic">resume ceiling.</span>
            </p>
            <span className="font-mono text-[11px] text-white/80">Click glass to shatter ✦</span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- #2 Silk Page (Tactile Hanging Fabric / Sheet Ripple) ---------- */
function SilkPageTile() {
  const [pt, setPt] = useState({ x: 0.5, y: 0.5, active: false });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPt({
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
      active: true,
    });
  };

  const skewX = pt.active ? (pt.x - 0.5) * 6 : 0;
  const rotY = pt.active ? (pt.x - 0.5) * 14 : 0;
  const rotX = pt.active ? (0.5 - pt.y) * 10 : 0;

  return (
    <div
      onMouseMove={onMove}
      onMouseLeave={() => setPt({ x: 0.5, y: 0.5, active: false })}
      className="relative flex h-64 items-center justify-center overflow-hidden rounded-2xl border bg-[#f3ece4] p-5 text-[#2c221d]"
    >
      {/* Draped silk hanging sheet responding smoothly to pointer waves */}
      <div
        style={{
          transform: `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) skewX(${skewX}deg)`,
        }}
        className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-xl border border-[#d6c7b8] bg-gradient-to-br from-[#fdfaf6] via-[#f4ece2] to-[#e9dccd] p-5 shadow-[0_18px_36px_-18px_rgba(72,49,34,0.35)] transition-transform duration-200 ease-out will-change-transform"
      >
        {/* Dynamic silk cloth specular fold wave */}
        <div
          aria-hidden="true"
          style={{
            background: `linear-gradient(${105 + (pt.x - 0.5) * 55}deg, transparent 10%, rgba(255,255,255,0.75) ${Math.round(pt.x * 65 + 15)}%, rgba(180,148,118,0.18) ${Math.round(pt.x * 65 + 32)}%, transparent 88%)`,
          }}
          className="pointer-events-none absolute inset-0 transition-all duration-150"
        />

        <div className="relative z-10 flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-[#7c624d] uppercase">
          <span>02 · Silk Page</span>
          <span>Glide cursor</span>
        </div>

        <div className="relative z-10">
          <p className="font-editorial text-3xl leading-none font-normal text-[#2b1f18]">
            Soft as <span className="italic text-[#8b5e3c]">moonlight.</span>
          </p>
          <p className="mt-2 max-w-xs text-xs text-[#614c3d]">
            Fluid sheet-drape physics that bends and catches specular fabric folds as your cursor glides across the surface.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-2 font-mono text-[10px] text-[#7c624d]">
          <Waves className="size-3.5" /> Tactile Silk Cloth Surface
        </div>
      </div>
    </div>
  );
}

/* ---------- #4 Pour Scroll (Scroll-Driven Fluid Pour Vessel) ---------- */
function PourScrollTile() {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, SPRING_WEIGHTED);
  const fillPct = useTransform(smooth, [0.1, 0.72], [18, 92]);
  const [manualPct, setManualPct] = useState<number | null>(null);
  const [liveFill, setLiveFill] = useState(56);

  useMotionValueEvent(fillPct, 'change', (v) => {
    if (manualPct === null) setLiveFill(Math.round(v));
  });

  const displayPct = manualPct ?? liveFill;

  return (
    <div
      ref={ref}
      className="relative flex h-64 flex-col justify-between overflow-hidden rounded-2xl border border-emerald-900/35 bg-[#081512] p-5 text-white"
    >
      {/* Pouring liquid stream from top spout */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 w-1 -translate-x-1/2 bg-gradient-to-b from-emerald-300/90 via-emerald-400/75 to-transparent"
        style={{ height: `${Math.max(10, 100 - displayPct)}%` }}
      />

      {/* Rising liquid volume with SVG sine wave meniscus */}
      <div
        aria-hidden="true"
        style={{ height: `${displayPct}%` }}
        className="pointer-events-none absolute right-0 bottom-0 left-0 bg-gradient-to-t from-emerald-600/80 via-emerald-500/55 to-emerald-400/45 transition-[height] duration-150"
      >
        <svg viewBox="0 0 320 24" preserveAspectRatio="none" className="absolute -top-4 left-0 h-5 w-full fill-emerald-400/55">
          <path d="M0 12 Q 40 2 80 12 T 160 12 T 240 12 T 320 12 L320 24 L0 24 Z" />
        </svg>
      </div>

      <div className="relative z-10 flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-emerald-300 uppercase">
        <span>04 · Pour Scroll</span>
        <span className="tabular-nums">{displayPct}% FILLED</span>
      </div>

      <div className="relative z-10">
        <p className="font-editorial text-3xl leading-none">
          Skills, <span className="italic text-emerald-200">poured slow.</span>
        </p>
        <p className="mt-1.5 text-xs text-emerald-100/85">
          Scroll the page (or scrub below) to watch the liquid readiness vessel fill smoothly.
        </p>
      </div>

      <div className="relative z-10 flex items-center gap-2">
        <input
          type="range"
          min={10}
          max={100}
          value={displayPct}
          onChange={(e) => setManualPct(Number(e.target.value))}
          aria-label="Pour scroll fluid level"
          className="h-1.5 w-full cursor-pointer accent-emerald-300"
        />
        {manualPct !== null && !reduced && (
          <button
            type="button"
            onClick={() => setManualPct(null)}
            className="shrink-0 font-mono text-[10px] text-emerald-200 underline"
          >
            Auto
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- #6 Photo Trail (Cursor-Spawning Editorial Photo Cards) ---------- */
const TRAIL_IMAGES = [
  { src: '/showcase/launch-dark.jpg', label: 'Launchpad' },
  { src: '/showcase/hero-light.jpg', label: 'Studio' },
  { src: '/showcase/campus-collab.jpg', label: 'Campus' },
  { src: '/showcase/global-domains.jpg', label: 'Global' },
];

interface TrailShot {
  id: number;
  x: number;
  y: number;
  rot: number;
  src: string;
  label: string;
}

function PhotoTrailTile() {
  const [shots, setShots] = useState<TrailShot[]>([]);
  const lastSpawn = useRef({ x: 0, y: 0, t: 0, idx: 0, seq: 0 });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const now = performance.now();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const dist = Math.hypot(x - lastSpawn.current.x, y - lastSpawn.current.y);
    if (dist < 38 || now - lastSpawn.current.t < 95) return;

    const img = TRAIL_IMAGES[lastSpawn.current.idx % TRAIL_IMAGES.length];
    const id = ++lastSpawn.current.seq;
    lastSpawn.current = { x, y, t: now, idx: lastSpawn.current.idx + 1, seq: id };

    const rot = ((id % 5) - 2) * 5.5;
    setShots((prev) => [...prev.slice(-5), { id, x, y, rot, src: img.src, label: img.label }]);

    window.setTimeout(() => {
      setShots((prev) => prev.filter((s) => s.id !== id));
    }, 1050);
  };

  return (
    <div
      onMouseMove={onMove}
      onClick={onMove}
      className="relative flex h-64 cursor-crosshair flex-col items-center justify-center overflow-hidden rounded-2xl border bg-card p-5 text-center"
    >
      <span className="pointer-events-none absolute top-4 left-4 z-20 font-mono text-[10px] tracking-[0.2em] text-primary uppercase">
        06 · Photo Trail
      </span>
      <span className="pointer-events-none absolute top-4 right-4 z-20 font-mono text-[10px] text-muted-foreground">
        Move cursor inside
      </span>

      <p className="font-editorial pointer-events-none relative z-10 text-4xl font-normal tracking-tight text-foreground sm:text-5xl">
        CareerUp <span className="italic text-primary">Gallery</span>
      </p>
      <p className="pointer-events-none relative z-10 mt-1 text-xs text-muted-foreground">
        Sweep across this canvas to spawn a floating editorial trail of campus builds.
      </p>

      <AnimatePresence>
        {shots.map((shot) => (
          <motion.div
            key={shot.id}
            initial={{ opacity: 0, scale: 0.55, rotate: shot.rot - 8 }}
            animate={{ opacity: 1, scale: 1, rotate: shot.rot }}
            exit={{ opacity: 0, scale: 0.85, y: 18 }}
            transition={{ duration: 0.35, ease: LUXURY_EASE }}
            style={{ left: shot.x - 42, top: shot.y - 52 }}
            className="pointer-events-none absolute z-20 w-[84px] overflow-hidden rounded-lg border-2 border-white bg-slate-950 shadow-xl"
          >
            <img src={shot.src} alt={shot.label} className="h-[74px] w-full object-cover" />
            <p className="bg-white px-1.5 py-0.5 text-center font-mono text-[8px] font-bold text-slate-900 uppercase">
              {shot.label}
            </p>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/* ---------- #8 Follow Text (3D Extruded Cursor-Following Typography) ---------- */
function FollowTextTile() {
  const [vec, setVec] = useState({ x: 0, y: 0 });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setVec({
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
    });
  };

  return (
    <div
      onMouseMove={onMove}
      onMouseLeave={() => setVec({ x: 0, y: 0 })}
      className="aura-obsidian relative flex h-64 flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/15 p-5 text-center text-white"
    >
      <span className="pointer-events-none absolute top-4 left-4 font-mono text-[10px] tracking-[0.2em] text-emerald-300 uppercase">
        08 · Follow Text
      </span>
      <span className="pointer-events-none absolute top-4 right-4 font-mono text-[10px] text-slate-400">
        3D Extruded Cursor Track
      </span>

      <div
        style={{
          transform: `perspective(800px) rotateX(${(-vec.y * 16).toFixed(1)}deg) rotateY(${(vec.x * 18).toFixed(1)}deg)`,
        }}
        className="relative transition-transform duration-150 ease-out will-change-transform"
      >
        {[4, 3, 2, 1].map((layer) => (
          <span
            key={layer}
            aria-hidden="true"
            style={{
              transform: `translate3d(${(-vec.x * layer * 2.6).toFixed(1)}px, ${(-vec.y * layer * 2.6).toFixed(1)}px, 0)`,
              opacity: 0.14 + (5 - layer) * 0.08,
            }}
            className="pointer-events-none absolute inset-0 block text-4xl font-black tracking-tight text-emerald-400 uppercase sm:text-5xl"
          >
            WE SHIP PROOF
          </span>
        ))}
        <span className="relative z-10 block text-4xl font-black tracking-tight text-white uppercase drop-shadow-lg sm:text-5xl">
          WE SHIP PROOF
        </span>
      </div>

      <p className="mt-4 text-xs text-slate-400">
        Multi-layer 3D perspective typography leaning dynamically toward your pointer.
      </p>
    </div>
  );
}

/* ---------- #9 Tactile Warm-Paper 3D Book Flip ("CareerUp Placement Playbook") ---------- */
const PLAYBOOK_SPREADS = [
  {
    page: 1,
    chapter: 'Chapter I · Coding & DSA',
    leftTitle: 'Master the 45 Core Patterns',
    leftBody:
      'Skip random grinding. CareerUp maps sliding window, graphs, DP, and system-design patterns directly against live company interview rounds.',
    stat: '14 Server-Graded Mock Exams',
    rightTitle: 'Daily 45-Min Sprint Habit',
    rightBullets: [
      'Solve 2 pattern problems inside Monaco VS Code Sandbox',
      'Log your focus sprint to keep your 12-week heatmap green',
      'Unlock an automatic JWS-HS256 QR certificate at 80%+',
    ],
  },
  {
    page: 2,
    chapter: 'Chapter II · Proof of Work',
    leftTitle: 'Ship Real MERN & AI Builds',
    leftBody:
      'Recruiters skim resumes in 6 seconds, but live deployed projects with real architecture diagrams and peer reviews stop the scroll.',
    stat: 'Ship Launchpad · Peer Reviews',
    rightTitle: 'Anatomy of a Hired Project',
    rightBullets: [
      'Live Vercel URL + clean GitHub CI badge',
      'Real MongoDB Atlas persistence + Zod validation',
      'Publish on Launchpad for Rocket Boosts & feedback',
    ],
  },
  {
    page: 3,
    chapter: 'Chapter III · ATS & Referrals',
    leftTitle: 'Beat the Automated Filter',
    leftBody:
      'Paste any live job description into our ATS Resume Scorer to spot missing keywords instantly, then send crisp alumni referral outreach.',
    stat: '40+ Synced Tech Companies',
    rightTitle: 'Referral Playbook Checklist',
    rightBullets: [
      'Match ≥85% of required JD skills before applying',
      'Attach your scannable public QR certificate link',
      'Follow up cleanly via CareerPilot Cold Outreach Writer',
    ],
  },
];

function TactileBookFlip() {
  const [pageIdx, setPageIdx] = useState(0);
  const [flipDir, setFlipDir] = useState(1);
  const spread = PLAYBOOK_SPREADS[pageIdx];

  const turnPage = (next: number) => {
    const clamped = Math.max(0, Math.min(PLAYBOOK_SPREADS.length - 1, next));
    if (clamped === pageIdx) return;
    setFlipDir(clamped > pageIdx ? 1 : -1);
    setPageIdx(clamped);
  };

  return (
    <div className="rounded-3xl border border-[#ded2c0] bg-[#efe7da] p-5 shadow-md md:p-8 dark:border-stone-800 dark:bg-stone-900">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] text-amber-800 uppercase dark:text-amber-400">
            <BookOpen className="size-3.5" /> 09 · Tactile Paper Book Flip
          </span>
          <h3 className="font-editorial mt-1 text-3xl font-normal text-stone-900 dark:text-stone-100">
            The CareerUp <span className="italic">Placement Playbook</span>
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={pageIdx === 0}
            onClick={() => turnPage(pageIdx - 1)}
            className="rounded-full bg-white/80 text-stone-900 hover:bg-white"
            aria-label="Previous playbook page"
          >
            <ChevronLeft className="size-4" /> Prev
          </Button>
          <span className="font-mono text-xs font-semibold text-stone-700 tabular-nums dark:text-stone-300">
            Spread {pageIdx + 1} / {PLAYBOOK_SPREADS.length}
          </span>
          <Button
            type="button"
            size="sm"
            disabled={pageIdx === PLAYBOOK_SPREADS.length - 1}
            onClick={() => turnPage(pageIdx + 1)}
            className="rounded-full"
            aria-label="Next playbook page"
          >
            Flip Page <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      {/* 3D Perspective Two-Page Tactile Warm Paper Spread */}
      <div style={{ perspective: 1600 }} className="relative mx-auto max-w-4xl">
        <AnimatePresence mode="wait" custom={flipDir}>
          <motion.div
            key={spread.page}
            initial={{ rotateY: flipDir > 0 ? 55 : -55, opacity: 0.35 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: flipDir > 0 ? -65 : 65, opacity: 0.25 }}
            transition={{ duration: 0.48, ease: LUXURY_EASE }}
            style={{ transformStyle: 'preserve-3d' }}
            className="tactile-paper relative grid overflow-hidden rounded-2xl border border-[#d6c8b2] shadow-[0_22px_44px_-22px_rgba(45,32,16,0.45)] md:grid-cols-2"
          >
            {/* Realistic center book spine crease shadow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 left-1/2 hidden w-8 -translate-x-1/2 bg-gradient-to-r from-transparent via-stone-900/12 to-transparent md:block"
            />

            {/* Left Page */}
            <div
              onClick={() => pageIdx > 0 && turnPage(pageIdx - 1)}
              className={`flex flex-col justify-between gap-4 p-6 md:p-8 ${pageIdx > 0 ? 'cursor-pointer' : ''}`}
            >
              <div>
                <p className="font-mono text-[10px] tracking-[0.2em] text-amber-800 uppercase">{spread.chapter}</p>
                <h4 className="font-editorial mt-2 text-3xl leading-tight font-normal text-stone-900">
                  {spread.leftTitle}
                </h4>
                <p className="mt-3 text-sm leading-relaxed text-stone-700">{spread.leftBody}</p>
              </div>
              <div className="flex items-center justify-between border-t border-stone-300/80 pt-3 font-mono text-[10px] text-stone-500">
                <span>{spread.stat}</span>
                <span>p. {spread.page * 2 - 1}</span>
              </div>
            </div>

            {/* Right Page */}
            <div
              onClick={() => pageIdx < PLAYBOOK_SPREADS.length - 1 && turnPage(pageIdx + 1)}
              className={`flex flex-col justify-between gap-4 border-t border-stone-300/70 p-6 md:border-t-0 md:border-l md:p-8 ${
                pageIdx < PLAYBOOK_SPREADS.length - 1 ? 'cursor-pointer' : ''
              }`}
            >
              <div>
                <p className="font-mono text-[10px] tracking-[0.2em] text-emerald-800 uppercase">Actionable Checklist</p>
                <h4 className="font-editorial mt-2 text-2xl font-normal italic text-stone-900">
                  {spread.rightTitle}
                </h4>
                <ul className="mt-4 flex flex-col gap-2.5 text-sm text-stone-800">
                  {spread.rightBullets.map((b, i) => (
                    <li key={b} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-emerald-700/35 bg-emerald-700/10 font-mono text-[10px] font-bold text-emerald-900">
                        {i + 1}
                      </span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex items-center justify-between border-t border-stone-300/80 pt-3 font-mono text-[10px] text-stone-500">
                <span>{pageIdx < PLAYBOOK_SPREADS.length - 1 ? 'Click page to turn →' : 'End of preview'}</span>
                <span>p. {spread.page * 2}</span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ---------- Main Consolidated 10-Effect Interactive Showcase Section ---------- */
export default function InteractiveEffectsShowcase({
  flashlightOn,
  onToggleFlashlight,
}: {
  flashlightOn: boolean;
  onToggleFlashlight: () => void;
}) {
  const [activeLiquidTab, setActiveLiquidTab] = useState<'Glass' | 'Paper' | 'Liquid'>('Liquid');

  return (
    <section id="effects-lab" className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge variant="secondary" className="font-mono text-[10px] tracking-[0.2em] uppercase">
            <Sparkles className="mr-1 size-3 text-primary" /> 10 Signature Tactile Web Effects · All Interactive
          </Badge>
          <h2 className="font-editorial mt-2 text-4xl font-normal tracking-tight sm:text-5xl">
            Glass, paper, silk &amp; <span className="italic text-primary">liquid physics</span>
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
            Click, glide, scroll, and flip right inside CareerUp — built natively with zero heavy dependencies.
          </p>
        </div>

        {/* #10 Liquid Glass Refractive Command Pill + #3 Flashlight + #5 Pond Ripple Controls */}
        <div className="liquid-glass flex flex-wrap items-center gap-1.5 rounded-full p-1.5">
          {(['Glass', 'Paper', 'Liquid'] as const).map((t) => {
            const active = activeLiquidTab === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setActiveLiquidTab(t)}
                className={`relative rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  active ? 'text-primary-foreground' : 'text-foreground/80 hover:text-foreground'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="liquid-glass-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full bg-primary shadow-xs"
                  />
                )}
                <span className="relative z-10">{t}</span>
              </button>
            );
          })}
          <span className="mx-1 h-4 w-px bg-current opacity-20" aria-hidden="true" />
          <button
            type="button"
            onClick={onToggleFlashlight}
            aria-pressed={flashlightOn}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
              flashlightOn ? 'bg-amber-400 text-slate-950 shadow-xs' : 'text-foreground hover:bg-foreground/10'
            }`}
          >
            <Flashlight className="size-3.5" /> {flashlightOn ? 'Flashlight: ON' : 'Flashlight'}
          </button>
          <button
            type="button"
            onClick={(e) => triggerWaterDrop(e.clientX, e.clientY, 1.35)}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-foreground transition hover:bg-foreground/10"
          >
            <Droplets className="size-3.5 text-primary" /> Ripple
          </button>
        </div>
      </div>

      {/* #9 Tactile Paper Book Flip Spread */}
      <TactileBookFlip />

      {/* 5 Interactive Micro-Effect Tiles (#1 Glass Shatter, #2 Silk Page, #4 Pour Scroll, #6 Photo Trail, #8 Follow Text) */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <GlassShatterTile />
        <SilkPageTile />
        <PourScrollTile />
        <div className="md:col-span-1 lg:col-span-2">
          <PhotoTrailTile />
        </div>
        <FollowTextTile />
      </div>
    </section>
  );
}
