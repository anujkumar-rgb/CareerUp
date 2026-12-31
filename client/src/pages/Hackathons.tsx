// Hiring Challenges & Hackathons with Unstop-style PPI tags, Prize Pools, Round Timelines & Registration (FR8).
import { useState } from 'react';
import { Award, CheckCircle2, ExternalLink as Ext, Search, Share2, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { AddToListButton, CompanyLogo, EmptyState, PageHeader } from '@/components/common';
import StudentApplyDialog from '@/components/StudentApplyDialog';
import { useStore } from '@/store';
import { useToast } from '@/components/ui/toaster';
import { HACKATHONS } from '@/data/catalog';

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
      <PageHeader
        title="Hiring Challenges & Hackathons"
        subtitle="Compete in corporate hiring challenges, win cash prizes & Pre-Placement Interviews (PPIs), and showcase shipped builds."
      />
      <div className="relative">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder="Search hiring challenges & hackathons…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search hackathons" />
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Status filter">
        {FILTERS.map((f) => <Button key={f} size="sm" className="rounded-full" variant={filter === f ? 'default' : 'outline'} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</Button>)}
      </div>
      <div className="flex flex-col gap-3">
        {list.map((h, idx) => (
          <Card key={h.id}>
            <CardContent className="flex flex-col gap-3 pt-5">
              <div className="flex flex-wrap items-center gap-4">
                <CompanyLogo name={h.organizer} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{h.title}</p>
                  <p className="text-sm text-muted-foreground">{h.organizer} · {h.dates} · {h.mode}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <Badge variant={h.status === 'Ongoing' ? 'success' : h.status === 'Upcoming' ? 'warning' : 'secondary'}>{h.status}</Badge>
                    <Badge variant="outline">Prize: {h.prize}</Badge>
                    <Badge variant="secondary" className="gap-1"><Award className="size-3 text-primary" /> PPI + Certificate</Badge>
                    <Badge variant="outline" className="gap-1 text-xs"><Users className="size-3" /> Team 1–4 · {180 + idx * 45} registered</Badge>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label="Share challenge"
                    onClick={() => {
                      void navigator.clipboard.writeText(`Join "${h.title}" by ${h.organizer} (Prize: ${h.prize}) on CareerUp Launchpad: https://careerup-launchpad.vercel.app/hackathons`);
                      toast('Challenge invite copied!');
                    }}
                  >
                    <Share2 className="size-3.5" />
                  </Button>
                  <AddToListButton item={{ refType: 'hackathon', refId: h.id }} label="Save" />
                  {regs.includes(h.id) ? (
                    <div className="flex items-center gap-1.5">
                      <Button size="sm" variant="secondary" disabled><CheckCircle2 /> Registered</Button>
                      {h.url && (
                        <Button size="sm" variant="outline" asChild>
                          <a href={h.url} target="_blank" rel="noopener noreferrer"><Ext /> Portal</a>
                        </Button>
                      )}
                    </div>
                  ) : h.status === 'Past' ? (
                    <Button size="sm" disabled>Closed</Button>
                  ) : (
                    <StudentApplyDialog
                      target={{
                        kind: 'hackathon',
                        id: h.id,
                        title: h.title,
                        organization: h.organizer,
                        meta: `${h.dates} · ${h.mode} · Prize: ${h.prize}`,
                        externalUrl: h.url,
                      }}
                      trigger={<Button size="sm">Register</Button>}
                      onSubmitDetails={(details) => { registerHackathon(h.id, details); }}
                    />
                  )}
                </div>
              </div>
              <div className="grid gap-2 border-t pt-2.5 text-[11px] text-muted-foreground sm:grid-cols-3">
                <span className="rounded-md bg-muted/40 px-2.5 py-1.5"><strong>Round 1:</strong> Online MCQ &amp; DSA Screening</span>
                <span className="rounded-md bg-muted/40 px-2.5 py-1.5"><strong>Round 2:</strong> 48h Prototype &amp; GitHub Build</span>
                <span className="rounded-md bg-muted/40 px-2.5 py-1.5"><strong>Round 3:</strong> Final Jury Demo &amp; PPI Offer</span>
              </div>
            </CardContent>
          </Card>
        ))}
        {list.length === 0 && <EmptyState title="No hackathons found" />}
      </div>
    </>
  );
}
