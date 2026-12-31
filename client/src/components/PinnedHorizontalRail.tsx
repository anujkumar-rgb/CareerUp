// Scroll-Driven Storytelling Components:
// 1) PinnedHorizontalRail: Vertical scrolling drives a spring-weighted horizontal case-study strip on desktop,
//    paired with an SVG stroke-draw progress line; falls back to snappy touch swipe on phones/tablets.
// 2) ScrollStoryProgress: Weighted spring top hairline progress bar + floating desktop section tracker.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowUpRight, Award, Code2, Cpu, FileCheck2, Rocket, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { SPRING_SNAPPY, SPRING_WEIGHTED } from '@/components/MotionPrimitives';

const MILESTONES = [
  {
    step: '01',
    tag: 'DISCOVERY',
    title: 'Map Your 3D Skill Galaxy',
    metric: '15 sec setup',
    desc: 'Pick your target engineering role and visualize mastered vs. missing technologies in an interactive Three.js WebGL graph.',
    icon: Rocket,
    to: '/skill-gap',
  },
  {
    step: '02',
    tag: 'LEARNING',
    title: '83+ Curated Video Lessons',
    metric: '24 tracks',
    desc: 'Stream verified engineering courses with weekly live Zoom sessions, WhatsApp expert Q&A, and progress tracking.',
    icon: Code2,
    to: '/learning',
  },
  {
    step: '03',
    tag: 'AI STUDIO',
    title: 'ATS Scorer & Cold Outreach',
    metric: '90+ ATS match',
    desc: 'Paste any live JD to grade resume keywords, architect capstone specs, and generate personalized hiring outreach.',
    icon: Cpu,
    to: '/agent',
  },
  {
    step: '04',
    tag: 'LIVE PREP',
    title: 'Timed Mock Interview Arena',
    metric: '2-min STAR timer',
    desc: 'Drill live behavioral & system design rounds with peers, score STAR structure automatically, and code inside Monaco IDE.',
    icon: Users,
    to: '/interview',
  },
  {
    step: '05',
    tag: 'PROOF OF WORK',
    title: 'Ship Builds & 12-Week Heatmap',
    metric: 'Public rank card',
    desc: 'Launch MERN & AI builds on Ship Launchpad, log daily sprints, and climb the national campus XP leaderboard.',
    icon: FileCheck2,
    to: '/launchpad',
  },
  {
    step: '06',
    tag: 'VERIFICATION',
    title: 'Cryptographic QR Certificates',
    metric: 'JWS-HS256 signed',
    desc: 'Pass 14 server-graded mock exams to unlock tamper-proof QR credentials recruiters can verify publicly in one scan.',
    icon: Award,
    to: '/certificates',
  },
];

