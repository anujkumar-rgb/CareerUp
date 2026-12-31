// Scroll-Driven Storytelling & Interactive Career Tower Explorer:
// 1) Scroll-Driven Day-to-Night Arch Portal Reveal + Overlapping Editorial Type + Floating Dark Glass Stat Cards (EAGLE / raasta / SERPENT)
// 2) Deep-Emerald "IMAGINE" Blueprint-to-Production Interactive Morph
// 3) Interactive Architectural Career Tower Explorer (EVARA): Day / Night / Aerial views, hoverable floors, linked unit availability table & CTA panel
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import {
  ArrowRight, Award, CheckCircle2, Code2, Compass, Eye, Layers, Moon, Sparkles, Sun, Zap,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SPRING_SNAPPY, SPRING_WEIGHTED } from '@/components/MotionPrimitives';

interface TowerUnit {
  code: string;
  role: string;
  duration: string;
  band: string;
  status: 'AVAILABLE' | 'HIGH DEMAND';
}

interface CareerFloor {
  level: number;
  label: string;
  title: string;
  ctc: string;
  skills: string[];
  proof: string;
  units: TowerUnit[];
}

const CAREER_FLOORS: CareerFloor[] = [
  {
    level: 1,
    label: 'Floor 01',
    title: 'Level 1 · Student Intern',
    ctc: '₹25k – ₹60k / mo',
    skills: ['React', 'Node.js', 'Git', 'MongoDB'],
    proof: '2 Shipped Projects + 1 Verified QR Certificate',
    units: [
      { code: 'F1-A', role: 'Full Stack Intern (MERN)', duration: '8–12 wks', band: '₹35k/mo', status: 'AVAILABLE' },
      { code: 'F1-B', role: 'Frontend UI Engineer Intern', duration: '8 wks', band: '₹30k/mo', status: 'AVAILABLE' },
      { code: 'F1-C', role: 'GenAI Builder Intern', duration: '10 wks', band: '₹50k/mo', status: 'HIGH DEMAND' },
    ],
  },
  {
    level: 2,
    label: 'Floor 02',
    title: 'Level 2 · SDE-1 (Fresher)',
    ctc: '₹8 – ₹18 LPA',
    skills: ['TypeScript', 'REST APIs', 'DSA', 'CI/CD'],
    proof: 'ATS Score ≥85% + 14 Mock Exams Passed',
    units: [
      { code: 'F2-A', role: 'Software Development Engineer I', duration: 'Full-Time', band: '₹12–18 LPA', status: 'AVAILABLE' },
      { code: 'F2-B', role: 'Backend API Engineer (Node/Go)', duration: 'Full-Time', band: '₹10–16 LPA', status: 'AVAILABLE' },
      { code: 'F2-C', role: 'Product Frontend Engineer', duration: 'Full-Time', band: '₹9–15 LPA', status: 'AVAILABLE' },
    ],
  },
  {
    level: 3,
    label: 'Floor 03',
    title: 'Level 3 · SDE-2 (Full Stack)',
    ctc: '₹20 – ₹38 LPA',
    skills: ['System Design', 'Docker', 'Caching', 'AppSec'],
    proof: 'Production Scale Deployment + Mentorship',
    units: [
      { code: 'F3-A', role: 'Senior Full Stack Engineer', duration: 'Full-Time', band: '₹24–36 LPA', status: 'AVAILABLE' },
      { code: 'F3-B', role: 'Cloud & Platform Engineer', duration: 'Full-Time', band: '₹22–34 LPA', status: 'HIGH DEMAND' },
      { code: 'F3-C', role: 'Application Security Engineer', duration: 'Full-Time', band: '₹20–32 LPA', status: 'AVAILABLE' },
    ],
  },
  {
    level: 4,
    label: 'Floor 04',
    title: 'Level 4 · Staff Architect',
    ctc: '₹45+ LPA',
    skills: ['Distributed Systems', 'GenAI/RAG', 'Zero-Trust', 'SLO/p95'],
    proof: 'Multi-Service Architecture & Open-Source Impact',
    units: [
      { code: 'F4-A', role: 'Staff Systems Architect', duration: 'Full-Time', band: '₹48–70 LPA', status: 'AVAILABLE' },
      { code: 'F4-B', role: 'Principal AI Platform Lead', duration: 'Full-Time', band: '₹55+ LPA', status: 'HIGH DEMAND' },
    ],
  },
];

type TowerView = 'day' | 'night' | 'aerial';

