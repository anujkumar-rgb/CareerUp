// Hackathon Team Finder: "looking for teammates" posts and replies (FR24).
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { EmptyState, PageHeader, UserLink } from '@/components/common';
import { HACKATHONS } from '@/data/catalog';
import { useStore } from '@/store';
import type { TeamPost } from '@/data/types';

function Reply({ post }: { post: TeamPost }) {
  const { replyTeamPost, userById } = useStore();
  const [t, setT] = useState('');
  return (
    <div className="flex flex-col gap-2">
      {post.replies.map((r) => <div key={r.id} className="rounded-lg bg-muted p-2 text-sm"><UserLink user={userById(r.author)} />: {r.text}</div>)}
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); replyTeamPost(post.id, t); setT(''); }}>
        <Input value={t} onChange={(e) => setT(e.target.value)} placeholder="Replyâ€¦" aria-label="Reply" />
        <Button type="submit" size="sm" disabled={!t.trim()}>Reply</Button>
      </form>
    </div>
  );
}

export default function TeamFinder() {
  const { state, addTeamPost, userById } = useStore();
  const [open, setOpen] = useState(false);
  const [hack, setHack] = useState(HACKATHONS.find((h) => h.status !== 'Past')?.id ?? HACKATHONS[0].id);
  const [needs, setNeeds] = useState('');
  const [text, setText] = useState('');
  const [filter, setFilter] = useState('all');
  const posts = state.teamPosts.filter((p) => filter === 'all' || p.hackathonId === filter);
  return (
    <>
      <PageHeader title="Hackathon Team Finder" subtitle="Find teammates for your next hackathon" actions={
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus /> New post</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Looking for teammates</DialogTitle><DialogDescription>Tell people which hackathon and what skills you need.</DialogDescription></DialogHeader>
            <FieldGroup>
              <Field><FieldLabel>Hackathon</FieldLabel><Select value={hack} onValueChange={setHack}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{HACKATHONS.filter((h) => h.status !== 'Past').map((h) => <SelectItem key={h.id} value={h.id}>{h.title}</SelectItem>)}</SelectContent></Select></Field>
              <Field><FieldLabel htmlFor="tn">Skills needed (comma separated)</FieldLabel><Input id="tn" value={needs} onChange={(e) => setNeeds(e.target.value)} /></Field>
              <Field><FieldLabel htmlFor="tt">Your idea</FieldLabel><Textarea id="tt" value={text} onChange={(e) => setText(e.target.value)} /></Field>
            </FieldGroup>
            <DialogFooter><Button disabled={!text.trim()} onClick={() => { addTeamPost(hack, needs.split(',').map((s) => s.trim()).filter(Boolean), text.trim()); setText(''); setNeeds(''); setOpen(false); }}>Post</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      } />
      <Select value={filter} onValueChange={setFilter}>
        <SelectTrigger className="max-w-xs" aria-label="Filter by hackathon"><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem value="all">All hackathons</SelectItem>{HACKATHONS.map((h) => <SelectItem key={h.id} value={h.id}>{h.title}</SelectItem>)}</SelectContent>
      </Select>
      <div className="flex flex-col gap-3">
        {posts.map((p) => (
          <Card key={p.id}>
            <CardContent className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2"><UserLink user={userById(p.author)} /><Badge variant="outline">{HACKATHONS.find((h) => h.id === p.hackathonId)?.title}</Badge></div>
              <p>{p.text}</p>
              <div className="flex flex-wrap gap-1">{p.needs.map((n) => <Badge key={n} variant="secondary">Needs {n}</Badge>)}</div>
              <Reply post={p} />
            </CardContent>
          </Card>
        ))}
        {posts.length === 0 && <EmptyState title="No team posts yet" />}
      </div>
    </>
  );
}
