// Interactive Animated Skill Domain Coverage (%) Radar Chart:
// - Center-out spring polygon expansion on scroll into view
// - Glowing pulsing vertex nodes with floating dark glassmorphism tooltip
// - Interactive "Current Profile" vs "After Next Course" dashed growth morph toggle
// - Axis spoke highlight + dimmed peer labels on hover/focus
// - Subtle ambient rotating conic-gradient radar sweep behind the hex grid
import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LUXURY_EASE, SPRING_SNAPPY } from '@/components/MotionPrimitives';
import { COURSES, ROLES } from '@/data/catalog';
import { useStore } from '@/store';
import type { AccentTheme } from '@/data/types';

const STROKE_BY_ACCENT: Record<AccentTheme, string> = {
  emerald: '#10b981',
  violet: '#8b5cf6',
  coral: '#f97316',
};

const SKILL_DOMAINS: { domain: string; skills: string[] }[] = [
  { domain: 'Frontend', skills: ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript'] },
  { domain: 'Backend', skills: ['Node.js', 'Express', 'Java', 'GraphQL', 'Security'] },
  { domain: 'Data/DB', skills: ['MongoDB', 'SQL', 'Python', 'Statistics', 'Machine Learning'] },
  { domain: 'Cloud', skills: ['AWS', 'Docker', 'Kubernetes', 'Linux', 'CI/CD'] },
  { domain: 'CS Core', skills: ['Data Structures', 'System Design', 'Git', 'Testing', 'C++'] },
  { domain: 'Product', skills: ['Figma', 'Prototyping', 'User Research', 'Product Thinking', 'Analytics'] },
];

const CX = 150;
const CY = 142;
const MAX_R = 84;
const GRID_LEVELS = [25, 50, 75, 100];

function polarPoint(axisIdx: number, pct: number, radiusScale = 1) {
  const angle = -Math.PI / 2 + (axisIdx * Math.PI * 2) / SKILL_DOMAINS.length;
  const r = (Math.max(0, Math.min(100, pct)) / 100) * MAX_R * radiusScale;
  return {
    x: CX + Math.cos(angle) * r,
    y: CY + Math.sin(angle) * r,
  };
}

function polygonPoints(values: number[]) {
  return values
    .map((val, idx) => {
      const pt = polarPoint(idx, val);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');
}

const CENTER_COLLAPSED = SKILL_DOMAINS.map(() => `${CX},${CY}`).join(' ');

export default function SkillDomainRadar() {
  const { me, state, accent } = useStore();
  const color = STROKE_BY_ACCENT[accent];
  const reduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(containerRef, { once: true, amount: 0.25 });

  const [mode, setMode] = useState<'current' | 'simulated'>('current');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const courseProgress = state.courseProgress[me?.id ?? ''] ?? {};

  // Pick the student's next recommended uncompleted course & target role skills for realistic simulation
  const { nextCourseTitle, pillars, avgGain } = useMemo(() => {
    const have = new Set((me?.skills ?? []).map((s) => s.toLowerCase()));
    const targetRole = ROLES.find((r) => r.name === me?.targetRole) ?? ROLES[0];
    const nextCourse =
      COURSES.find((c) => courseProgress[c.id] !== 'completed' && c.skills.some((s) => !have.has(s.toLowerCase())))
      ?? COURSES.find((c) => courseProgress[c.id] !== 'completed')
      ?? COURSES[0];

    const simulatedSet = new Set(have);
    (nextCourse?.skills ?? []).forEach((s) => simulatedSet.add(s.toLowerCase()));
    (targetRole?.skills ?? []).slice(0, 4).forEach((s) => simulatedSet.add(s.toLowerCase()));

    const computed = SKILL_DOMAINS.map(({ domain, skills }) => {
      const matched = skills.filter((s) => have.has(s.toLowerCase()));
      const currentScore = Math.round((matched.length / skills.length) * 100);

      const simMatched = skills.filter((s) => simulatedSet.has(s.toLowerCase()));
      let projectedScore = Math.round((simMatched.length / skills.length) * 100);
      // Ensure every pillar shows meaningful simulated potential (+20% for 1 new skill) unless already 100%
      if (projectedScore <= currentScore && currentScore < 100) {
        projectedScore = Math.min(100, currentScore + 20);
      }
      const nextUnlock = skills.find((s) => !have.has(s.toLowerCase())) ?? skills[0];

      return {
        domain,
        total: skills.length,
        matchedCount: matched.length,
        score: currentScore,
        projectedScore,
        nextUnlock,
      };
    });

    const gain = Math.round(
      computed.reduce((acc, p) => acc + (p.projectedScore - p.score), 0) / computed.length,
    );

    return {
      nextCourseTitle: nextCourse?.title ?? targetRole?.name ?? 'Next Course',
      pillars: computed,
      avgGain: gain,
    };
  }, [me?.skills, me?.targetRole, courseProgress]);

  const currentPts = useMemo(() => polygonPoints(pillars.map((p) => p.score)), [pillars]);
  const projectedPts = useMemo(() => polygonPoints(pillars.map((p) => p.projectedScore)), [pillars]);
  const activePillar = hoveredIdx !== null ? pillars[hoveredIdx] : null;
  const activeVertex =
    hoveredIdx !== null
      ? polarPoint(hoveredIdx, mode === 'simulated' ? pillars[hoveredIdx].projectedScore : pillars[hoveredIdx].score)
      : null;

  return (
    <Card ref={containerRef} className="relative overflow-hidden">
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2 pb-2">
        <div>
          <CardTitle className="text-sm">Skill Domain Coverage (%)</CardTitle>
          <CardDescription>
            {mode === 'simulated'
              ? `Simulated after "${nextCourseTitle}" (+${avgGain}% avg)`
              : 'Hover any axis or node · 6 engineering pillars'}
          </CardDescription>
        </div>

        {/* Interactive Simulated Growth Toggle (Current Profile vs After Next Course) */}
        <div
          className="inline-flex items-center rounded-full border bg-muted/70 p-0.5 text-[11px]"
          role="tablist"
          aria-label="Radar chart view mode"
        >
          {([
            { id: 'current', label: 'Current' },
            { id: 'simulated', label: 'After Next Course' },
          ] as const).map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(tab.id)}
                className={`relative rounded-full px-2.5 py-1 font-medium transition-colors ${
                  active ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="radar-mode-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full bg-primary shadow-xs"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1">
                  {tab.id === 'simulated' && <Sparkles className="size-3" />}
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </CardHeader>

      <CardContent className="relative flex h-64 items-center justify-center pt-1">
        {/* Ambient Radial Radar Sonar Sweep behind the hexagonal grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 size-[196px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full opacity-55"
        >
          <div
            className="animate-radar-sweep size-full rounded-full"
            style={{
              background: `conic-gradient(from 0deg, transparent 0deg, transparent 286deg, ${color}33 352deg, transparent 360deg)`,
            }}
          />
        </div>

        <svg
          viewBox="0 0 300 284"
          className="relative z-10 h-full w-full max-w-[300px] overflow-visible select-none"
          role="img"
          aria-label="Skill Domain Coverage radar chart across Frontend, Backend, Data/DB, Cloud, CS Core, and Product"
        >
          <defs>
            <filter id="radar-node-glow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="2.6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Concentric Hexagonal Grid Rings */}
          {GRID_LEVELS.map((lvl) => (
            <polygon
              key={lvl}
              points={polygonPoints(SKILL_DOMAINS.map(() => lvl))}
              fill="none"
              stroke="currentColor"
              strokeOpacity={lvl === 100 ? 0.22 : 0.12}
              strokeWidth={lvl === 100 ? 1.1 : 0.85}
            />
          ))}

          {/* 6 Axis Spoke Lines (Bright Emerald Highlight on Hover) */}
          {pillars.map((p, idx) => {
            const end = polarPoint(idx, 100);
            const isHighlighted = hoveredIdx === idx;
            return (
              <line
                key={p.domain}
                x1={CX}
                y1={CY}
                x2={end.x}
                y2={end.y}
                stroke={isHighlighted ? color : 'currentColor'}
                strokeOpacity={isHighlighted ? 0.95 : hoveredIdx !== null ? 0.1 : 0.18}
                strokeWidth={isHighlighted ? 2.2 : 1}
                filter={isHighlighted ? 'url(#radar-node-glow)' : undefined}
                className="transition-all duration-200"
              />
            );
          })}

          {/* Overlapping Dashed Projected Growth Polygon ("After Next Course") */}
          <motion.polygon
            initial={false}
            animate={{
              points: mode === 'simulated' && inView ? projectedPts : currentPts,
              opacity: mode === 'simulated' ? 1 : 0,
            }}
            transition={
              reduced
                ? { duration: 0 }
                : { duration: 0.55, ease: LUXURY_EASE }
            }
            fill={color}
            fillOpacity={0.14}
            stroke={color}
            strokeWidth={1.8}
            strokeDasharray="5 4"
            strokeLinejoin="round"
          />

          {/* Primary Current Coverage Polygon (Center-Out Spring Bounce Expansion on Scroll Into View) */}
          <motion.polygon
            initial={{ points: reduced ? currentPts : CENTER_COLLAPSED, opacity: reduced ? 1 : 0.2 }}
            animate={
              inView
                ? { points: currentPts, opacity: 1 }
                : { points: CENTER_COLLAPSED, opacity: 0.2 }
            }
            transition={
              reduced
                ? { duration: 0 }
                : {
                    points: { type: 'spring', stiffness: 120, damping: 14, mass: 0.85 },
                    opacity: { duration: 0.35, ease: LUXURY_EASE },
                  }
            }
            fill={color}
            fillOpacity={0.28}
            stroke={color}
            strokeWidth={2.2}
            strokeLinejoin="round"
          />

          {/* Glowing Pulsing Vertex Nodes (Expand on Hover/Focus) */}
          {pillars.map((p, idx) => {
            const val = mode === 'simulated' ? p.projectedScore : p.score;
            const pt = polarPoint(idx, inView ? val : 0);
            const isHovered = hoveredIdx === idx;
            return (
              <g
                key={`${p.domain}-node`}
                className="cursor-pointer outline-none"
                tabIndex={0}
                role="button"
                aria-label={`${p.domain}: ${p.score}% current, ${p.projectedScore}% after next course`}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onFocus={() => setHoveredIdx(idx)}
                onBlur={() => setHoveredIdx(null)}
              >
                {/* Invisible generous hit target */}
                <circle cx={pt.x} cy={pt.y} r={14} fill="transparent" />

                {/* Soft ambient pulse halo */}
                {!reduced && (
                  <motion.circle
                    cx={pt.x}
                    cy={pt.y}
                    fill={color}
                    animate={{
                      r: isHovered ? [9, 14, 9] : [6, 9.5, 6],
                      opacity: isHovered ? [0.55, 0.14, 0.55] : [0.32, 0.06, 0.32],
                    }}
                    transition={{
                      duration: isHovered ? 1.3 : 2.6,
                      repeat: Infinity,
                      ease: 'easeInOut',
                      delay: idx * 0.2,
                    }}
                  />
                )}

                {/* Crisp glowing vertex dot */}
                <motion.circle
                  cx={pt.x}
                  cy={pt.y}
                  fill={color}
                  stroke="#ffffff"
                  strokeWidth={1.6}
                  filter="url(#radar-node-glow)"
                  animate={{ r: isHovered ? 6.5 : 4.2 }}
                  transition={SPRING_SNAPPY}
                />
              </g>
            );
          })}

          {/* 6 Interactive Axis Labels (Bright on Hover, Gently Dimmed Peers) */}
          {pillars.map((p, idx) => {
            const lp = polarPoint(idx, 100, 1.24);
            const isHighlighted = hoveredIdx === idx;
            const isDimmed = hoveredIdx !== null && !isHighlighted;
            return (
              <text
                key={`${p.domain}-label`}
                x={lp.x}
                y={lp.y}
                textAnchor="middle"
                dominantBaseline="middle"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer font-sans text-[11px] font-semibold transition-all duration-200"
                style={{
                  fill: isHighlighted ? color : 'currentColor',
                  opacity: isDimmed ? 0.38 : 0.92,
                }}
              >
                {p.domain}
              </text>
            );
          })}
        </svg>

        {/* Floating Dark Glassmorphism Vertex Tooltip */}
        <AnimatePresence>
          {activePillar && activeVertex && (
            <motion.div
              key={activePillar.domain}
              initial={{ opacity: 0, y: 6, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.95 }}
              transition={{ duration: 0.16, ease: LUXURY_EASE }}
              className="ambient-glass pointer-events-none absolute top-2 right-3 z-20 flex flex-col gap-0.5 rounded-xl px-3 py-2 text-xs text-white shadow-xl"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold text-white">{activePillar.domain}</span>
                <span className="font-mono font-bold text-emerald-300 tabular-nums">
                  {activePillar.score}%
                  {mode === 'simulated' && activePillar.projectedScore > activePillar.score && (
                    <span className="ml-1 text-amber-300">→ {activePillar.projectedScore}%</span>
                  )}
                </span>
              </div>
              <p className="text-[10px] text-slate-300">
                {activePillar.matchedCount}/{activePillar.total} skills · Next: <strong className="text-white">{activePillar.nextUnlock}</strong>
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
