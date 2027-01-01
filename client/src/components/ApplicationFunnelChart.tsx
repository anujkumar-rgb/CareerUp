// Dark-Obsidian Telemetry Application Funnel Bar Chart:
// - Matches the Readiness Telemetry HUD aesthetic (obsidian surface, emerald corner ticks, subtle grid)
// - Staggered bottom-up GPU scaleY bar growth with stage-specific glowing vertical gradients
// - Hover spotlight (brightens active bar, dims peers, updates live interactive breakdown bar)
// - Zero-state dashed placeholder slots that gently pulse and highlight on hover
import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { LUXURY_EASE } from '@/components/MotionPrimitives';
import { useStore } from '@/store';
import type { AppStatus } from '@/data/types';

const PIPELINE: AppStatus[] = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];

const STAGE_STYLE: Record<
  AppStatus,
  {
    bar: string;
    barHover: string;
    dot: string;
    text: string;
    hint: string;
  }
> = {
  Saved: {
    bar: 'bg-gradient-to-t from-slate-600/85 via-slate-400/90 to-slate-200/95',
    barHover: 'shadow-[0_0_24px_rgba(148,163,184,0.45)]',
    dot: 'bg-slate-300',
    text: 'text-slate-200',
    hint: 'Bookmarked roles queued for application',
  },
  Applied: {
    bar: 'bg-gradient-to-t from-amber-600/90 via-amber-500 to-amber-300',
    barHover: 'shadow-[0_0_28px_rgba(251,191,36,0.5)]',
    dot: 'bg-amber-400',
    text: 'text-amber-300',
    hint: 'Submitted applications awaiting recruiter screen',
  },
  Interview: {
    bar: 'bg-gradient-to-t from-sky-600/90 via-sky-400 to-cyan-300',
    barHover: 'shadow-[0_0_28px_rgba(56,189,248,0.5)]',
    dot: 'bg-sky-400',
    text: 'text-sky-300',
    hint: 'Active technical & hiring manager loops',
  },
  Offer: {
    bar: 'bg-gradient-to-t from-emerald-600/90 via-emerald-400 to-emerald-200',
    barHover: 'shadow-[0_0_28px_rgba(52,211,153,0.55)]',
    dot: 'bg-emerald-400',
    text: 'text-emerald-300',
    hint: 'Final offers received & ready to negotiate',
  },
  Rejected: {
    bar: 'bg-gradient-to-t from-rose-700/85 via-rose-500 to-rose-300',
    barHover: 'shadow-[0_0_24px_rgba(251,113,133,0.45)]',
    dot: 'bg-rose-400',
    text: 'text-rose-300',
    hint: 'Closed roles — review feedback & iterate',
  },
};

