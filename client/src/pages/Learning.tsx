// Learning Hub: courses by category with Start Course and progress marking (FR9).
import { useState } from 'react';
import { BookOpen, CheckCircle2, ExternalLink as Ext, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { AddToListButton, EmptyState, PageHeader } from '@/components/common';
import { COURSES, COURSE_CATEGORIES } from '@/data/catalog';
import { useStore } from '@/store';
import { useToast } from '@/components/ui/toaster';

export default function Learning() {
  const { me, state, setCourseProgress } = useStore();
  const toast = useToast();
  const [category, setCategory] = useState('All');
  const [q, setQ] = useState('');
  const progress = state.courseProgress[me?.id ?? ''] ?? {};
  const list = COURSES.filter((c) => (category === 'All' || c.category === category) && (!q || `${c.title} ${c.skills.join(' ')}`.toLowerCase().includes(q.toLowerCase())));
  const done = COURSES.filter((c) => progress[c.id] === 'completed').length;
  return (
    <>
      <PageHeader title="Learning" subtitle="Level up your skills" />
      <Card>
        <CardContent className="flex items-center gap-4">
          <BookOpen className="size-6 text-primary" />
          <div className="flex-1">
            <p className="text-sm font-medium">{done} of {COURSES.length} courses completed</p>
            <Progress value={Math.round((done / COURSES.length) * 100)} className="mt-2" aria-label="Course completion" />
          </div>
        </CardContent>
      </Card>
      <div className="relative">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder="Search courses or skillsâ€¦" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search courses" />
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Category filter">
        {['All', ...COURSE_CATEGORIES].map((c) => <Button key={c} size="sm" className="rounded-full" variant={category === c ? 'default' : 'outline'} aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</Button>)}
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {list.map((c) => {
          const status = progress[c.id];
          return (
            <Card key={c.id}>
              <CardContent className="flex h-full flex-col gap-3">
                <div className="flex h-24 items-center justify-center rounded-lg bg-accent text-primary"><BookOpen className="size-8" /></div>
                <div className="flex-1">
                  <p className="font-semibold">{c.title}</p>
                  <p className="text-sm text-muted-foreground">{c.provider} Â· {c.hours}h Â· {c.level}</p>
                  <div className="mt-2 flex flex-wrap gap-1">{c.skills.map((s) => <Badge key={s} variant="secondary">{s}</Badge>)}</div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button size="sm" asChild onClick={() => { if (!status) setCourseProgress(c.id, 'started'); }}>
                    <a href={c.url} target="_blank" rel="noopener noreferrer"><Ext /> {status ? 'Continue' : 'Start Course'}</a>
                  </Button>
                  {status === 'completed' ? (
                    <Button size="sm" variant="secondary" onClick={() => setCourseProgress(c.id, 'started')}><CheckCircle2 /> Completed</Button>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => { setCourseProgress(c.id, 'completed'); toast('Course marked as completed'); }}>Mark complete</Button>
                  )}
                  <AddToListButton item={{ refType: 'course', refId: c.id }} label="Save" />
                </div>
                {status === 'started' && <Badge variant="warning" className="w-fit">In progress</Badge>}
              </CardContent>
            </Card>
          );
        })}
      </div>
      {list.length === 0 && <EmptyState title="No courses found" />}
    </>
  );
}