export default function ScrollShowcase({ signedIn = false }: { signedIn?: boolean }) {
  const portalRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: portalRef,
    offset: ['start end', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, SPRING_WEIGHTED);

  // Spring-weighted parallax, inset-to-full-bleed clip-path frame & Day-to-Night interpolation
  const portalScale = useTransform(smoothScroll, [0.08, 0.52], [0.88, 1.04]);
  const portalClip = useTransform(
    smoothScroll,
    [0.08, 0.52],
    ['inset(6% 8% 6% 8% round 140px 140px 24px 24px)', 'inset(0% 0% 0% 0% round 28px)'],
  );
  const leftX = useTransform(smoothScroll, [0.08, 0.52], [18, -14]);
  const rightX = useTransform(smoothScroll, [0.08, 0.52], [-18, 14]);
  // True Day -> Warm Golden-Hour Sunset -> Obsidian Night transition (#7 Sunset scroll)
  const sunsetOverlayOpacity = useTransform(smoothScroll, [0.12, 0.36, 0.58], [0, 0.88, 0]);
  const nightOverlayOpacity = useTransform(smoothScroll, [0.34, 0.68], [0, 0.95]);

  const [morphPct, setMorphPct] = useState(64);
  const [floorIdx, setFloorIdx] = useState(1);
  const [selectedUnitCode, setSelectedUnitCode] = useState<string>('F2-A');
  const [towerView, setTowerView] = useState<TowerView>('night');

  const activeFloor = CAREER_FLOORS[floorIdx] ?? CAREER_FLOORS[0];
  const activeUnit = activeFloor.units.find((u) => u.code === selectedUnitCode) ?? activeFloor.units[0];

  const selectFloor = (idx: number) => {
    setFloorIdx(idx);
    const floor = CAREER_FLOORS[idx];
    if (floor?.units[0]) setSelectedUnitCode(floor.units[0].code);
  };

  const isDarkTower = towerView !== 'day';
  const towerHeroImg =
    towerView === 'night'
      ? '/showcase/global-domains.jpg'
      : towerView === 'aerial'
        ? '/showcase/launch-dark.jpg'
        : '/showcase/campus-collab.jpg';

  return (
    <div className="flex flex-col gap-12">
      {/* 1. Scroll-Driven Day-to-Night Arch Portal Reveal + Floating Dark Glass Stat Cards */}
      <section
        ref={portalRef}
        className="relative overflow-hidden rounded-3xl border bg-[#f5f2eb] px-6 py-12 text-slate-900 shadow-lg md:px-10 md:py-16"
      >
        {/* Smooth scroll-driven Sunset -> Night gradient overlays (Day -> Golden Sunset -> Obsidian Night) */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: sunsetOverlayOpacity }}
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#fdba74] via-[#fb923c] to-[#7c2d12]"
        />
        <motion.div
          aria-hidden="true"
          style={{ opacity: nightOverlayOpacity }}
          className="pointer-events-none absolute inset-0 bg-[#080d14]"
        />

        <div className="relative z-10 mx-auto flex max-w-5xl flex-col gap-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/35 bg-amber-500/15 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-amber-700 uppercase backdrop-blur-xs dark:text-amber-300">
              <Sparkles className="size-3" /> Sunset Scroll · Day → Sunset → Night
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <div className="ambient-glass flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-[11px] text-white">
                <Zap className="size-3 text-emerald-400" />
                <span className="font-bold tabular-nums">12ms</span>
                <span className="text-slate-400">edge p95</span>
              </div>
              <div className="ambient-glass flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-[11px] text-white">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                <span className="font-bold tabular-nums">99.98%</span>
                <span className="text-slate-400">live SLA</span>
              </div>
            </div>
          </div>

          <div className="grid items-center gap-8 md:grid-cols-[1fr_minmax(250px,340px)_1fr]">
            <motion.div style={{ x: leftX }} className="text-center md:text-right">
              <p className="font-mono text-[10px] tracking-[0.22em] text-amber-500 uppercase">Editorial Craft · 8-pt Grid</p>
              <h2 className="font-editorial mt-2 text-4xl leading-[1.02] font-normal text-white mix-blend-difference sm:text-5xl">
                Your career looks <span className="italic">different</span>
              </h2>
            </motion.div>

            {/* Overlapping Parallax Centerpiece Portal with scroll-linked clip-path expansion */}
            <motion.div
              style={{ scale: portalScale, clipPath: portalClip }}
              className="relative mx-auto flex h-80 w-full max-w-[340px] flex-col items-center justify-between overflow-hidden rounded-[28px] border border-white/25 p-5 text-center text-white shadow-2xl will-change-transform"
            >
              <img
                src="/showcase/launch-dark.jpg"
                alt="CareerUp Launchpad — Launch Your Career Higher"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-slate-950/50" />
              <span className="relative z-10 rounded-full border border-white/25 bg-black/50 px-3 py-1 font-mono text-[10px] tracking-widest uppercase backdrop-blur-xs">
                Scroll Portal · CareerUp
              </span>
              <div className="relative z-10 flex w-full flex-col items-center gap-2">
                <p className="font-editorial text-2xl font-normal drop-shadow">
                  From Campus <span className="italic text-emerald-300">to Offer</span>
                </p>
                <div className="ambient-glass flex w-full items-center justify-around rounded-xl px-3 py-2 font-mono text-[10px]">
                  <span><strong className="text-emerald-300">83+</strong> Videos</span>
                  <span className="text-white/20">|</span>
                  <span><strong className="text-amber-300">14</strong> Exams</span>
                  <span className="text-white/20">|</span>
                  <span><strong className="text-sky-300">QR</strong> Verified</span>
                </div>
              </div>
            </motion.div>

            <motion.div style={{ x: rightX }} className="text-center md:text-left">
              <h2 className="font-editorial text-4xl leading-[1.02] font-normal text-amber-400 sm:text-5xl">
                from <span className="italic">here.</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                Scroll down to watch the canvas shift smoothly from sunlit editorial paper into deep studio night — backed by real MongoDB Atlas telemetry.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Deep Emerald "IMAGINE" Section — Interactive Blueprint-to-Production Morph */}
      <section className="relative overflow-hidden rounded-3xl border border-emerald-900/40 bg-[#0a1f18] px-6 py-12 text-stone-100 shadow-xl md:px-10 md:py-16">
        <span
          aria-hidden="true"
          className="font-editorial pointer-events-none absolute top-2 left-6 select-none text-7xl font-normal tracking-[0.18em] text-white/[0.04] uppercase sm:text-9xl"
        >
          IMAGINE
        </span>

        <div className="relative z-10 grid items-center gap-8 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <Badge variant="outline" className="w-fit border-amber-400/40 bg-amber-400/10 font-mono text-[10px] tracking-wider text-amber-300 uppercase">
              <Sparkles className="mr-1 size-3" /> Blueprint to Live Proof
            </Badge>
            <h2 className="font-editorial text-4xl leading-[1.05] font-normal sm:text-5xl">
              Every extraordinary career begins with{' '}
              <span className="text-amber-300 italic">proof.</span>
            </h2>
            <p className="max-w-lg text-sm leading-relaxed text-emerald-100/80">
              Slide the architectural blueprint to see how CareerUp transforms raw student ideas into deployed MERN builds, ATS-ready resumes, and cryptographically signed QR credentials.
            </p>
            <div className="mt-2 flex flex-col gap-2">
              <div className="flex items-center justify-between font-mono text-[11px] text-emerald-200/90">
                <span>WIREFRAME BLUEPRINT</span>
                <span className="text-amber-300 tabular-nums">{morphPct}% SHIPPED</span>
                <span>PRODUCTION LAUNCHPAD</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={morphPct}
                onChange={(e) => setMorphPct(Number(e.target.value))}
                aria-label="Blueprint to Production slider"
                className="h-2 w-full cursor-pointer accent-amber-400"
              />
            </div>
          </div>

          {/* Morphing Architectural Card: Wireframe Sketch -> Full Production Card */}
          <div className="relative h-72 overflow-hidden rounded-2xl border border-emerald-400/25 bg-slate-950/60 shadow-2xl">
            <div className="tech-grid-bg absolute inset-0 flex flex-col justify-between p-6 font-mono text-xs text-emerald-300/80">
              <div className="flex items-center justify-between border-b border-dashed border-emerald-400/30 pb-2">
                <span className="inline-flex items-center gap-1.5"><Layers className="size-4" /> BLUEPRINT · SPEC v1.0</span>
                <span>[ WIREFRAME ]</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-dashed border-emerald-400/40 p-3">
                  <p className="text-[10px] text-emerald-400">MODULE 01</p>
                  <p className="mt-1 text-white/75">MERN REST + JWT/OTP</p>
                </div>
                <div className="rounded-lg border border-dashed border-emerald-400/40 p-3">
                  <p className="text-[10px] text-emerald-400">MODULE 02</p>
                  <p className="mt-1 text-white/75">ATS + Mock Simulator</p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-dashed border-emerald-400/30 pt-2 text-[10px]">
                <span>STATUS: DRAFTING ARCHITECTURE</span>
                <span><Code2 className="inline size-3.5" /> SCHEMA READY</span>
              </div>
            </div>

            <div
              style={{ clipPath: `inset(0 ${100 - morphPct}% 0 0)` }}
              className="absolute inset-0 transition-[clip-path] duration-75"
            >
              <img
                src="/showcase/hero-light.jpg"
                alt="CareerUp Launchpad — Learn, Build, Grow"
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-slate-950/90 to-transparent px-4 py-3 font-mono text-[10px] text-white">
                <span className="inline-flex items-center gap-1"><Award className="size-3.5 text-amber-300" /> JWS-HS256 QR</span>
                <span className="inline-flex items-center gap-1 text-emerald-300"><CheckCircle2 className="size-3.5" /> 20/20 CI PASSING</span>
              </div>
            </div>

            <div
              style={{ left: `${morphPct}%` }}
              className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.9)]"
            />
          </div>
        </div>
      </section>

      {/* 3. EVARA-Style Interactive Career Tower Explorer (Hover Floors + Day/Night/Aerial + Linked Bottom Dashboard) */}
      <section
        className={`relative overflow-hidden rounded-3xl border px-6 py-10 transition-colors duration-300 md:px-10 md:py-12 ${
          isDarkTower ? 'border-white/10 bg-[#080d14] text-slate-100' : 'border-stone-200 bg-[#f7f5f0] text-slate-900'
        }`}
      >
        {/* Top Bar with View Modes */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] tracking-[0.22em] text-primary uppercase">
              Interactive Tower Explorer · Hover or Slide Floors
            </p>
            <h2 className="font-editorial mt-1 text-3xl font-normal sm:text-4xl">
              Inspect every <span className="italic">career elevation</span>
            </h2>
          </div>

          <div className="flex items-center gap-1 rounded-full border border-current/15 p-1">
            {([
              { id: 'day', label: 'Day', icon: Sun },
              { id: 'night', label: 'Night', icon: Moon },
              { id: 'aerial', label: 'Aerial', icon: Eye },
            ] as const).map((mode) => {
              const active = towerView === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setTowerView(mode.id)}
                  className={`relative inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'text-primary-foreground'
                      : isDarkTower
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="tower-view-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-full bg-primary shadow-xs"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <mode.icon className="size-3.5" /> {mode.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Architectural Facade with Hoverable Floor Bands */}
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-slate-950">
            <img
              src={towerHeroImg}
              alt={`CareerUp Tower ${towerView} architectural view`}
              loading="lazy"
              className="h-72 w-full object-cover opacity-55 transition-all duration-500 sm:h-80"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-slate-950/60" />

            {/* Stacked Interactive Architectural Floor Overlay */}
            <div className="absolute inset-0 flex flex-col justify-center gap-2 p-5 sm:p-6">
              {CAREER_FLOORS.slice().reverse().map((floor) => {
                const idx = floor.level - 1;
                const active = floorIdx === idx;
                return (
                  <button
                    key={floor.level}
                    type="button"
                    onMouseEnter={() => selectFloor(idx)}
                    onClick={() => selectFloor(idx)}
                    className={`group flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-all ${
                      active
                        ? 'border-emerald-400/80 bg-emerald-500/20 text-white shadow-[0_0_24px_rgba(16,185,129,0.28)] backdrop-blur-md'
                        : 'border-white/15 bg-black/45 text-slate-200 backdrop-blur-xs hover:border-white/35 hover:bg-black/65'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex size-7 items-center justify-center rounded-lg font-mono text-[11px] font-bold ${
                          active ? 'bg-emerald-400 text-slate-950' : 'bg-white/10 text-slate-300'
                        }`}
                      >
                        0{floor.level}
                      </span>
                      <div>
                        <p className="text-xs font-bold tracking-wide sm:text-sm">{floor.title}</p>
                        <p className="hidden text-[11px] text-slate-300 sm:block">{floor.skills.join(' · ')}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-emerald-300 tabular-nums">{floor.ctc}</span>
                      <span className="hidden rounded-full border border-emerald-400/35 bg-emerald-400/15 px-2 py-0.5 font-mono text-[9px] text-emerald-300 uppercase sm:inline-block">
                        {floor.units.length} tracks
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right-Hand Linked Detail & CTA Panel (EVARA Inspector) */}
          <div
            className={`flex flex-col justify-between gap-5 rounded-2xl border p-6 ${
              isDarkTower ? 'border-white/10 bg-white/[0.03]' : 'border-stone-200 bg-white shadow-xs'
            }`}
          >
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] tracking-widest text-primary uppercase">
                  {activeFloor.label} · {activeUnit.code}
                </span>
                <Badge className="border-emerald-500/30 bg-emerald-500/15 font-mono text-[10px] text-emerald-500 uppercase hover:bg-emerald-500/15">
                  {activeUnit.status}
                </Badge>
              </div>

              <div>
                <h3 className="text-xl font-bold tracking-tight">{activeUnit.role}</h3>
                <p className="mt-1 font-mono text-2xl font-extrabold text-primary tabular-nums">{activeUnit.band}</p>
                <p className={`mt-2 text-xs ${isDarkTower ? 'text-slate-400' : 'text-slate-600'}`}>
                  Track Length: <strong>{activeUnit.duration}</strong> · Elevation: <strong>{activeFloor.title}</strong>
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {activeFloor.skills.map((s) => (
                  <Badge key={s} variant={isDarkTower ? 'secondary' : 'outline'} className="font-mono text-[11px]">
                    {s}
                  </Badge>
                ))}
              </div>

              <div
                className={`rounded-xl border p-3.5 text-xs ${
                  isDarkTower ? 'border-white/10 bg-black/30 text-slate-300' : 'border-stone-200 bg-stone-50 text-slate-700'
                }`}
              >
                <p className="font-mono text-[10px] tracking-wider text-primary uppercase">Required Proof-of-Work</p>
                <p className="mt-1 leading-relaxed">{activeFloor.proof}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <Button className="flex-1 rounded-full" asChild>
                <Link to={signedIn ? '/roadmap' : '/signup'}>
                  <Compass className="size-4" /> Start {activeFloor.label} Roadmap <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                variant="outline"
                className={`rounded-full ${isDarkTower ? 'border-white/20 bg-white/5 text-white hover:bg-white/10' : ''}`}
                asChild
              >
                <Link to={signedIn ? '/skill-gap' : '/login'}>Check Gap</Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Linked Bottom Dashboard Listing Available Units / Specs / Status Badges */}
        <div className="mt-6 w-full max-w-full overflow-x-auto rounded-2xl border border-current/10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <table className="w-full text-left text-xs">
            <thead className={isDarkTower ? 'bg-white/[0.04] text-slate-400' : 'bg-stone-100 text-slate-600'}>
              <tr className="font-mono text-[10px] tracking-wider uppercase">
                <th className="hidden px-4 py-3 sm:table-cell">Unit ID</th>
                <th className="px-3 py-3 sm:px-4">Career Track</th>
                <th className="hidden px-4 py-3 md:table-cell">Duration</th>
                <th className="px-3 py-3 sm:px-4">Comp Band</th>
                <th className="px-3 py-3 text-right sm:px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-current/10">
              {activeFloor.units.map((unit) => {
                const selected = unit.code === activeUnit.code;
                return (
                  <tr
                    key={unit.code}
                    onClick={() => setSelectedUnitCode(unit.code)}
                    className={`cursor-pointer transition ${
                      selected
                        ? isDarkTower
                          ? 'bg-emerald-500/10'
                          : 'bg-emerald-50'
                        : isDarkTower
                          ? 'hover:bg-white/[0.03]'
                          : 'hover:bg-stone-50'
                    }`}
                  >
                    <td className="hidden px-4 py-3 font-mono font-semibold text-primary sm:table-cell">{unit.code}</td>
                    <td className="px-3 py-3 font-semibold sm:px-4">{unit.role}</td>
                    <td className={`hidden px-4 py-3 md:table-cell ${isDarkTower ? 'text-slate-400' : 'text-slate-600'}`}>{unit.duration}</td>
                    <td className="px-3 py-3 font-mono font-semibold whitespace-nowrap tabular-nums sm:px-4">{unit.band}</td>
                    <td className="px-3 py-3 text-right sm:px-4">
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 font-mono text-[9px] font-semibold whitespace-nowrap text-emerald-500 sm:px-2.5 sm:text-[10px]">
                        <span className="size-1.5 rounded-full bg-emerald-400" /> {unit.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
