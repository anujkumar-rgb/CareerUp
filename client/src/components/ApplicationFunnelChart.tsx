// Animated Application Funnel Bar Chart:
// - Staggered bottom-up GPU scaleY bar growth (80ms stagger delay per stage on scroll into view)
// - Hover spotlight (brightens active amber bar, dims peers, pops floating count badge above top edge)
// - Zero-state dashed baseline placeholder pulse that gently highlights on hover
import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LUXURY_EASE } from '@/components/MotionPrimitives';
import { useStore } from '@/store';
import type { AppStatus } from '@/data/types';

const PIPELINE: AppStatus[] = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];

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

  const maxVal = useMemo(() => {
    const highest = Math.max(...funnelData.map((d) => d.count), 1);
    return Math.max(6, Math.ceil(highest / 2) * 2 + 2);
  }, [funnelData]);

  const yTicks = useMemo(
    () => [maxVal, Math.round(maxVal * 0.75), Math.round(maxVal * 0.5), Math.round(maxVal * 0.25), 0],
    [maxVal],
  );

  return (
    <Card ref={cardRef}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Application Funnel</CardTitle>
        <CardDescription>Current pipeline stage distribution · hover any stage</CardDescription>
      </CardHeader>
      <CardContent className="flex h-64 flex-col justify-end pt-4">
        <div className="relative flex flex-1 items-end gap-2">
          {/* Subtle Y-axis tick guides */}
          <div className="flex h-44 flex-col justify-between pr-1 text-right font-mono text-[10px] text-muted-foreground tabular-nums">
            {yTicks.map((t, i) => (
              <span key={`${t}-${i}`}>{t}</span>
            ))}
          </div>

          {/* Chart plot area */}
          <div className="relative flex h-44 flex-1 items-end justify-between gap-3 border-b border-border/80 px-2">
            {/* Horizontal dashed gridlines */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex flex-col justify-between">
              {yTicks.map((t, i) => (
                <div
                  key={`grid-${t}-${i}`}
                  className={i === yTicks.length - 1 ? 'h-0' : 'border-t border-dashed border-border/50'}
                />
              ))}
            </div>

            {funnelData.map((item, idx) => {
              const heightPct = item.count > 0 ? Math.max(12, Math.round((item.count / maxVal) * 100)) : 0;
              const isHovered = hoveredStage === item.stage;
              const isDimmed = hoveredStage !== null && !isHovered;
              const labelCount = `${item.count} ${item.count === 1 ? 'Application' : 'Applications'}`;

              return (
                <div
                  key={item.stage}
                  onMouseEnter={() => setHoveredStage(item.stage)}
                  onMouseLeave={() => setHoveredStage(null)}
                  onFocus={() => setHoveredStage(item.stage)}
                  onBlur={() => setHoveredStage(null)}
                  tabIndex={0}
                  role="group"
                  aria-label={`${item.stage}: ${labelCount}`}
                  className="relative z-10 flex h-full flex-1 cursor-pointer flex-col items-center justify-end outline-none"
                >
                  {/* Floating Count Pop-Up Badge above the bar */}
                  <AnimatePresence>
                    {isHovered && (
                      <motion.span
                        initial={{ opacity: 0, y: 6, scale: 0.92 }}
                        animate={{ opacity: 1, y: -6, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.92 }}
                        transition={{ duration: 0.16, ease: LUXURY_EASE }}
                        className="ambient-glass pointer-events-none absolute z-20 rounded-lg px-2 py-0.5 font-mono text-[10px] font-semibold whitespace-nowrap text-white shadow-lg"
                        style={{ bottom: item.count > 0 ? `calc(${heightPct}% + 4px)` : '18px' }}
                      >
                        {labelCount}
                      </motion.span>
                    )}
                  </AnimatePresence>

                  {/* Staggered Bottom-Up Amber Bar OR Zero-State Dashed Placeholder Slot */}
                  {item.count > 0 ? (
                    <div className="flex w-full max-w-[74px] items-end justify-center" style={{ height: `${heightPct}%` }}>
                      <motion.div
                        initial={reduced ? { scaleY: 1 } : { scaleY: 0 }}
                        animate={{
                          scaleY: inView || reduced ? 1 : 0,
                          opacity: isDimmed ? 0.4 : 1,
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
                        className={`h-full w-full rounded-t-lg transition-colors duration-150 will-change-transform ${
                          isHovered
                            ? 'bg-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.45)]'
                            : 'bg-amber-500'
                        }`}
                      />
                    </div>
                  ) : (
                    <motion.div
                      animate={
                        isHovered
                          ? { opacity: 1, borderColor: 'rgba(245, 158, 11, 0.75)' }
                          : reduced
                            ? { opacity: 0.45 }
                            : { opacity: [0.32, 0.62, 0.32] }
                      }
                      transition={
                        isHovered || reduced
                          ? { duration: 0.2 }
                          : { duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: idx * 0.25 }
                      }
                      className={`mb-0.5 h-3 w-full max-w-[74px] rounded-t-md border border-b-0 border-dashed transition-colors ${
                        isHovered ? 'bg-amber-500/15' : 'border-muted-foreground/35 bg-muted/40'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Stage Labels Row (also hoverable to spotlight bar or zero-state slot) */}
        <div className="mt-2.5 flex justify-between pl-7 text-[11px] font-medium">
          {funnelData.map((item) => {
            const isHovered = hoveredStage === item.stage;
            const isDimmed = hoveredStage !== null && !isHovered;
            return (
              <button
                key={`${item.stage}-lbl`}
                type="button"
                onMouseEnter={() => setHoveredStage(item.stage)}
                onMouseLeave={() => setHoveredStage(null)}
                className={`flex-1 truncate text-center transition-colors ${
                  isHovered
                    ? 'font-semibold text-amber-500'
                    : isDimmed
                      ? 'text-muted-foreground/45'
                      : 'text-muted-foreground'
                }`}
              >
                {item.stage}
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
