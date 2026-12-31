// Luxury Scroll-Driven Storytelling Showcase inspired by editorial architectural web design:
// 1) Split-headline Arch Portal Reveal (scales smoothly on scroll via motion/react useScroll + useTransform)
// 2) Deep-emerald "IMAGINE" Blueprint-to-Production Interactive Morph Section
import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { Award, CheckCircle2, Code2, Layers, Moon, Rocket, Sparkles, Sun } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const CAREER_FLOORS = [
  { level: 1, title: 'Level 1 · Student Intern', ctc: '₹25k – ₹60k / mo', skills: ['React', 'Node.js', 'Git', 'MongoDB'], proof: '2 Shipped Projects + 1 Verified QR Certificate' },
  { level: 2, title: 'Level 2 · SDE-1 (Fresher)', ctc: '₹8 – ₹18 LPA', skills: ['TypeScript', 'REST APIs', 'DSA', 'CI/CD'], proof: 'ATS Score ≥85% + 14 Mock Exams Passed' },
  { level: 3, title: 'Level 3 · SDE-2 (Full Stack)', ctc: '₹20 – ₹38 LPA', skills: ['System Design', 'Docker', 'Caching', 'AppSec'], proof: 'Production Scale Deployment + Mentorship' },
  { level: 4, title: 'Level 4 · Staff Architect', ctc: '₹45+ LPA', skills: ['Distributed Systems', 'GenAI/RAG', 'Zero-Trust', 'SLO/p95'], proof: 'Multi-Service Architecture & Open-Source Impact' },
];