export default function ApplicationFunnelChart() {
  const { myApplications } = useStore();
  const reduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(cardRef, { once: true, amount: 0.25 });
  const [hoveredStage, setHoveredStage] = useState<AppStatus | null>(null);

  const funnelData = useMemo(
    () => PIPELINE.map((stage) => ({ stage, count: myApplications.filter((a) => a.status === stage).length })),
    [myApplications],
  );

  const totalApps = useMemo(() => funnelData.reduce((sum, d) => sum + d.count, 0), [funnelData]);
  const interviewPlusOffers = useMemo(
    () => funnelData.filter((d) => d.stage === 'Interview' || d.stage === 'Offer').reduce((s, d) => s + d.count, 0),
    [funnelData],
  );
  const submittedBase = useMemo(
    () => funnelData.filter((d) => d.stage !== 'Saved').reduce((s, d) => s + d.count, 0),
    [funnelData],
  );
  const interviewRate = submittedBase > 0 ? Math.round((interviewPlusOffers / submittedBase) * 100) : 0;

  const maxVal = useMemo(() => {
    const highest = Math.max(...funnelData.map((d) => d.count), 1);
    return Math.max(6, Math.ceil(highest / 2) * 2 + 2);
  }, [funnelData]);

  const yTicks = useMemo(
    () => [maxVal, Math.round(maxVal * 0.75), Math.round(maxVal * 0.5), Math.round(maxVal * 0.25), 0],
    [maxVal],
  );

  const activeDatum = hoveredStage
    ? funnelData.find((d) => d.stage === hoveredStage) ?? null
    : null;
  const activeShare = activeDatum && totalApps > 0 ? Math.round((activeDatum.count / totalApps) * 100) : 0;

  return (
    <div
      ref={cardRef}
      className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-emerald-400/20 bg-[#04110e] p-5 text-white shadow-[0_16px_44px_-22px_rgba(0,0,0,0.75)]"
      style={{
        backgroundImage:
          'radial-gradient(circle at 86% 14%, rgba(52,211,153,0.12), transparent 46%), linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
        backgroundSize: '100% 100%, 28px 28px, 28px 28px',
      }}
      aria-label="Application Funnel Telemetry"
    >
      {/* Corner HUD brackets */}
      <span className="pointer-events-none absolute top-2.5 left-2.5 h-2.5 w-2.5 border-t border-l border-emerald-400/55" aria-hidden="true" />
      <span className="pointer-events-none absolute top-2.5 right-2.5 h-2.5 w-2.5 border-t border-r border-emerald-400/55" aria-hidden="true" />
      <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-2.5 w-2.5 border-b border-l border-emerald-400/55" aria-hidden="true" />
      <span className="pointer-events-none absolute right-2.5 bottom-2.5 h-2.5 w-2.5 border-r border-b border-emerald-400/55" aria-hidden="true" />

      {/* Header */}
      <div className="relative z-10 flex flex-wrap items-start justify-between gap-2 pb-3">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-emerald-300 uppercase">
            <span className="size-1.5 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            PIPELINE TELEMETRY
          </span>
          <h3 className="mt-0.5 text-sm font-bold tracking-tight text-white">Application Funnel</h3>
        </div>

        <div className="flex items-center gap-2 font-mono text-[10px]">
          <span className="rounded-md border border-white/12 bg-white/[0.05] px-2 py-0.5 text-slate-200 tabular-nums">
            {totalApps} TOTAL
          </span>
          <span className="rounded-md border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 text-emerald-300 tabular-nums">
            {interviewRate}% LOOP
          </span>
          <Link
            to="/tracker"
            className="inline-flex items-center gap-0.5 rounded-md border border-white/12 bg-white/[0.05] px-2 py-0.5 text-slate-300 transition hover:border-emerald-400/45 hover:text-emerald-200"
          >
            Tracker <ArrowUpRight className="size-3" />
          </Link>
        </div>
      </div>

      {/* Vertical Bar Chart */}
      <div className="relative z-10 flex h-52 flex-col justify-end pt-3">
        <div className="relative flex flex-1 items-end gap-2">
          {/* Y-axis ticks */}
          <div className="flex h-40 flex-col justify-between pr-1 text-right font-mono text-[10px] text-white/40 tabular-nums">
            {yTicks.map((t, i) => (
              <span key={`${t}-${i}`}>{t}</span>
            ))}
          </div>

          {/* Plot area */}
          <div className="relative flex h-40 flex-1 items-end justify-between gap-3 border-b border-white/15 px-2">
            {/* Horizontal dashed gridlines */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex flex-col justify-between">
              {yTicks.map((t, i) => (
                <div
                  key={`grid-${t}-${i}`}
                  className={i === yTicks.length - 1 ? 'h-0' : 'border-t border-dashed border-white/[0.08]'}
                />
              ))}
            </div>

            {funnelData.map((item, idx) => {
              const heightPct = item.count > 0 ? Math.max(14, Math.round((item.count / maxVal) * 100)) : 0;
              const isHovered = hoveredStage === item.stage;
              const isDimmed = hoveredStage !== null && !isHovered;
              const style = STAGE_STYLE[item.stage];
              const labelCount = `${item.count} ${item.count === 1 ? 'Application' : 'Applications'}`;

              return (
                <Link
                  key={item.stage}
                  to="/tracker"
                  onMouseEnter={() => setHoveredStage(item.stage)}
                  onMouseLeave={() => setHoveredStage(null)}
                  onFocus={() => setHoveredStage(item.stage)}
                  onBlur={() => setHoveredStage(null)}
                  aria-label={`${item.stage}: ${labelCount}`}
                  className="relative z-10 flex h-full flex-1 flex-col items-center justify-end outline-none"
                >
                  {/* Floating Hover Pop-Up Badge OR Subtle Resting Count */}
                  <AnimatePresence mode="wait">
                    {isHovered ? (
                      <motion.span
                        key="pop"
                        initial={{ opacity: 0, y: 6, scale: 0.92 }}
                        animate={{ opacity: 1, y: -4, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.92 }}
                        transition={{ duration: 0.16, ease: LUXURY_EASE }}
                        className="pointer-events-none absolute z-20 rounded-md border border-white/20 bg-slate-950/95 px-2 py-0.5 font-mono text-[10px] font-semibold whitespace-nowrap text-white shadow-lg"
                        style={{ bottom: item.count > 0 ? `calc(${heightPct}% + 4px)` : '18px' }}
                      >
                        {item.count} ({totalApps > 0 ? Math.round((item.count / totalApps) * 100) : 0}%)
                      </motion.span>
                    ) : (
                      <span
                        key="rest"
                        className="pointer-events-none absolute font-mono text-[10px] font-semibold tabular-nums transition-opacity"
                        style={{
                          bottom: item.count > 0 ? `calc(${heightPct}% + 4px)` : '16px',
                          opacity: isDimmed ? 0.25 : item.count > 0 ? 0.85 : 0.35,
                        }}
                      >
                        {item.count}
                      </span>
                    )}
                  </AnimatePresence>

                  {/* Staggered Bottom-Up Glowing Bar OR Zero-State Dashed Slot */}
                  {item.count > 0 ? (
                    <div className="flex w-full max-w-[68px] items-end justify-center" style={{ height: `${heightPct}%` }}>
                      <motion.div
                        initial={reduced ? { scaleY: 1 } : { scaleY: 0 }}
                        animate={{
                          scaleY: inView || reduced ? 1 : 0,
                          opacity: isDimmed ? 0.32 : 1,
                        }}
                        transition={{
                          scaleY: reduced
                            ? { duration: 0 }
                            : {
                                type: 'spring',
                                stiffness: 135,
                                damping: 16,
                                delay: idx * 0.08,
                              },
                          opacity: { duration: 0.18 },
                        }}
                        style={{ transformOrigin: 'bottom center' }}
                        className={`relative h-full w-full overflow-hidden rounded-t-lg transition-shadow duration-200 will-change-transform ${style.bar} ${
                          isHovered ? style.barHover : ''
                        }`}
                      >
                        <span className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-white/65" aria-hidden="true" />
                      </motion.div>
                    </div>
                  ) : (
                    <motion.div
                      animate={
                        isHovered
                          ? { opacity: 1, borderColor: 'rgba(52, 211, 153, 0.7)' }
                          : reduced
                            ? { opacity: 0.45 }
                            : { opacity: [0.28, 0.58, 0.28] }
                      }
                      transition={
                        isHovered || reduced
                          ? { duration: 0.2 }
                          : { duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: idx * 0.25 }
                      }
                      className={`mb-0.5 h-3 w-full max-w-[68px] rounded-t-md border border-b-0 border-dashed transition-colors ${
                        isHovered ? 'bg-emerald-400/15' : 'border-white/20 bg-white/[0.03]'
                      }`}
                    />
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Stage Labels Row */}
        <div className="mt-2.5 flex justify-between pl-7 font-mono text-[10px]">
          {funnelData.map((item) => {
            const isHovered = hoveredStage === item.stage;
            const isDimmed = hoveredStage !== null && !isHovered;
            const style = STAGE_STYLE[item.stage];
            return (
              <button
                key={`${item.stage}-lbl`}
                type="button"
                onMouseEnter={() => setHoveredStage(item.stage)}
                onMouseLeave={() => setHoveredStage(null)}
                onFocus={() => setHoveredStage(item.stage)}
                onBlur={() => setHoveredStage(null)}
                className={`flex flex-1 cursor-pointer items-center justify-center gap-1 transition-all ${
                  isHovered
                    ? `font-semibold ${style.text}`
                    : isDimmed
                      ? 'text-white/30'
                      : 'text-white/65 hover:text-white'
                }`}
              >
                <span className={`size-1.5 rounded-full ${style.dot} ${isDimmed ? 'opacity-30' : 'opacity-90'}`} />
                {item.stage}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Hover Breakdown Telemetry Strip */}
      <div className="relative z-10 mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 font-mono text-[10px]">
        {activeDatum ? (
          <>
            <span className="inline-flex items-center gap-1.5 text-white">
              <span className={`size-1.5 rounded-full ${STAGE_STYLE[activeDatum.stage].dot}`} />
              <strong className={STAGE_STYLE[activeDatum.stage].text}>{activeDatum.stage.toUpperCase()}</strong>
              <span className="text-white/75">
                · {activeDatum.count} {activeDatum.count === 1 ? 'role' : 'roles'} ({activeShare}%)
              </span>
            </span>
            <span className="text-white/55">{STAGE_STYLE[activeDatum.stage].hint}</span>
          </>
        ) : (
          <>
            <span className="text-emerald-300/90">HOVER ANY STAGE BAR FOR LIVE BREAKDOWN</span>
            <span className="text-white/50">Click bar to open Tracker</span>
          </>
        )}
      </div>
    </div>
  );
}
