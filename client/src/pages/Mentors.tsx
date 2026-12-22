// Mentor Match: alumni and seniors list themselves, students send requests (FR22).
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AddToListButton, EmptyState, PageHeader, UserAvatar } from '@/components/common';
import { useToast } from '@/components/ui/toaster';
import { useStore } from '@/store';

export default function Mentors() {
  const { me, state, becomeMentor, requestMentor, userById, canViewProfile } = useStore();
  const toast = useToast();
  const [q, setQ] = useState('');
  const [areas, setAreas] = useState('');
  const [msg, setMsg] = useState('');
  if (!me) return null;
  const mentors = state.users.filter((u) => u.isMentor && u.id !== me.id && canViewProfile(u) && (!q || `${u.name} ${u.college} ${u.mentorAreas.join(' ')}`.toLowerCase().includes(q.toLowerCase())));
  const mine = state.mentorRequests.filter((r) => r.from === me.id);
  const incoming = state.mentorRequests.filter((r) => r.mentorId === me.id);
  return (
    <>
      <PageHeader title="Mentors" subtitle="Learn from alumni and seniors" />
      {!me.isMentor && (
        <Card>
          <CardHeader><CardTitle>Become a mentor</CardTitle><CardDescription>Comma-separated areas you can help with.</CardDescription></CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Input className="max-w-sm" placeholder="React, Interview prep" value={areas} onChange={(e) => setAreas(e.target.value)} aria-label="Mentoring areas" />
            <Button disabled={!areas.trim()} onClick={() => { becomeMentor(areas.split(',').map((a) => a.trim()).filter(Boolean)); toast('You are now listed as a mentor'); }}>List me as a mentor</Button>
          </CardContent>
        </Card>
      )}
      <Input className="max-w-sm" placeholder="Filter by skill or collegeâ€¦" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filter mentors" />
      <div className="grid gap-4 md:grid-cols-2">
        {mentors.map((m) => {
          const sent = mine.some((r) => r.mentorId === m.id);
          return (
            <Card key={m.id}>
              <CardContent className="flex flex-col gap-3">
                <div className="flex items-center gap-3"><UserAvatar user={m} className="size-12" /><div><Link className="font-semibold hover:underline" to={`/profile/${m.id}`}>{m.name}</Link><p className="text-sm text-muted-foreground">{m.headline}</p><p className="text-xs text-muted-foreground">{m.college}</p></div></div>
                <div className="flex flex-wrap gap-1">{m.mentorAreas.map((a) => <Badge key={a} variant="secondary">{a}</Badge>)}</div>
                <div className="flex gap-2">
                  <Dialog>
                    <DialogTrigger asChild><Button size="sm" disabled={sent}>{sent ? 'Request sent' : 'Request mentorship'}</Button></DialogTrigger>
                    <DialogContent>
                      <DialogHeader><DialogTitle>Ask {m.name} to mentor you</DialogTitle><DialogDescription>Say what you want to learn.</DialogDescription></DialogHeader>
                      <Textarea value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Hi, I would like guidance onâ€¦" aria-label="Message" />
                      <DialogFooter><Button disabled={!msg.trim()} onClick={() => { requestMentor(m.id, msg); setMsg(''); toast('Mentorship request sent'); }}>Send request</Button></DialogFooter>
                    </DialogContent>
                  </Dialog>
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
