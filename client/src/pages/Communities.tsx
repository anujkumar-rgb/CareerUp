// Communities (FR11), Peer Study Groups (FR23) and Connection Groups (FR39).
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MessageSquare, Plus, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { EmptyState, PageHeader, UserLink } from '@/components/common';
import { useToast } from '@/components/ui/toaster';
import { useStore } from '@/store';
import type { Community, ConnectionGroup } from '@/data/types';

function PostBox({ onPost }: { onPost: (t: string) => void }) {
  const [text, setText] = useState('');
  return (
    <div className="flex flex-col gap-2">
      <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a post…" aria-label="Post text" />
      <Button size="sm" className="w-fit" disabled={!text.trim()} onClick={() => { onPost(text); setText(''); }}>Post</Button>
    </div>
  );
}

function Feed({ posts }: { posts: { id: string; author: string; text: string; createdAt: string }[] }) {
  const { userById } = useStore();
  if (posts.length === 0) return <p className="text-sm text-muted-foreground">No posts yet.</p>;
  return (
    <ul className="flex flex-col gap-3">
      {posts.map((p) => (
        <li key={p.id} className="rounded-lg border p-3 text-sm">
          <div className="flex items-center justify-between"><UserLink user={userById(p.author)} /><span className="text-xs text-muted-foreground">{new Date(p.createdAt).toLocaleDateString()}</span></div>
          <p className="mt-1">{p.text}</p>
        </li>
      ))}
    </ul>
  );
}

function CommunityCard({ c }: { c: Community }) {
  const { me, joinCommunity, leaveCommunity, postInCommunity } = useStore();
  const toast = useToast();
  const joined = Boolean(me && c.members.includes(me.id));
  const count = c.baseMembers + c.members.length;
  return (
    <Card>
      <CardContent className="flex flex-wrap items-center gap-4">
        <span className="flex size-12 items-center justify-center rounded-xl bg-accent text-primary"><Users className="size-6" /></span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{c.name}</p>
          <p className="text-sm text-muted-foreground">{count.toLocaleString()} Members · {c.topic}</p>
          <p className="text-sm">{c.description}</p>
        </div>
        <div className="flex gap-2">
          <Dialog>
            <DialogTrigger asChild><Button size="sm" variant="outline"><MessageSquare /> Open</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>{c.name}</DialogTitle><DialogDescription>{count.toLocaleString()} members</DialogDescription></DialogHeader>
              {joined ? <PostBox onPost={(t) => { const r = postInCommunity(c.id, t); toast(r.ok ? 'Posted' : r.error, r.ok ? 'success' : 'error'); }} /> : <p className="text-sm text-muted-foreground">Join this community to post.</p>}
              <Feed posts={c.posts} />
            </DialogContent>
          </Dialog>
          {joined ? <Button size="sm" variant="secondary" onClick={() => leaveCommunity(c.id)}>Joined ✓</Button> : <Button size="sm" onClick={() => { joinCommunity(c.id); toast(`Joined ${c.name}`); }}>Join</Button>}
        </div>
      </CardContent>
    </Card>
  );
}

