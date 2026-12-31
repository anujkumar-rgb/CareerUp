// Cursor-Tracking 3D Fanned Glass Card Arc (inspired by raasta / Three.js perspective arc + ambient glass rules).
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Compass, Cpu, Flame, Rocket, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const ARC_CARDS = [
  {
    id: 'launchpad',
    tag: '01 · PROOF OF WORK',
    title: 'Ship Launchpad',
    metric: '12x Faster Shortlists',
    desc: 'Publish live MERN & AI builds with build logs, Rocket Boosts, and structured peer reviews.',
    icon: Rocket,
    to: '/launchpad',
    hue: 'from-emerald-500/20 to-teal-500/5',
  },
  {
    id: 'skill-gap',
    tag: '02 · WEBGL TOPOLOGY',
    title: '3D Skill Galaxy',
    metric: '360° Gap Clarity',
    desc: 'Orbit your mastered vs. missing skills per target role and close gaps with verified roadmaps.',
    icon: Compass,
    to: '/skill-gap',
    hue: 'from-sky-500/20 to-indigo-500/5',
  },
  {
    id: 'ai-pilot',
    tag: '03 · GENAI COACH',
    title: 'CareerPilot AI Studio',
    metric: 'ATS + Cold Outreach',
    desc: 'Score resumes against live JDs, architect capstone specs, and practice timed STAR interviews.',
    icon: Cpu,
    to: '/agent',
    hue: 'from-amber-500/25 to-orange-500/5',
  },
  {
    id: 'sprints',
    tag: '04 · CONSISTENCY',
    title: 'Daily Sprint Heatmap',
    metric: '12-Week Proof Grid',
    desc: 'Log daily deep-work wins, extend streaks, and climb your verified national campus leaderboard.',
    icon: Flame,
    to: '/campus',
    hue: 'from-violet-500/20 to-fuchsia-500/5',
  },
  {
    id: 'certs',
    tag: '05 · CRYPTOGRAPHIC',
    title: 'JWS-HS256 QR Certs',
    metric: 'Zero-Tamper Verify',
    desc: 'Pass server-graded mock exams and earn instant scannable QR certificates recruiters can trust.',
    icon: ShieldCheck,
    to: '/certificates',
    hue: 'from-cyan-500/20 to-emerald-500/5',
  },
];

// Symmetric arc angles & vertical offsets for the 5-card fanned fan on desktop
const ARC_OFFSETS = [
  { rot: -11, y: 28 },
  { rot: -5.5, y: 8 },
  { rot: 0, y: 0 },
  { rot: 5.5, y: 8 },
  { rot: 11, y: 28 },
];

export default function FannedCardArc({ signedIn }: { signedIn: boolean }) {
  const [cursor, setCursor] = useState({ x: 0, y: 0, active: false });
  const [focused, setFocused] = useState(2);

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setCursor({ x: nx, y: ny, active: true });
  };

  const onMouseLeave = () => setCursor({ x: 0, y: 0, active: false });

  return (
    <section
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className="aura-obsidian relative overflow-hidden rounded-3xl border border-white/10 px-6 py-12 text-white shadow-2xl md:px-10 md:py-16"
    >
      <div aria-hidden="true" className="aura-rings pointer-events-none absolute inset-0 opacity-70" />
      <div
        aria-hidden="true"
        className="aura-beam pointer-events-none absolute top-0 left-1/2 h-full w-32 -translate-x-1/2 opacity-20"
      />

      <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
        <Badge variant="outline" className="border-white/20 bg-white/5 font-mono text-[10px] tracking-[0.2em] text-emerald-300 uppercase">
          Interactive 3D Glass Deck · Move Cursor
        </Badge>
        <h2 className="font-editorial text-4xl leading-[1.05] font-normal tracking-tight sm:text-5xl">
          Five engines,{' '}
          <span className="italic text-emerald-300">one unified launchpad.</span>
        </h2>
        <p className="text-sm text-slate-300 sm:text-base">
          Hover or tap any card in the fanned deck to inspect how CareerUp turns daily student effort into recruiter-ready proof.
        </p>
      </div>

      {/* Desktop Fanned 3D Perspective Arc / Mobile Horizontal Scroll Deck */}
      <div className="relative z-10 mt-10 flex gap-4 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mt-14 lg:flex-nowrap lg:items-center lg:justify-center lg:gap-0 lg:overflow-visible lg:pb-8">
        {ARC_CARDS.map((card, i) => {
          const isFocused = focused === i;
          const arc = ARC_OFFSETS[i];
          const tiltY = cursor.active ? cursor.x * 9 : 0;
          const tiltX = cursor.active ? -cursor.y * 7 : 0;
          const shiftX = cursor.active ? cursor.x * (i - 2) * 5 : 0;

          return (
            <div
              key={card.id}
              onMouseEnter={() => setFocused(i)}
              onClick={() => setFocused(i)}
              style={{
                zIndex: isFocused ? 30 : 10 + (2 - Math.abs(i - 2)),
                transform: `perspective(1200px) translateX(${shiftX}px) translateY(${isFocused ? arc.y - 16 : arc.y}px) rotateZ(${isFocused ? 0 : arc.rot}deg) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(${isFocused ? 1.05 : 0.96})`,
              }}
              className="ambient-glass group relative flex min-h-[268px] w-[260px] shrink-0 cursor-pointer flex-col justify-between rounded-2xl p-6 transition-[transform,border-color,box-shadow] duration-300 ease-out will-change-transform lg:-mx-3 lg:w-[235px]"
            >
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br ${card.hue} opacity-60 transition-opacity duration-300 group-hover:opacity-100`}
              />
              <div className="relative z-10 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-emerald-300">
                    <card.icon className="size-5" />
                  </span>
                  <span className="font-mono text-[10px] tracking-widest text-slate-400 uppercase">{card.tag}</span>
                </div>
                <div>
                  <h3 className="text-lg font-bold tracking-tight text-white">{card.title}</h3>
                  <p className="mt-1 font-mono text-xs font-medium text-emerald-300">{card.metric}</p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">{card.desc}</p>
                </div>
              </div>

              <div className="relative z-10 mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-emerald-300 uppercase">
                  <span className="size-1.5 rounded-full bg-emerald-400" /> Available
                </span>
                <Link
                  to={signedIn ? card.to : '/signup'}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-emerald-300"
                >
                  Open <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
