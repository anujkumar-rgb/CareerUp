// Connections: requests, connections and discovery (FR13).
import { Link } from 'react-router-dom';
import { ArrowRight, Check, UserPlus, Users, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AddToListButton, EmptyState, PageHeader, UserAvatar } from '@/components/common';
import { useToast } from '@/components/ui/toaster';
import { useStore } from '@/store';

export default function Network() {
  const { me, state, pendingIncoming, userById, connectionsOf, respondToRequest, sendRequest, connectionBetween } = useStore();
  const toast = useToast();
  if (!me) return null;
  const mine = connectionsOf(me.id);
  const myGroups = state.groups.filter((g) => g.members.includes(me.id));
  const discover = state.users.filter((u) => u.id !== me.id && !connectionBetween(me.id, u.id));
  const sent = state.connections.filter((c) => c.from === me.id && c.status === 'pending');

  const person = (id: string, actions: React.ReactNode) => {
    const u = userById(id);
    return (
      <Card key={id}><CardContent className="flex flex-wrap items-center gap-3">
        <UserAvatar user={u} className="size-12" />
        <div className="min-w-0 flex-1">
          <Link to={`/profile/${id}`} className="font-medium hover:underline">{u?.name}</Link>
          <p className="truncate text-sm text-muted-foreground">{u?.headline || u?.college}</p>
          <p className="text-xs text-muted-foreground">{u?.college}</p>
        </div>
        {actions}
      </CardContent></Card>
    );
  };

  return (
    <>
      <PageHeader
        title="My Network"
        subtitle="Grow your professional circle and collaborate in private connection groups"
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link to="/communities?tab=groups">
              <Users className="size-4 text-primary" /> Connection Groups ({myGroups.length})
            </Link>
          </Button>
        }
      />
      <Tabs defaultValue={pendingIncoming.length ? 'requests' : 'connections'}>
        <TabsList>
          <TabsTrigger value="requests">Requests {pendingIncoming.length > 0 && <Badge className="ml-1">{pendingIncoming.length}</Badge>}</TabsTrigger>
          <TabsTrigger value="connections">Connections ({mine.length})</TabsTrigger>
          <TabsTrigger value="discover">Discover</TabsTrigger>
        </TabsList>
        <TabsContent value="requests" className="flex flex-col gap-3">
          {pendingIncoming.length === 0 && <EmptyState title="No pending requests" />}
          {pendingIncoming.map((c) => person(c.from, (
            <div className="flex gap-2">
              <Button size="sm" onClick={() => { respondToRequest(c.id, true); toast('Connection accepted'); }}><Check /> Accept</Button>
              <Button size="sm" variant="outline" onClick={() => { respondToRequest(c.id, false); toast('Request rejected'); }}><X /> Reject</Button>
            </div>
          )))}
          {sent.length > 0 && <h2 className="mt-2 text-sm font-semibold text-muted-foreground">Sent requests</h2>}
          {sent.map((c) => person(c.to, <Badge variant="secondary">Pending</Badge>))}
        </TabsContent>
        <TabsContent value="connections" className="flex flex-col gap-3">
          <Card className="border-primary/25 bg-primary/5">
            <CardContent className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <Users className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold">Private Connection Groups ({myGroups.length})</p>
                  <p className="text-xs text-muted-foreground">Create focused project, placement, or study groups exclusively with your accepted connections.</p>
                </div>
              </div>
              <Button size="sm" asChild>
                <Link to="/communities?tab=groups">Manage Connection Groups <ArrowRight className="size-3.5" /></Link>
              </Button>
            </CardContent>
          </Card>
          {mine.length === 0 && <EmptyState title="No connections yet" />}
          {mine.map((id) => person(id, <div className="flex gap-2"><AddToListButton item={{ refType: 'person', refId: id }} /><Button size="sm" variant="outline" asChild><Link to={`/messages?to=${id}`}>Message</Link></Button></div>))}
        </TabsContent>
        <TabsContent value="discover" className="flex flex-col gap-3">
          {discover.length === 0 && <EmptyState title="You are connected with everyone here" />}
          {discover.map((u) => person(u.id, <Button size="sm" onClick={() => { const r = sendRequest(u.id); toast(r.ok ? 'Request sent' : r.error, r.ok ? 'success' : 'error'); }}><UserPlus /> Connect</Button>))}
        </TabsContent>
      </Tabs>
    </>
  );
}
