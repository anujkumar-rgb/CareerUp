// Live Readiness Telemetry HUD: replaces the generic 3D wireframe in the Home hero
// with an animated dual SVG readiness ring, 7-day sprint momentum sparkline,
// top missing-skill unlock shortcut, and quick-launch links to 3D Skill Graph & AI Pilot.
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowUpRight, Box, Flame, Sparkles, Target } from 'lucide-react';
import { LUXURY_EASE } from '@/components/MotionPrimitives';

export interface TelemetryDay {
  iso: string;
  label: string;
  done: boolean;
  isToday: boolean;
  minutes: number;
}

interface ReadinessTelemetryHudProps {
  readinessPct: number;
  profileStrengthPct: number;
  matchedCount: number;
  missingCount: number;
  nextSkill?: string;
  level: number;
  campusRank: number;
  checkedInToday: boolean;
  last7Days: TelemetryDay[];
}

export default function ReadinessTelemetryHud({
  readinessPct,
  profileStrengthPct,
  matchedCount,
  missingCount,
  nextSkill,
  level,
  campusRank,
  checkedInToday,
  last7Days,
}: ReadinessTelemetryHudProps) {
  const clampedReadiness = Math.max(0, Math.min(100, readinessPct));
  const clampedStrength = Math.max(0, Math.min(100, profileStrengthPct));

  // Dual concentric SVG ring geometry
  const outerR = 40;
  const innerR = 31;
  const outerCirc = 2 * Math.PI * outerR;
  const innerCirc = 2 * Math.PI * innerR;
  const outerOffset = outerCirc * (1 - clampedReadiness / 100);
  const innerOffset = innerCirc * (1 - clampedStrength / 100);

  // 7-day momentum sparkline coordinates (viewBox 120 x 34)
  const activeDays = last7Days.filter((d) => d.done).length;
  const maxMins = Math.max(60, ...last7Days.map((d) => d.minutes));
  const sparkPoints = last7Days.map((d, i) => {
    const x = last7Days.length > 1 ? 6 + (i / (last7Days.length - 1)) * 108 : 60;
    const norm = d.done ? Math.max(0.28, d.minutes / maxMins) : 0.06;
    const y = 30 - norm * 24;
    return { x, y, done: d.done, isToday: d.isToday, label: d.label, minutes: d.minutes };
  });

  const polylineStr = sparkPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaStr = sparkPoints.length
    ? `M ${sparkPoints[0].x.toFixed(1)},32 ` +
      sparkPoints.map((p) => `L ${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') +
      ` L ${sparkPoints[sparkPoints.length - 1].x.toFixed(1)},32 Z`
    : '';
  const latestPt = sparkPoints[sparkPoints.length - 1];

  const totalSkills = Math.max(1, matchedCount + missingCount);
  const skillGainPct = Math.max(5, Math.round(100 / totalSkills));

  return (
    <div
      className="relative flex flex-col justify-between gap-3.5 overflow-hidden rounded-2xl border border-emerald-400/25 bg-[#04110e]/85 p-4 text-white shadow-[0_14px_40px_-16px_rgba(0,0,0,0.65)] backdrop-blur-md"
      aria-label="Live Readiness Telemetry HUD"
    >
      {/* Subtle HUD corner brackets */}
      <span className="pointer-events-none absolute top-2 left-2 h-2.5 w-2.5 border-t border-l border-emerald-400/60" aria-hidden="true" />
      <span className="pointer-events-none absolute top-2 right-2 h-2.5 w-2.5 border-t border-r border-emerald-400/60" aria-hidden="true" />
      <span className="pointer-events-none absolute bottom-2 left-2 h-2.5 w-2.5 border-b border-l border-emerald-400/60" aria-hidden="true" />
      <span className="pointer-events-none absolute right-2 bottom-2 h-2.5 w-2.5 border-r border-b border-emerald-400/60" aria-hidden="true" />

      {/* Ambient radial glow */}
      <div
        className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-emerald-400/15 blur-2xl"
        aria-hidden="true"
      />

      {/* Top telemetry bar */}
      <div className="relative z-10 flex items-center justify-between font-mono text-[10px] tracking-[0.14em] uppercase">
        <span className="inline-flex items-center gap-1.5 text-emerald-300">
          <span className="size-1.5 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
          READINESS HUD
        </span>
        <span className="text-white/60">LVL {level} · #{campusRank}</span>
      </div>

      {/* Center: Dual SVG Ring + 7-Day Momentum Sparkline */}
      <div className="relative z-10 grid grid-cols-[96px_1fr] items-center gap-3.5">
        <div className="relative flex h-24 w-24 items-center justify-center">
          <svg viewBox="0 0 96 96" className="h-24 w-24 -rotate-90" aria-hidden="true">
            <defs>
              <linearGradient id="hudReadinessGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={clampedReadiness >= 50 ? '#34d399' : '#fbbf24'} />
                <stop offset="100%" stopColor={clampedReadiness >= 50 ? '#10b981' : '#f59e0b'} />
              </linearGradient>
            </defs>
            {/* Outer readiness track + animated progress */}
            <circle cx="48" cy="48" r={outerR} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="6" />
            <motion.circle
              cx="48"
              cy="48"
              r={outerR}
              fill="none"
              stroke="url(#hudReadinessGrad)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={outerCirc}
              initial={{ strokeDashoffset: outerCirc }}
              animate={{ strokeDashoffset: outerOffset }}
              transition={{ duration: 1.05, ease: LUXURY_EASE }}
            />
            {/* Inner profile strength track + animated progress */}
            <circle cx="48" cy="48" r={innerR} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="3.5" />
            <motion.circle
              cx="48"
              cy="48"
              r={innerR}
              fill="none"
              stroke="#38bdf8"
              strokeOpacity="0.85"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={innerCirc}
              initial={{ strokeDashoffset: innerCirc }}
              animate={{ strokeDashoffset: innerOffset }}
              transition={{ duration: 1.15, delay: 0.12, ease: LUXURY_EASE }}
            />
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl leading-none font-extrabold tabular-nums">{clampedReadiness}%</span>
            <span className="mt-0.5 font-mono text-[8px] tracking-[0.16em] text-emerald-300/85 uppercase">READY</span>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-2">
          <div>
            <div className="mb-1 flex items-center justify-between font-mono text-[10px]">
              <span className="text-white/60">7D MOMENTUM</span>
              <span className="font-semibold text-emerald-300">{activeDays}/7d</span>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-1.5 py-1">
              <svg viewBox="0 0 120 34" className="h-8 w-full overflow-visible" role="img" aria-label={`7-day sprint momentum: ${activeDays} of 7 days active`}>
                <defs>
                  <linearGradient id="hudSparkFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34d399" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {areaStr && <path d={areaStr} fill="url(#hudSparkFill)" />}
                {polylineStr && (
                  <motion.polyline
                    points={polylineStr}
                    fill="none"
                    stroke="#34d399"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0, opacity: 0.4 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.9, ease: LUXURY_EASE }}
                  />
                )}
                {latestPt && (
                  <circle
                    cx={latestPt.x}
                    cy={latestPt.y}
                    r="3"
                    fill={latestPt.done ? '#34d399' : '#fbbf24'}
                    stroke="#04110e"
                    strokeWidth="1.5"
                  />
                )}
              </svg>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] text-white/75">
            <span className="inline-flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-emerald-400" /> {matchedCount} Mastered
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-amber-400" /> {missingCount} Gaps
            </span>
          </div>
        </div>
      </div>

      {/* Highest-Impact Next Action */}
      {nextSkill ? (
        <Link
          to="/skill-gap"
          className="group relative z-10 flex items-center justify-between gap-2 rounded-xl border border-amber-400/25 bg-amber-400/[0.08] px-3 py-2 transition hover:border-amber-300/50 hover:bg-amber-400/[0.14]"
        >
          <div className="min-w-0">
            <p className="flex items-center gap-1 font-mono text-[9px] font-semibold tracking-wider text-amber-300 uppercase">
              <Target className="size-2.5" /> Top Unlock · +{skillGainPct}% match
            </p>
            <p className="truncate text-xs font-semibold text-white">Learn {nextSkill}</p>
          </div>
          <ArrowUpRight className="size-4 shrink-0 text-amber-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      ) : !checkedInToday ? (
        <a
          href="#sprint-box"
          className="group relative z-10 flex items-center justify-between gap-2 rounded-xl border border-emerald-400/25 bg-emerald-400/[0.08] px-3 py-2 transition hover:border-emerald-300/50 hover:bg-emerald-400/[0.14]"
        >
          <div className="min-w-0">
            <p className="flex items-center gap-1 font-mono text-[9px] font-semibold tracking-wider text-emerald-300 uppercase">
              <Flame className="size-2.5" /> Daily Streak · +4 XP
            </p>
            <p className="truncate text-xs font-semibold text-white">Check in today&apos;s sprint</p>
          </div>
          <ArrowUpRight className="size-4 shrink-0 text-emerald-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      ) : (
        <Link
          to="/jobs"
          className="group relative z-10 flex items-center justify-between gap-2 rounded-xl border border-emerald-400/25 bg-emerald-400/[0.08] px-3 py-2 transition hover:border-emerald-300/50 hover:bg-emerald-400/[0.14]"
        >
          <div className="min-w-0">
            <p className="font-mono text-[9px] font-semibold tracking-wider text-emerald-300 uppercase">
              Role Ready · {clampedReadiness}%
            </p>
            <p className="truncate text-xs font-semibold text-white">Explore matched roles</p>
          </div>
          <ArrowUpRight className="size-4 shrink-0 text-emerald-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      )}

      {/* Quick-Launch Footer */}
      <div className="relative z-10 grid grid-cols-2 gap-2">
        <Link
          to="/skill-gap"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-1.5 text-[11px] font-semibold text-white/90 transition hover:border-white/30 hover:bg-white/[0.12]"
        >
          <Box className="size-3.5 text-emerald-300" />
          3D Skill Graph
        </Link>
        <Link
          to="/agent"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-500/20 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-100 transition hover:border-emerald-300/60 hover:bg-emerald-500/30"
        >
          <Sparkles className="size-3.5 text-emerald-300" />
          AI Pilot
        </Link>
      </div>
    </div>
  );
}
