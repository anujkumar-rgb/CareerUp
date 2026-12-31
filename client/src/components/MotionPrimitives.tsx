// Unified Awwwards/Webflow-grade Motion Primitives for CareerUp Launchpad:
// - Staggered MaskReveal (overflow: hidden upward clip reveal)
// - ScrollGradientText (scroll-linked kinetic gradient scrub)
// - MagneticButton (spring-weighted cursor pull for hero CTAs)
// - CheckmarkDraw (animated SVG stroke-draw stateful feedback)
// - RouteCurtain (snappy ~280ms GPU-only route sweep)
// All primitives animate transform/opacity/clip-path only and honor prefers-reduced-motion.
import { useRef, type ReactNode } from 'react';
import {
  AnimatePresence, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform,
} from 'motion/react';
import { cn } from '@/lib/utils';

export const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export const SPRING_SNAPPY = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 32,
  mass: 0.75,
};

export const SPRING_WEIGHTED = {
  stiffness: 110,
  damping: 26,
  mass: 0.6,
};

/** Slides headlines/subheads cleanly up out of an overflow-hidden clip mask on load or viewport entry. */
export function MaskReveal({
  children,
  delay = 0,
  className,
  inView = false,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  inView?: boolean;
}) {
  const reduced = useReducedMotion();
  if (reduced) {
    return <span className={cn('block', className)}>{children}</span>;
  }

  return (
    <span className={cn('block overflow-hidden', className)}>
      <motion.span
        className="block will-change-transform"
        initial={{ y: '108%', opacity: 0.001 }}
        {...(inView
          ? { whileInView: { y: '0%', opacity: 1 }, viewport: { once: true, amount: 0.3 } }
          : { animate: { y: '0%', opacity: 1 } })}
        transition={{ duration: 0.62, delay, ease: LUXURY_EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/** Scrubs a luminous highlight sweep across editorial typography tied to scroll depth. */
export function ScrollGradientText({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 90%', 'end 30%'],
  });
  const bgPos = useTransform(scrollYProgress, [0, 1], ['100% 50%', '0% 50%']);

  if (reduced) {
    return <span className={className}>{children}</span>;
  }

  return (
    <motion.span
      ref={ref}
      style={{
        backgroundPosition: bgPos,
        backgroundImage:
          'linear-gradient(90deg, var(--primary) 0%, #34d399 35%, var(--foreground) 55%, var(--muted-foreground) 100%)',
        backgroundSize: '220% 100%',
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        color: 'transparent',
      }}
      className={cn('inline-block', className)}
    >
      {children}
    </motion.span>
  );
}

/** Magnetic CTA wrapper that gently pulls toward pointer coordinates on desktop hover. */
export function MagneticButton({
  children,
  strength = 0.22,
  className,
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 20, mass: 0.5 });
  const y = useSpring(rawY, { stiffness: 260, damping: 20, mass: 0.5 });

  if (reduced) {
    return <div className={cn('inline-flex', className)}>{children}</div>;
  }

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    rawX.set(Math.max(-8, Math.min(8, dx)));
    rawY.set(Math.max(-6, Math.min(6, dy)));
  };

  const onMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className={cn('inline-flex will-change-transform', className)}
    >
      {children}
    </motion.div>
  );
}

/** Animated SVG stroke-draw checkmark for stateful success confirmation. */
export function CheckmarkDraw({ className }: { className?: string }) {
  const reduced = useReducedMotion();
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn('size-5', className)} aria-hidden="true">
      <motion.circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="1.8"
        initial={reduced ? undefined : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.35, ease: LUXURY_EASE }}
      />
      <motion.path
        d="M8 12.4l2.7 2.7 5.6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduced ? undefined : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.3, delay: 0.16, ease: LUXURY_EASE }}
      />
    </svg>
  );
}

/** Snappy ~280ms GPU-composited curtain sweep across top-level route transitions. */
export function RouteCurtain({ routeKey }: { routeKey: string }) {
  const reduced = useReducedMotion();
  if (reduced) return null;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={routeKey}
        aria-hidden="true"
        initial={{ scaleY: 1, opacity: 0.92 }}
        animate={{ scaleY: 0, opacity: 0 }}
        transition={{ duration: 0.32, ease: LUXURY_EASE }}
        style={{ transformOrigin: 'top center' }}
        className="pointer-events-none fixed inset-0 z-50 bg-gradient-to-b from-[#070b10] via-[#0c1a16] to-transparent will-change-transform"
      />
    </AnimatePresence>
  );
}
