// Career Roadmap and Progress Tracker with embedded video lessons, topic notes, and badges at 25 / 50 / 100% (FR18).
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, ExternalLink as Ext, Play, Video } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
      <PageHeader title="Career Roadmap" subtitle="A step-by-step path with embedded video lessons, topic study notes, and milestone badges" />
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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {ROADMAP_MILESTONES.map((m) => (
                <Badge key={m} variant={pct >= m ? 'success' : 'outline'}>
                  <Award /> {m}% {m === 100 ? 'Certificate Auto-Issued' : 'badge'}
                </Badge>
              ))}
            </div>
            {pct === 100 && (
              <Button size="sm" asChild>
                <Link to="/certificates"><Award className="size-4" /> View Role Certificate</Link>
              </Button>
            )}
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
                <CardContent className="flex flex-wrap items-start gap-4">
                  <Checkbox id={`step-${i}`} className="mt-1" checked={checked} onCheckedChange={() => toggleRoadmapStep(role, i)} aria-label={`Mark step ${i + 1} done`} />
                  {course?.videoId && (
                    <Link
                      to={`/learning?course=${encodeURIComponent(course.id)}`}
                      className="group relative hidden h-16 w-28 shrink-0 overflow-hidden rounded-lg border bg-slate-950 sm:block"
                      aria-label={`Watch ${course.title}`}
                    >
                      <img
                        src={`https://i.ytimg.com/vi/${course.videoId}/hqdefault.jpg`}
                        alt={course.title}
                        loading="lazy"
                        className="h-full w-full object-cover opacity-90 transition-transform group-hover:scale-105"
                      />
                      <span className="absolute inset-0 flex items-center justify-center bg-slate-950/30">
                        <Play className="size-5 fill-white text-white" />
                      </span>
                    </Link>
                  )}
                  <div className="min-w-[200px] flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <label htmlFor={`step-${i}`} className={cn('cursor-pointer font-semibold', checked && 'line-through opacity-70')}>
                        Step {i + 1}: {s.title}
                      </label>
                      <Badge variant="secondary" className="text-[10px]">{s.skill}</Badge>
                      {course?.videoAuthor && (
                        <Badge variant="outline" className="gap-1 text-[10px]">
                          <Video className="size-2.5 text-primary" /> {course.videoAuthor}
                        </Badge>
                      )}
                    </div>
                    {course?.summary && (
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{course.summary}</p>
                    )}
                    {course?.keyTakeaways?.[0] && (
                      <p className="mt-1 text-xs font-medium text-primary">Key concept: {course.keyTakeaways[0]}</p>
                    )}
                  </div>
                  {course && (
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <Button size="sm" asChild>
                        <Link to={`/learning?course=${encodeURIComponent(course.id)}`}>
                          <Play className="size-3.5" /> Watch Video & Notes
                        </Link>
                      </Button>
                      <Button size="sm" variant="ghost" asChild>
                        <a href={course.url} target="_blank" rel="noopener noreferrer"><Ext className="size-3.5" /> Docs</a>
                      </Button>
                    </div>
                  )}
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