function CreateCommunity({ study }: { study?: boolean }) {
  const { createCommunity } = useStore();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [topic, setTopic] = useState('Tech');
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><Plus /> {study ? 'Create study group' : 'Create community'}</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>{study ? 'New peer study group' : 'New community'}</DialogTitle><DialogDescription>{study ? 'Form a group around a role or a hackathon.' : 'Bring like-minded learners together.'}</DialogDescription></DialogHeader>
        <FieldGroup>
          <Field><FieldLabel htmlFor="cn">Name</FieldLabel><Input id="cn" value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field><FieldLabel htmlFor="cd">Description</FieldLabel><Textarea id="cd" value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
          <Field><FieldLabel>Topic</FieldLabel>
            <Select value={topic} onValueChange={setTopic}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{['Tech', 'Data', 'Design', 'Career'].map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select>
          </Field>
        </FieldGroup>
        <DialogFooter><Button disabled={!name.trim()} onClick={() => { createCommunity(name, description, topic, study ? 'study' : undefined); setName(''); setDescription(''); setOpen(false); }}>Create</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function GroupCard({ g }: { g: ConnectionGroup }) {
  const { me, userById, connectionsOf, addGroupMember, postInGroup } = useStore();
  const toast = useToast();
  const [pick, setPick] = useState('');
  const isOwner = me?.id === g.owner;
  const addable = me ? connectionsOf(me.id).filter((id) => !g.members.includes(id)) : [];
  return (
    <Card>
      <CardHeader>
        <CardTitle>{g.name}</CardTitle>
        <CardDescription>{g.description || 'Private group of your connections'} · {g.members.length} members</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-1">{g.members.map((m) => <Badge key={m} variant="secondary">{userById(m)?.name}</Badge>)}</div>
        {isOwner && (
          <div className="flex flex-wrap items-center gap-2">
            <Select value={pick} onValueChange={setPick}>
              <SelectTrigger className="w-56" aria-label="Add a connection"><SelectValue placeholder="Add a connection" /></SelectTrigger>
              <SelectContent>{addable.map((id) => <SelectItem key={id} value={id}>{userById(id)?.name}</SelectItem>)}</SelectContent>
            </Select>
            <Button size="sm" disabled={!pick} onClick={() => { const r = addGroupMember(g.id, pick); toast(r.ok ? 'Member added' : r.error, r.ok ? 'success' : 'error'); setPick(''); }}>Add member</Button>
            {addable.length === 0 && <span className="text-xs text-muted-foreground">Only accepted connections can be added.</span>}
          </div>
        )}
        <PostBox onPost={(t) => { const r = postInGroup(g.id, t); if (!r.ok) toast(r.error, 'error'); }} />
        <Feed posts={g.posts} />
      </CardContent>
    </Card>
  );
}

export default function Communities() {
  const { state, me } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab');
  const activeTab = rawTab === 'study' || rawTab === 'groups' ? rawTab : 'communities';
  const [q, setQ] = useState('');
  const [topic, setTopic] = useState('All');
  const [gName, setGName] = useState('');
  const [gDesc, setGDesc] = useState('');
  const { createGroup } = useStore();
  const comms = state.communities.filter((c) => !c.tag && (topic === 'All' || c.topic === topic) && (!q || c.name.toLowerCase().includes(q.toLowerCase())));
  const study = state.communities.filter((c) => c.tag === 'study');
  const myGroups = state.groups.filter((g) => me && g.members.includes(me.id));
  return (
    <>
      <PageHeader title="Communities" subtitle="Connect with like-minded learners" />
      <Tabs value={activeTab} onValueChange={(v) => setSearchParams(v === 'communities' ? {} : { tab: v }, { replace: true })}>
        <TabsList>
          <TabsTrigger value="communities">Communities</TabsTrigger>
          <TabsTrigger value="study">Study Groups</TabsTrigger>
          <TabsTrigger value="groups">Connection Groups</TabsTrigger>
        </TabsList>
        <TabsContent value="communities" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Input className="max-w-xs" placeholder="Search communities…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search communities" />
            {['All', 'Tech', 'Data', 'Design'].map((t) => <Button key={t} size="sm" className="rounded-full" variant={topic === t ? 'default' : 'outline'} onClick={() => setTopic(t)}>{t}</Button>)}
            <div className="ml-auto"><CreateCommunity /></div>
          </div>
          {comms.map((c) => <CommunityCard key={c.id} c={c} />)}
          {comms.length === 0 && <EmptyState title="No communities found" />}
        </TabsContent>
        <TabsContent value="study" className="flex flex-col gap-3">
          <div className="flex justify-end"><CreateCommunity study /></div>
          {study.map((c) => <CommunityCard key={c.id} c={c} />)}
        </TabsContent>
        <TabsContent value="groups" className="flex flex-col gap-3">
          <Card>
            <CardHeader><CardTitle>Create a connection group</CardTitle><CardDescription>Members can only be added from your accepted connections.</CardDescription></CardHeader>
            <CardContent className="flex flex-wrap items-end gap-3">
              <Field className="w-56"><FieldLabel htmlFor="gn">Group name</FieldLabel><Input id="gn" value={gName} onChange={(e) => setGName(e.target.value)} /></Field>
              <Field className="w-72"><FieldLabel htmlFor="gd">Description</FieldLabel><Input id="gd" value={gDesc} onChange={(e) => setGDesc(e.target.value)} /></Field>
              <Button disabled={!gName.trim()} onClick={() => { createGroup(gName, gDesc); setGName(''); setGDesc(''); }}><Plus /> Create</Button>
            </CardContent>
          </Card>
          {myGroups.map((g) => <GroupCard key={g.id} g={g} />)}
          {myGroups.length === 0 && <EmptyState icon={<Users />} title="You are not in any connection group yet" />}
        </TabsContent>
      </Tabs>
    </>
  );
}
