// Peer Prep Arena: 1-on-1 Mock Interview slot booking + Resume & Portfolio Roast Board.
import { lazy, Suspense, useState } from 'react';
import { CheckCircle2, Clock, Code2, ExternalLink as ExtIcon, Flame, Plus, Star, Swords, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { EmptyState, PageHeader, UserAvatar, UserLink } from '@/components/common';
import { useToast } from '@/components/ui/toaster';
import { safeExternalUrl } from '@/lib/sanitize';
import { ROLES } from '@/data/catalog';
import { useStore } from '@/store';
import type { MockLevel, MockSession, MockTopic, RoastRequest } from '@/data/types';

const CodingSandbox = lazy(() => import('@/components/CodingSandbox'));

const TOPICS: MockTopic[] = ['DSA & Problem Solving', 'Frontend & React', 'Backend & System Design', 'Data & SQL', 'Behavioral & HR'];
const LEVELS: MockLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

function HostSlotDialog() {
  const { me, createMockSession } = useStore();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({
    topic: 'DSA & Problem Solving' as MockTopic,
    targetRole: me?.targetRole || ROLES[0]?.name || 'Full Stack Intern',
    level: 'Intermediate' as MockLevel,
    scheduledAt: '2026-12-29 19:00 IST',
    durationMin: '45',
    meetingUrl: 'https://meet.jit.si/careerup-mock-room',
    focusNotes: '',
  });

  const submit = () => {
    const r = createMockSession({
      topic: f.topic,
      targetRole: f.targetRole,
      level: f.level,
      scheduledAt: f.scheduledAt.trim(),
      durationMin: Number(f.durationMin) || 45,
      meetingUrl: f.meetingUrl.trim(),
      focusNotes: f.focusNotes.trim(),
    });
    if (r.ok) {
      toast('Mock interview slot published!');
      setF({ ...f, focusNotes: '' });
      setOpen(false);
    } else {
      toast(r.error, 'error');
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><Plus /> Host a Practice Slot</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Host a 1-on-1 Mock Interview</DialogTitle>
          <DialogDescription>Offer a practice slot so a peer or junior can book and drill with you (+8 XP on completion).</DialogDescription>
        </DialogHeader>
        <FieldGroup>
          <Field>
            <FieldLabel>Topic</FieldLabel>
            <Select value={f.topic} onValueChange={(v) => setF({ ...f, topic: v as MockTopic })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{TOPICS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field>
              <FieldLabel>Target role</FieldLabel>
              <Select value={f.targetRole} onValueChange={(v) => setF({ ...f, targetRole: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{ROLES.map((r) => <SelectItem key={r.name} value={r.name}>{r.name}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel>Level</FieldLabel>
              <Select value={f.level} onValueChange={(v) => setF({ ...f, level: v as MockLevel })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{LEVELS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-[1fr_110px]">
            <Field><FieldLabel htmlFor="ms-when">Date & time</FieldLabel><Input id="ms-when" value={f.scheduledAt} onChange={(e) => setF({ ...f, scheduledAt: e.target.value })} /></Field>
            <Field><FieldLabel htmlFor="ms-dur">Minutes</FieldLabel><Input id="ms-dur" type="number" min={15} max={120} value={f.durationMin} onChange={(e) => setF({ ...f, durationMin: e.target.value })} /></Field>
          </div>
          <Field><FieldLabel htmlFor="ms-url">Meeting link</FieldLabel><Input id="ms-url" value={f.meetingUrl} onChange={(e) => setF({ ...f, meetingUrl: e.target.value })} /></Field>
          <Field><FieldLabel htmlFor="ms-notes">Focus notes</FieldLabel><Textarea id="ms-notes" placeholder="e.g. 2 graph problems + time complexity drill" value={f.focusNotes} onChange={(e) => setF({ ...f, focusNotes: e.target.value })} /></Field>
        </FieldGroup>
        <DialogFooter><Button disabled={!f.scheduledAt.trim()} onClick={submit}>Publish Slot</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CompleteSessionDialog({ session }: { session: MockSession }) {
  const { completeMockSession } = useStore();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [takeaways, setTakeaways] = useState('');
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm" variant="secondary"><CheckCircle2 /> Complete & Takeaways</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Save Mock Interview Takeaways</DialogTitle>
          <DialogDescription>Both participants earn +8 XP and can revisit these notes later.</DialogDescription>
        </DialogHeader>
        <Textarea value={takeaways} onChange={(e) => setTakeaways(e.target.value)} rows={4} placeholder="Key strengths, blind spots, and what to practice next…" aria-label="Takeaways" />
        <DialogFooter>
          <Button onClick={() => { completeMockSession(session.id, takeaways.trim() || 'Session completed!'); toast('Mock marked completed! +8 XP'); setOpen(false); }}>Mark Completed</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function RequestRoastDialog() {
  const { me, createRoast } = useStore();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({
    title: '',
    targetRole: me?.targetRole || ROLES[0]?.name || 'Full Stack Intern',
    highlights: '',
    portfolioUrl: me?.github ?? '',
    focusAreas: 'Impact Metrics, Project Bullets',
  });
  const submit = () => {
    const r = createRoast({
      title: f.title.trim(),
      targetRole: f.targetRole,
      highlights: f.highlights.trim(),
      portfolioUrl: f.portfolioUrl.trim(),
      focusAreas: f.focusAreas.split(',').map((s) => s.trim()).filter(Boolean),
    });
    if (r.ok) {
      toast('Resume roast request posted!');
      setF({ ...f, title: '', highlights: '' });
      setOpen(false);
    } else {
      toast(r.error, 'error');
    }
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><Flame /> Request a Roast</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Submit Resume / Portfolio for Roast</DialogTitle>
          <DialogDescription>Paste 3–5 bullets or highlights for honest, actionable peer critique.</DialogDescription>
        </DialogHeader>
        <FieldGroup>
          <Field><FieldLabel htmlFor="rr-t">Title</FieldLabel><Input id="rr-t" placeholder="e.g. MERN Intern CV (v4)" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
          <Field>
            <FieldLabel>Target role</FieldLabel>
            <Select value={f.targetRole} onValueChange={(v) => setF({ ...f, targetRole: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{ROLES.map((r) => <SelectItem key={r.name} value={r.name}>{r.name}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field><FieldLabel htmlFor="rr-h">Key bullets / highlights</FieldLabel><Textarea id="rr-h" rows={5} placeholder="• Built …" value={f.highlights} onChange={(e) => setF({ ...f, highlights: e.target.value })} /></Field>
          <Field><FieldLabel htmlFor="rr-f">Focus areas (comma separated)</FieldLabel><Input id="rr-f" value={f.focusAreas} onChange={(e) => setF({ ...f, focusAreas: e.target.value })} /></Field>
          <Field><FieldLabel htmlFor="rr-u">Portfolio / GitHub URL (optional)</FieldLabel><Input id="rr-u" value={f.portfolioUrl} onChange={(e) => setF({ ...f, portfolioUrl: e.target.value })} /></Field>
        </FieldGroup>
        <DialogFooter><Button disabled={!f.title.trim() || !f.highlights.trim()} onClick={submit}>Post Roast Request</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CritiqueDialog({ roast }: { roast: RoastRequest }) {
  const { addRoastFeedback } = useStore();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [strength, setStrength] = useState('');
  const [improvement, setImprovement] = useState('');
  const [score, setScore] = useState('4');
  const submit = () => {
    const r = addRoastFeedback(roast.id, strength, improvement, Number(score) || 4);
    if (r.ok) {
      toast('Critique posted! Thanks for helping a peer');
      setStrength(''); setImprovement(''); setOpen(false);
    } else {
      toast(r.error, 'error');
    }
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm" variant="outline">Write Critique</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Critique: {roast.title}</DialogTitle>
          <DialogDescription>Balance encouragement with specific, rewrite-level suggestions.</DialogDescription>
        </DialogHeader>
        <FieldGroup>
          <Field><FieldLabel htmlFor="cr-s">What works well</FieldLabel><Textarea id="cr-s" value={strength} onChange={(e) => setStrength(e.target.value)} placeholder="Strong project ownership…" /></Field>
          <Field><FieldLabel htmlFor="cr-i">What to fix first</FieldLabel><Textarea id="cr-i" value={improvement} onChange={(e) => setImprovement(e.target.value)} placeholder="Quantify latency or scale in bullet 2…" /></Field>
          <Field>
            <FieldLabel>Readiness score (1–5)</FieldLabel>
            <Select value={score} onValueChange={setScore}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{['1', '2', '3', '4', '5'].map((n) => <SelectItem key={n} value={n}>{n} / 5</SelectItem>)}</SelectContent>
            </Select>
          </Field>
        </FieldGroup>
        <DialogFooter><Button disabled={!strength.trim() || !improvement.trim()} onClick={submit}>Post Critique</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function Arena() {
  const { me, state, userById, bookMockSession, deleteMockSession } = useStore();
  const toast = useToast();
  const [topicFilter, setTopicFilter] = useState('All');

  const mySessions = state.mockSessions.filter((m) => m.host === me?.id || m.partner === me?.id);
  const openSlots = state.mockSessions.filter(
    (m) => m.status === 'open' && (topicFilter === 'All' || m.topic === topicFilter),
  );

  return (
    <>
      <PageHeader title="Peer Prep Arena" subtitle="Real 1-on-1 mock interview slots & honest resume roasts from alumni and peers" />
      <Tabs defaultValue="mocks">
        <TabsList className="flex-wrap">
          <TabsTrigger value="mocks"><Swords className="size-4" /> 1-on-1 Mock Interviews</TabsTrigger>
          <TabsTrigger value="roasts"><Flame className="size-4" /> Resume & Portfolio Roast</TabsTrigger>
          <TabsTrigger value="sandbox"><Code2 className="size-4" /> Live Coding Sandbox</TabsTrigger>
        </TabsList>

        <TabsContent value="mocks" className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {['All', ...TOPICS].map((t) => (
                <Button key={t} size="sm" className="rounded-full" variant={topicFilter === t ? 'default' : 'outline'} onClick={() => setTopicFilter(t)}>{t}</Button>
              ))}
            </div>
            <HostSlotDialog />
          </div>

          {mySessions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">My Active & Completed Sessions</CardTitle>
                <CardDescription>Hosted or booked mock interviews tied to your account</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {mySessions.map((s) => {
                  const other = userById(s.host === me?.id ? s.partner : s.host);
                  return (
                    <div key={s.id} className="flex flex-wrap items-center gap-3 rounded-xl border p-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold">{s.topic}</p>
                          <Badge variant={s.status === 'completed' ? 'success' : s.status === 'booked' ? 'warning' : 'secondary'}>{s.status}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {s.scheduledAt} · {s.durationMin} min{other ? ` · with ${other.name}` : ' · waiting for partner'}
                        </p>
                        {s.takeaways && <p className="mt-1.5 rounded-md bg-muted p-2 text-xs"><strong>Takeaways:</strong> {s.takeaways}</p>}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {s.meetingUrl && s.status !== 'completed' && (
                          <Button size="sm" variant="outline" asChild><a href={s.meetingUrl} target="_blank" rel="noopener noreferrer"><ExtIcon /> Room</a></Button>
                        )}
                        {s.status === 'booked' && <CompleteSessionDialog session={s} />}
                        {s.status === 'open' && s.host === me?.id && (
                          <Button size="icon" variant="ghost" aria-label="Remove slot" onClick={() => { deleteMockSession(s.id); toast('Slot removed'); }}><Trash2 className="size-4" /></Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {openSlots.map((slot) => {
              const host = userById(slot.host);
              const isMine = slot.host === me?.id;
              return (
                <Card key={slot.id} className="flex flex-col">
                  <CardContent className="flex h-full flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <UserAvatar user={host} className="size-11" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold"><UserLink user={host} /></p>
                        <p className="truncate text-xs text-muted-foreground">{host?.headline || host?.college}</p>
                      </div>
                      <Badge variant="outline">{slot.level}</Badge>
                    </div>
                    <div>
                      <p className="font-bold">{slot.topic}</p>
                      <p className="mt-1 text-xs text-muted-foreground"><Clock className="inline size-3" /> {slot.scheduledAt} · {slot.durationMin} min · Role: {slot.targetRole}</p>
                      {slot.focusNotes && <p className="mt-2 text-sm text-muted-foreground">{slot.focusNotes}</p>}
                    </div>
                    <div className="mt-auto flex items-center justify-end pt-2">
                      {isMine ? (
                        <Badge variant="secondary">Your open slot</Badge>
                      ) : (
                        <Button size="sm" onClick={() => { const r = bookMockSession(slot.id); toast(r.ok ? 'Mock slot booked! Check My Active Sessions.' : r.error, r.ok ? 'success' : 'error'); }}>
                          Book Slot
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          {openSlots.length === 0 && <EmptyState icon={<Swords className="size-8" />} title="No open slots for this topic" hint="Publish a slot to practice with peers!" />}
        </TabsContent>

        <TabsContent value="roasts" className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">Honest, structured bullet-by-bullet critiques from fellow builders and alumni.</p>
            <RequestRoastDialog />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {state.roasts.map((roast) => {
              const author = userById(roast.author);
              const avg = roast.feedbacks.length
                ? (roast.feedbacks.reduce((sum, f) => sum + f.score, 0) / roast.feedbacks.length).toFixed(1)
                : null;
              return (
                <Card key={roast.id} className="flex flex-col">
                  <CardContent className="flex h-full flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <UserAvatar user={author} className="size-9" />
                        <div>
                          <p className="font-bold">{roast.title}</p>
                          <p className="text-xs text-muted-foreground"><UserLink user={author} /> · Target: {roast.targetRole}</p>
                        </div>
                      </div>
                      {avg && <Badge variant="warning" className="gap-1"><Star className="size-3" /> {avg}/5</Badge>}
                    </div>
                    <pre className="whitespace-pre-wrap rounded-lg bg-muted/60 p-3 font-sans text-xs leading-relaxed">{roast.highlights}</pre>
                    <div className="flex flex-wrap gap-1.5">
                      {roast.focusAreas.map((fa) => <Badge key={fa} variant="outline" className="text-xs">{fa}</Badge>)}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <CritiqueDialog roast={roast} />
                      {safeExternalUrl(roast.portfolioUrl, true) && (
                        <Button size="sm" variant="ghost" asChild><a href={safeExternalUrl(roast.portfolioUrl, true)} target="_blank" rel="noopener noreferrer"><ExtIcon /> Portfolio</a></Button>
                      )}
                    </div>
                    {roast.feedbacks.length > 0 && (
                      <div className="flex flex-col gap-2 border-t pt-3">
                        {roast.feedbacks.map((fb) => (
                          <div key={fb.id} className="rounded-lg border p-2.5 text-xs">
                            <div className="flex items-center justify-between">
                              <UserLink user={userById(fb.author)} />
                              <span className="font-semibold text-warning">{'★'.repeat(fb.score)} {fb.score}/5</span>
                            </div>
                            <p className="mt-1"><strong className="text-success">Works:</strong> {fb.strength}</p>
                            <p className="mt-0.5"><strong className="text-destructive">Fix:</strong> {fb.improvement}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="sandbox">
          <Suspense fallback={<div className="h-96 rounded-xl border bg-slate-950" />}>
            <CodingSandbox />
          </Suspense>
        </TabsContent>
      </Tabs>
    </>
  );
}
