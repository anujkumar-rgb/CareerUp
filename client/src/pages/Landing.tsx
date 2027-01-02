// Public Home / Landing Page for CareerUp Launchpad:
// Obsidian AURA + UNITEDCARRIERS 3D Globe Hero, Scroll Day-to-Night Showcase, Cursor-Tracking 3D Fanned Glass Deck,
// EVARA Interactive Tower Explorer, SERPENT Filterable Opportunities Grid, and floating AI status widget.
import { lazy, Suspense, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import {
  ArrowDown, ArrowRight, BadgeCheck, BarChart3, BookMarked, Building2, Code2, Compass,
  Cpu, Droplets, Filter, Flame, Flashlight, Globe2, Moon, Rocket, ShieldCheck, Sparkles, Sun, Swords, Terminal, Wifi, X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CompanyLogo } from '@/components/common';
import ScrollShowcase from '@/components/ScrollShowcase';
import FannedCardArc from '@/components/FannedCardArc';
import InteractiveEffectsShowcase from '@/components/InteractiveEffectsShowcase';
import FlashlightOverlay from '@/components/FlashlightOverlay';
import { openCookieSettings } from '@/components/CookieConsent';
import { AnimatedArchitectureBeams, DecryptedText, LiveBootTerminal } from '@/components/TechEffects';
import TiltCard from '@/components/TiltCard';
import { PinnedHorizontalRail, ScrollStoryProgress } from '@/components/PinnedHorizontalRail';
import { LUXURY_EASE, MagneticButton, MaskReveal, ScrollGradientText, SPRING_SNAPPY } from '@/components/MotionPrimitives';
import { isWaterDropEnabled, setWaterDropEnabled } from '@/components/WaterDropOverlay';
import { COLLEGES, COMPANIES, COURSES, HACKATHONS, INTERNSHIPS, JOBS, ROLES } from '@/data/catalog';
import { useStore } from '@/store';

const CareerGlobe3D = lazy(() => import('@/components/three/CareerGlobe3D'));

const FEATURES = [
  {
    icon: Rocket,
    tag: 'Proof-of-Work',
    title: 'Ship Launchpad',
    desc: 'Launch real student projects with build logs, earn Rocket Boosts, and get structured Praise / Suggestion / Question reviews.',
  },
  {
    icon: Swords,
    tag: 'Live Prep',
    title: 'Peer Prep Arena + VS Code Sandbox',
    desc: 'Book 1-on-1 mock interviews with seniors, get honest Resume Roasts, and solve coding challenges inside an embedded Monaco IDE.',
  },
  {
    icon: Compass,
    tag: 'Three.js WebGL',
    title: '3D Skill Topology & Gap Analyzer',
    desc: 'Orbit your interactive 3D skill galaxy with bloom lighting — see mastered vs. missing skills and close gaps in one click.',
  },
  {
    icon: BookMarked,
    tag: 'Campus Intel',
    title: 'Placement Playbooks',
    desc: 'Real company rounds, exact questions asked, and insider tips embedded right inside every job and internship page.',
  },
  {
    icon: Flame,
    tag: 'Consistency',
    title: 'Daily Career Sprints & Analytics',
    desc: 'Log daily focused wins, build streaks, climb your college XP leaderboard, and track velocity with live Recharts telemetry.',
  },
  {
    icon: Wifi,
    tag: 'Real-Time MERN',
    title: 'Live Messaging & Alumni Referrals',
    desc: 'Socket.IO real-time messaging with online presence, private connection groups, and direct campus alumni referral requests.',
  },
];

const STACK = [
  'MongoDB Atlas + Mongoose', 'Express + Zod + Helmet CSP', 'React 19 + TypeScript',
  'Socket.IO Real-Time', 'Three.js 3D Globe & WebGL', 'Monaco VS Code IDE',
  'Recharts Telemetry', 'JWS-HS256 QR Certificates',
];

type OppCategory = 'All' | 'Engineering' | 'AI & Data' | 'Internships';

interface OpportunityItem {
  id: string;
  kind: 'job' | 'internship';
  title: string;
  company: string;
  location: string;
  comp: string;
  meta: string;
  skills: string[];
  verified: boolean;
  category: Exclude<OppCategory, 'All'>;
}

export default function Landing() {
  const { me, state, accent, toggleTheme } = useStore();
  const [oppTab, setOppTab] = useState<OppCategory>('All');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [showFloatingStatus, setShowFloatingStatus] = useState(true);
  const [waterDropsOn, setWaterDropsOn] = useState<boolean>(() => isWaterDropEnabled());
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [headerCompact, setHeaderCompact] = useState(false);
  const { scrollY } = useScroll();

  // Smart sticky header: compacts on scroll, hides cleanly on scroll down, reappears on scroll up
  useMotionValueEvent(scrollY, 'change', (latest) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHeaderCompact(latest > 36);
    if (latest > 180 && latest - prev > 6) {
      setHeaderHidden(true);
    } else if (prev - latest > 4 || latest < 80) {
      setHeaderHidden(false);
    }
  });

  const toggleWaterDrops = () => {
    const next = !waterDropsOn;
    setWaterDropsOn(next);
    setWaterDropEnabled(next);
  };

  const featuredCompanies = COMPANIES.slice(0, 12);

  const unifiedOpps = useMemo<OpportunityItem[]>(() => {
    const jobItems: OpportunityItem[] = JOBS.slice(0, 8).map((j) => {
      const text = `${j.title} ${j.skills.join(' ')}`.toLowerCase();
      const isAi = /(ai|ml|data|python|llm|analytics|scientist)/.test(text);
      return {
        id: j.id,
        kind: 'job',
        title: j.title,
        company: j.company,
        location: j.location,
        comp: j.salary || 'Competitive CTC',
        meta: j.type || 'Full-Time',
        skills: j.skills,
        verified: Boolean(j.verified),
        category: isAi ? 'AI & Data' : 'Engineering',
      };
    });

    const internItems: OpportunityItem[] = INTERNSHIPS.slice(0, 6).map((i) => ({
      id: i.id,
      kind: 'internship',
      title: i.title,
      company: i.company,
      location: i.location,
      comp: i.stipend,
      meta: i.duration,
      skills: i.skills,
      verified: Boolean(i.verified),
      category: 'Internships',
    }));

    return [...jobItems, ...internItems];
  }, []);

  const filteredOpps = useMemo(() => {
    return unifiedOpps
      .filter((item) => (oppTab === 'All' ? true : item.category === oppTab))
      .filter((item) => (verifiedOnly ? item.verified : true))
      .slice(0, 6);
  }, [unifiedOpps, oppTab, verifiedOnly]);

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <ScrollStoryProgress />
      <FlashlightOverlay active={flashlightOn} onExit={() => setFlashlightOn(false)} />

      {/* Smart Sticky Liquid Glass Navbar (compacts on scroll, hides on scroll down, springs back on scroll up) */}
      <motion.header
        animate={{ y: headerHidden ? '-100%' : '0%' }}
        transition={{ duration: 0.28, ease: LUXURY_EASE }}
        className={`sticky top-0 z-50 border-b border-border/70 transition-shadow ${
          headerCompact ? 'liquid-glass shadow-sm' : 'bg-background/85 backdrop-blur-md'
        }`}
      >
        <div className={`mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 transition-[height] duration-200 md:px-6 ${headerCompact ? 'h-14' : 'h-16'}`}>
          <Link to="/welcome" className="flex items-center gap-2.5 font-bold tracking-tight">
            <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
              <Rocket className="size-4" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-base font-extrabold">CareerUp</span>
              <span className="font-mono text-[9px] font-semibold tracking-[0.2em] text-primary uppercase">Launchpad</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex" aria-label="Landing">
            <a href="#features" className="transition hover:text-foreground">Features</a>
            <a href="#effects-lab" className="transition hover:text-foreground">Effects</a>
            <a href="#opportunities" className="transition hover:text-foreground">Opportunities</a>
            <a href="#stack" className="transition hover:text-foreground">Architecture</a>
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setFlashlightOn((v) => !v)}
              aria-label={flashlightOn ? 'Disable flashlight mode' : 'Enable flashlight mode'}
              aria-pressed={flashlightOn}
              title={flashlightOn ? 'Flashlight Mode: ON (Esc to exit)' : 'Flashlight Mode'}
              className={`hidden rounded-full sm:inline-flex ${flashlightOn ? 'bg-amber-400/20 text-amber-500' : 'text-muted-foreground'}`}
            >
              <Flashlight className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleWaterDrops}
              aria-label={waterDropsOn ? 'Disable water drop ripple effect' : 'Enable water drop ripple effect'}
              aria-pressed={waterDropsOn}
              title={waterDropsOn ? 'Water Drop Effect: ON' : 'Water Drop Effect: OFF'}
              className={`rounded-full ${waterDropsOn ? 'text-primary' : 'text-muted-foreground opacity-60'}`}
            >
              <Droplets className="size-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme" className="rounded-full">
              {state.theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>
            {me ? (
              <>
                <Button variant="outline" size="sm" className="hidden rounded-full sm:inline-flex" asChild><Link to="/signup">Sign up</Link></Button>
                <Button size="sm" className="rounded-full" asChild>
                  <Link to="/">
                    <span className="hidden sm:inline">Command Center</span>
                    <span className="sm:hidden">Dashboard</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" className="rounded-full px-2.5 sm:px-3" asChild><Link to="/login">Log in</Link></Button>
                <Button size="sm" className="rounded-full px-3 sm:px-4" asChild>
                  <Link to="/signup">
                    <span className="hidden sm:inline">Sign up free</span>
                    <span className="sm:hidden">Sign up</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </motion.header>

      <main className="mx-auto flex max-w-6xl flex-col gap-16 px-4 py-8 md:px-6 md:py-12">
        {/* Luxury Obsidian AURA + UNITEDCARRIERS 3D Globe Hero */}
        <section id="hero" className="aura-obsidian relative overflow-hidden rounded-3xl border border-white/10 p-6 text-white shadow-2xl md:p-12">
          {/* Concentric radial rings, drifting ambient orb, vertical studio light beams & fine film grain */}
          <div aria-hidden="true" className="aura-rings pointer-events-none absolute inset-0 opacity-85" />
          <div aria-hidden="true" className="aura-grain pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-overlay" />
          <div
            aria-hidden="true"
            className="animate-ambient-drift pointer-events-none absolute -top-24 -left-24 size-96 rounded-full bg-emerald-500/20 blur-3xl"
          />
          <div aria-hidden="true" className="aura-beam pointer-events-none absolute top-0 left-1/4 h-full w-24 opacity-20" />
          <div aria-hidden="true" className="aura-beam pointer-events-none absolute top-0 right-1/4 h-full w-20 opacity-15" />

          <div className="relative z-10 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div className="flex min-w-0 flex-col gap-6">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: LUXURY_EASE }}
                className="flex flex-wrap items-center gap-2"
              >
                <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1 font-mono text-[10px] tracking-[0.2em] text-emerald-300 uppercase backdrop-blur-xs">
                  <Sparkles className="size-3 text-amber-300" />
                  <DecryptedText text="STUDENT BUILDER LAUNCHPAD · MERN + 3D" />
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] text-slate-300">
                  <ShieldCheck className="size-3 text-emerald-400" /> Zero-Trust Secured
                </span>
              </motion.div>

              {/* Staggered Overflow-Hidden Mask Reveal Headline */}
              <h1 className="text-4xl leading-[1.03] font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                <MaskReveal delay={0.06}>
                  <span className="metallic-display">Build real proof,</span>
                </MaskReveal>
                <MaskReveal delay={0.16}>
                  <span className="font-editorial font-normal italic text-emerald-300">launch globally.</span>
                </MaskReveal>
              </h1>

              <MaskReveal delay={0.26}>
                <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  CareerUp unites a student project Launchpad, 1-on-1 peer mock interviews, an in-browser VS Code Sandbox, 83+ video lessons, 14 server-graded mock exams, and verifiable QR certificates.
                </p>
              </MaskReveal>

              {/* Magnetic Dual Pill CTAs (Solid Primary + Outlined Secondary) */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {me ? (
                  <>
                    <MagneticButton>
                      <Button size="lg" className="rounded-full bg-emerald-500 px-6 text-slate-950 hover:bg-emerald-400" asChild>
                        <Link to="/">Open Command Center <ArrowRight className="size-4" /></Link>
                      </Button>
                    </MagneticButton>
                    <MagneticButton>
                      <Button size="lg" variant="outline" className="rounded-full border-white/25 bg-white/5 px-6 text-white hover:bg-white/15 hover:text-white" asChild>
                        <Link to="/signup">Create Another Account</Link>
                      </Button>
                    </MagneticButton>
                  </>
                ) : (
                  <>
                    <MagneticButton>
                      <Button size="lg" className="rounded-full bg-emerald-500 px-6 font-semibold text-slate-950 hover:bg-emerald-400" asChild>
                        <Link to="/signup">Get Started Free <ArrowRight className="size-4" /></Link>
                      </Button>
                    </MagneticButton>
                    <MagneticButton>
                      <Button size="lg" variant="outline" className="rounded-full border-white/25 bg-white/5 px-6 text-white hover:bg-white/15 hover:text-white" asChild>
                        <Link to="/login">Log in / Phone OTP</Link>
                      </Button>
                    </MagneticButton>
                  </>
                )}
              </div>

              {/* Floating Dark Glassmorphism KPI Cards */}
              <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
                {[
                  [`${COMPANIES.length}+`, 'Hiring Partners'],
                  [`${JOBS.length + INTERNSHIPS.length}+`, 'Live Roles'],
                  ['12ms', 'Edge Cache p95'],
                  ['99.98%', 'Atlas Uptime'],
                ].map(([val, label]) => (
                  <div key={label} className="ambient-glass rounded-2xl px-4 py-3">
                    <p className="font-mono text-xl font-extrabold text-white tabular-nums">{val}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Three.js 3D Global Hiring Globe (UNITEDCARRIERS + SERPENT Scroll Zoom) */}
            <div className="ambient-glass relative flex h-80 min-w-0 flex-col overflow-hidden rounded-3xl lg:h-[420px]">
              <div className="pointer-events-none absolute top-4 right-4 left-4 z-10 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-emerald-300 uppercase">
                <span className="inline-flex items-center gap-1.5">
                  <Globe2 className="size-3.5" /> GLOBAL HIRING NETWORK
                </span>
                <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5">
                  {ROLES.length} TRACKS
                </span>
              </div>

              <Suspense fallback={<div className="h-full w-full" />}>
                <CareerGlobe3D accent={accent} />
              </Suspense>

              <div className="pointer-events-none absolute right-4 bottom-4 left-4 z-10 flex items-center justify-between font-mono text-[10px] text-slate-300">
                <span>BENGALURU · MUMBAI · LONDON · SF</span>
                <span>{COURSES.length} COURSES · {HACKATHONS.length} HACKS</span>
              </div>
            </div>
          </div>

          {/* Subtle Scroll Indicator (SERPENT style) */}
          <div className="relative z-10 mt-8 flex justify-center">
            <a
              href="#story"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 font-mono text-[10px] tracking-[0.2em] text-slate-300 uppercase transition hover:border-white/30 hover:text-white"
            >
              Scroll to explore <ArrowDown className="size-3 animate-bounce text-emerald-400" />
            </a>
          </div>
        </section>

        {/* Pinned Horizontal Case-Study Gallery + SVG Stroke-Draw Depth Line */}
        <PinnedHorizontalRail signedIn={Boolean(me)} />

        {/* Scroll Day-to-Night Portal + Blueprint Morph + EVARA Career Tower Explorer */}
        <div id="showcase">
          <ScrollShowcase signedIn={Boolean(me)} />
        </div>

        {/* Real Connected Companies Strip */}
        <section className="flex flex-col gap-4 rounded-3xl border bg-card p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[11px] font-semibold tracking-wider text-primary uppercase">
                {COMPANIES.length} Tech Companies · {COMPANIES.filter((c) => c.greenhouseBoard).length} Live Greenhouse ATS Boards
              </p>
              <h2 className="mt-1 text-xl font-bold tracking-tight">Real engineering teams &amp; synced hiring portals</h2>
            </div>
            <Button variant="outline" size="sm" className="rounded-full" asChild>
              <Link to={me ? '/companies' : '/signup'}>Browse all {COMPANIES.length} companies <ArrowRight className="size-3.5" /></Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {featuredCompanies.map((co) => (
              <Link
                key={co.id}
                to={me ? `/companies/${co.id}` : '/signup'}
                className="flex items-center gap-2.5 rounded-xl border bg-background/70 p-2.5 transition hover:border-primary/40 hover:shadow-xs"
              >
                <CompanyLogo name={co.name} domain={co.domain} color={co.color} className="size-9 p-1.5" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold">{co.name}</p>
                  <p className="truncate text-[10px] text-muted-foreground">{co.greenhouseBoard ? 'Live ATS' : co.industry}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Cursor-Tracking 3D Fanned Glass Card Arc (raasta) */}
        <div id="deck">
          <FannedCardArc signedIn={Boolean(me)} />
        </div>

        {/* 10-Effect Interactive Studio (Glass Shatter, Silk Page, Tactile Paper Book Flip, Pour Scroll, Photo Trail, Follow Text, Liquid Glass, Flashlight) */}
        <InteractiveEffectsShowcase
          flashlightOn={flashlightOn}
          onToggleFlashlight={() => setFlashlightOn((v) => !v)}
        />

        {/* Signature Features Grid with Cursor-Tracking 3D Tilt + Directional Glowing Borders */}
        <section id="features" className="flex flex-col gap-6">
          <div className="flex flex-col gap-2 text-center">
            <Badge variant="secondary" className="mx-auto w-fit font-mono text-[10px] tracking-wider uppercase">
              8-Point Craft · Built for Builders
            </Badge>
            <h2 className="font-editorial text-4xl font-normal tracking-tight sm:text-5xl">
              <ScrollGradientText>
                Everything students need to go from <span className="italic">learning to hired</span>
              </ScrollGradientText>
            </h2>
            <p className="mx-auto max-w-2xl text-sm text-muted-foreground sm:text-base">
              Zero recruiter spam, zero paywalled insights — just hands-on tools engineered around shipping projects, drilling interviews, and tracking velocity.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <TiltCard key={f.title}>
                <Card className="h-full border-0 bg-transparent shadow-none">
                  <CardHeader>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-primary">
                        <f.icon className="size-5" />
                      </span>
                      <Badge variant="outline" className="font-mono text-[10px]">{f.tag}</Badge>
                    </div>
                    <CardTitle className="text-lg">{f.title}</CardTitle>
                    <CardDescription>{f.desc}</CardDescription>
                  </CardHeader>
                </Card>
              </TiltCard>
            ))}
          </div>
        </section>

        {/* Editorial Filterable Opportunities Grid (SERPENT Category Tabs + AVAILABLE Badges) */}
        <section id="opportunities" className="flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] tracking-[0.2em] text-primary uppercase">Curated Editorial Feed</p>
              <h2 className="font-editorial mt-1 text-3xl font-normal sm:text-4xl">
                Live <span className="italic">Verified</span> Opportunities
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Filter across roles and internships — sign up to unlock instant skill-match %, playbooks &amp; 1-click tracking.
              </p>
            </div>
            <Button variant="outline" className="rounded-full" asChild>
              <Link to={me ? '/jobs' : '/signup'}>Explore all {JOBS.length + INTERNSHIPS.length} openings <ArrowRight className="size-3.5" /></Link>
            </Button>
          </div>

          {/* Shared-Element layoutId Category Filter Tabs + Filter Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Opportunity categories">
              {(['All', 'Engineering', 'AI & Data', 'Internships'] as const).map((tab) => {
                const active = oppTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setOppTab(tab)}
                    className={`relative rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'text-background'
                        : 'border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="opp-active-pill"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded-full bg-foreground shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{tab === 'All' ? 'All Roles' : tab}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setVerifiedOnly((v) => !v)}
              aria-pressed={verifiedOnly}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                verifiedOnly
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'bg-card text-muted-foreground hover:text-foreground'
              }`}
            >
              <Filter className="size-3.5" /> {verifiedOnly ? 'Verified Only: ON' : 'Filter: Verified'}
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filteredOpps.map((item) => (
                <motion.div
                  key={`${item.kind}-${item.id}`}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card className="flex h-full flex-col justify-between transition hover:border-primary/40">
                    <CardContent className="flex h-full flex-col justify-between gap-4 pt-6">
                      <div className="flex flex-col gap-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-3">
                            <CompanyLogo name={item.company} />
                            <div className="min-w-0">
                              <p className="truncate font-semibold">{item.title}</p>
                              <p className="truncate text-xs text-muted-foreground">{item.company} · {item.location}</p>
                            </div>
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 font-mono text-[9px] font-semibold text-emerald-600 uppercase dark:text-emerald-400">
                            <span className="size-1.5 rounded-full bg-emerald-500" /> Available
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {item.skills.slice(0, 3).map((s) => (
                            <Badge key={s} variant="secondary" className="text-[11px]">{s}</Badge>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t pt-3 text-xs">
                        <span className="inline-flex items-center gap-1 font-medium text-muted-foreground">
                          {item.verified ? (
                            <><BadgeCheck className="size-3.5 text-emerald-500" /> Verified · {item.meta}</>
                          ) : item.meta}
                        </span>
                        <span className="font-mono font-bold text-foreground tabular-nums">{item.comp}</span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </section>

        {/* Engineering Tech Stack, Animated Architecture Beams & Live Boot CLI Terminal */}
        <section id="stack" className="flex flex-col gap-6 rounded-3xl border bg-card p-6 md:p-8">
          <div className="grid gap-6 md:grid-cols-[1.2fr_0.8fr] md:items-center">
            <div className="flex flex-col gap-4">
              <span className="inline-flex w-fit items-center gap-1.5 font-mono text-xs font-semibold text-primary uppercase">
                <Terminal className="size-4" /> <DecryptedText text="FULL-STACK MERN · ZERO-TRUST SECURITY" />
              </span>
              <h2 className="font-editorial text-3xl font-normal tracking-tight md:text-4xl">
                Engineered like a <span className="italic">real</span> developer platform
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                API keys live strictly on the server, every endpoint enforces IDOR ownership &amp; RBAC checks, uploads verify binary magic bytes, and responses ship with strict Helmet CSP and 2-year HSTS Preload headers.
              </p>
              <div className="flex flex-wrap gap-2">
                {STACK.map((tech) => (
                  <Badge key={tech} variant="secondary" className="font-mono text-xs">{tech}</Badge>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-3 rounded-2xl border bg-secondary/50 p-6">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Building2 className="size-4 text-primary" /> Join {COLLEGES.length} campuses already on CareerUp
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Complete our 4-step student onboarding in under 30 seconds — start logging daily sprints and shipping builds today.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <MagneticButton className="flex-1">
                  <Button className="w-full rounded-full" asChild><Link to="/signup"><Code2 className="size-4" /> Create Free Account</Link></Button>
                </MagneticButton>
                <Button variant="outline" className="rounded-full" asChild><Link to="/login">Sign In</Link></Button>
              </div>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
            <AnimatedArchitectureBeams />
            <LiveBootTerminal />
          </div>
        </section>
      </main>

      <footer className="border-t bg-card/60 py-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 text-xs text-muted-foreground md:px-6">
          <span className="flex items-center gap-2 font-semibold text-foreground"><BarChart3 className="size-4 text-primary" /> CareerUp Launchpad · MERN Stack</span>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/welcome" className="hover:text-foreground">Home</Link>
            <Link to="/privacy" className="hover:text-foreground">Privacy</Link>
            <Link to="/terms" className="hover:text-foreground">Terms</Link>
            <Link to="/cookies" className="hover:text-foreground">Cookies</Link>
            <Link to="/refund" className="hover:text-foreground">Refunds</Link>
            <button type="button" onClick={openCookieSettings} className="cursor-pointer hover:text-foreground">
              Cookie Settings
            </button>
            <Link to="/signup" className="hover:text-foreground">Sign Up</Link>
            <Link to="/login" className="hover:text-foreground">Log In</Link>
          </div>
        </div>
      </footer>

      {/* Floating Dark Glass Live Status / AI Telemetry Widget (@cindiezhu) */}
      {showFloatingStatus && (
        <aside
          aria-label="CareerPilot AI live status"
          className="ambient-glass fixed right-4 bottom-4 z-40 hidden items-center gap-3 rounded-full px-4 py-2 text-xs text-white sm:flex"
        >
          <span className="flex size-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
          <Cpu className="size-3.5 text-emerald-300" />
          <span className="font-mono text-[11px]">CareerPilot AI · Atlas Live</span>
          <Link
            to={me ? '/agent' : '/signup'}
            className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300 transition hover:bg-emerald-500/35"
          >
            Launch →
          </Link>
          <button
            type="button"
            onClick={() => setShowFloatingStatus(false)}
            aria-label="Dismiss status widget"
            className="text-slate-400 transition hover:text-white"
          >
            <X className="size-3.5" />
          </button>
        </aside>
      )}
    </div>
  );
}
