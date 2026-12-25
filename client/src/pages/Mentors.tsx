// Mentor Match: 1:1 Mentoring Sessions, WhatsApp Expert Chat & On-Demand Zoom Meetings (FR22).
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ExternalLink, MessageCircle, Video } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AddToListButton, EmptyState, PageHeader, UserAvatar } from '@/components/common';
import { useToast } from '@/components/ui/toaster';
import { useStore } from '@/store';

interface ZoomBooking {
  id: string;
  mentorName: string;
  topic: string;
  slot: string;
  zoomUrl: string;
}

const WHATSAPP_SUPPORT_NUMBER = '919876543210';

function whatsappLink(text: string) {
  return `https://wa.me/${WHATSAPP_SUPPORT_NUMBER}?text=${encodeURIComponent(text)}`;
}

export default function Mentors() {
  const { me, state, becomeMentor, requestMentor, userById, canViewProfile } = useStore();
  const toast = useToast();
  const [q, setQ] = useState('');
  const [areas, setAreas] = useState('');
  const [msg, setMsg] = useState('');
  const [zoomTopic, setZoomTopic] = useState('');
  const [zoomSlot, setZoomSlot] = useState('Saturday · 7:00 PM IST');
  const [zoomBookings, setZoomBookings] = useState<ZoomBooking[]>([]);

  if (!me) return null;
  const mentors = state.users.filter(
    (u) =>
      u.isMentor &&
      u.id !== me.id &&
      canViewProfile(u) &&
      (!q || `${u.name} ${u.college} ${u.mentorAreas.join(' ')}`.toLowerCase().includes(q.toLowerCase())),
  );
  const mine = state.mentorRequests.filter((r) => r.from === me.id);
  const incoming = state.mentorRequests.filter((r) => r.mentorId === me.id);

  const bookZoomSession = (mentorId: string, mentorName: string) => {
    const topic = zoomTopic.trim() || '1:1 Career & Doubt-Clearing Session';
    const roomCode = `${mentorId.replace(/[^a-z0-9]/gi, '').slice(0, 6)}-${Date.now().toString().slice(-4)}`;
    const zoomUrl = `https://zoom.us/j/948271${roomCode.replace(/\D/g, '').padEnd(5, '0').slice(0, 5)}`;
    requestMentor(mentorId, `[1:1 Zoom Session Request · ${zoomSlot}] ${topic}`);
    setZoomBookings((prev) => [{ id: roomCode, mentorName, topic, slot: zoomSlot, zoomUrl }, ...prev]);
    setZoomTopic('');
    toast(`1:1 Zoom session scheduled with ${mentorName} (${zoomSlot})`);
  };

  return (
    <>
      <PageHeader
        title="Mentors, WhatsApp Expert Chat & Zoom Sessions"
        subtitle="Connect with alumni and industry experts via 1:1 mentoring, instant WhatsApp chat, or weekly & on-demand Zoom sessions."
      />

      <Card className="border-primary/25 bg-primary/5">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-5">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <Badge variant="default" className="gap-1"><Video className="size-3" /> Weekly Live Zoom</Badge>
              <span className="text-xs font-medium text-muted-foreground">Every Saturday · 7:00 PM – 8:00 PM IST</span>
            </div>
            <p className="text-sm font-semibold">Open Career &amp; Full-Stack Mentoring Office Hours</p>
            <p className="text-xs text-muted-foreground">Join the weekly group Zoom with industry mentors, or message an expert directly on WhatsApp.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" asChild>
              <a href="https://zoom.us/join" target="_blank" rel="noopener noreferrer">
                <Video className="size-4" /> Join Weekly Zoom <ExternalLink className="size-3" />
              </a>
            </Button>
            <Button size="sm" variant="outline" className="border-emerald-500/40 text-emerald-600 hover:bg-emerald-500/10" asChild>
              <a
                href={whatsappLink(`Hi CareerUp Mentor Desk! I am ${me.name} (${me.college}) and would like mentoring guidance.`)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="size-4" /> WhatsApp Expert Desk
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>

      {!me.isMentor && (
        <Card>
          <CardHeader><CardTitle>Become a mentor</CardTitle><CardDescription>Comma-separated areas you can help with.</CardDescription></CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Input className="max-w-sm" placeholder="React, Interview prep" value={areas} onChange={(e) => setAreas(e.target.value)} aria-label="Mentoring areas" />
            <Button disabled={!areas.trim()} onClick={() => { becomeMentor(areas.split(',').map((a) => a.trim()).filter(Boolean)); toast('You are now listed as a mentor'); }}>List me as a mentor</Button>
          </CardContent>
        </Card>
      )}

      {zoomBookings.length > 0 && (
        <Card className="border-emerald-500/30 bg-emerald-500/5">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base"><Calendar className="size-4 text-emerald-600" /> Your Scheduled 1:1 Zoom Sessions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {zoomBookings.map((b) => (
              <div key={b.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-background p-3 text-sm">
                <div>
                  <p className="font-semibold">{b.mentorName} · <span className="text-xs font-normal text-muted-foreground">{b.slot}</span></p>
                  <p className="text-xs text-muted-foreground">{b.topic}</p>
                </div>
                <Button size="sm" variant="outline" asChild>
                  <a href={b.zoomUrl} target="_blank" rel="noopener noreferrer"><Video className="size-3.5" /> Open Zoom Link</a>
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Input className="max-w-sm" placeholder="Filter by skill or college…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filter mentors" />
      <div className="grid gap-4 md:grid-cols-2">
        {mentors.map((m) => {
          const sent = mine.some((r) => r.mentorId === m.id);
          return (
            <Card key={m.id}>
              <CardContent className="flex flex-col gap-3 pt-5">
                <div className="flex items-center gap-3">
                  <UserAvatar user={m} className="size-12" />
                  <div>
                    <Link className="font-semibold hover:underline" to={`/profile/${m.id}`}>{m.name}</Link>
                    <p className="text-sm text-muted-foreground">{m.headline}</p>
                    <p className="text-xs text-muted-foreground">{m.college}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">{m.mentorAreas.map((a) => <Badge key={a} variant="secondary">{a}</Badge>)}</div>
                <div className="flex flex-wrap gap-2">
                  <Dialog>
                    <DialogTrigger asChild><Button size="sm" disabled={sent}>{sent ? 'Request sent' : 'Request mentorship'}</Button></DialogTrigger>
                    <DialogContent>
                      <DialogHeader><DialogTitle>Ask {m.name} to mentor you</DialogTitle><DialogDescription>Say what you want to learn.</DialogDescription></DialogHeader>
                      <Textarea value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Hi, I would like guidance on…" aria-label="Message" />
                      <DialogFooter><Button disabled={!msg.trim()} onClick={() => { requestMentor(m.id, msg); setMsg(''); toast('Mentorship request sent'); }}>Send request</Button></DialogFooter>
                    </DialogContent>
                  </Dialog>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="outline"><Video className="size-3.5" /> Book 1:1 Zoom</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Request 1:1 Zoom Session with {m.name}</DialogTitle>
                        <DialogDescription>Schedule an on-demand Zoom session for doubt clearing, code review, or mock interview.</DialogDescription>
                      </DialogHeader>
                      <div className="flex flex-col gap-3">
                        <Input value={zoomSlot} onChange={(e) => setZoomSlot(e.target.value)} placeholder="Preferred day & time (e.g. Sunday 6 PM IST)" aria-label="Preferred Zoom slot" />
                        <Textarea value={zoomTopic} onChange={(e) => setZoomTopic(e.target.value)} placeholder="What topic or doubt do you want to cover on Zoom?" aria-label="Zoom session topic" />
                      </div>
                      <DialogFooter>
                        <Button onClick={() => bookZoomSession(m.id, m.name)}>Confirm 1:1 Zoom Session</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                  <Button size="sm" variant="outline" className="border-emerald-500/40 text-emerald-600 hover:bg-emerald-500/10" asChild>
                    <a
                      href={whatsappLink(`Hi ${m.name}, I found your mentor profile on CareerUp Launchpad! I'm ${me.name} and would love quick guidance on ${m.mentorAreas[0] || 'my career'}.`)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle className="size-3.5" /> WhatsApp
                    </a>
                  </Button>
                  <AddToListButton item={{ refType: 'person', refId: m.id }} label="Add to Mentors list" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
      {mentors.length === 0 && <EmptyState title="No mentors found" />}
      {incoming.length > 0 && (
        <Card><CardHeader><CardTitle>Requests to you</CardTitle></CardHeader><CardContent className="flex flex-col gap-2">{incoming.map((r) => <div key={r.id} className="rounded-lg border p-3 text-sm"><strong>{userById(r.from)?.name}</strong>: {r.message}</div>)}</CardContent></Card>
      )}
    </>
  );
}
