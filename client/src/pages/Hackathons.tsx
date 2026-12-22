// Hackathons with All / Upcoming / Ongoing / Past filter and Register (FR8).
import { useState } from 'react';
import { CheckCircle2, ExternalLink as Ext, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { AddToListButton, CompanyLogo, EmptyState, PageHeader } from '@/components/common';
import { useStore } from '@/store';
import { HACKATHONS } from '@/data/catalog';
import { useToast } from '@/components/ui/toaster';

const FILTERS = ['All', 'Upcoming', 'Ongoing', 'Past'] as const;

export default function Hackathons() {
  const { me, state, registerHackathon } = useStore();
  const toast = useToast();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [q, setQ] = useState('');
  const regs = state.hackathonRegs[me?.id ?? ''] ?? [];
  const list = HACKATHONS.filter((h) => (filter === 'All' || h.status === filter) && (!q || `${h.title} ${h.organizer}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <>
      <PageHeader title="Hackathons" subtitle="Showcase your skills and win exciting prizes" />
      <div className="relative">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder="Search hackathonsâ€¦" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search hackathons" />
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Status filter">
        {FILTERS.map((f) => <Button key={f} size="sm" className="rounded-full" variant={filter === f ? 'default' : 'outline'} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</Button>)}
      </div>
      <div className="flex flex-col gap-3">
        {list.map((h) => (
          <Card key={h.id}>
            <CardContent className="flex flex-wrap items-center gap-4">
              <CompanyLogo name={h.organizer} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{h.title}</p>
                <p className="text-sm text-muted-foreground">{h.organizer} Â· {h.dates} Â· {h.mode}</p>
                <div className="mt-1 flex gap-2">
                  <Badge variant={h.status === 'Ongoing' ? 'success' : h.status === 'Upcoming' ? 'warning' : 'secondary'}>{h.status}</Badge>
                  <Badge variant="outline">Prize: {h.prize}</Badge>
                </div>
              </div>
              <div className="flex gap-2">
                <AddToListButton item={{ refType: 'hackathon', refId: h.id }} label="Save" />
                {regs.includes(h.id) ? (
                  <Button size="sm" variant="secondary" disabled><CheckCircle2 /> Registered</Button>
                ) : (
                  <Button size="sm" disabled={h.status === 'Past'} asChild={h.status !== 'Past'} onClick={() => { registerHackathon(h.id); toast('Registration recorded. The organiser page opened in a new tab.'); }}>
                    {h.status === 'Past' ? <span>Closed</span> : <a href={h.url} target="_blank" rel="noopener noreferrer"><Ext /> Register</a>}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
        {list.length === 0 && <EmptyState title="No hackathons found" />}
      </div>
    </>
  );
}
