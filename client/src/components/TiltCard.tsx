// Cursor-Tracking 3D Tilt + Directional Pointer-Tracking Glowing Border Card.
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
      rx: (0.5 - py) * 6.5,
      ry: (px - 0.5) * 6.5,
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
        background: tilt.active
          ? `radial-gradient(240px circle at ${tilt.gx}% ${tilt.gy}%, color-mix(in oklch, var(--primary) 65%, transparent), var(--border) 68%)`
          : 'var(--border)',
      }}
      className={cn(
        'relative rounded-xl p-[1px] transition-transform duration-150 ease-out will-change-transform',
        className,
      )}
    >
      <div className="relative h-full overflow-hidden rounded-[11px] bg-card/95 backdrop-blur-md">
        <div
          aria-hidden="true"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(240px circle at ${tilt.gx}% ${tilt.gy}%, color-mix(in oklch, var(--primary) 14%, transparent), transparent 70%)`,
          }}
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        />
        <div className="relative z-10 h-full">{children}</div>
      </div>
    </div>
  );
}
