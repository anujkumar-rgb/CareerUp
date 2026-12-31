// Interactive Three.js 3D Hiring Globe with glowing location pins, animated route arcs & scroll-driven camera zoom.
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { cn } from '@/lib/utils';
import type { AccentTheme } from '@/data/types';

interface CareerGlobe3DProps {
  accent?: AccentTheme;
  className?: string;
}

const PALETTES: Record<AccentTheme, { primary: number; secondary: number; gold: number }> = {
  emerald: { primary: 0x34d399, secondary: 0x2dd4bf, gold: 0xfbbf24 },
  violet: { primary: 0xa78bfa, secondary: 0x38bdf8, gold: 0xf472b6 },
  coral: { primary: 0xfb923c, secondary: 0xfacc15, gold: 0x34d399 },
};

// Real student hiring & campus hubs (lat, lon)
const HUBS = [
  { name: 'Bengaluru', lat: 12.97, lon: 77.59 },
  { name: 'Mumbai', lat: 19.07, lon: 72.87 },
  { name: 'Hyderabad', lat: 17.38, lon: 78.48 },
  { name: 'Delhi NCR', lat: 28.61, lon: 77.21 },
  { name: 'Pune', lat: 18.52, lon: 73.85 },
  { name: 'Singapore', lat: 1.35, lon: 103.82 },
  { name: 'London', lat: 51.51, lon: -0.13 },
  { name: 'San Francisco', lat: 37.77, lon: -122.42 },
];

const ROUTES: [number, number][] = [
  [0, 1], [0, 2], [0, 3], [1, 4],
  [0, 5], [1, 6], [0, 7], [3, 6], [5, 7],
];

function latLonToVec3(lat: number, lon: number, radius: number) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

