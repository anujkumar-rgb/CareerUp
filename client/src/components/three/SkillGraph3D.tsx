// Interactive 3D Skill Galaxy rendered with Three.js WebGL:
// - Drag 360Â° to orbit with inertia damping, zoom +/-, toggle auto-orbit
// - Raycast hover & click on live 3D skill nodes (matched vs missing vs extra)
// - Crisp 2D screen-space projected DOM skill labels updated at 60fps without React re-renders
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { Maximize2, Pause, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
  heightClass = 'h-[380px]',
  className,
}: SkillGraph3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const selectCbRef = useRef(onSelectSkill);
  selectCbRef.current = onSelectSkill;

  const [autoRotate, setAutoRotate] = useState(true);
  const autoRotateRef = useRef(true);
  autoRotateRef.current = autoRotate;

  const [hovered, setHovered] = useState<SkillNodeDatum | null>(null);
  const [fallback, setFallback] = useState(false);

  // Camera control refs exposed to toolbar buttons
  const controlsRef = useRef({ zoom: 8.8, yaw: 0.35, pitch: 0.28 });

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

    // Three.js UnrealBloomPass Post-Processing (falls back seamlessly to standard renderer if unsupported)
    let composer: EffectComposer | null = null;
    try {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      composer.addPass(new UnrealBloomPass(new THREE.Vector2(width, height), 0.55, 0.55, 0.35));
    } catch {
      composer = null;
    }

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(x: T): T => {
      disposables.push(x);
      return x;
    };

    // Lighting
    scene.add(new THREE.AmbientLight(0xdbeafe, 0.65));
    const key = new THREE.PointLight(palette.core, 2.4, 30);
    key.position.set(6, 7, 8);
    scene.add(key);
    const fill = new THREE.PointLight(0xf59e0b, 1.4, 24);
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

    // Central Role Core
    const coreGeo = track(new THREE.IcosahedronGeometry(0.76, 1));
    const coreMat = track(new THREE.MeshStandardMaterial({
      color: palette.core,
      emissive: palette.core,
      emissiveIntensity: 0.45,
      metalness: 0.65,
      roughness: 0.25,
      flatShading: true,
    }));
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    world.add(coreMesh);

    const coreCageGeo = track(new THREE.WireframeGeometry(track(new THREE.IcosahedronGeometry(0.96, 1))));
    const coreCageMat = track(new THREE.LineBasicMaterial({ color: palette.matched, transparent: true, opacity: 0.55 }));
    const coreCage = new THREE.LineSegments(coreCageGeo, coreCageMat);
    world.add(coreCage);

    // Orbital guide rings (inner = matched, outer = missing/extra)
    const innerGuideGeo = track(new THREE.TorusGeometry(2.35, 0.012, 12, 96));
    const innerGuideMat = track(new THREE.MeshBasicMaterial({ color: palette.matched, transparent: true, opacity: 0.25 }));
    const innerGuide = new THREE.Mesh(innerGuideGeo, innerGuideMat);
    innerGuide.rotation.x = Math.PI / 2;
    world.add(innerGuide);

    const outerGuideGeo = track(new THREE.TorusGeometry(3.45, 0.012, 12, 110));
    const outerGuideMat = track(new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.2 }));
    const outerGuide = new THREE.Mesh(outerGuideGeo, outerGuideMat);
    outerGuide.rotation.x = Math.PI / 2;
    outerGuide.rotation.y = 0.22;
    world.add(outerGuide);

    // Skill Node Meshes + Connector Beams
    interface InteractiveNode {
      datum: SkillNodeDatum;
      mesh: THREE.Mesh;
      halo: THREE.Mesh;
      basePos: THREE.Vector3;
      phase: number;
    }
    const interactives: InteractiveNode[] = [];
    const pickables: THREE.Mesh[] = [];

    const matchedGeo = track(new THREE.SphereGeometry(0.24, 18, 18));
    const missingGeo = track(new THREE.OctahedronGeometry(0.26, 0));
    const extraGeo = track(new THREE.DodecahedronGeometry(0.2, 0));
    const haloGeo = track(new THREE.RingGeometry(0.32, 0.39, 24));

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

        const isMatched = datum.status === 'matched';
        const isMissing = datum.status === 'missing';
        const color = isMatched ? palette.matched : isMissing ? 0xf59e0b : 0x38bdf8;
        const geo = isMatched ? matchedGeo : isMissing ? missingGeo : extraGeo;
        const mat = track(new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: isMatched ? 0.55 : isMissing ? 0.45 : 0.3,
          roughness: 0.3,
          metalness: 0.6,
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
          opacity: selectedSkill === datum.name ? 0.85 : 0.25,
        }));
        const halo = new THREE.Mesh(haloGeo, haloMat);
        halo.position.copy(basePos);
        world.add(halo);

        // Connector beam to core
        const beamGeo = track(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), basePos]));
        const beamMat = track(new THREE.LineBasicMaterial({
          color,
          transparent: true,
          opacity: isMatched ? 0.55 : isMissing ? 0.34 : 0.24,
        }));
        world.add(new THREE.Line(beamGeo, beamMat));

        interactives.push({ datum, mesh, halo, basePos, phase: idx * 0.9 + phaseOffset });
      });
    };

    placeRing(groups.matched, 2.35, 0.72, 0.2);
    placeRing(groups.missing, 3.45, 1.05, 0.85);
    placeRing(groups.extra, 3.95, 1.25, 1.5);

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
          // Smoothly fly camera yaw/pitch toward the clicked 3D skill node
          const p = hit.object.position;
          controlsRef.current.yaw = Math.atan2(p.x, p.z);
          controlsRef.current.pitch = Math.max(-0.55, Math.min(0.65, Math.atan2(p.y, Math.hypot(p.x, p.z)) + 0.12));
          controlsRef.current.zoom = 7.4;
          selectCbRef.current?.(datum.name, datum.status);
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      controlsRef.current.zoom = Math.max(5.2, Math.min(13.5, controlsRef.current.zoom + e.deltaY * 0.004));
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

    const proj = new THREE.Vector3();
    let raf = 0;
    let time = 0;
    let smoothYaw = controlsRef.current.yaw;
    let smoothPitch = controlsRef.current.pitch;
    let smoothZoom = controlsRef.current.zoom;

    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!visible) return;
      time += 0.015;

      if (autoRotateRef.current && !dragging) {
        controlsRef.current.yaw += 0.0032;
      }

      smoothYaw += (controlsRef.current.yaw - smoothYaw) * 0.1;
      smoothPitch += (controlsRef.current.pitch - smoothPitch) * 0.1;
      smoothZoom += (controlsRef.current.zoom - smoothZoom) * 0.12;

      camera.position.set(
        Math.sin(smoothYaw) * Math.cos(smoothPitch) * smoothZoom,
        Math.sin(smoothPitch) * smoothZoom,
        Math.cos(smoothYaw) * Math.cos(smoothPitch) * smoothZoom,
      );
      camera.lookAt(0, 0, 0);

      coreMesh.rotation.y = time * 0.45;
      coreMesh.rotation.x = time * 0.25;
      coreCage.rotation.y = -time * 0.3;

      const cw = container.clientWidth;
      const ch = container.clientHeight;

      for (const item of interactives) {
        const bob = Math.sin(time * 1.4 + item.phase) * 0.07;
        item.mesh.position.y = item.basePos.y + bob;
        item.mesh.rotation.y = time * 0.9 + item.phase;
        item.halo.position.copy(item.mesh.position);
        item.halo.lookAt(camera.position);

        const active = hoveredName === item.datum.name || selectedSkill === item.datum.name;
        const targetScale = active ? 1.42 : 1;
        item.mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.16);
        item.halo.scale.lerp(new THREE.Vector3(active ? 1.55 : 1, active ? 1.55 : 1, 1), 0.16);

        // Project 3D node position onto crisp 2D DOM label
        const el = labelRefs.current[item.datum.name];
        if (el) {
          proj.copy(item.mesh.position).project(camera);
          const inFront = proj.z < 1;
          const x = (proj.x * 0.5 + 0.5) * cw;
          const y = (-proj.y * 0.5 + 0.5) * ch;
          el.style.opacity = inFront ? '1' : '0';
          el.style.transform = `translate3d(${x}px, ${y + 16}px, 0) translateX(-50%)`;
        }
      }

      if (composer) composer.render();
      else renderer.render(scene, camera);
    };
    animate();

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
  }, [nodes, accent, selectedSkill]);

  const paletteGlow = ACCENT_HEX[accent].glow;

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
          THREE.JS BLOOM Â· 3D SKILL TOPOLOGY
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
          onClick={() => { controlsRef.current.zoom = Math.max(5.2, controlsRef.current.zoom - 1.2); }}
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
          onClick={() => { controlsRef.current = { zoom: 8.8, yaw: 0.35, pitch: 0.28 }; }}
          aria-label="Reset camera"
          title="Reset view"
        >
          <RotateCcw className="size-3.5" />
        </Button>
      </div>

      {/* WebGL Canvas mount */}
      <div ref={containerRef} className="h-full w-full" />

      {/* Projected 2D Skill Node Labels */}
      {!fallback && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {nodes.map((node) => {
            const active = selectedSkill === node.name || hovered?.name === node.name;
            return (
              <button
                key={node.name}
                ref={(el) => { labelRefs.current[node.name] = el; }}
                type="button"
                onClick={() => onSelectSkill?.(node.name, node.status)}
                className={cn(
                  'pointer-events-auto absolute top-0 left-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium whitespace-nowrap backdrop-blur-xs transition-colors',
                  node.status === 'matched' && 'border-emerald-400/40 bg-emerald-950/75 text-emerald-200 hover:border-emerald-300',
                  node.status === 'missing' && 'border-amber-400/45 bg-amber-950/75 text-amber-200 hover:border-amber-300',
                  node.status === 'extra' && 'border-sky-400/40 bg-sky-950/75 text-sky-200 hover:border-sky-300',
                  active && 'ring-1 ring-white',
                )}
                style={{ opacity: 0 }}
              >
                {node.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Fallback message if WebGL unavailable */}
      {fallback && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center">
          <Maximize2 className="size-6 text-emerald-400" />
          <p className="font-mono text-xs text-slate-300">WebGL context unavailable â€” showing {nodes.length} skill nodes in list below.</p>
        </div>
      )}

      {/* Bottom Legend & Live Hover Readout */}
      <div className="pointer-events-none absolute right-3 bottom-3 left-3 z-20 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-slate-300">
        <div className="flex flex-wrap items-center gap-3 rounded-md border border-white/10 bg-slate-900/80 px-2.5 py-1 backdrop-blur-xs">
          <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-emerald-400" /> Mastered ({matched.length})</span>
          {missing.length > 0 && <span className="inline-flex items-center gap-1.5"><span className="size-2 rotate-45 border border-amber-400 bg-amber-400/30" /> Gap ({missing.length})</span>}
          {extra.length > 0 && <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-sky-400" /> Bonus ({Math.min(extra.length, 8)})</span>}
        </div>
        <span className="rounded-md border border-white/10 bg-slate-900/80 px-2.5 py-1 text-slate-300 backdrop-blur-xs">
          {hovered
            ? `NODE: ${hovered.name.toUpperCase()} [${hovered.status.toUpperCase()}]`
            : 'DRAG TO ORBIT Â· SCROLL ZOOM Â· CLICK NODE'}
        </span>
      </div>
    </div>
  );
}
