// Placement Playbooks: crowd-sourced company interview guides (rounds, exact questions, tips, helpful votes).
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookMarked, Plus, ThumbsUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { CompanyLogo, EmptyState, PageHeader, UserLink } from '@/components/common';
import { useToast } from '@/components/ui/toaster';
import { useStore } from '@/store';
import type { Playbook } from '@/data/types';

function SharePlaybookDialog() {
  const { createPlaybook } = useStore();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({
    company: '',
    role: '',
    kind: 'Internship' as Playbook['kind'],
    difficulty: 'Medium' as Playbook['difficulty'],
    outcome: 'Selected' as Playbook['outcome'],
    rounds: '',
    questionsAsked: '',
    tips: '',
  });
  const submit = () => {
    const r = createPlaybook({
      company: f.company.trim(),
      role: f.role.trim(),
      kind: f.kind,
      difficulty: f.difficulty,
      outcome: f.outcome,
      rounds: f.rounds.split('\n').map((s) => s.trim()).filter(Boolean),
      questionsAsked: f.questionsAsked.split('\n').map((s) => s.trim()).filter(Boolean),
      tips: f.tips.trim(),
    });
    if (r.ok) {
      toast('Playbook published! +10 XP earned');
      setF({ company: '', role: '', kind: 'Internship', difficulty: 'Medium', outcome: 'Selected', rounds: '', questionsAsked: '', tips: '' });
      setOpen(false);
    } else {
      toast(r.error, 'error');
    }
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><Plus /> Share Interview Playbook</Button></DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Share a Placement Playbook</DialogTitle>
          <DialogDescription>Help juniors crack the exact rounds you faced. Earn +10 XP.</DialogDescription>
        </DialogHeader>
        <FieldGroup>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field><FieldLabel htmlFor="pb-co">Company</FieldLabel><Input id="pb-co" placeholder="e.g. Razorpay" value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} /></Field>
            <Field><FieldLabel htmlFor="pb-ro">Role</FieldLabel><Input id="pb-ro" placeholder="e.g. Backend Intern" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })} /></Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field>
              <FieldLabel>Type</FieldLabel>
              <Select value={f.kind} onValueChange={(v) => setF({ ...f, kind: v as Playbook['kind'] })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="Internship">Internship</SelectItem><SelectItem value="Full-Time">Full-Time</SelectItem></SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel>Difficulty</FieldLabel>
              <Select value={f.difficulty} onValueChange={(v) => setF({ ...f, difficulty: v as Playbook['difficulty'] })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="Easy">Easy</SelectItem><SelectItem value="Medium">Medium</SelectItem><SelectItem value="Hard">Hard</SelectItem></SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel>Outcome</FieldLabel>
              <Select value={f.outcome} onValueChange={(v) => setF({ ...f, outcome: v as Playbook['outcome'] })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="Selected">Selected</SelectItem><SelectItem value="Shortlisted">Shortlisted</SelectItem><SelectItem value="Waitlisted">Waitlisted</SelectItem></SelectContent>
              </Select>
            </Field>
          </div>
          <Field><FieldLabel htmlFor="pb-rnd">Rounds (one per line)</FieldLabel><Textarea id="pb-rnd" rows={3} placeholder={'Online Assessment\nTechnical Round 1\nHiring Manager'} value={f.rounds} onChange={(e) => setF({ ...f, rounds: e.target.value })} /></Field>
          <Field><FieldLabel htmlFor="pb-q">Questions asked (one per line)</FieldLabel><Textarea id="pb-q" rows={3} placeholder={'Design a rate limiter\nExplain MongoDB indexes'} value={f.questionsAsked} onChange={(e) => setF({ ...f, questionsAsked: e.target.value })} /></Field>
          <Field><FieldLabel htmlFor="pb-tip">Preparation tips</FieldLabel><Textarea id="pb-tip" rows={3} placeholder="What made the biggest difference?" value={f.tips} onChange={(e) => setF({ ...f, tips: e.target.value })} /></Field>
        </FieldGroup>
        <DialogFooter><Button disabled={!f.company.trim() || !f.role.trim() || !f.tips.trim()} onClick={submit}>Publish Playbook</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function Playbooks() {
  const [params] = useSearchParams();
  const { me, state, userById, togglePlaybookHelpful } = useStore();
  const [q, setQ] = useState(params.get('company') ?? '');
  const [kind, setKind] = useState('All');
  const [diff, setDiff] = useState('All');
  const [myCollegeOnly, setMyCollegeOnly] = useState(false);

  useEffect(() => {
    const co = params.get('company');
    if (co !== null) setQ(co);
  }, [params]);

  const list = useMemo(
    () => state.playbooks.filter((p) => {
      const hay = `${p.company} ${p.role} ${p.college} ${p.questionsAsked.join(' ')} ${p.tips}`.toLowerCase();
      if (q && !hay.includes(q.toLowerCase())) return false;
      if (kind !== 'All' && p.kind !== kind) return false;
      if (diff !== 'All' && p.difficulty !== diff) return false;
      if (myCollegeOnly && p.college !== me?.college) return false;
      return true;
    }).sort((a, b) => b.helpful.length - a.helpful.length),
    [state.playbooks, q, kind, diff, myCollegeOnly, me?.college],
  );

  return (
    <>
      <PageHeader
        title="Placement Playbooks"
        subtitle="Real company interview rounds, exact questions asked & insider tips from seniors"
        actions={<SharePlaybookDialog />}
      />

      <div className="grid gap-3 md:grid-cols-[1fr_160px_160px_auto]">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search company, role or questionâ€¦" aria-label="Search playbooks" />
        <Select value={kind} onValueChange={setKind}>
          <SelectTrigger aria-label="Role type"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="All">All types</SelectItem><SelectItem value="Internship">Internship</SelectItem><SelectItem value="Full-Time">Full-Time</SelectItem></SelectContent>
        </Select>
        <Select value={diff} onValueChange={setDiff}>
          <SelectTrigger aria-label="Difficulty"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="All">All difficulty</SelectItem><SelectItem value="Easy">Easy</SelectItem><SelectItem value="Medium">Medium</SelectItem><SelectItem value="Hard">Hard</SelectItem></SelectContent>
        </Select>
        <Button variant={myCollegeOnly ? 'default' : 'outline'} onClick={() => setMyCollegeOnly((v) => !v)}>My College</Button>
      </div>

      {list.length === 0 ? (
        <EmptyState icon={<BookMarked className="size-8" />} title="No playbooks match" hint="Try another company or publish the first guide!" />
      ) : (
        <div className="flex flex-col gap-4">
          {list.map((pb) => {
            const author = userById(pb.author);
            const liked = Boolean(me && pb.helpful.includes(me.id));
            return (
              <Card key={pb.id} className="transition hover:shadow-md">
                <CardContent className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <CompanyLogo name={pb.company} className="size-12" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-bold">{pb.company} Â· {pb.role}</h2>
                        <Badge variant="secondary">{pb.kind}</Badge>
                        <Badge variant={pb.difficulty === 'Hard' ? 'destructive' : pb.difficulty === 'Medium' ? 'warning' : 'success'}>{pb.difficulty}</Badge>
                        <Badge variant="outline">{pb.outcome}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">Shared by <UserLink user={author} /> Â· {pb.college}</p>
                    </div>
                    <Button size="sm" variant={liked ? 'default' : 'outline'} onClick={() => togglePlaybookHelpful(pb.id)} aria-pressed={liked}>
                      <ThumbsUp className="size-3.5" /> Helpful ({pb.helpful.length})
                    </Button>
                  </div>

                  {pb.rounds.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      {pb.rounds.map((round, i) => (
                        <div key={round + i} className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-lg border bg-secondary/70 px-2.5 py-1 text-xs font-medium">
                            <span className="flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">{i + 1}</span>
                            {round}
                          </span>
                          {i < pb.rounds.length - 1 && <span className="text-muted-foreground">â†’</span>}
                        </div>
                      ))}
                    </div>
                  )}

                  {pb.questionsAsked.length > 0 && (
                    <div className="rounded-lg bg-muted/50 p-3">
                      <p className="mb-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Questions Asked</p>
                      <ul className="list-disc space-y-1 pl-5 text-sm">
                        {pb.questionsAsked.map((qn, idx) => <li key={idx}>{qn}</li>)}
                      </ul>
                    </div>
                  )}

                  <p className="text-sm"><strong className="text-primary">Insider Tip:</strong> {pb.tips}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
