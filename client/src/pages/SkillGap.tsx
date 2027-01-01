// Skill Gap Analyzer with interactive Three.js 3D Skill Galaxy (FR17, NFR9).
import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ExternalLink as Ext, Play, Plus, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { PageHeader } from '@/components/common';
import { fireConfettiBurst } from '@/lib/confetti';
import { useToast } from '@/components/ui/toaster';
import { COURSES, ROLES } from '@/data/catalog';
import { coursesForSkill, skillGap } from '@/lib/rules';
import { useStore } from '@/store';
import type { SkillNodeStatus } from '@/components/three/SkillGraph3D';

const SkillGraph3D = lazy(() => import('@/components/three/SkillGraph3D'));

export default function SkillGap() {
  const { me, accent, addSkill } = useStore();
  const toast = useToast();
  const [role, setRole] = useState(me?.targetRole || ROLES[0].name);
  const [selected, setSelected] = useState<{ skill: string; status: SkillNodeStatus } | null>(null);
  if (!me) return null;

  const target = ROLES.find((r) => r.name === role) ?? ROLES[0];
  const gap = skillGap(me.skills, target);
  const extraSkills = me.skills.filter((s) => !target.skills.some((req) => req.toLowerCase() === s.toLowerCase()));
  const selectedCourses = selected ? coursesForSkill(selected.skill, COURSES) : [];
  const selectedIsMissing = selected ? gap.missing.includes(selected.skill) : false;
  const selectedIsMatched = selected ? gap.matched.includes(selected.skill) : false;
  const matchBoost = Math.max(5, Math.round(100 / Math.max(1, target.skills.length)));

  const inspectorCard = selected ? (
    <div className="relative overflow-hidden rounded-xl border border-white/15 bg-slate-950/92 p-3.5 text-slate-100 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.8)] backdrop-blur-md">
      <span className="pointer-events-none absolute top-1.5 left-1.5 h-2 w-2 border-t border-l border-emerald-400/60" aria-hidden="true" />
      <span className="pointer-events-none absolute right-1.5 bottom-1.5 h-2 w-2 border-r border-b border-emerald-400/60" aria-hidden="true" />

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-mono text-[9px] tracking-[0.14em] text-slate-400 uppercase">NODE INSPECTOR</p>
          <p className="mt-0.5 truncate text-base font-bold tracking-tight text-white">{selected.skill}</p>
        </div>
        <button
          type="button"
          onClick={() => setSelected(null)}
          aria-label="Close node inspector"
          className="rounded-md p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          <X className="size-3.5" />
        </button>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span
          className={
            selectedIsMissing
              ? 'inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-300'
              : selectedIsMatched
                ? 'inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300'
                : 'inline-flex items-center gap-1 rounded-full border border-sky-400/40 bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-sky-300'
          }
        >
          {selectedIsMissing ? 'Skill Gap Beacon' : selectedIsMatched ? 'Mastered Node' : 'Bonus Skill'}
        </span>
        {selectedIsMissing && (
          <span className="font-mono text-[10px] text-emerald-300">+{matchBoost}% match</span>
        )}
      </div>

      <p className="mt-2 text-[11px] leading-relaxed text-slate-300">
        {selectedIsMissing
          ? `Required for ${target.name}. Unlock this node to boost your readiness score.`
          : selectedIsMatched
            ? `Verified core requirement for ${target.name}.`
            : `Differentiator skill beyond the core ${target.name} baseline.`}
      </p>

      {selectedCourses.length > 0 && (
        <div className="mt-2.5 flex flex-col gap-1.5">
          {selectedCourses.slice(0, 2).map((c) => (
            <Link
              key={c.id}
              to={`/learning?course=${c.id}`}
              className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1.5 text-[11px] font-medium text-emerald-200 transition hover:border-emerald-400/40 hover:bg-emerald-500/15"
            >
              <Play className="size-3 shrink-0 text-emerald-400" />
              <span className="truncate">{c.title}</span>
            </Link>
          ))}
        </div>
      )}

      {selectedIsMissing && (
        <Button
          size="sm"
          className="mt-3 h-8 w-full gap-1.5 rounded-lg bg-emerald-500 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
          onClick={(e) => {
            addSkill(selected.skill);
            fireConfettiBurst(e.clientX, e.clientY);
            setSelected({ skill: selected.skill, status: 'matched' });
            toast(`Added ${selected.skill} to your profile — 3D node updated!`);
          }}
        >
          <Sparkles className="size-3.5" /> Mark as Mastered
        </Button>
      )}
    </div>
  ) : null;

  return (
    <>
      <PageHeader title="Skill Gap Analyzer" subtitle="Explore your 3D skill topology, inspect missing nodes, and jump straight to courses" />
      <Card>
        <CardContent className="grid gap-4 md:grid-cols-[320px_1fr] md:items-end">
          <Field>
            <FieldLabel>Target role</FieldLabel>
            <Select value={role} onValueChange={(v) => { setRole(v); setSelected(null); }}>
              <SelectTrigger aria-label="Target role"><SelectValue /></SelectTrigger>
              <SelectContent>{ROLES.map((r) => <SelectItem key={r.name} value={r.name}>{r.name}</SelectItem>)}</SelectContent>
            </Select>
            <FieldDescription>Rule: missing = role skills − your profile skills. Match = matched ÷ role skills × 100.</FieldDescription>
          </Field>
          <div>
            <p className="mb-2 text-sm font-medium">Role match: {gap.match}%</p>
            <Progress value={gap.match} aria-label="Role match" />
          </div>
        </CardContent>
      </Card>

      {/* Interactive Three.js 3D Skill Galaxy */}
      <Suspense fallback={<div className="h-[430px] rounded-xl border bg-slate-950" />}>
        <SkillGraph3D
          centerLabel={`${target.name} · ${gap.match}% Match`}
          matched={gap.matched}
          missing={gap.missing}
          extra={extraSkills}
          accent={accent}
          selectedSkill={selected?.skill ?? null}
          onSelectSkill={(skill, status) => setSelected({ skill, status })}
          inspectorCard={inspectorCard}
        />
      </Suspense>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Skills you have</CardTitle><CardDescription>{gap.matched.length} of {target.skills.length} required</CardDescription></CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {gap.matched.length === 0 && <p className="text-sm text-muted-foreground">None yet. Start with the missing skills.</p>}
            {gap.matched.map((s) => <Badge key={s} variant="success"><Check /> {s}</Badge>)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Missing skills</CardTitle><CardDescription>{gap.missing.length} to go</CardDescription></CardHeader>
          <CardContent className="flex flex-col gap-3">
            {gap.missing.length === 0 && <p className="text-sm">You have every skill for this role. Try a Practice Quiz to prove it.</p>}
            {gap.missing.map((s) => {
              const courses = coursesForSkill(s, COURSES);
              return (
                <div key={s} className="flex flex-col gap-2 rounded-lg border p-3">
                  <div className="flex items-center justify-between"><Badge variant="destructive">{s}</Badge>
                    <Button size="sm" variant="ghost" onClick={() => { addSkill(s); toast(`Added ${s} to your profile`); }}><Plus /> I know this</Button></div>
                  {courses.length === 0 ? <p className="text-xs text-muted-foreground">No course linked yet.</p> : courses.slice(0, 2).map((c) => (
                    <a key={c.id} className="flex items-center gap-1 text-sm text-primary hover:underline" href={c.url} target="_blank" rel="noopener noreferrer"><Ext className="size-3" /> {c.title} <span className="text-xs text-muted-foreground">({c.provider})</span></a>
                  ))}
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
      <Button variant="outline" className="w-fit" asChild><Link to="/roadmap">Follow the roadmap for this role</Link></Button>
    </>
  );
}
