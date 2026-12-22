// Reusable Three.js technical WebGL background/core canvas (geodesic telemetry core, orbital rings, neural constellation).
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { cn } from '@/lib/utils';
import type { AccentTheme } from '@/data/types';

interface CyberMeshCanvasProps {
  variant: 'hero' | 'banner' | 'auth';
  accent?: AccentTheme;
  nodeCount?: number;
  readiness?: number;
  className?: string;
}

const PALETTES: Record<AccentTheme, { primary: number; secondary: number; spark: number }> = {
  emerald: { primary: 0x34d399, secondary: 0x2dd4bf, spark: 0xfbbf24 },
  violet: { primary: 0xa78bfa, secondary: 0x38bdf8, spark: 0xf472b6 },
  coral: { primary: 0xfb923c, secondary: 0xfacc15, spark: 0x34d399 },
};

export default function CyberMeshCanvas({
  variant,
  accent = 'emerald',
  nodeCount = 8,
  readiness = 70,
  className,
}: CyberMeshCanvasProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setFallback(true);
      return;
    }

    const palette = PALETTES[accent];
    const width = Math.max(container.clientWidth, 240);
    const height = Math.max(container.clientHeight, 140);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = variant === 'banner' ? 7.2 : variant === 'hero' ? 6.2 : 8.2;

    const root = new THREE.Group();
    scene.add(root);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // Soft lights for faceted core reflections
    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const keyLight = new THREE.PointLight(palette.primary, 2.2, 25);
    keyLight.position.set(5, 4, 6);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(palette.spark, 1.5, 25);
    rimLight.position.set(-5, -3, 4);
    scene.add(rimLight);

    // Core & orbital rings for hero / auth variants
    let coreGroup: THREE.Group | null = null;
    let ringA: THREE.Mesh | null = null;
    let ringB: THREE.Mesh | null = null;
    const satellites: { mesh: THREE.Mesh; radius: number; speed: number; phase: number; tilt: number }[] = [];

    if (variant !== 'banner') {
      coreGroup = new THREE.Group();
      if (variant === 'auth') coreGroup.position.set(1.6, 0.2, -0.5);
      root.add(coreGroup);

      const outerGeo = track(new THREE.IcosahedronGeometry(variant === 'hero' ? 1.55 : 1.9, 1));
      const outerWire = track(new THREE.WireframeGeometry(outerGeo));
      const outerMat = track(new THREE.LineBasicMaterial({ color: palette.primary, transparent: true, opacity: 0.55 }));
      coreGroup.add(new THREE.LineSegments(outerWire, outerMat));

      const innerGeo = track(new THREE.OctahedronGeometry(variant === 'hero' ? 0.85 : 1.05, 0));
      const innerMat = track(new THREE.MeshStandardMaterial({
        color: palette.secondary,
        emissive: palette.primary,
        emissiveIntensity: 0.45 + (readiness / 100) * 0.35,
        roughness: 0.25,
        metalness: 0.75,
        transparent: true,
        opacity: 0.82,
        flatShading: true,
      }));
      coreGroup.add(new THREE.Mesh(innerGeo, innerMat));

      const ringAGeo = track(new THREE.TorusGeometry(variant === 'hero' ? 2.15 : 2.65, 0.018, 12, 84));
      const ringAMat = track(new THREE.MeshBasicMaterial({ color: palette.secondary, transparent: true, opacity: 0.55 }));
      ringA = new THREE.Mesh(ringAGeo, ringAMat);
      ringA.rotation.x = Math.PI * 0.38;
      ringA.rotation.y = Math.PI * 0.14;
      coreGroup.add(ringA);

      const ringBGeo = track(new THREE.TorusGeometry(variant === 'hero' ? 2.55 : 3.15, 0.014, 12, 96));
      const ringBMat = track(new THREE.MeshBasicMaterial({ color: palette.spark, transparent: true, opacity: 0.42 }));
      ringB = new THREE.Mesh(ringBGeo, ringBMat);
      ringB.rotation.x = -Math.PI * 0.28;
      ringB.rotation.z = Math.PI * 0.22;
      coreGroup.add(ringB);

      const satCount = Math.max(4, Math.min(12, nodeCount));
      const satGeo = track(new THREE.SphereGeometry(0.085, 12, 12));
      for (let i = 0; i < satCount; i += 1) {
        const satMat = track(new THREE.MeshBasicMaterial({
          color: i % 3 === 0 ? palette.spark : i % 2 === 0 ? palette.primary : 0xffffff,
        }));
        const mesh = new THREE.Mesh(satGeo, satMat);
        coreGroup.add(mesh);
        satellites.push({
          mesh,
          radius: (variant === 'hero' ? 2.15 : 2.65) + (i % 2) * 0.4,
          speed: (i % 2 === 0 ? 1 : -0.8) * (0.35 + (i % 4) * 0.12),
          phase: (i / satCount) * Math.PI * 2,
          tilt: i % 2 === 0 ? 0.55 : -0.45,
        });
      }
    }

    // 3D neural constellation particles + proximity links (main star of banner & ambient layer of hero/auth)
    const count = variant === 'banner' ? Math.max(38, Math.min(64, nodeCount * 5 + 28)) : variant === 'auth' ? 56 : 36;
    const spreadX = variant === 'banner' ? 12 : variant === 'auth' ? 10 : 7;
    const spreadY = variant === 'banner' ? 3.4 : variant === 'auth' ? 8 : 5;
    const spreadZ = variant === 'banner' ? 3.2 : 4.5;

    const coords: THREE.Vector3[] = [];
    const velocities: THREE.Vector3[] = [];
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const v = new THREE.Vector3(
        (Math.random() - 0.5) * spreadX,
        (Math.random() - 0.5) * spreadY,
        (Math.random() - 0.5) * spreadZ,
      );
      coords.push(v);
      velocities.push(new THREE.Vector3(
        (Math.random() - 0.5) * 0.008,
        (Math.random() - 0.5) * 0.006,
        (Math.random() - 0.5) * 0.005,
      ));
      positions[i * 3] = v.x;
      positions[i * 3 + 1] = v.y;
      positions[i * 3 + 2] = v.z;
    }

    const ptGeo = track(new THREE.BufferGeometry());
    ptGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const ptMat = track(new THREE.PointsMaterial({
      color: variant === 'banner' ? palette.primary : 0xffffff,
      size: variant === 'banner' ? 0.13 : 0.085,
      transparent: true,
      opacity: variant === 'banner' ? 0.92 : 0.72,
    }));
    const pointsMesh = new THREE.Points(ptGeo, ptMat);
    root.add(pointsMesh);

    // Pre-allocate line buffer for connecting nearby constellation nodes
    const maxSegments = count * 6;
    const linePos = new Float32Array(maxSegments * 2 * 3);
    const lineGeo = track(new THREE.BufferGeometry());
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
    const lineMat = track(new THREE.LineBasicMaterial({
      color: palette.secondary,
      transparent: true,
      opacity: variant === 'banner' ? 0.36 : 0.22,
    }));
    const linkLines = new THREE.LineSegments(lineGeo, lineMat);
    root.add(linkLines);

    // Subtle glowing technical horizon grid for banner variant
    if (variant === 'banner') {
      const grid = new THREE.GridHelper(18, 22, palette.primary, palette.secondary);
      grid.position.y = -1.7;
      grid.rotation.x = 0.06;
      const mats = Array.isArray(grid.material) ? grid.material : [grid.material];
      mats.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.16;
        track(m);
      });
      track(grid.geometry);
      root.add(grid);
    }

    // Pointer parallax
    let targetX = 0;
    let targetY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onPointerLeave = () => {
      targetX = 0;
      targetY = 0;
    };
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerleave', onPointerLeave);

    // Resize handling
    const ro = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect;
      if (!box || box.width < 10 || box.height < 10) return;
      camera.aspect = box.width / box.height;
      camera.updateProjectionMatrix();
      renderer.setSize(box.width, box.height);
    });
    ro.observe(container);

    // Pause when scrolled offscreen to keep CPU/GPU usage low
    let visible = true;
    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    io.observe(container);

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const thresholdSq = (variant === 'banner' ? 2.4 : 2.15) ** 2;
    let raf = 0;
    let t = 0;

    const renderFrame = () => {
      raf = requestAnimationFrame(renderFrame);
      if (!visible) return;
      const step = reducedMotion ? 0.002 : 0.012;
      t += step;

      root.rotation.y += (targetX * 0.28 - root.rotation.y) * 0.05;
      root.rotation.x += (targetY * 0.16 - root.rotation.x) * 0.05;

      if (coreGroup) {
        coreGroup.rotation.y = t * 0.55;
        coreGroup.rotation.x = Math.sin(t * 0.4) * 0.25;
      }
      if (ringA) ringA.rotation.z = t * 0.45;
      if (ringB) ringB.rotation.y = -t * 0.35;

      for (const s of satellites) {
        const a = t * s.speed + s.phase;
        s.mesh.position.set(
          Math.cos(a) * s.radius,
          Math.sin(a) * s.radius * Math.sin(s.tilt),
          Math.sin(a) * s.radius * Math.cos(s.tilt),
        );
      }

      const ptAttr = ptGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < count; i += 1) {
        const c = coords[i];
        const v = velocities[i];
        if (!reducedMotion) {
          c.add(v);
          if (Math.abs(c.x) > spreadX * 0.52) v.x *= -1;
          if (Math.abs(c.y) > spreadY * 0.52) v.y *= -1;
          if (Math.abs(c.z) > spreadZ * 0.52) v.z *= -1;
        }
        ptAttr.setXYZ(i, c.x, c.y, c.z);
      }
      ptAttr.needsUpdate = true;

      let segs = 0;
      const lAttr = lineGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < count && segs < maxSegments; i += 1) {
        for (let j = i + 1; j < count && segs < maxSegments; j += 1) {
          if (coords[i].distanceToSquared(coords[j]) < thresholdSq) {
            lAttr.setXYZ(segs * 2, coords[i].x, coords[i].y, coords[i].z);
            lAttr.setXYZ(segs * 2 + 1, coords[j].x, coords[j].y, coords[j].z);
            segs += 1;
          }
        }
      }
      lineGeo.setDrawRange(0, segs * 2);
      lAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };
    renderFrame();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [variant, accent, nodeCount, readiness]);

  return (
    <div
      ref={hostRef}
      className={cn('relative h-full w-full overflow-hidden', fallback && 'tech-grid-bg', className)}
      aria-hidden
    />
  );
}
