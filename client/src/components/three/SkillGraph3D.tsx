// Interactive 3D Skill Galaxy rendered with Three.js WebGL + UnrealBloomPass:
// - Counter-rotating outer geodesic wireframe + breathing inner core
// - Glowing data-packet pulses traveling outward from core along connector beams
// - Amber Gap node vertical bobbing + expanding horizontal sonar ring beacons
// - Smooth camera fly-to (position + lookAt lerp) on 3D node or 2D pill click
// - Clickable legend pills (Mastered / Gap / Bonus) dimming peers to 0.15 opacity & boosting bloom
// - Depth-scaled, collision-nudged 2D screen-space labels (prevents overlapping skill pills)
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { Maximize2, Pause, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { LUXURY_EASE } from '@/components/MotionPrimitives';
import { cn } from '@/lib/utils';
import type { AccentTheme } from '@/data/types';

export type SkillNodeStatus = 'matched' | 'missing' | 'extra';

interface SkillNodeDatum {
  name: string;
  status: SkillNodeStatus;
}

interface SkillGraph3DProps {
  centerLabel: string;
  matched: string[];
  missing?: string[];
  extra?: string[];
  accent?: AccentTheme;
  selectedSkill?: string | null;
  onSelectSkill?: (skill: string, status: SkillNodeStatus) => void;
  inspectorCard?: ReactNode;
  heightClass?: string;
  className?: string;
}

const ACCENT_HEX: Record<AccentTheme, { core: number; matched: number; glow: string }> = {
  emerald: { core: 0x10b981, matched: 0x34d399, glow: 'rgba(16,185,129,0.22)' },
  violet: { core: 0x8b5cf6, matched: 0xa78bfa, glow: 'rgba(139,92,246,0.22)' },
  coral: { core: 0xf97316, matched: 0xfb923c, glow: 'rgba(249,115,22,0.22)' },
};

export default function SkillGraph3D({
  centerLabel,
  matched,
  missing = [],
  extra = [],
  accent = 'emerald',
  selectedSkill,
  onSelectSkill,
  inspectorCard,
  heightClass = 'h-[430px]',
  className,
}: SkillGraph3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const selectCbRef = useRef(onSelectSkill);
  selectCbRef.current = onSelectSkill;

  const selectedSkillRef = useRef<string | null>(selectedSkill ?? null);
  selectedSkillRef.current = selectedSkill ?? null;

  const [autoRotate, setAutoRotate] = useState(true);
  const autoRotateRef = useRef(true);
  autoRotateRef.current = autoRotate;

  const [filterStatus, setFilterStatus] = useState<SkillNodeStatus | null>(null);
  const filterStatusRef = useRef<SkillNodeStatus | null>(null);
  filterStatusRef.current = filterStatus;

  const [hovered, setHovered] = useState<SkillNodeDatum | null>(null);
  const [fallback, setFallback] = useState(false);

  // Camera orbit + smooth lookAt focus rig shared across toolbar buttons, label clicks & 3D clicks
  const controlsRef = useRef({ zoom: 9.8, yaw: 0.38, pitch: 0.36 });
  const focusTargetRef = useRef(new THREE.Vector3(0, 0, 0));
  const nodePosMapRef = useRef<Record<string, THREE.Vector3>>({});

  const flyToSkill = (skillName: string) => {
    const pos = nodePosMapRef.current[skillName];
    if (!pos) return;
    focusTargetRef.current.copy(pos).multiplyScalar(0.55);
    controlsRef.current.yaw = Math.atan2(pos.x, pos.z);
    controlsRef.current.pitch = Math.max(-0.5, Math.min(0.65, Math.atan2(pos.y, Math.hypot(pos.x, pos.z)) + 0.16));
    controlsRef.current.zoom = 6.8;
    setAutoRotate(false);
  };

  const resetCamera = () => {
    focusTargetRef.current.set(0, 0, 0);
    controlsRef.current = { zoom: 9.8, yaw: 0.38, pitch: 0.36 };
    setFilterStatus(null);
    setAutoRotate(true);
  };

  // Sync camera focus smoothly if parent changes selectedSkill
  useEffect(() => {
    if (selectedSkill && nodePosMapRef.current[selectedSkill]) {
      flyToSkill(selectedSkill);
    } else if (!selectedSkill) {
      focusTargetRef.current.set(0, 0, 0);
    }
  }, [selectedSkill]);

  const nodes = useMemo<SkillNodeDatum[]>(() => {
    const seen = new Set<string>();
    const list: SkillNodeDatum[] = [];
    const push = (arr: string[], status: SkillNodeStatus) => {
      for (const s of arr) {
        const key = s.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        list.push({ name: s, status });
      }
    };
    push(matched, 'matched');
    push(missing, 'missing');
    push(extra.slice(0, 8), 'extra');
    return list;
  }, [matched, missing, extra]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setFallback(true);
      return;
    }

    const palette = ACCENT_HEX[accent];
    const width = Math.max(container.clientWidth, 280);
    const height = Math.max(container.clientHeight, 260);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x020617, 1);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020617);
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);

    // Three.js UnrealBloomPass Post-Processing
    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    try {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.56, 0.55, 0.34);
      composer.addPass(bloomPass);
    } catch {
      composer = null;
      bloomPass = null;
    }

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(x: T): T => {
      disposables.push(x);
      return x;
    };

    // Lighting
    scene.add(new THREE.AmbientLight(0xdbeafe, 0.65));
    const key = new THREE.PointLight(palette.core, 2.5, 30);
    key.position.set(6, 7, 8);
    scene.add(key);
    const fill = new THREE.PointLight(0xf59e0b, 1.5, 24);
    fill.position.set(-7, -4, 5);
    scene.add(fill);

    const world = new THREE.Group();
    scene.add(world);

    // Subtle technical grid floor & dust starfield
    const grid = new THREE.GridHelper(16, 20, palette.core, 0x334155);
    grid.position.y = -3.1;
    const gridMats = Array.isArray(grid.material) ? grid.material : [grid.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.22;
      track(m);
    });
    track(grid.geometry);
    world.add(grid);

    const dustCount = 120;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i += 1) {
      const r = 4.8 + Math.random() * 6;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      dustPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      dustPos[i * 3 + 1] = r * Math.cos(phi) * 0.7;
      dustPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const dustGeo = track(new THREE.BufferGeometry());
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = track(new THREE.PointsMaterial({ color: 0x94a3b8, size: 0.055, transparent: true, opacity: 0.55 }));
    world.add(new THREE.Points(dustGeo, dustMat));

    // Central Role Core + Counter-Rotating Outer Geodesic Wireframe
    const coreGeo = track(new THREE.IcosahedronGeometry(0.76, 1));
    const coreMat = track(new THREE.MeshStandardMaterial({
      color: palette.core,
      emissive: palette.core,
      emissiveIntensity: 0.55,
      metalness: 0.65,
      roughness: 0.25,
      flatShading: true,
    }));
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    world.add(coreMesh);

    const coreCageGeo = track(new THREE.WireframeGeometry(track(new THREE.IcosahedronGeometry(1.02, 1))));
    const coreCageMat = track(new THREE.LineBasicMaterial({ color: palette.matched, transparent: true, opacity: 0.55 }));
    const coreCage = new THREE.LineSegments(coreCageGeo, coreCageMat);
    world.add(coreCage);

    // Orbital guide rings (inner = matched, outer = missing/extra)
    const innerGuideGeo = track(new THREE.TorusGeometry(2.55, 0.009, 12, 110));
    const innerGuideMat = track(new THREE.MeshBasicMaterial({ color: palette.matched, transparent: true, opacity: 0.22 }));
    const innerGuide = new THREE.Mesh(innerGuideGeo, innerGuideMat);
    innerGuide.rotation.x = Math.PI / 2;
    world.add(innerGuide);

    const outerGuideGeo = track(new THREE.TorusGeometry(3.75, 0.009, 12, 120));
    const outerGuideMat = track(new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.18 }));
    const outerGuide = new THREE.Mesh(outerGuideGeo, outerGuideMat);
    outerGuide.rotation.x = Math.PI / 2;
    outerGuide.rotation.y = 0.2;
    world.add(outerGuide);

    // Skill Node Meshes + Connector Beams + Data-Packet Pulses + Gap Sonar Rings
    interface InteractiveNode {
      datum: SkillNodeDatum;
      mesh: THREE.Mesh;
      mat: THREE.MeshStandardMaterial;
      halo: THREE.Mesh;
      haloMat: THREE.MeshBasicMaterial;
      sonarRing: THREE.Mesh | null;
      sonarMat: THREE.MeshBasicMaterial | null;
      beamGeo: THREE.BufferGeometry;
      beamMat: THREE.LineBasicMaterial;
      packet: THREE.Mesh;
      packetMat: THREE.MeshBasicMaterial;
      packetSpeed: number;
      packetOffset: number;
      basePos: THREE.Vector3;
      phase: number;
      baseEmissive: number;
      baseBeamOpacity: number;
    }
    const interactives: InteractiveNode[] = [];
    const pickables: THREE.Mesh[] = [];
    const posMap: Record<string, THREE.Vector3> = {};

    const matchedGeo = track(new THREE.SphereGeometry(0.22, 20, 20));
    const missingGeo = track(new THREE.OctahedronGeometry(0.26, 0));
    const extraGeo = track(new THREE.DodecahedronGeometry(0.17, 0));
    const haloGeo = track(new THREE.RingGeometry(0.28, 0.305, 36));
    const sonarGeo = track(new THREE.RingGeometry(0.32, 0.355, 40));
    const packetGeo = track(new THREE.SphereGeometry(0.05, 8, 8));

    const groups: Record<SkillNodeStatus, SkillNodeDatum[]> = {
      matched: nodes.filter((n) => n.status === 'matched'),
      missing: nodes.filter((n) => n.status === 'missing'),
      extra: nodes.filter((n) => n.status === 'extra'),
    };

    const placeRing = (list: SkillNodeDatum[], radius: number, yAmp: number, phaseOffset: number) => {
      list.forEach((datum, idx) => {
        const angle = (idx / Math.max(1, list.length)) * Math.PI * 2 + phaseOffset;
        const y = Math.sin(angle * 2 + phaseOffset) * yAmp;
        const basePos = new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
        posMap[datum.name] = basePos.clone();

        const isMatched = datum.status === 'matched';
        const isMissing = datum.status === 'missing';
        const color = isMatched ? palette.matched : isMissing ? 0xf59e0b : 0x38bdf8;
        const geo = isMatched ? matchedGeo : isMissing ? missingGeo : extraGeo;
        const baseEmissive = isMatched ? 0.65 : isMissing ? 0.85 : 0.35;

        const mat = track(new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: baseEmissive,
          roughness: 0.28,
          metalness: 0.58,
          transparent: true,
          opacity: 1,
          wireframe: isMissing,
        }));
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.copy(basePos);
        mesh.userData = { datum };
        world.add(mesh);
        pickables.push(mesh);

        const haloMat = track(new THREE.MeshBasicMaterial({
          color,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: isMatched ? 0.28 : isMissing ? 0.36 : 0.16,
        }));
        const halo = new THREE.Mesh(haloGeo, haloMat);
        halo.position.copy(basePos);
        world.add(halo);

        // Expanding horizontal sonar beacon ring specifically for amber Gap nodes
        let sonarRing: THREE.Mesh | null = null;
        let sonarMat: THREE.MeshBasicMaterial | null = null;
        if (isMissing) {
          sonarMat = track(new THREE.MeshBasicMaterial({
            color: 0xfbbf24,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.65,
          }));
          sonarRing = new THREE.Mesh(sonarGeo, sonarMat);
          sonarRing.rotation.x = -Math.PI / 2;
          sonarRing.position.copy(basePos);
          world.add(sonarRing);
        }

        // Dynamic connector beam from core -> node
        const baseBeamOpacity = isMatched ? 0.55 : isMissing ? 0.42 : 0.22;
        const beamPositions = new Float32Array([0, 0, 0, basePos.x, basePos.y, basePos.z]);
        const beamGeo = track(new THREE.BufferGeometry());
        beamGeo.setAttribute('position', new THREE.BufferAttribute(beamPositions, 3));
        const beamMat = track(new THREE.LineBasicMaterial({
          color,
          transparent: true,
          opacity: baseBeamOpacity,
        }));
        world.add(new THREE.Line(beamGeo, beamMat));

        // Glowing data-packet pulse traveling along the connector line
        const packetMat = track(new THREE.MeshBasicMaterial({
          color: isMatched ? 0xa7f3d0 : isMissing ? 0xfde68a : 0xbae6fd,
          transparent: true,
          opacity: isMatched ? 0.95 : 0.72,
        }));
        const packet = new THREE.Mesh(packetGeo, packetMat);
        world.add(packet);

        interactives.push({
          datum,
          mesh,
          mat,
          halo,
          haloMat,
          sonarRing,
          sonarMat,
          beamGeo,
          beamMat,
          packet,
          packetMat,
          packetSpeed: isMatched ? 0.42 + (idx % 3) * 0.08 : isMissing ? 0.34 : 0.24,
          packetOffset: (idx * 0.31 + phaseOffset) % 1,
          basePos,
          phase: idx * 0.9 + phaseOffset,
          baseEmissive,
          baseBeamOpacity,
        });
      });
    };

    placeRing(groups.matched, 2.55, 0.65, 0.25);
    placeRing(groups.missing, 3.75, 0.95, 1.05);
    placeRing(groups.extra, 4.55, 1.35, 1.75);
    nodePosMapRef.current = posMap;

    // Drag-to-orbit + raycasting
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let dragging = false;
    let moved = false;
    let lastX = 0;
    let lastY = 0;
    let hoveredName: string | null = null;

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onDown = (e: PointerEvent) => {
      dragging = true;
      moved = false;
      lastX = e.clientX;
      lastY = e.clientY;
      renderer.domElement.setPointerCapture(e.pointerId);
    };

    const onMove = (e: PointerEvent) => {
      updatePointer(e);
      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
        controlsRef.current.yaw += dx * 0.008;
        controlsRef.current.pitch = Math.max(-0.9, Math.min(1.05, controlsRef.current.pitch + dy * 0.007));
        lastX = e.clientX;
        lastY = e.clientY;
        return;
      }
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(pickables, false)[0];
      const next = (hit?.object.userData?.datum as SkillNodeDatum | undefined) ?? null;
      if ((next?.name ?? null) !== hoveredName) {
        hoveredName = next?.name ?? null;
        setHovered(next);
        renderer.domElement.style.cursor = next ? 'pointer' : 'grab';
      }
    };

    const onUp = (e: PointerEvent) => {
      dragging = false;
      try {
        renderer.domElement.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if pointer already released
      }
      if (!moved) {
        updatePointer(e);
        raycaster.setFromCamera(pointer, camera);
        const hit = raycaster.intersectObjects(pickables, false)[0];
        const datum = hit?.object.userData?.datum as SkillNodeDatum | undefined;
        if (datum) {
          flyToSkill(datum.name);
          selectCbRef.current?.(datum.name, datum.status);
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      controlsRef.current.zoom = Math.max(5.0, Math.min(13.5, controlsRef.current.zoom + e.deltaY * 0.004));
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('pointerup', onUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

    const ro = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect;
      if (!box || box.width < 10 || box.height < 10) return;
      camera.aspect = box.width / box.height;
      camera.updateProjectionMatrix();
      renderer.setSize(box.width, box.height);
      composer?.setSize(box.width, box.height);
    });
    ro.observe(container);

    let visible = true;
    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    io.observe(container);

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const proj = new THREE.Vector3();
    const smoothLookAt = new THREE.Vector3(0, 0, 0);
    const scaleVec = new THREE.Vector3();
    let raf = 0;
    let time = 0;
    let prevNow = performance.now();
    let smoothYaw = controlsRef.current.yaw;
    let smoothPitch = controlsRef.current.pitch;
    let smoothZoom = controlsRef.current.zoom;

    const animate = (now: number) => {
      raf = requestAnimationFrame(animate);
      if (!visible) {
        prevNow = now;
        return;
      }
      const delta = Math.min(0.05, Math.max(0.001, (now - prevNow) / 1000));
      prevNow = now;
      if (!reducedMotion) time += delta;

      if (autoRotateRef.current && !dragging && !reducedMotion) {
        controlsRef.current.yaw += delta * 0.2;
      }

      // Smooth camera fly-to interpolation (position + lookAt target)
      const lerpAlpha = Math.min(1, delta * 5.2);
      smoothYaw = THREE.MathUtils.lerp(smoothYaw, controlsRef.current.yaw, lerpAlpha);
      smoothPitch = THREE.MathUtils.lerp(smoothPitch, controlsRef.current.pitch, lerpAlpha);
      smoothZoom = THREE.MathUtils.lerp(smoothZoom, controlsRef.current.zoom, lerpAlpha);
      smoothLookAt.lerp(focusTargetRef.current, lerpAlpha);

      camera.position.set(
        smoothLookAt.x + Math.sin(smoothYaw) * Math.cos(smoothPitch) * smoothZoom,
        smoothLookAt.y + Math.sin(smoothPitch) * smoothZoom,
        smoothLookAt.z + Math.cos(smoothYaw) * Math.cos(smoothPitch) * smoothZoom,
      );
      camera.lookAt(smoothLookAt);

      // Counter-rotating core wireframe & breathing inner core
      if (!reducedMotion) {
        coreMesh.rotation.y += delta * 0.45;
        coreMesh.rotation.x += delta * 0.22;
        const pulse = 1 + Math.sin(time * 2.1) * 0.045;
        coreMesh.scale.set(pulse, pulse, pulse);

        coreCage.rotation.y -= delta * 0.28;
        coreCage.rotation.x = Math.sin(time * 0.45) * 0.16;
      }

      // Filter-triggered bloom boost when isolating Gap/Mastered/Bonus nodes
      const activeFilter = filterStatusRef.current;
      if (bloomPass) {
        const targetStrength = activeFilter === 'missing' ? 0.88 : activeFilter ? 0.72 : 0.56;
        bloomPass.strength = THREE.MathUtils.lerp(bloomPass.strength, targetStrength, Math.min(1, delta * 6));
      }

      const cw = container.clientWidth;
      const ch = container.clientHeight;
      const labelLayout: {
        name: string;
        el: HTMLButtonElement;
        x: number;
        y: number;
        z: number;
        inFront: boolean;
        dimmed: boolean;
      }[] = [];

      for (const item of interactives) {
        const isGap = item.datum.status === 'missing';
        const isFilteredOut = activeFilter !== null && item.datum.status !== activeFilter;
        const isHighlightedByFilter = activeFilter !== null && item.datum.status === activeFilter;

        // Magnetic vertical bobbing (stronger beacon hover on amber Gap nodes)
        const bobAmp = isGap ? 0.16 : 0.065;
        const bobFreq = isGap ? 2.2 : 1.35;
        const bob = reducedMotion ? 0 : Math.sin(time * bobFreq + item.phase) * bobAmp;
        item.mesh.position.y = item.basePos.y + bob;
        if (!reducedMotion) {
          item.mesh.rotation.y += delta * (isGap ? 1.15 : 0.75);
        }

        // Update connector beam tip to track live bobbing node
        const beamAttr = item.beamGeo.getAttribute('position') as THREE.BufferAttribute;
        beamAttr.setXYZ(1, item.mesh.position.x, item.mesh.position.y, item.mesh.position.z);
        beamAttr.needsUpdate = true;

        // Animate glowing data-packet pulse traveling outward from core -> node
        const u = reducedMotion ? 0.5 : (time * item.packetSpeed + item.packetOffset) % 1;
        item.packet.position.set(
          item.mesh.position.x * u,
          item.mesh.position.y * u,
          item.mesh.position.z * u,
        );
        const packetScale = isFilteredOut ? 0.45 : (0.75 + Math.sin(u * Math.PI) * 0.55);
        item.packet.scale.setScalar(packetScale);
        item.packetMat.opacity = isFilteredOut ? 0.1 : Math.sin(u * Math.PI) * (isHighlightedByFilter ? 1 : 0.9);

        // Update billboard halo & Gap expanding horizontal sonar ring beacon
        item.halo.position.copy(item.mesh.position);
        item.halo.lookAt(camera.position);

        if (item.sonarRing && item.sonarMat) {
          item.sonarRing.position.copy(item.mesh.position);
          const cycle = reducedMotion ? 0.35 : (time * 0.68 + item.phase * 0.3) % 1;
          const s = 1 + cycle * 1.55;
          item.sonarRing.scale.set(s, s, 1);
          item.sonarMat.opacity = isFilteredOut ? 0.08 : (1 - cycle) * (isHighlightedByFilter ? 0.9 : 0.65);
        }

        // Filter dimming (0.15 opacity) vs bloom boost
        const active = hoveredName === item.datum.name || selectedSkillRef.current === item.datum.name;
        const targetOpacity = isFilteredOut ? 0.15 : 1;
        const targetEmissive = isFilteredOut
          ? 0.08
          : active
            ? 1.75
            : isHighlightedByFilter
              ? 1.55
              : item.baseEmissive;

        item.mat.opacity = THREE.MathUtils.lerp(item.mat.opacity, targetOpacity, lerpAlpha);
        item.mat.emissiveIntensity = THREE.MathUtils.lerp(item.mat.emissiveIntensity, targetEmissive, lerpAlpha);
        item.beamMat.opacity = THREE.MathUtils.lerp(
          item.beamMat.opacity,
          isFilteredOut ? 0.06 : isHighlightedByFilter ? 0.78 : item.baseBeamOpacity,
          lerpAlpha,
        );
        item.haloMat.opacity = THREE.MathUtils.lerp(
          item.haloMat.opacity,
          isFilteredOut
            ? 0.04
            : active
              ? 0.88
              : isHighlightedByFilter
                ? 0.48
                : item.datum.status === 'extra'
                  ? 0.15
                  : 0.28,
          lerpAlpha,
        );

        const targetScale = active ? 1.42 : isHighlightedByFilter ? 1.18 : 1;
        scaleVec.set(targetScale, targetScale, targetScale);
        item.mesh.scale.lerp(scaleVec, 0.16);
        scaleVec.set(active ? 1.58 : 1, active ? 1.58 : 1, 1);
        item.halo.scale.lerp(scaleVec, 0.16);

        const el = labelRefs.current[item.datum.name];
        if (el) {
          proj.copy(item.mesh.position).project(camera);
          labelLayout.push({
            name: item.datum.name,
            el,
            x: (proj.x * 0.5 + 0.5) * cw,
            y: (-proj.y * 0.5 + 0.5) * ch + 18,
            z: proj.z,
            inFront: proj.z < 1,
            dimmed: isFilteredOut,
          });
        }
      }

      // Multi-pass 2D AABB repulsion solver so labels never overlap each other or HUD bars
      labelLayout.sort((a, b) => a.z - b.z);
      const boxes = labelLayout.map((lbl) => ({
        lbl,
        x: Math.max(52, Math.min(cw - 52, lbl.x)),
        y: Math.max(60, Math.min(ch - 54, lbl.y)),
        hw: Math.max(34, lbl.name.length * 3.6 + 14),
        hh: 13,
      }));

      for (let pass = 0; pass < 3; pass += 1) {
        for (let i = 0; i < boxes.length; i += 1) {
          for (let j = i + 1; j < boxes.length; j += 1) {
            const a = boxes[i];
            const b = boxes[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const overlapX = (a.hw + b.hw + 8) - Math.abs(dx);
            const overlapY = (a.hh + b.hh + 5) - Math.abs(dy);
            if (overlapX > 0 && overlapY > 0) {
              // Push the deeper (background) label cleanly away vertically, with slight horizontal spread
              const dirY = dy >= 0 ? 1 : -1;
              b.y += dirY * (overlapY + 2);
              if (Math.abs(dx) < 16) {
                b.x += (j % 2 === 0 ? 1 : -1) * Math.min(18, overlapX * 0.35);
              }
            }
          }
        }
        // Keep inside safe viewport bounds after each pass
        for (const box of boxes) {
          box.x = Math.max(box.hw + 8, Math.min(cw - box.hw - 8, box.x));
          box.y = Math.max(60, Math.min(ch - 54, box.y));
        }
      }

      for (let i = 0; i < boxes.length; i += 1) {
        const { lbl, x, y } = boxes[i];
        const isSel = lbl.name === selectedSkillRef.current;
        // Depth cueing: closer pills crisp & larger, rear pills softer so labels never clash
        const depthFactor = THREE.MathUtils.clamp((1 - lbl.z) * 1.4, 0, 1);
        const pillScale = isSel ? 1.08 : 0.88 + depthFactor * 0.12;
        const baseAlpha = lbl.dimmed ? 0.16 : isSel ? 1 : 0.68 + depthFactor * 0.32;
        lbl.el.style.zIndex = String(isSel ? 140 : 100 - i);
        lbl.el.style.opacity = lbl.inFront ? String(Number(baseAlpha.toFixed(2))) : '0';
        lbl.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translateX(-50%) scale(${pillScale.toFixed(2)})`;
      }

      if (composer) composer.render();
      else renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointermove', onMove);
      renderer.domElement.removeEventListener('pointerup', onUp);
      renderer.domElement.removeEventListener('wheel', onWheel);
      disposables.forEach((d) => d.dispose());
      composer?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [nodes, accent]);

  const paletteGlow = ACCENT_HEX[accent].glow;
  const toggleFilter = (status: SkillNodeStatus) => {
    setFilterStatus((prev) => (prev === status ? null : status));
  };

  return (
    <div
      className={cn(
        'tech-grid-bg relative overflow-hidden rounded-xl border border-slate-800 bg-slate-950 text-slate-100 select-none',
        heightClass,
        className,
      )}
      style={{
        backgroundImage: `radial-gradient(circle at 50% 45%, ${paletteGlow}, transparent 60%), linear-gradient(to right, rgba(148,163,184,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.06) 1px, transparent 1px)`,
        backgroundSize: '100% 100%, 28px 28px, 28px 28px',
      }}
    >
      {/* Top-left technical HUD */}
      <div className="pointer-events-none absolute top-3 left-3 z-20 flex flex-col gap-1">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-md border border-white/15 bg-slate-900/80 px-2 py-0.5 font-mono text-[10px] tracking-wider text-emerald-300 uppercase backdrop-blur-xs">
          <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
          THREE.JS BLOOM · 3D SKILL TOPOLOGY
        </span>
        <p className="font-mono text-xs font-semibold text-white">{centerLabel}</p>
      </div>

      {/* Top-right orbit controls */}
      <div className="absolute top-3 right-3 z-20 flex items-center gap-1 rounded-lg border border-white/15 bg-slate-900/80 p-1 backdrop-blur-xs">
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="size-7 text-slate-200 hover:bg-white/10 hover:text-white"
          onClick={() => setAutoRotate((v) => !v)}
          aria-label={autoRotate ? 'Pause auto-orbit' : 'Resume auto-orbit'}
          title={autoRotate ? 'Pause orbit' : 'Auto-orbit'}
        >
          {autoRotate ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="size-7 text-slate-200 hover:bg-white/10 hover:text-white"
          onClick={() => { controlsRef.current.zoom = Math.max(5.0, controlsRef.current.zoom - 1.2); }}
          aria-label="Zoom in"
        >
          <ZoomIn className="size-3.5" />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="size-7 text-slate-200 hover:bg-white/10 hover:text-white"
          onClick={() => { controlsRef.current.zoom = Math.min(13.5, controlsRef.current.zoom + 1.2); }}
          aria-label="Zoom out"
        >
          <ZoomOut className="size-3.5" />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="size-7 text-slate-200 hover:bg-white/10 hover:text-white"
          onClick={resetCamera}
          aria-label="Reset camera"
          title="Reset camera & filters"
        >
          <RotateCcw className="size-3.5" />
        </Button>
      </div>

      {/* WebGL Canvas mount */}
      <div ref={containerRef} className="h-full w-full" />

      {/* Projected 2D Skill Node Labels (depth-scaled + collision-nudged) */}
      {!fallback && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {nodes.map((node) => {
            const active = selectedSkill === node.name || hovered?.name === node.name;
            return (
              <button
                key={node.name}
                ref={(el) => { labelRefs.current[node.name] = el; }}
                type="button"
                onClick={() => {
                  flyToSkill(node.name);
                  onSelectSkill?.(node.name, node.status);
                }}
                className={cn(
                  'pointer-events-auto absolute top-0 left-0 inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium whitespace-nowrap shadow-sm backdrop-blur-md transition-colors',
                  node.status === 'matched' && 'border-emerald-400/45 bg-slate-950/90 text-emerald-200 hover:border-emerald-300',
                  node.status === 'missing' && 'border-amber-400/55 bg-slate-950/92 text-amber-200 hover:border-amber-300',
                  node.status === 'extra' && 'border-sky-400/40 bg-slate-950/88 text-sky-200 hover:border-sky-300',
                  active && 'ring-1 ring-white',
                )}
                style={{ opacity: 0 }}
              >
                <span
                  className={cn(
                    'size-1.5 rounded-full',
                    node.status === 'matched' && 'bg-emerald-400',
                    node.status === 'missing' && 'bg-amber-400',
                    node.status === 'extra' && 'bg-sky-400',
                  )}
                />
                {node.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Floating HUD Node-Inspector Overlay Card on Node Click */}
      <AnimatePresence mode="wait">
        {inspectorCard && (
          <motion.div
            key={selectedSkill ?? 'inspector'}
            initial={{ opacity: 0, x: 16, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 12, scale: 0.96 }}
            transition={{ duration: 0.24, ease: LUXURY_EASE }}
            className="pointer-events-auto absolute top-14 right-3 z-30 w-[260px] max-w-[calc(100%-24px)]"
          >
            {inspectorCard}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fallback message if WebGL unavailable */}
      {fallback && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center">
          <Maximize2 className="size-6 text-emerald-400" />
          <p className="font-mono text-xs text-slate-300">WebGL context unavailable — showing {nodes.length} skill nodes in list below.</p>
        </div>
      )}

      {/* Interactive Filter Legend Pills & Live Hover Readout */}
      <div className="pointer-events-none absolute right-3 bottom-3 left-3 z-20 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-slate-300">
        <div
          className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-lg border border-white/10 bg-slate-900/85 p-1 backdrop-blur-xs"
          role="group"
          aria-label="Filter 3D skill nodes"
        >
          <button
            type="button"
            aria-pressed={filterStatus === 'matched'}
            onClick={() => toggleFilter('matched')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 transition',
              filterStatus === 'matched'
                ? 'bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400'
                : 'hover:bg-white/10',
            )}
          >
            <span className="size-2 rounded-full bg-emerald-400" /> Mastered ({matched.length})
          </button>
          {missing.length > 0 && (
            <button
              type="button"
              aria-pressed={filterStatus === 'missing'}
              onClick={() => toggleFilter('missing')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 transition',
                filterStatus === 'missing'
                  ? 'bg-amber-500/25 text-amber-200 ring-1 ring-amber-400'
                  : 'hover:bg-white/10',
              )}
            >
              <span className="size-2 rotate-45 border border-amber-400 bg-amber-400/35" /> Gap ({missing.length})
            </button>
          )}
          {extra.length > 0 && (
            <button
              type="button"
              aria-pressed={filterStatus === 'extra'}
              onClick={() => toggleFilter('extra')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 transition',
                filterStatus === 'extra'
                  ? 'bg-sky-500/25 text-sky-200 ring-1 ring-sky-400'
                  : 'hover:bg-white/10',
              )}
            >
              <span className="size-2 rounded-full bg-sky-400" /> Bonus ({Math.min(extra.length, 8)})
            </button>
          )}
        </div>

        <span className="rounded-md border border-white/10 bg-slate-900/80 px-2.5 py-1 text-slate-300 backdrop-blur-xs">
          {hovered
            ? `NODE: ${hovered.name.toUpperCase()} [${hovered.status.toUpperCase()}]`
            : filterStatus
              ? `FILTER: ${filterStatus.toUpperCase()} · CLICK AGAIN FOR ALL`
              : 'DRAG TO ORBIT · SCROLL ZOOM · CLICK NODE'}
        </span>
      </div>
    </div>
  );
}
