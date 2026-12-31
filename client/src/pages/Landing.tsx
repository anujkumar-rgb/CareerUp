// Public Home / Landing Page for CareerUp Launchpad (Three.js 3D hero, live MongoDB catalog stats, feature showcase & CTAs).
import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight, BadgeCheck, BarChart3, BookMarked, Building2, Code2, Compass, Flame,
  Moon, Rocket, Sparkles, Sun, Swords, Terminal, Wifi,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CompanyLogo } from '@/components/common';
import ScrollShowcase from '@/components/ScrollShowcase';
import TiltCard from '@/components/TiltCard';
import { COLLEGES, COMPANIES, COURSES, HACKATHONS, INTERNSHIPS, JOBS, ROLES } from '@/data/catalog';
import { useStore } from '@/store';

const CyberMeshCanvas = lazy(() => import('@/components/three/CyberMeshCanvas'));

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
    desc: 'Orbit your interactive 3D skill galaxy with UnrealBloom glow — see mastered vs. missing skills and close gaps in one click.',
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

const STACK = ['MongoDB + Mongoose', 'Express + Zod + Helmet', 'React 19 + TypeScript', 'Socket.IO Real-Time', 'Three.js WebGL Bloom', 'Monaco VS Code IDE', 'Recharts Telemetry', 'TanStack Query'];