export default function CareerGlobe3D({ accent = 'emerald', className }: CareerGlobe3DProps) {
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
    const width = Math.max(container.clientWidth, 260);
    const height = Math.max(container.clientHeight, 260);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 5.4);

    const globeGroup = new THREE.Group();
    // Face India / Asia-Europe corridor initially
    globeGroup.rotation.y = -2.2;
    globeGroup.rotation.x = 0.28;
    scene.add(globeGroup);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const RADIUS = 1.72;

    // Subtle dark obsidian sphere core
    const coreGeo = track(new THREE.SphereGeometry(RADIUS * 0.985, 40, 40));
    const coreMat = track(new THREE.MeshPhongMaterial({
      color: 0x071019,
      emissive: 0x051520,
      specular: palette.primary,
      shininess: 22,
      transparent: true,
      opacity: 0.92,
    }));
    globeGroup.add(new THREE.Mesh(coreGeo, coreMat));

    // Ambient + rim lights
    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const keyLight = new THREE.DirectionalLight(palette.primary, 1.8);
    keyLight.position.set(5, 4, 6);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(palette.gold, 1.4, 20);
    rimLight.position.set(-5, -2, 3);
    scene.add(rimLight);

    // Subtle geodesic latitude/longitude wireframe
    const wireGeo = track(new THREE.SphereGeometry(RADIUS, 24, 18));
    const wireEdges = track(new THREE.WireframeGeometry(wireGeo));
    const wireMat = track(new THREE.LineBasicMaterial({
      color: palette.secondary,
      transparent: true,
      opacity: 0.14,
    }));
    globeGroup.add(new THREE.LineSegments(wireEdges, wireMat));

    // Fibonacci dotted surface points for high-craft shader-like globe grid
    const dotCount = 950;
    const dotPos = new Float32Array(dotCount * 3);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < dotCount; i += 1) {
      const y = 1 - (i / (dotCount - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      dotPos[i * 3] = Math.cos(theta) * r * (RADIUS + 0.015);
      dotPos[i * 3 + 1] = y * (RADIUS + 0.015);
      dotPos[i * 3 + 2] = Math.sin(theta) * r * (RADIUS + 0.015);
    }
    const dotGeo = track(new THREE.BufferGeometry());
    dotGeo.setAttribute('position', new THREE.BufferAttribute(dotPos, 3));
    const dotMat = track(new THREE.PointsMaterial({
      color: palette.primary,
      size: 0.036,
      transparent: true,
      opacity: 0.55,
    }));
    globeGroup.add(new THREE.Points(dotGeo, dotMat));

    // Atmospheric outer halo ring
    const haloGeo = track(new THREE.RingGeometry(RADIUS * 1.07, RADIUS * 1.12, 72));
    const haloMat = track(new THREE.MeshBasicMaterial({
      color: palette.primary,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.18,
    }));
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    scene.add(haloMesh);

    // Glowing location pins + pulsing halos for each career hub
    const hubPositions = HUBS.map((h) => latLonToVec3(h.lat, h.lon, RADIUS + 0.03));
    const pinGeo = track(new THREE.SphereGeometry(0.052, 14, 14));
    const pulseRings: THREE.Mesh[] = [];
    const ringGeo = track(new THREE.RingGeometry(0.06, 0.095, 24));

    hubPositions.forEach((pos, idx) => {
      const pinMat = track(new THREE.MeshBasicMaterial({
        color: idx < 5 ? palette.gold : palette.primary,
      }));
      const pin = new THREE.Mesh(pinGeo, pinMat);
      pin.position.copy(pos);
      globeGroup.add(pin);

      const pMat = track(new THREE.MeshBasicMaterial({
        color: idx < 5 ? palette.gold : palette.secondary,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.65,
      }));
      const pRing = new THREE.Mesh(ringGeo, pMat);
      pRing.position.copy(pos.clone().multiplyScalar(1.008));
      pRing.lookAt(pos.clone().multiplyScalar(2));
      globeGroup.add(pRing);
      pulseRings.push(pRing);
    });

    // Glowing quadratic Bezier route arcs + moving packet dots
    const packetGeo = track(new THREE.SphereGeometry(0.038, 10, 10));
    const packets: { mesh: THREE.Mesh; curve: THREE.QuadraticBezierCurve3; speed: number; offset: number }[] = [];

    ROUTES.forEach(([fromIdx, toIdx], idx) => {
      const start = hubPositions[fromIdx];
      const end = hubPositions[toIdx];
      const mid = start.clone().add(end).multiplyScalar(0.5);
      const dist = start.distanceTo(end);
      mid.normalize().multiplyScalar(RADIUS + 0.32 + dist * 0.22);

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const curvePoints = curve.getPoints(44);
      const arcGeo = track(new THREE.BufferGeometry().setFromPoints(curvePoints));
      const arcMat = track(new THREE.LineBasicMaterial({
        color: idx % 2 === 0 ? palette.primary : palette.gold,
        transparent: true,
        opacity: 0.52,
      }));
      globeGroup.add(new THREE.Line(arcGeo, arcMat));

      const pktMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff }));
      const pkt = new THREE.Mesh(packetGeo, pktMat);
      globeGroup.add(pkt);
      packets.push({
        mesh: pkt,
        curve,
        speed: 0.22 + (idx % 3) * 0.08,
        offset: (idx / ROUTES.length),
      });
    });

    // Interactive pointer parallax + scroll-driven subtle zoom
    let targetPtrX = 0;
    let targetPtrY = 0;
    let scrollZoom = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetPtrX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetPtrY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onPointerLeave = () => {
      targetPtrX = 0;
      targetPtrY = 0;
    };
    const onScroll = () => {
      scrollZoom = Math.min(1, Math.max(0, window.scrollY / 600));
    };
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('scroll', onScroll, { passive: true });

    const ro = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect;
      if (!box || box.width < 10 || box.height < 10) return;
      camera.aspect = box.width / box.height;
      camera.updateProjectionMatrix();
      renderer.setSize(box.width, box.height);
    });
    ro.observe(container);

    let visible = true;
    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    io.observe(container);

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let raf = 0;
    let t = 0;
    let baseSpin = -2.2;

    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!visible) return;

      t += reducedMotion ? 0.002 : 0.012;
      if (!reducedMotion) baseSpin += 0.0028;

      globeGroup.rotation.y += (baseSpin + targetPtrX * 0.45 - globeGroup.rotation.y) * 0.06;
      globeGroup.rotation.x += (0.28 + targetPtrY * 0.25 - globeGroup.rotation.x) * 0.06;

      // Scroll-reactive zoom (SERPENT / UNITEDCARRIERS style)
      const desiredZ = 5.4 - scrollZoom * 0.72;
      camera.position.z += (desiredZ - camera.position.z) * 0.07;

      // Pulse location halos
      pulseRings.forEach((ring, i) => {
        const s = 1 + ((t * 0.9 + i * 0.35) % 1) * 1.1;
        ring.scale.set(s, s, 1);
        const mat = ring.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.max(0, 0.75 - ((s - 1) / 1.1) * 0.75);
      });

      // Animate glowing packets along routes
      packets.forEach((p) => {
        const u = (t * p.speed + p.offset) % 1;
        p.curve.getPointAt(u, p.mesh.position);
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [accent]);

  return (
    <div
      ref={hostRef}
      className={cn('relative h-full w-full overflow-hidden', fallback && 'tech-grid-bg', className)}
      aria-label="Interactive 3D Global Hiring Network"
    />
  );
}