export function PinnedHorizontalRail({ signedIn }: { signedIn: boolean }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, SPRING_WEIGHTED);
  // Translate smoothly across 6 cards (transform-only for 60fps GPU compositing)
  const railX = useTransform(smoothProgress, [0, 1], ['0%', '-52%']);

  return (
    <section
      id="story"
      ref={sectionRef}
      className={reduced ? 'relative' : 'relative lg:h-[180vh]'}
    >
      <div className="rounded-3xl border bg-card/85 p-6 shadow-sm backdrop-blur-sm md:p-8 lg:sticky lg:top-20 lg:overflow-hidden">
        {/* Header + Scroll-Linked SVG Stroke-Draw Path */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] tracking-[0.22em] text-primary uppercase">
              Scroll-Driven Case Study Rail · 01 → 06
            </p>
            <h2 className="font-editorial mt-1 text-3xl font-normal tracking-tight sm:text-4xl">
              From first commit to <span className="italic text-primary">verified offer</span>
            </h2>
          </div>

          {/* SVG Stroke-Draw Progress Indicator tied directly to scroll depth */}
          <div className="hidden items-center gap-3 lg:flex" aria-hidden="true">
            <span className="font-mono text-[10px] text-muted-foreground uppercase">Scroll horizontally</span>
            <svg width="164" height="16" viewBox="0 0 164 16" fill="none">
              <path
                d="M4 8 H160"
                stroke="currentColor"
                strokeOpacity="0.18"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <motion.path
                d="M4 8 H160"
                stroke="var(--primary)"
                strokeWidth="2.5"
                strokeLinecap="round"
                style={{ pathLength: reduced ? 1 : smoothProgress }}
              />
              <circle cx="4" cy="8" r="3" fill="var(--primary)" />
              <circle cx="160" cy="8" r="3" fill="var(--primary)" opacity="0.5" />
            </svg>
          </div>
        </div>

        {/* Desktop Scroll-Linked Horizontal Track / Mobile Swipe Strip */}
        <div className="mt-6 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:overflow-hidden lg:pb-0">
          <motion.div
            style={reduced ? undefined : { x: railX }}
            className="flex snap-x snap-mandatory gap-4 will-change-transform lg:w-max lg:snap-none"
          >
            {MILESTONES.map((m) => (
              <article
                key={m.step}
                className="group relative flex w-[280px] shrink-0 snap-start flex-col justify-between gap-4 rounded-2xl border bg-background/90 p-5 transition-colors hover:border-primary/45 sm:w-[320px]"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-primary">
                      <m.icon className="size-5" />
                    </span>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="font-mono text-[10px]">{m.tag}</Badge>
                      <span className="font-mono text-xs font-bold text-muted-foreground">{m.step}</span>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-base font-bold tracking-tight">{m.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{m.desc}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t pt-3 text-xs">
                  <span className="font-mono font-semibold text-primary">{m.metric}</span>
                  <Link
                    to={signedIn ? m.to : '/signup'}
                    className="inline-flex items-center gap-1 font-semibold text-foreground transition group-hover:text-primary"
                  >
                    Explore <ArrowUpRight className="size-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

const SECTIONS = [
  { id: 'hero', label: 'Hero' },
  { id: 'story', label: 'Journey' },
  { id: 'showcase', label: 'Tower' },
  { id: 'deck', label: 'Deck' },
  { id: 'opportunities', label: 'Roles' },
  { id: 'stack', label: 'Stack' },
];

/** Weighted spring top progress hairline + floating desktop section tracker */
export function ScrollStoryProgress() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, SPRING_WEIGHTED);
  const [activeId, setActiveId] = useState('hero');

  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActiveId(visible.target.id);
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] },
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* Weighted spring top progress hairline */}
      <motion.div
        data-spring-progress="true"
        aria-hidden="true"
        style={{ scaleX: reduced ? scrollYProgress : scaleX, transformOrigin: 'left center' }}
        className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[2.5px] bg-gradient-to-r from-emerald-400 via-primary to-amber-300"
      />

      {/* Subtle floating desktop section tracker */}
      <nav
        aria-label="Section progress"
        className="fixed top-1/2 right-3 z-30 hidden -translate-y-1/2 flex-col gap-2 rounded-full border border-border/70 bg-card/75 p-2 shadow-xs backdrop-blur-md 2xl:flex"
      >
        {SECTIONS.map((s) => {
          const isActive = activeId === s.id;
          return (
            <a
              key={s.id}
              href={`#${s.id}`}
              title={s.label}
              aria-label={`Jump to ${s.label}`}
              className="group relative flex size-5 items-center justify-center"
            >
              {isActive && (
                <motion.span
                  layoutId="section-tracker-dot"
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-full bg-primary/20 ring-1 ring-primary"
                />
              )}
              <span
                className={`relative z-10 size-1.5 rounded-full transition-colors ${
                  isActive ? 'bg-primary' : 'bg-muted-foreground/40 group-hover:bg-foreground'
                }`}
              />
            </a>
          );
        })}
      </nav>
    </>
  );
}
