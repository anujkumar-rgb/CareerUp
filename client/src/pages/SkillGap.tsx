// Skill Gap Analyzer with interactive Three.js 3D Skill Galaxy (FR17, NFR9).
import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ExternalLink as Ext, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { PageHeader } from '@/components/common';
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
            <FieldDescription>Rule: missing = role skills âˆ’ your profile skills. Match = matched Ã· role skills Ã— 100.</FieldDescription>
          </Field>
          <div>
            <p className="mb-2 text-sm font-medium">Role match: {gap.match}%</p>
            <Progress value={gap.match} aria-label="Role match" />
          </div>
        </CardContent>
      </Card>

      {/* Interactive Three.js 3D Skill Galaxy */}
      <Suspense fallback={<div className="h-[380px] rounded-xl border bg-slate-950" />}>
        <SkillGraph3D
          centerLabel={`${target.name} Â· ${gap.match}% Match`}
          matched={gap.matched}
          missing={gap.missing}
          extra={extraSkills}
          accent={accent}
          selectedSkill={selected?.skill ?? null}
          onSelectSkill={(skill, status) => setSelected({ skill, status })}
        />
      </Suspense>

      {selected && (
        <Card className="border-primary/40 bg-secondary/40">
          <CardContent className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-muted-foreground uppercase">Selected 3D Node</span>
                <Badge variant={selectedIsMissing ? 'destructive' : 'success'}>
                  {selectedIsMissing ? 'Skill Gap' : 'Mastered'}
                </Badge>
              </div>
              <p className="text-base font-bold">{selected.skill}</p>
              {selectedCourses.length > 0 && (
                <div className="flex flex-wrap gap-3 pt-1">
                  {selectedCourses.slice(0, 2).map((c) => (
                    <a key={c.id} className="inline-flex items-center gap-1 text-xs text-primary hover:underline" href={c.url} target="_blank" rel="noopener noreferrer">
                      <Ext className="size-3" /> {c.title} ({c.provider})
                    </a>
                  ))}
                </div>
              )}
            </div>
            {selectedIsMissing && (
              <Button
                size="sm"
                onClick={() => {
                  addSkill(selected.skill);
                  setSelected({ skill: selected.skill, status: 'matched' });
                  toast(`Added ${selected.skill} to your profile â€” 3D node updated!`);
                }}
              >
                <Plus /> Mark as Mastered
              </Button>
            )}
          </CardContent>
        </Card>
      )}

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
