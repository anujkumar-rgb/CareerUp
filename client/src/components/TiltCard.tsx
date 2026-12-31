// Cursor-Tracking 3D Tilt & Ambient Spotlight Glass Card (inspired by EMoWu_qRj & IT2VhULZL).
import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
}

export default function TiltCard({ children, className }: TiltCardProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 7,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      active: true,
    });
  };

  const onLeave = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  return (
    <div
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{
        transform: tilt.active
          ? `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-2px)`
          : 'perspective(900px) rotateX(0deg) rotateY(0deg)',
      }}
      className={cn(
        'relative overflow-hidden rounded-xl border border-border/75 bg-card/85 backdrop-blur-md transition-transform duration-150 ease-out will-change-transform',
        className,
      )}
    >
      <div
        aria-hidden="true"
        style={{
          opacity: tilt.active ? 1 : 0,
          background: `radial-gradient(240px circle at ${tilt.gx}% ${tilt.gy}%, color-mix(in oklch, var(--primary) 16%, transparent), transparent 70%)`,
        }}
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
