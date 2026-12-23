// Ship Launchpad: Student proof-of-work project showcase with Rocket Boosts & structured peer reviews.
import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Code2, ExternalLink as ExtIcon, MessageSquare, Plus, Rocket, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { EmptyState, PageHeader, UserAvatar, UserLink } from '@/components/common';
import { useToast } from '@/components/ui/toaster';
import { safeExternalUrl } from '@/lib/sanitize';
import { useStore } from '@/store';
import type { Launch, LaunchCategory, LaunchCommentKind, LaunchLookingFor } from '@/data/types';

const CATEGORIES: LaunchCategory[] = ['Full Stack', 'AI & ML', 'DevTools', 'Design & UI', 'Cloud & DevOps', 'Open Source'];
const LOOKING_OPTIONS: LaunchLookingFor[] = ['Feedback', 'Collaborators', 'Code Review', 'Internship Referral'];
const COMMENT_KINDS: LaunchCommentKind[] = ['Praise', 'Suggestion', 'Question'];

function LaunchDialog() {
  const { me, state, createLaunch } = useStore();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const myProjects = state.projects.filter((p) => p.userId === me?.id);
  const [f, setF] = useState({
    title: '',
    tagline: '',
    category: 'Full Stack' as LaunchCategory,
    techStack: '',
    liveUrl: '',
    repoUrl: '',
    lookingFor: 'Feedback' as LaunchLookingFor,
    buildLog: '',
  });

  const prefill = (projectId: string) => {
    const p = myProjects.find((x) => x.id === projectId);
    if (!p) return;
    setF({
      ...f,
      title: p.title,
      tagline: p.summary.slice(0, 120),
      techStack: p.stack.join(', '),
      liveUrl: p.demo,
      repoUrl: p.github,
      buildLog: p.summary,
    });
  };

  const submit = () => {
    const r = createLaunch({
      title: f.title.trim(),
      tagline: f.tagline.trim(),
      category: f.category,
      techStack: f.techStack.split(',').map((s) => s.trim()).filter(Boolean),
      liveUrl: f.liveUrl.trim(),
      repoUrl: f.repoUrl.trim(),
      lookingFor: f.lookingFor,
      buildLog: f.buildLog.trim(),
    });
    if (r.ok) {
      toast('Shipped to Launchpad! +12 XP earned');
      setF({ title: '', tagline: '', category: 'Full Stack', techStack: '', liveUrl: '', repoUrl: '', lookingFor: 'Feedback', buildLog: '' });
      setOpen(false);
    } else {
      toast(r.error, 'error');
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><Plus /> Ship a Build</Button></DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Ship to CareerUp Launchpad</DialogTitle>
          <DialogDescription>Share what you built, what you learned, and what feedback you want. Earn +12 XP.</DialogDescription>
        </DialogHeader>
        <FieldGroup>
          {myProjects.length > 0 && (
            <Field>
              <FieldLabel>Quick-fill from your profile projects</FieldLabel>
              <Select onValueChange={prefill}>
                <SelectTrigger aria-label="Prefill from profile project"><SelectValue placeholder="Choose an existing project (optional)" /></SelectTrigger>
                <SelectContent>
                  {myProjects.map((p) => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
          )}
          <Field><FieldLabel htmlFor="l-title">Build title</FieldLabel><Input id="l-title" placeholder="e.g. StudySync Notes API" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
          <Field><FieldLabel htmlFor="l-tag">One-line tagline</FieldLabel><Input id="l-tag" placeholder="What problem does it solve in one sentence?" value={f.tagline} onChange={(e) => setF({ ...f, tagline: e.target.value })} /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field>
              <FieldLabel>Category</FieldLabel>
              <Select value={f.category} onValueChange={(v) => setF({ ...f, category: v as LaunchCategory })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel>Looking for</FieldLabel>
              <Select value={f.lookingFor} onValueChange={(v) => setF({ ...f, lookingFor: v as LaunchLookingFor })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{LOOKING_OPTIONS.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
          </div>
          <Field><FieldLabel htmlFor="l-stack">Tech stack (comma separated)</FieldLabel><Input id="l-stack" placeholder="React, Node.js, MongoDB" value={f.techStack} onChange={(e) => setF({ ...f, techStack: e.target.value })} /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field><FieldLabel htmlFor="l-live">Live URL (optional)</FieldLabel><Input id="l-live" placeholder="https://…" value={f.liveUrl} onChange={(e) => setF({ ...f, liveUrl: e.target.value })} /></Field>
            <Field><FieldLabel htmlFor="l-repo">GitHub repo (optional)</FieldLabel><Input id="l-repo" placeholder="https://github.com/…" value={f.repoUrl} onChange={(e) => setF({ ...f, repoUrl: e.target.value })} /></Field>
          </div>
          <Field><FieldLabel htmlFor="l-log">Build log</FieldLabel><Textarea id="l-log" rows={4} placeholder="Share key architecture choices, trade-offs, or what broke along the way…" value={f.buildLog} onChange={(e) => setF({ ...f, buildLog: e.target.value })} /></Field>
        </FieldGroup>
        <DialogFooter>
          <Button disabled={!f.title.trim() || !f.tagline.trim() || !f.buildLog.trim()} onClick={submit}><Rocket /> Launch Now</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ReviewDialog({ launch }: { launch: Launch }) {
  const { userById, commentOnLaunch } = useStore();
  const toast = useToast();
  const [kind, setKind] = useState<LaunchCommentKind>('Praise');
  const [text, setText] = useState('');

  const submit = () => {
    const r = commentOnLaunch(launch.id, kind, text);
    if (r.ok) {
      setText('');
      toast('Peer review posted');
    } else {
      toast(r.error, 'error');
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline"><MessageSquare /> Review ({launch.comments.length})</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{launch.title}</DialogTitle>
          <DialogDescription>{launch.tagline}</DialogDescription>
        </DialogHeader>
        <div className="rounded-lg bg-muted/60 p-3 text-sm">{launch.buildLog}</div>
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-1.5">
            {COMMENT_KINDS.map((k) => (
              <Button key={k} type="button" size="sm" variant={kind === k ? 'default' : 'outline'} className="rounded-full" onClick={() => setKind(k)}>{k}</Button>
            ))}
          </div>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={`Leave constructive ${kind.toLowerCase()}…`} aria-label="Review feedback" />
          <Button size="sm" className="w-fit" disabled={!text.trim()} onClick={submit}>Post {kind}</Button>
        </div>
        <div className="flex flex-col gap-2.5 pt-2">
          {launch.comments.length === 0 && <p className="text-sm text-muted-foreground">No reviews yet. Be the first to give feedback!</p>}
          {launch.comments.map((c) => {
            const reviewer = userById(c.author);
            return (
              <div key={c.id} className="rounded-lg border p-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <UserLink user={reviewer} />
                    <Badge variant={c.kind === 'Praise' ? 'success' : c.kind === 'Suggestion' ? 'warning' : 'secondary'}>{c.kind}</Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">{new Date(c.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="mt-1.5">{c.text}</p>
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Launchpad() {
  const { me, state, userById, toggleLaunchUpvote, deleteLaunch } = useStore();
  const toast = useToast();
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('All');
  const [scope, setScope] = useState('all');
  const [sort, setSort] = useState('trending');

  const items = useMemo(() => {
    const filtered = state.launches.filter((l) => {
      const author = userById(l.author);
      const hay = `${l.title} ${l.tagline} ${l.buildLog} ${l.techStack.join(' ')} ${author?.name ?? ''}`.toLowerCase();
      if (q && !hay.includes(q.toLowerCase())) return false;
      if (category !== 'All' && l.category !== category) return false;
      if (scope === 'college' && author?.college !== me?.college) return false;
      if (scope === 'collab' && l.lookingFor !== 'Collaborators') return false;
      return true;
    });
    return sort === 'trending'
      ? [...filtered].sort((a, b) => b.upvotes.length - a.upvotes.length)
      : [...filtered].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [state.launches, q, category, scope, sort, me?.college, userById]);

  return (
    <>
      <PageHeader
        title="Ship Launchpad"
        subtitle="Showcase real builds, read build logs, boost great work & get structured peer reviews"
        actions={<LaunchDialog />}
      />

      <div className="grid gap-3 md:grid-cols-[1fr_180px_180px]">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search builds, stacks, or makers…" aria-label="Search launches" />
        <Select value={scope} onValueChange={setScope}>
          <SelectTrigger aria-label="Scope filter"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Campuses</SelectItem>
            <SelectItem value="college">My College Only</SelectItem>
            <SelectItem value="collab">Seeking Collaborators</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger aria-label="Sort launches"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="trending">Trending (Boosts)</SelectItem>
            <SelectItem value="newest">Newest First</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-wrap gap-2">
        {['All', ...CATEGORIES].map((c) => (
          <Button key={c} size="sm" className="rounded-full" variant={category === c ? 'default' : 'outline'} onClick={() => setCategory(c)}>{c}</Button>
        ))}
      </div>

      {items.length === 0 ? (
        <EmptyState icon={<Rocket className="size-8" />} title="No builds match your filters" hint="Try clearing a filter or ship the first build in this category!" />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {items.map((ship) => {
            const author = userById(ship.author);
            const boosted = Boolean(me && ship.upvotes.includes(me.id));
            const isOwner = me?.id === ship.author;
            return (
              <Card key={ship.id} className="flex flex-col transition hover:shadow-md">
                <CardContent className="flex h-full flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <UserAvatar user={author} className="size-10" />
                      <div>
                        <p className="text-sm font-semibold"><UserLink user={author} /></p>
                        <p className="text-xs text-muted-foreground">{author?.college}</p>
                      </div>
                    </div>
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.94 }}>
                      <Button
                        size="sm"
                        variant={boosted ? 'default' : 'outline'}
                        className="rounded-full"
                        onClick={() => toggleLaunchUpvote(ship.id)}
                        aria-pressed={boosted}
                        aria-label={`Boost ${ship.title}`}
                      >
                        <Rocket className="size-4" /> Boost · {ship.upvotes.length}
                      </Button>
                    </motion.div>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold">{ship.title}</h2>
                      <Badge variant="secondary">{ship.category}</Badge>
                      <Badge variant="outline">{ship.lookingFor}</Badge>
                    </div>
                    <p className="mt-1 text-sm font-medium text-primary">{ship.tagline}</p>
                    <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{ship.buildLog}</p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {ship.techStack.map((t) => <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>)}
                  </div>

                  <div className="mt-auto flex flex-wrap items-center gap-2 border-t pt-3">
                    <ReviewDialog launch={ship} />
                    {safeExternalUrl(ship.liveUrl) && (
                      <Button size="sm" variant="ghost" asChild>
                        <a href={safeExternalUrl(ship.liveUrl)} target="_blank" rel="noopener noreferrer"><ExtIcon /> Live</a>
                      </Button>
                    )}
                    {safeExternalUrl(ship.repoUrl, true) && (
                      <Button size="sm" variant="ghost" asChild>
                        <a href={safeExternalUrl(ship.repoUrl, true)} target="_blank" rel="noopener noreferrer"><Code2 /> Code</a>
                      </Button>
                    )}
                    {isOwner && (
                      <Button
                        size="icon"
                        variant="ghost"
                        className="ml-auto"
                        aria-label={`Delete ${ship.title}`}
                        onClick={() => { if (window.confirm('Delete this ship from Launchpad?')) { deleteLaunch(ship.id); toast('Ship removed'); } }}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
