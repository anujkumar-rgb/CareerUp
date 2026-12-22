// Job / internship details with tabs, similar listings, resume-to-job match, insider playbooks, report and referral (FR6, FR31, FR32, FR37).
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookMarked, Flag, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AddToListButton, CompanyLogo, EmptyState, SaveButton, VerifiedBadge } from '@/components/common';
import { ApplyButton, MatchBadge, OutLink } from '@/components/listings';
import { useToast } from '@/components/ui/toaster';
import { keywordMatch } from '@/lib/rules';
import { useStore } from '@/store';

export default function JobDetails({ type }: { type: 'job' | 'internship' }) {
  const { id } = useParams();
  const { allJobs, allInternships, me, state, reportListing, requestReferral } = useStore();
  const toast = useToast();
  const [reason, setReason] = useState('');
  const [alumnus, setAlumnus] = useState('');
  const [note, setNote] = useState('');

  const pool = type === 'job' ? allJobs : allInternships;
  const item = pool.find((x) => x.id === id);
  if (!item) {
    return <EmptyState title="Listing not found" action={<Button asChild><Link to={type === 'job' ? '/jobs' : '/internships'}>Back</Link></Button>} />;
  }
  const similar = pool.filter((x) => x.id !== item.id && x.category === item.category).slice(0, 3);
  const km = keywordMatch(me?.skills ?? [], item.skills);
  const alumni = state.users.filter((u) => u.isAlumnus && u.college === me?.college && u.id !== me?.id);
  const companyPlaybooks = state.playbooks.filter((p) => p.company.toLowerCase() === item.company.toLowerCase());
  const base = type === 'job' ? '/jobs' : '/internships';

  return (
    <>
      <Button variant="ghost" className="w-fit" asChild><Link to={base}><ArrowLeft /> Back to {type === 'job' ? 'Jobs' : 'Internships'}</Link></Button>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-4">
          <Card>
            <CardContent className="flex flex-wrap items-center gap-4">
              <CompanyLogo name={item.company} className="size-16" />
              <div className="min-w-0 flex-1">
                <h1 className="text-2xl font-bold">{item.title}</h1>
                <p className="text-muted-foreground">{item.company} Â· <MapPin className="inline size-3" /> {item.location}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {'type' in item ? <Badge variant="secondary">{item.type}</Badge> : <Badge variant="secondary">{item.duration}</Badge>}
                  {'stipend' in item && <Badge variant="outline">Stipend {item.stipend}</Badge>}
                  {'salary' in item && item.salary && <Badge variant="outline">{item.salary}</Badge>}
                  {item.remote && <Badge variant="outline">Remote</Badge>}
                  {item.verified ? <VerifiedBadge /> : <span className="text-xs text-muted-foreground">Not yet verified</span>}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <ApplyButton id={item.id} type={type} size="default" />
                <SaveButton id={item.id} type={type} size="default" />
                <AddToListButton item={{ refType: type, refId: item.id }} size="default" />
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="about">
            <TabsList>
              <TabsTrigger value="about">About</TabsTrigger>
              <TabsTrigger value="requirements">Requirements</TabsTrigger>
              <TabsTrigger value="benefits">Benefits</TabsTrigger>
            </TabsList>
            <TabsContent value="about">
              <Card><CardHeader><CardTitle>About the Role</CardTitle></CardHeader><CardContent className="flex flex-col gap-3">
                <p>{item.about}</p>
                <div className="flex flex-wrap gap-2">{item.skills.map((s) => <Badge key={s} variant="secondary">{s}</Badge>)}</div>
                <OutLink href={item.url} label="Open company page" />
              </CardContent></Card>
            </TabsContent>
            <TabsContent value="requirements">
              <Card><CardContent><ul className="list-disc space-y-1 pl-5">{item.requirements.map((r) => <li key={r}>{r}</li>)}</ul></CardContent></Card>
            </TabsContent>
            <TabsContent value="benefits">
              <Card><CardContent><ul className="list-disc space-y-1 pl-5">{item.benefits.map((r) => <li key={r}>{r}</li>)}</ul></CardContent></Card>
            </TabsContent>
          </Tabs>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">Resume-to-Job Match <MatchBadge percent={km.percent} /></CardTitle>
              <CardDescription>Rule-based: matched keywords Ã· job keywords. Your profile skills are compared with this listing.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Progress value={km.percent} aria-label="Match percentage" />
              <div className="flex flex-wrap gap-2">
                {km.matched.map((s) => <Badge key={s} variant="success">{s}</Badge>)}
                {km.missing.map((s) => <Badge key={s} variant="destructive">Missing: {s}</Badge>)}
              </div>
            </CardContent>
          </Card>

          {companyPlaybooks.length > 0 && (
            <Card className="border-primary/30 bg-secondary/35">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-base"><BookMarked className="size-4 text-primary" /> Insider Placement Playbooks for {item.company}</CardTitle>
                    <CardDescription>{companyPlaybooks.length} real interview experience{companyPlaybooks.length === 1 ? '' : 's'} shared by students & alumni</CardDescription>
                  </div>
                  <Button size="sm" variant="outline" asChild><Link to={`/playbooks?company=${encodeURIComponent(item.company)}`}>Open full playbook</Link></Button>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {companyPlaybooks.map((pb) => (
                  <div key={pb.id} className="rounded-lg border bg-card p-3 text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{pb.role}</span>
                      <Badge variant="outline">{pb.difficulty}</Badge>
                      <Badge variant="secondary">{pb.outcome}</Badge>
                    </div>
                    {pb.rounds.length > 0 && <p className="mt-1 text-xs text-muted-foreground">Rounds: {pb.rounds.join(' â†’ ')}</p>}
                    <p className="mt-1.5 text-xs">{pb.tips}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <div className="flex flex-wrap gap-2">
            <Dialog>
              <DialogTrigger asChild><Button variant="outline" size="sm"><Flag /> Report listing</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Report this listing</DialogTitle><DialogDescription>Tell us what looks suspicious. An admin will review it.</DialogDescription></DialogHeader>
                <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason" aria-label="Reason" />
                <DialogFooter><Button disabled={!reason.trim()} onClick={() => { reportListing(item.id, reason); setReason(''); toast('Report submitted for admin review.'); }}>Submit report</Button></DialogFooter>
              </DialogContent>
            </Dialog>
            <Dialog>
              <DialogTrigger asChild><Button variant="outline" size="sm">Ask an alumnus for a referral</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Alumni referral request</DialogTitle><DialogDescription>Alumni from your college can refer you to this listing.</DialogDescription></DialogHeader>
                {alumni.length === 0 ? <p className="text-sm text-muted-foreground">No alumni from your college yet.</p> : (
                  <>
                    <Select value={alumnus} onValueChange={setAlumnus}>
                      <SelectTrigger aria-label="Alumnus"><SelectValue placeholder="Choose an alumnus" /></SelectTrigger>
                      <SelectContent>{alumni.map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}</SelectContent>
                    </Select>
                    <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a short note" aria-label="Note" />
                    <DialogFooter><Button disabled={!alumnus} onClick={() => { requestReferral(alumnus, item.id, note); toast('Referral request sent.'); }}>Send request</Button></DialogFooter>
                  </>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <aside className="flex flex-col gap-3">
          <h2 className="font-semibold">Similar {type === 'job' ? 'Jobs' : 'Internships'}</h2>
          {similar.length === 0 && <p className="text-sm text-muted-foreground">No similar listings yet.</p>}
          {similar.map((s) => (
            <Card key={s.id}>
              <CardContent className="flex items-center gap-3">
                <CompanyLogo name={s.company} className="size-10" />
                <div className="min-w-0 flex-1">
                  <Link to={`${base}/${s.id}`} className="block truncate text-sm font-medium hover:underline">{s.title}</Link>
                  <p className="text-xs text-muted-foreground">{s.company}</p>
                </div>
                <ApplyButton id={s.id} type={type} />
              </CardContent>
            </Card>
          ))}
        </aside>
      </div>
    </>
  );
}
