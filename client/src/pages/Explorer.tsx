// Career Explorer: suggests top three roles from profile skills with interactive 3D overlap graph (FR36).
import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { PageHeader } from '@/components/common';
import { ROLES } from '@/data/catalog';
import { exploreRoles, skillGap } from '@/lib/rules';
import { useStore } from '@/store';

const SkillGraph3D = lazy(() => import('@/components/three/SkillGraph3D'));

export default function Explorer() {
  const { me, accent } = useStore();
  const [activeIdx, setActiveIdx] = useState(0);
  if (!me) return null;

  const top = exploreRoles(me.skills, ROLES);
  const current = top[activeIdx] ?? top[0];
  const currentGap = current ? skillGap(me.skills, current.role) : null;

  return (
    <>
      <PageHeader title="Career Explorer" subtitle="Roles that fit the skills on your profile â€” orbit your top role matches in 3D" />
      {me.skills.length === 0 && <p className="text-sm text-muted-foreground">Add skills to your profile to get suggestions.</p>}

      {current && currentGap && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {top.map(({ role, match }, i) => (
              <Button key={role.name} size="sm" variant={activeIdx === i ? 'default' : 'outline'} className="rounded-full" onClick={() => setActiveIdx(i)}>
                #{i + 1} {role.name} ({match}%)
              </Button>
            ))}
          </div>
          <Suspense fallback={<div className="h-[340px] rounded-xl border bg-slate-950" />}>
            <SkillGraph3D
              centerLabel={`#${activeIdx + 1} ${current.role.name} Â· ${current.match}% Fit`}
              matched={currentGap.matched}
              missing={currentGap.missing}
              accent={accent}
              heightClass="h-[340px]"
            />
          </Suspense>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {top.map(({ role, match }, i) => {
          const gap = skillGap(me.skills, role);
          return (
            <Card key={role.name} className={activeIdx === i ? 'border-primary ring-1 ring-primary/30' : ''}>
              <CardHeader><CardTitle>#{i + 1} {role.name}</CardTitle><CardDescription>{match}% skill overlap</CardDescription></CardHeader>
              <CardContent className="flex flex-col gap-3">
                <Progress value={match} aria-label={`${role.name} match`} />
                <div className="flex flex-wrap gap-1">{gap.matched.map((s) => <Badge key={s} variant="success">{s}</Badge>)}{gap.missing.map((s) => <Badge key={s} variant="outline">{s}</Badge>)}</div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" size="sm" onClick={() => setActiveIdx(i)}>Inspect in 3D</Button>
                  <Button variant="outline" size="sm" asChild><Link to="/skill-gap">Analyze role</Link></Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </>
  );
}
