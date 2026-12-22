// Career Roadmap and Progress Tracker with badges at 25 / 50 / 100% (FR18).
import { useState } from 'react';
import { Award, ExternalLink as Ext } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PageHeader } from '@/components/common';
import { COURSES, ROADMAPS } from '@/data/catalog';
import { ROADMAP_MILESTONES, roadmapProgress } from '@/lib/rules';
import { useStore } from '@/store';
import { cn } from '@/lib/utils';

export default function Roadmap() {
  const { me, state, roadmapDone, toggleRoadmapStep } = useStore();
  const [role, setRole] = useState(ROADMAPS[0].role);
  const map = ROADMAPS.find((r) => r.role === role) ?? ROADMAPS[0];
  const done = roadmapDone(role);
  const pct = roadmapProgress(done.length, map.steps.length);
  const badges = state.badges[me?.id ?? ''] ?? [];
  return (
    <>
      <PageHeader title="Career Roadmap" subtitle="A step-by-step path with progress tracking" />
      <div className="max-w-sm">
        <Select value={role} onValueChange={setRole}>
          <SelectTrigger aria-label="Role"><SelectValue /></SelectTrigger>
          <SelectContent>{ROADMAPS.map((r) => <SelectItem key={r.role} value={r.role}>{r.role}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <Card>
        <CardContent className="flex flex-col gap-3">
          <div className="flex items-center justify-between"><p className="font-medium">Progress: {pct}%</p><p className="text-sm text-muted-foreground">{done.length} of {map.steps.length} steps</p></div>
          <Progress value={pct} aria-label="Roadmap progress" />
          <div className="flex flex-wrap gap-2">
            {ROADMAP_MILESTONES.map((m) => <Badge key={m} variant={pct >= m ? 'success' : 'outline'}><Award /> {m}% badge</Badge>)}
          </div>
        </CardContent>
      </Card>
      <ol className="flex flex-col gap-3">
        {map.steps.map((s, i) => {
          const checked = done.includes(i);
          const course = COURSES.find((c) => c.id === s.courseId);
          return (
            <li key={s.title}>
              <Card className={cn(checked && 'border-success/50 bg-success/5')}>
                <CardContent className="flex items-center gap-4">
                  <Checkbox id={`step-${i}`} checked={checked} onCheckedChange={() => toggleRoadmapStep(role, i)} aria-label={`Mark step ${i + 1} done`} />
                  <div className="min-w-0 flex-1">
                    <label htmlFor={`step-${i}`} className={cn('cursor-pointer font-medium', checked && 'line-through opacity-70')}>Step {i + 1}: {s.title}</label>
                    <p className="text-xs text-muted-foreground">Skill: {s.skill}</p>
                  </div>
                  {course && <a className="inline-flex items-center gap-1 text-sm text-primary hover:underline" href={course.url} target="_blank" rel="noopener noreferrer"><Ext className="size-3" /> Course</a>}
                </CardContent>
              </Card>
            </li>
          );
        })}
      </ol>
      <Card>
        <CardHeader><CardTitle>Your badges</CardTitle><CardDescription>Earned from roadmaps and quizzes</CardDescription></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {badges.length === 0 && <p className="text-sm text-muted-foreground">Tick a step to earn your first badge.</p>}
          {badges.map((b) => <Badge key={b} variant="secondary"><Award /> {b}</Badge>)}
        </CardContent>
      </Card>
    </>
  );
}
