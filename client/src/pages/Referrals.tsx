// Alumni referral requests (FR37) and Post an Opportunity (FR42, stretch).
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { EmptyState, PageHeader } from '@/components/common';
import { INTERNSHIP_CATEGORIES, JOB_CATEGORIES } from '@/data/catalog';
import { useToast } from '@/components/ui/toaster';
import { useStore } from '@/store';

export default function Referrals() {
  const { me, state, allJobs, allInternships, userById, respondReferral, postOpportunity } = useStore();
  const toast = useToast();
  const [f, setF] = useState({ title: '', company: '', kind: 'job' as 'job' | 'internship', location: '', deadline: '', skills: '', category: JOB_CATEGORIES[0] });
  if (!me) return null;
  const sent = state.referrals.filter((r) => r.from === me.id);
  const incoming = state.referrals.filter((r) => r.alumnusId === me.id);
  const title = (id: string) => [...allJobs, ...allInternships].find((x) => x.id === id)?.title ?? 'Listing';
  const cats = f.kind === 'job' ? JOB_CATEGORIES : INTERNSHIP_CATEGORIES;
  const canPost = me.isAlumnus;
  return (
    <>
      <PageHeader title="Referrals & Posting" subtitle="Ask alumni for referrals, or post opportunities if you are an alumnus or senior" />
      <Tabs defaultValue="mine">
        <TabsList><TabsTrigger value="mine">My requests</TabsTrigger><TabsTrigger value="incoming">Requests to me</TabsTrigger><TabsTrigger value="post">Post an opportunity</TabsTrigger></TabsList>
        <TabsContent value="mine" className="flex flex-col gap-3">
          {sent.length === 0 && <EmptyState title="No referral requests yet" hint="Open any job and choose â€œAsk an alumnus for a referralâ€." action={<Button asChild><Link to="/jobs">Browse jobs</Link></Button>} />}
          {sent.map((r) => <Card key={r.id}><CardContent className="flex items-center gap-3"><div className="flex-1"><p className="font-medium">{title(r.jobId)}</p><p className="text-sm text-muted-foreground">Asked {userById(r.alumnusId)?.name}</p></div><Badge variant={r.status === 'Accepted' ? 'success' : r.status === 'Declined' ? 'destructive' : 'secondary'}>{r.status}</Badge></CardContent></Card>)}
        </TabsContent>
        <TabsContent value="incoming" className="flex flex-col gap-3">
          {incoming.length === 0 && <EmptyState title="No requests to you" />}
          {incoming.map((r) => (
            <Card key={r.id}><CardContent className="flex flex-wrap items-center gap-3">
              <div className="flex-1"><p className="font-medium">{userById(r.from)?.name} asked for a referral to {title(r.jobId)}</p><p className="text-sm text-muted-foreground">{r.note}</p></div>
              {r.status === 'Requested' ? <><Button size="sm" onClick={() => respondReferral(r.id, 'Accepted')}>Accept</Button><Button size="sm" variant="outline" onClick={() => respondReferral(r.id, 'Declined')}>Decline</Button></> : <Badge variant="secondary">{r.status}</Badge>}
            </CardContent></Card>
          ))}
        </TabsContent>
        <TabsContent value="post">
          {!canPost ? (
            <Alert><AlertTitle>Alumni and seniors only</AlertTitle><AlertDescription>Turn on â€œI am an alumnus or seniorâ€ in <Link className="text-primary underline" to="/settings">Settings</Link> to post jobs and internships for your college.</AlertDescription></Alert>
          ) : (
            <Card>
              <CardHeader><CardTitle>Post an opportunity</CardTitle><CardDescription>Appears in Jobs / Internships and Campus Mode. Saved-search alerts fire for matching users.</CardDescription></CardHeader>
              <CardContent>
                <FieldGroup className="max-w-xl">
                  <Field><FieldLabel>Type</FieldLabel><Select value={f.kind} onValueChange={(v) => setF({ ...f, kind: v as 'job' | 'internship', category: (v === 'job' ? JOB_CATEGORIES : INTERNSHIP_CATEGORIES)[0] })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="job">Job</SelectItem><SelectItem value="internship">Internship</SelectItem></SelectContent></Select></Field>
                  <Field><FieldLabel htmlFor="po-t">Title</FieldLabel><Input id="po-t" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
                  <Field><FieldLabel htmlFor="po-c">Company</FieldLabel><Input id="po-c" value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} /></Field>
                  <Field><FieldLabel>Category</FieldLabel><Select value={f.category} onValueChange={(category) => setF({ ...f, category })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{cats.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></Field>
                  <Field><FieldLabel htmlFor="po-l">Location</FieldLabel><Input id="po-l" value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} /></Field>
                  <Field><FieldLabel htmlFor="po-s">Skills (comma separated)</FieldLabel><Input id="po-s" value={f.skills} onChange={(e) => setF({ ...f, skills: e.target.value })} /></Field>
                  <Field><FieldLabel htmlFor="po-d">Application deadline</FieldLabel><Input id="po-d" type="date" value={f.deadline} onChange={(e) => setF({ ...f, deadline: e.target.value })} /></Field>
                  <Button disabled={!f.title.trim() || !f.company.trim() || !f.deadline} onClick={() => { postOpportunity({ title: f.title.trim(), company: f.company.trim(), kind: f.kind, location: f.location.trim() || 'Remote', deadline: f.deadline, skills: f.skills.split(',').map((s) => s.trim()).filter(Boolean), category: f.category }); toast('Opportunity posted'); setF({ ...f, title: '', company: '', skills: '' }); }}>Post opportunity</Button>
                </FieldGroup>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </>
  );
}
