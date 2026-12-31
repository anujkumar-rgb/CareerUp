// Interactive Flashlight Mode Overlay (#3 from Reel):
// When toggled ON, shrouds the viewport in atmospheric darkness except for a luminous cursor-tracking beam.
// Press Escape or click the navbar Flashlight button to disable anytime.
import { useEffect, useRef } from 'react';

interface FlashlightOverlayProps {
  active: boolean;
  onExit: () => void;
}

export default function FlashlightOverlay({ active, onExit }: FlashlightOverlayProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!active) return;

    const updateSpot = (x: number, y: number) => {
      if (!overlayRef.current) return;
      overlayRef.current.style.setProperty('--fx', `${x}px`);
      overlayRef.current.style.setProperty('--fy', `${y}px`);
    };

    updateSpot(window.innerWidth * 0.5, window.innerHeight * 0.38);

    const onMove = (e: PointerEvent) => updateSpot(e.clientX, e.clientY);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onExit();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('keydown', onKey);
    };
  }, [active, onExit]);

  if (!active) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-45 transition-opacity duration-300"
      style={{
        background:
          'radial-gradient(240px circle at var(--fx, 50%) var(--fy, 38%), rgba(255, 245, 214, 0.04) 0%, rgba(4, 8, 15, 0.62) 55%, rgba(2, 5, 10, 0.94) 100%)',
      }}
    />
  );
}