export default function Landing() {
  const { me, state, accent, toggleTheme } = useStore();
  const showcaseJobs = JOBS.filter((j) => j.verified).slice(0, 3);
  const showcaseInterns = INTERNSHIPS.filter((i) => i.verified).slice(0, 3);
  const featuredCompanies = COMPANIES.slice(0, 12);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Sticky Public Navbar */}
      <header className="sticky top-0 z-40 border-b bg-card/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 md:px-6">
          <Link to="/welcome" className="flex items-center gap-2.5 font-bold tracking-tight">
            <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Rocket className="size-4" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-base font-extrabold">CareerUp</span>
              <span className="text-[10px] font-semibold tracking-wider text-primary uppercase">Launchpad</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex" aria-label="Landing">
            <a href="#features" className="transition hover:text-foreground">Features</a>
            <a href="#opportunities" className="transition hover:text-foreground">Opportunities</a>
            <a href="#stack" className="transition hover:text-foreground">Tech Stack</a>
          </nav>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
              {state.theme === 'dark' ? <Sun /> : <Moon />}
            </Button>
            {me ? (
              <>
                <Button variant="outline" size="sm" asChild><Link to="/signup">Sign up</Link></Button>
                <Button size="sm" asChild><Link to="/">Command Center <ArrowRight /></Link></Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" asChild><Link to="/login">Log in</Link></Button>
                <Button size="sm" asChild><Link to="/signup">Sign up free <ArrowRight /></Link></Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-16 px-4 py-8 md:px-6 md:py-12">
        {/* 3D Technical Hero */}
        <section className="careerup-hero relative overflow-hidden rounded-3xl p-6 text-primary-foreground shadow-lg md:p-10">
          <div className="relative z-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="flex flex-col gap-5"
            >
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-slate-950/35 px-3 py-1 font-mono text-xs tracking-wide backdrop-blur-xs">
                <Sparkles className="size-3.5 text-amber-300" />
                BUILT FOR STUDENT BUILDERS · NOT A CORPORATE FEED
              </span>
              <h1 className="text-4xl leading-[1.08] font-extrabold tracking-tight md:text-5xl">
                Build proof, practice live, and launch your career.
              </h1>
              <p className="max-w-xl text-base opacity-90 md:text-lg">
                CareerUp combines a project Launchpad, 1-on-1 Peer Mock Interviews, an in-browser VS Code Sandbox, 3D Skill Topology, and real campus Placement Playbooks — powered 100% by the MERN stack.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {me ? (
                  <>
                    <Button size="lg" variant="secondary" asChild>
                      <Link to="/">Open Command Center <ArrowRight /></Link>
                    </Button>
                    <Button size="lg" variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white" asChild>
                      <Link to="/signup">Create Another Account</Link>
                    </Button>
                  </>
                ) : (
                  <>
                    <Button size="lg" variant="secondary" asChild>
                      <Link to="/signup">Get Started Free <ArrowRight /></Link>
                    </Button>
                    <Button size="lg" variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white" asChild>
                      <Link to="/login">Log in / Demo Account</Link>
                    </Button>
                  </>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
                {[
                  [`${COMPANIES.length}+`, 'Real Companies'],
                  [`${JOBS.length}+`, 'Verified Jobs'],
                  [`${INTERNSHIPS.length}+`, 'Internships'],
                  [`${COLLEGES.length}`, 'Campuses'],
                ].map(([val, label]) => (
                  <div key={label} className="rounded-xl bg-white/12 px-3 py-2.5 backdrop-blur-xs">
                    <p className="text-2xl font-extrabold">{val}</p>
                    <p className="text-xs opacity-85">{label}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Interactive Three.js WebGL Showcase */}
            <div className="tech-grid-bg relative flex h-72 flex-col overflow-hidden rounded-2xl border border-white/20 bg-slate-950/75 shadow-inner backdrop-blur-xs lg:h-96">
              <div className="pointer-events-none absolute top-3 right-3 left-3 z-10 flex items-center justify-between font-mono text-[10px] tracking-wider text-emerald-300 uppercase">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
                  CAREERUP · 3D TELEMETRY ENGINE
                </span>
                <span>{ROLES.length} TRACKS</span>
              </div>
              <Suspense fallback={<div className="h-full w-full" />}>
                <CyberMeshCanvas variant="hero" accent={accent} nodeCount={10} readiness={88} />
              </Suspense>
              <div className="pointer-events-none absolute right-3 bottom-3 left-3 z-10 flex items-center justify-between font-mono text-[10px] text-slate-300">
                <span>LIVE MONGODB · {COURSES.length} COURSES · {HACKATHONS.length} HACKATHONS</span>
                <span>THREE.JS WEBGL</span>
              </div>
            </div>
          </div>
        </section>

        {/* Luxury Scroll-Driven Portal Reveal & Blueprint-to-Production Morph */}
        <ScrollShowcase />

        {/* Real Connected Companies Strip */}
        <section className="flex flex-col gap-4 rounded-2xl border bg-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-xs font-semibold tracking-wider text-primary uppercase">
                {COMPANIES.length} Real Tech Companies · {COMPANIES.filter((c) => c.greenhouseBoard).length} Live Greenhouse ATS Boards
              </p>
              <h2 className="text-lg font-bold">Real engineering teams, official career portals & live synced openings</h2>
            </div>
            <Button variant="outline" size="sm" asChild><Link to={me ? '/companies' : '/signup'}>Browse all {COMPANIES.length} companies <ArrowRight /></Link></Button>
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

        {/* Signature Features Grid */}
        <section id="features" className="flex flex-col gap-6">
          <div className="flex flex-col gap-2 text-center">
            <Badge variant="secondary" className="mx-auto w-fit">Why CareerUp Instead of LinkedIn</Badge>
            <h2 className="text-3xl font-extrabold tracking-tight">Everything students need to go from learning to hired</h2>
            <p className="mx-auto max-w-2xl text-muted-foreground">
              Zero recruiter spam, zero paywalled insights — just hands-on tools engineered around shipping projects, drilling interviews, and tracking progress.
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

        {/* Live MongoDB Opportunities Preview */}
        <section id="opportunities" className="flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight">Live Verified Opportunities</h2>
              <p className="text-sm text-muted-foreground">Pulled straight from MongoDB — sign up to unlock instant skill-match %, playbooks & 1-click tracking.</p>
            </div>
            <Button variant="outline" asChild>
              <Link to={me ? '/jobs' : '/signup'}>Explore all {JOBS.length + INTERNSHIPS.length} openings <ArrowRight /></Link>
            </Button>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {showcaseJobs.map((job) => (
              <Card key={job.id}>
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <CompanyLogo name={job.company} />
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{job.title}</p>
                      <p className="truncate text-xs text-muted-foreground">{job.company} · {job.location}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {job.skills.slice(0, 3).map((s) => <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>)}
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1 font-medium text-success"><BadgeCheck className="size-3.5" /> Verified</span>
                    {job.salary && <span className="font-semibold text-foreground">{job.salary}</span>}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {showcaseInterns.map((intern) => (
              <Card key={intern.id}>
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <CompanyLogo name={intern.company} />
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{intern.title}</p>
                      <p className="truncate text-xs text-muted-foreground">{intern.company} · {intern.duration}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {intern.skills.slice(0, 3).map((s) => <Badge key={s} variant="outline" className="text-xs">{s}</Badge>)}
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-primary">{intern.stipend}</span>
                    <span className="text-muted-foreground">{intern.location}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Engineering Tech Stack & Final CTA */}
        <section id="stack" className="grid gap-6 rounded-3xl border bg-card p-6 md:grid-cols-[1.2fr_0.8fr] md:items-center md:p-8">
          <div className="flex flex-col gap-4">
            <span className="inline-flex w-fit items-center gap-1.5 font-mono text-xs font-semibold text-primary uppercase">
              <Terminal className="size-4" /> Full-Stack MERN Architecture
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">Engineered like a real developer platform</h2>
            <p className="text-sm text-muted-foreground">
              Every action persists cleanly to MongoDB through Express REST APIs secured with bcrypt, JWT, Zod validation, Helmet, and Rate Limiting — paired with Socket.IO live presence and Three.js WebGL visuals.
            </p>
            <div className="flex flex-wrap gap-2">
              {STACK.map((tech) => (
                <Badge key={tech} variant="secondary" className="font-mono text-xs">{tech}</Badge>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-3 rounded-2xl border bg-secondary/50 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Building2 className="size-4 text-primary" /> Join {COLLEGES.length} campuses already on CareerUp
            </div>
            <p className="text-xs text-muted-foreground">
              Pick your college and target role track in under 30 seconds — start logging daily sprints and shipping builds today.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button className="flex-1" asChild><Link to="/signup"><Code2 /> Create Free Account</Link></Button>
              <Button variant="outline" asChild><Link to="/login">Sign In</Link></Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t bg-card/60 py-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 text-xs text-muted-foreground md:px-6">
          <span className="flex items-center gap-2 font-semibold text-foreground"><BarChart3 className="size-4 text-primary" /> CareerUp Launchpad · MERN Stack</span>
          <div className="flex items-center gap-4">
            <Link to="/welcome" className="hover:text-foreground">Home</Link>
            <Link to="/signup" className="hover:text-foreground">Sign Up</Link>
            <Link to="/login" className="hover:text-foreground">Log In</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
