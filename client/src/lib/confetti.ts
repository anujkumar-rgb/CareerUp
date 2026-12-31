// Lightweight (~1.5KB, zero-dependency) Canvas Confetti burst for passing mock exams & unlocking QR certificates.
// Respects prefers-reduced-motion and cleans up its overlay canvas automatically after ~2.2 seconds.

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vrot: number;
  color: string;
  alpha: number;
}

const COLORS = ['#10b981', '#34d399', '#fbbf24', '#38bdf8', '#a78bfa', '#fb7185', '#ffffff'];

export function fireConfettiBurst(originX?: number, originY?: number) {
  if (typeof window === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.position = 'fixed';
  canvas.style.inset = '0';
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '90';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const ox = originX ?? w * 0.5;
  const oy = originY ?? h * 0.42;

  const particles: Particle[] = Array.from({ length: 72 }, (_, i) => {
    const angle = (Math.PI * 2 * i) / 72 + (Math.random() - 0.5) * 0.35;
    const speed = 3.5 + Math.random() * 8.5;
    return {
      x: ox,
      y: oy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 4.2,
      w: 5 + Math.random() * 5,
      h: 3 + Math.random() * 4,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.28,
      color: COLORS[i % COLORS.length],
      alpha: 1,
    };
  });

  const start = performance.now();
  const DURATION = 2100;

  const tick = (now: number) => {
    const elapsed = now - start;
    if (elapsed >= DURATION) {
      canvas.remove();
      return;
    }

    ctx.clearRect(0, 0, w, h);
    const fadeStart = DURATION * 0.62;

    for (const p of particles) {
      p.vx *= 0.985;
      p.vy = p.vy * 0.985 + 0.24; // smooth gravity
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      if (elapsed > fadeStart) {
        p.alpha = Math.max(0, 1 - (elapsed - fadeStart) / (DURATION - fadeStart));
      }

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }

    requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
}
