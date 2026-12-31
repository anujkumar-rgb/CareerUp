// Smooth Animated SVG Circular Progress Ring (GPU-friendly stroke animation, prefers-reduced-motion aware).
import { motion, useReducedMotion } from 'motion/react';
import { LUXURY_EASE } from '@/components/MotionPrimitives';
import { cn } from '@/lib/utils';

interface ProgressRingProps {
  value: number; // 0..100
  size?: number;
  strokeWidth?: number;
  label?: string;
  className?: string;
  trackClassName?: string;
  indicatorClassName?: string;
}

export default function ProgressRing({
  value,
  size = 52,
  strokeWidth = 4.5,
  label,
  className,
  trackClassName,
  indicatorClassName,
}: ProgressRingProps) {
  const reduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className={cn('relative inline-flex shrink-0 items-center justify-center', className)}
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? `${clamped}% progress`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className={cn('text-muted-foreground/20', trackClassName)}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={reduced ? { strokeDashoffset: dashOffset } : { strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={reduced ? { duration: 0 } : { duration: 0.72, ease: LUXURY_EASE }}
          className={cn(clamped >= 100 ? 'text-success' : 'text-primary', indicatorClassName)}
        />
      </svg>
      <span
        className="pointer-events-none absolute font-mono font-bold tabular-nums text-foreground"
        style={{ fontSize: size >= 64 ? 13 : size >= 48 ? 11 : 9 }}
      >
        {clamped}%
      </span>
    </div>
  );
}
