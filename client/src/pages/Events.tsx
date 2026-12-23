// Events: webinars, workshops, conferences with Register (FR12).
import { useState } from 'react';
import { CalendarDays, CheckCircle2, ExternalLink as Ext, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { EmptyState, PageHeader } from '@/components/common';
import StudentApplyDialog from '@/components/StudentApplyDialog';
import { EVENTS } from '@/data/catalog';
import { useStore } from '@/store';

export default function Events() {
  const { me, state, registerEvent } = useStore();
  const [type, setType] = useState('All');
  const [q, setQ] = useState('');
  const regs = state.eventRegs[me?.id ?? ''] ?? [];
  const list = EVENTS.filter((e) => (type === 'All' || e.type === type) && (!q || e.title.toLowerCase().includes(q.toLowerCase())));
  return (
    <>
      <PageHeader title="Events" subtitle="Attend webinars, workshops and more" />
      <div className="relative">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder="Search events…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search events" />
      </div>
      <div className="flex gap-2">{['All', 'Webinar', 'Workshop', 'Conference'].map((t) => <Button key={t} size="sm" className="rounded-full" variant={type === t ? 'default' : 'outline'} aria-pressed={type === t} onClick={() => setType(t)}>{t}</Button>)}</div>
      <div className="flex flex-col gap-3">
        {list.map((e) => (
          <Card key={e.id}>
            <CardContent className="flex flex-wrap items-center gap-4">
              <span className="flex size-12 items-center justify-center rounded-xl bg-accent text-primary"><CalendarDays className="size-6" /></span>
              <div className="flex-1">
                <p className="font-semibold">{e.title}</p>
                <p className="text-sm text-muted-foreground">{e.type} · {new Date(e.date).toLocaleDateString(undefined, { dateStyle: 'medium' })} · {e.host}</p>
                <Badge variant="secondary" className="mt-1">{e.type}</Badge>
              </div>
              {regs.includes(e.id) ? (
                <div className="flex items-center gap-1.5">
                  <Button size="sm" variant="secondary" disabled><CheckCircle2 /> Registered</Button>
                  {e.url && (
                    <Button size="sm" variant="outline" asChild>
                      <a href={e.url} target="_blank" rel="noopener noreferrer"><Ext /> Portal</a>
                    </Button>
                  )}
                </div>
              ) : (
                <StudentApplyDialog
                  target={{
                    kind: 'event',
                    id: e.id,
                    title: e.title,
                    organization: e.host,
                    meta: `${e.type} · ${new Date(e.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}`,
                    externalUrl: e.url,
                  }}
                  trigger={<Button size="sm">Register</Button>}
                  onSubmitDetails={(details) => { registerEvent(e.id, details); }}
                />
              )}
            </CardContent>
          </Card>
        ))}
        {list.length === 0 && <EmptyState title="No events found" />}
      </div>
    </>
  );
}