export default function ScrollShowcase() {
  const portalRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: portalRef,
    offset: ['start end', 'end start'],
  });

  const portalScale = useTransform(scrollYProgress, [0.05, 0.5], [0.84, 1.06]);
  const portalRadius = useTransform(scrollYProgress, [0.05, 0.5], ['140px 140px 24px 24px', '28px 28px 28px 28px']);
  const leftX = useTransform(scrollYProgress, [0.05, 0.5], [16, -12]);
  const rightX = useTransform(scrollYProgress, [0.05, 0.5], [-16, 12]);
  const [morphPct, setMorphPct] = useState(62);
  const [floorIdx, setFloorIdx] = useState(1);
  const [nightView, setNightView] = useState(true);
  const activeFloor = CAREER_FLOORS[floorIdx] ?? CAREER_FLOORS[0];

  return (
    <div className="flex flex-col gap-10">
      {/* 1. Split Editorial Headline + Scroll-Triggered Expanding Arch Portal */}
      <section
        ref={portalRef}
        className="relative overflow-hidden rounded-3xl border bg-gradient-to-b from-amber-50/70 via-stone-100/60 to-background px-6 py-12 dark:from-slate-900 dark:via-slate-950 dark:to-background sm:px-10 sm:py-16"
      >
        <div className="mx-auto grid max-w-5xl items-center gap-6 md:grid-cols-[1fr_minmax(240px,340px)_1fr]">
          <motion.div style={{ x: leftX }} className="text-center md:text-right">
            <p className="font-mono text-[10px] tracking-[0.2em] text-amber-700 uppercase dark:text-amber-400">Next-Gen Student Platform</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Your career looks different
            </h2>
          </motion.div>

          <motion.div
            style={{ scale: portalScale, borderRadius: portalRadius }}
            className="careerup-hero relative mx-auto flex h-72 w-full max-w-[320px] flex-col items-center justify-between overflow-hidden border border-white/25 p-5 text-center text-white shadow-2xl"
          >
            <span className="rounded-full border border-white/25 bg-black/25 px-3 py-1 font-mono text-[10px] tracking-widest uppercase backdrop-blur-xs">
              Scroll Portal · CareerUp
            </span>
            <div className="flex flex-col items-center gap-2">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-xs">
                <Rocket className="size-6 text-amber-300" />
              </span>
              <p className="font-serif text-xl font-semibold">From Campus to Offer</p>
              <p className="text-xs text-white/85">83+ Videos · 14 Mock Exams · Verified QR Certificates</p>
            </div>
            <div className="flex items-center gap-2 font-mono text-[10px] text-emerald-200">
              <span className="size-1.5 animate-pulse rounded-full bg-emerald-300" /> LIVE MERN ARCHITECTURE
            </div>
          </motion.div>

          <motion.div style={{ x: rightX }} className="text-center md:text-left">
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-amber-700 sm:text-4xl dark:text-amber-400">
              From here.
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Scroll to expand the portal — built with GPU-composited motion transforms, real MongoDB Atlas telemetry, and zero recruiter clutter.
            </p>
          </motion.div>
        </div>
      </section>

      {/* 2. Deep Emerald "IMAGINE" Section — Interactive Blueprint-to-Production Morph */}
      <section className="relative overflow-hidden rounded-3xl border border-emerald-900/40 bg-[#0d241c] px-6 py-12 text-stone-100 shadow-xl sm:px-10 sm:py-16">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-4 left-6 select-none font-serif text-6xl font-bold tracking-[0.22em] text-white/[0.04] uppercase sm:text-8xl"
        >
          IMAGINE
        </span>

        <div className="relative z-10 grid items-center gap-8 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <Badge variant="outline" className="w-fit border-amber-400/40 bg-amber-400/10 font-mono text-[10px] tracking-wider text-amber-300 uppercase">
              <Sparkles className="mr-1 size-3" /> Blueprint to Live Proof
            </Badge>
            <h2 className="font-serif text-3xl leading-tight font-semibold sm:text-5xl">
              Every extraordinary career begins with{' '}
              <span className="text-amber-400 italic">proof.</span>
            </h2>
            <p className="max-w-lg text-sm leading-relaxed text-emerald-100/80">
              Slide the architectural blueprint below to see how CareerUp transforms raw student ideas into deployed MERN builds, ATS-ready resumes, and cryptographically signed QR credentials.
            </p>
            <div className="mt-2 flex flex-col gap-2">
              <div className="flex items-center justify-between font-mono text-[11px] text-emerald-200/90">
                <span>WIREFRAME BLUEPRINT</span>
                <span className="text-amber-300">{morphPct}% SHIPPED</span>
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
            {/* Layer 1: Architectural Blueprint Wireframe */}
            <div className="tech-grid-bg absolute inset-0 flex flex-col justify-between p-5 font-mono text-xs text-emerald-300/80">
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

            {/* Layer 2: Clipped Full-Color Production Build Revealed by Slider */}
            <div
              style={{ clipPath: `inset(0 ${100 - morphPct}% 0 0)` }}
              className="absolute inset-0 flex flex-col justify-between bg-gradient-to-br from-emerald-600 via-teal-700 to-slate-900 p-5 text-white transition-[clip-path] duration-75"
            >
              <div className="flex items-center justify-between border-b border-white/20 pb-2">
                <span className="inline-flex items-center gap-1.5 font-semibold"><Rocket className="size-4 text-amber-300" /> CareerUp Live Production</span>
                <Badge className="bg-amber-400 text-slate-950">VERIFIED</Badge>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-white/20 bg-white/10 p-3 backdrop-blur-xs">
                  <p className="text-[10px] text-amber-200 uppercase">Verified Credential</p>
                  <p className="mt-1 flex items-center gap-1 font-bold"><Award className="size-3.5 text-amber-300" /> JWS-HS256 QR</p>
                </div>
                <div className="rounded-xl border border-white/20 bg-white/10 p-3 backdrop-blur-xs">
                  <p className="text-[10px] text-emerald-200 uppercase">CI/CD &amp; Tests</p>
                  <p className="mt-1 flex items-center gap-1 font-bold"><CheckCircle2 className="size-3.5 text-emerald-300" /> 20/20 Passing</p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-white/20 pt-2 font-mono text-[10px] text-emerald-100">
                <span>TLS 1.3 · SAFELINE WAF · p95 &lt;500ms</span>
                <span className="text-amber-300">LIVE ON VERCEL</span>
              </div>
            </div>

            {/* Vertical Divider Handle */}
            <div
              style={{ left: `${morphPct}%` }}
              className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.9)]"
            />
          </div>
        </div>
      </section>

      {/* 3. Interactive Career Level Ladder Explorer (Floor-by-Floor Slider + Day/Night Mode) */}
      <section
        className={`relative overflow-hidden rounded-3xl border px-6 py-10 transition-colors duration-300 sm:px-10 ${
          nightView ? 'border-slate-800 bg-slate-950 text-slate-100' : 'border-stone-200 bg-stone-50 text-slate-900'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] tracking-[0.2em] text-primary uppercase">Interactive Career Tower</p>
            <h2 className="mt-1 font-serif text-2xl font-semibold sm:text-3xl">Explore Every Career Level</h2>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setNightView((v) => !v)}
            className={nightView ? 'border-slate-700 bg-slate-900 text-slate-100 hover:bg-slate-800' : ''}
          >
            {nightView ? <><Sun className="size-3.5 text-amber-400" /> Day View</> : <><Moon className="size-3.5" /> Night View</>}
          </Button>
        </div>

        <div className="mt-6 grid items-center gap-6 lg:grid-cols-[240px_1fr]">
          <div className="flex flex-col gap-2">
            {CAREER_FLOORS.slice().reverse().map((f) => {
              const idx = f.level - 1;
              const active = floorIdx === idx;
              return (
                <button
                  key={f.level}
                  type="button"
                  onClick={() => setFloorIdx(idx)}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                    active
                      ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                      : nightView
                        ? 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700'
                        : 'border-stone-200 bg-white text-slate-700 hover:border-primary/40'
                  }`}
                >
                  <span>Floor 0{f.level}</span>
                  <span className="font-mono text-[10px] opacity-85">{f.ctc}</span>
                </button>
              );
            })}
          </div>

          <div
            className={`flex flex-col gap-4 rounded-2xl border p-6 transition-all ${
              nightView ? 'border-slate-800 bg-slate-900/80' : 'border-stone-200 bg-white shadow-xs'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xl font-bold">{activeFloor.title}</h3>
              <Badge variant="default" className="font-mono text-xs">{activeFloor.ctc}</Badge>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {activeFloor.skills.map((s) => (
                <Badge key={s} variant={nightView ? 'secondary' : 'outline'} className="font-mono text-[11px]">{s}</Badge>
              ))}
            </div>
            <p className={`text-sm ${nightView ? 'text-slate-300' : 'text-slate-600'}`}>
              <strong>Required Proof-of-Work:</strong> {activeFloor.proof}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
