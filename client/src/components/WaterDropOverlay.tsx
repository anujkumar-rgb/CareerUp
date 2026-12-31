// Realistic Glossy Water Drop Ripple Canvas Effect (click/tap splash + gentle cursor wake + subtle ambient droplets).
// Automatically pauses its requestAnimationFrame loop when idle to keep CPU/GPU usage at 0%.
import { useEffect, useRef } from 'react';

interface WaterDrop {
  x: number;
  y: number;
  born: number;
  duration: number;
  maxRadius: number;
  rings: number;
  strength: number;
  hue: string;
}

const STORAGE_KEY = 'careerup-waterdrop';

export function isWaterDropEnabled(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setWaterDropEnabled(enabled: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent('careerup:waterdrop-toggle', { detail: enabled }));
}

export function triggerWaterDrop(x?: number, y?: number, strength = 1) {
  window.dispatchEvent(new CustomEvent('careerup:waterdrop', { detail: { x, y, strength } }));
}

export default function WaterDropOverlay() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reducedMotion) return;

    let enabled = isWaterDropEnabled();
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;
    let lastMoveSpawn = 0;
    const drops: WaterDrop[] = [];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const getAccentRgb = () => {
      const accent = document.documentElement.getAttribute('data-accent');
      if (accent === 'violet') return '167, 139, 250';
      if (accent === 'coral') return '251, 146, 60';
      return '52, 211, 153'; // signature emerald aqua
    };

    const drawFrame = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = drops.length - 1; i >= 0; i -= 1) {
        const d = drops[i];
        const age = now - d.born;
        if (age >= d.duration) {
          drops.splice(i, 1);
          continue;
        }

        const progress = age / d.duration;

        // 1. Initial falling water droplet impact glint & crown splash (first 22% of lifetime)
        if (progress < 0.24 && d.strength >= 0.7) {
          const splashT = progress / 0.24;
          const splashAlpha = (1 - splashT) * 0.7 * d.strength;
          const coreR = (2.5 + splashT * 10) * d.strength;
          const grad = ctx.createRadialGradient(d.x - coreR * 0.25, d.y - coreR * 0.25, 0.5, d.x, d.y, coreR);
          grad.addColorStop(0, `rgba(255, 255, 255, ${splashAlpha})`);
          grad.addColorStop(0.55, `rgba(${d.hue}, ${splashAlpha * 0.65})`);
          grad.addColorStop(1, `rgba(${d.hue}, 0)`);
          ctx.beginPath();
          ctx.arc(d.x, d.y, coreR, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
        }

        // 2. Concentric damped harmonic water ripples with specular crest + refractive trough
        for (let rIdx = 0; rIdx < d.rings; rIdx += 1) {
          const ringDelay = rIdx * 0.13;
          const localP = (progress - ringDelay) / (1 - ringDelay);
          if (localP <= 0 || localP >= 1) continue;

          // Smooth ease-out wave propagation
          const eased = 1 - (1 - localP) ** 2.6;
          const radius = 5 + eased * d.maxRadius * (1 - rIdx * 0.15);
          const fade = (1 - localP) ** 1.65;
          const ringDecay = 1 - rIdx * 0.24;
          const alpha = fade * ringDecay * 0.52 * d.strength;
          const lineW = Math.max(0.6, (2.4 - localP * 1.6) * ringDecay * d.strength);

          // Soft refractive outer glow band
          ctx.beginPath();
          ctx.arc(d.x, d.y, radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${d.hue}, ${alpha * 0.45})`;
          ctx.lineWidth = lineW * 2.8;
          ctx.stroke();

          // Crisp primary water wave ring
          ctx.beginPath();
          ctx.arc(d.x, d.y, radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${d.hue}, ${alpha})`;
          ctx.lineWidth = lineW;
          ctx.stroke();

          // Top-left glossy specular light highlight arc (creates genuine 3D liquid depth)
          ctx.beginPath();
          ctx.arc(d.x, d.y, Math.max(1, radius - lineW * 0.6), Math.PI * 1.05, Math.PI * 1.62);
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.85})`;
          ctx.lineWidth = Math.max(0.6, lineW * 0.85);
          ctx.lineCap = 'round';
          ctx.stroke();

          // Bottom-right subtle refraction shadow arc
          ctx.beginPath();
          ctx.arc(d.x, d.y, radius + lineW * 0.7, Math.PI * 0.08, Math.PI * 0.65);
          ctx.strokeStyle = `rgba(6, 18, 28, ${alpha * 0.32})`;
          ctx.lineWidth = Math.max(0.5, lineW * 0.75);
          ctx.stroke();
        }
      }

      if (drops.length > 0) {
        rafId = requestAnimationFrame(drawFrame);
      } else {
        rafId = 0;
      }
    };

    const spawnDrop = (x: number, y: number, strength = 1, rings = 3) => {
      if (!enabled) return;
      // Keep max concurrent ripples bounded for 60fps smoothness
      if (drops.length >= 24) drops.shift();
      drops.push({
        x,
        y,
        born: performance.now(),
        duration: strength >= 0.8 ? 1350 : 900,
        maxRadius: strength >= 0.8 ? 96 * strength : 44,
        rings,
        strength,
        hue: getAccentRgb(),
      });
      if (!rafId) rafId = requestAnimationFrame(drawFrame);
    };

    const onPointerDown = (e: PointerEvent) => {
      spawnDrop(e.clientX, e.clientY, 1.05, 3);
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMoveSpawn < 115) return;
      lastMoveSpawn = now;
      spawnDrop(e.clientX, e.clientY, 0.38, 2);
    };

    const onCustomDrop = (e: Event) => {
      const detail = (e as CustomEvent<{ x?: number; y?: number; strength?: number }>).detail ?? {};
      const x = detail.x ?? width * 0.5;
      const y = detail.y ?? Math.min(height * 0.38, 340);
      spawnDrop(x, y, detail.strength ?? 1.25, 4);
    };

    const onToggle = (e: Event) => {
      enabled = Boolean((e as CustomEvent<boolean>).detail);
      if (!enabled) {
        drops.length = 0;
        ctx.clearRect(0, 0, width, height);
      } else {
        spawnDrop(width * 0.5, Math.min(height * 0.35, 320), 1.2, 4);
      }
    };

    // Gentle ambient raindrops in the hero viewport on /welcome or / when visible
    const ambientTimer = window.setInterval(() => {
      if (!enabled || document.hidden || window.scrollY > 460) return;
      const path = window.location.pathname;
      if (path !== '/welcome' && path !== '/home' && path !== '/') return;
      const rx = width * (0.18 + Math.random() * 0.64);
      const ry = 110 + Math.random() * Math.min(340, height * 0.48);
      spawnDrop(rx, ry, 0.72, 3);
    }, 2800);

    // Subtle welcome droplet shortly after landing so the effect is immediately discoverable
    const introTimer = window.setTimeout(() => {
      if (!enabled || document.hidden) return;
      spawnDrop(width * 0.56, Math.min(height * 0.36, 300), 1.1, 3);
    }, 650);

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('careerup:waterdrop', onCustomDrop);
    window.addEventListener('careerup:waterdrop-toggle', onToggle);

    return () => {
      window.clearInterval(ambientTimer);
      window.clearTimeout(introTimer);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('careerup:waterdrop', onCustomDrop);
      window.removeEventListener('careerup:waterdrop-toggle', onToggle);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
    />
  );
}
