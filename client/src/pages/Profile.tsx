// Profile with tabs, endorsements, projects, uploads and privacy enforcement (FR4, FR5, FR19, FR28, FR30, FR40).
import { lazy, Suspense, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Award, Camera, Code2, Link2, Lock, MapPin, MessageSquare, Pencil, Plus, QrCode, ThumbsUp, Trash2, Upload, UserPlus, FileText, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Field, FieldGroup, FieldLabel, FieldError } from '@/components/ui/field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AddToListButton, EmptyState, UserAvatar } from '@/components/common';
import { COLLEGES, ROLES } from '@/data/catalog';
import { skillGap } from '@/lib/rules';
import { useToast } from '@/components/ui/toaster';
import { downloadFile, errorMessage } from '@/lib/api';
import { safeExternalUrl } from '@/lib/sanitize';
import { useStore } from '@/store';
import type { Project, User } from '@/data/types';

const CyberMeshCanvas = lazy(() => import('@/components/three/CyberMeshCanvas'));
const SkillGraph3D = lazy(() => import('@/components/three/SkillGraph3D'));

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const MAX_RESUME_BYTES = 5 * 1024 * 1024;

function EditProfileDialog({ user }: { user: User }) {
  const { updateProfile } = useStore();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ headline: user.headline, college: user.college, location: user.location, degree: user.degree, gradYear: String(user.gradYear), about: user.about, github: user.github ?? '' });
  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (o) setF({ headline: user.headline, college: user.college, location: user.location, degree: user.degree, gradYear: String(user.gradYear), about: user.about, github: user.github ?? '' }); }}>
      <DialogTrigger asChild><Button><Pencil /> Edit Profile</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Edit profile</DialogTitle><DialogDescription>Update your headline, college and details.</DialogDescription></DialogHeader>
        <FieldGroup>
          <Field><FieldLabel htmlFor="ep-h">Headline</FieldLabel><Input id="ep-h" value={f.headline} onChange={(e) => setF({ ...f, headline: e.target.value })} /></Field>
          <Field><FieldLabel>College</FieldLabel>
            <Select value={f.college} onValueChange={(college) => setF({ ...f, college })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{Array.from(new Set([f.college, ...COLLEGES])).map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
          </Field>
          <Field><FieldLabel htmlFor="ep-l">Location</FieldLabel><Input id="ep-l" value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field><FieldLabel htmlFor="ep-d">Degree</FieldLabel><Input id="ep-d" value={f.degree} onChange={(e) => setF({ ...f, degree: e.target.value })} /></Field>
            <Field><FieldLabel htmlFor="ep-y">Graduation year</FieldLabel><Input id="ep-y" type="number" value={f.gradYear} onChange={(e) => setF({ ...f, gradYear: e.target.value })} /></Field>
          </div>
          <Field><FieldLabel htmlFor="ep-g">GitHub URL or Username</FieldLabel><Input id="ep-g" type="text" placeholder="https://github.com/anujkumar-rgb" value={f.github} onChange={(e) => setF({ ...f, github: e.target.value })} /></Field>
          <Field><FieldLabel htmlFor="ep-a">About</FieldLabel><Textarea id="ep-a" value={f.about} onChange={(e) => setF({ ...f, about: e.target.value })} /></Field>
        </FieldGroup>
        <DialogFooter><Button onClick={() => { updateProfile({ ...f, gradYear: Number(f.gradYear) || user.gradYear }); setOpen(false); toast('Profile saved'); }}>Save changes</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ProjectDialog({ project, trigger }: { project?: Project; trigger: React.ReactNode }) {
  const { saveProject } = useStore();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ title: project?.title ?? '', github: project?.github ?? '', stack: project?.stack.join(', ') ?? '', demo: project?.demo ?? '', summary: project?.summary ?? '' });
  const [err, setErr] = useState('');
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>{project ? 'Edit project' : 'Add a project'}</DialogTitle><DialogDescription>Projects are proof of skill. Skills in the tech stack are added to your profile.</DialogDescription></DialogHeader>
        <FieldGroup>
          <Field><FieldLabel htmlFor="pj-t">Title</FieldLabel><Input id="pj-t" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
          <Field><FieldLabel htmlFor="pj-g">GitHub URL</FieldLabel><Input id="pj-g" type="text" placeholder="https://github.com/username/repo" value={f.github} onChange={(e) => setF({ ...f, github: e.target.value })} /></Field>
          <Field><FieldLabel htmlFor="pj-s">Tech stack (comma separated)</FieldLabel><Input id="pj-s" placeholder="React, Node.js, MongoDB" value={f.stack} onChange={(e) => setF({ ...f, stack: e.target.value })} /></Field>
          <Field><FieldLabel htmlFor="pj-d">Demo URL</FieldLabel><Input id="pj-d" type="url" value={f.demo} onChange={(e) => setF({ ...f, demo: e.target.value })} /></Field>
          <Field><FieldLabel htmlFor="pj-m">Summary</FieldLabel><Textarea id="pj-m" value={f.summary} onChange={(e) => setF({ ...f, summary: e.target.value })} /></Field>
          {err && <FieldError>{err}</FieldError>}
        </FieldGroup>
        <DialogFooter>
          <Button onClick={() => {
            const stack = f.stack.split(',').map((s) => s.trim()).filter(Boolean);
            if (!f.title.trim() || stack.length === 0) { setErr('A title and at least one technology are required.'); return; }
            saveProject({ id: project?.id, title: f.title.trim(), github: f.github, stack, demo: f.demo, summary: f.summary });
            toast('Project saved'); setOpen(false);
          }}>Save project</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AddLine({ label, placeholder, onAdd }: { label: string; placeholder: string; onAdd: (v: string) => void }) {
  const [v, setV] = useState('');
  return (
    <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (v.trim()) { onAdd(v.trim()); setV(''); } }}>
      <Input value={v} onChange={(e) => setV(e.target.value)} placeholder={placeholder} aria-label={label} />
      <Button type="submit" variant="outline"><Plus /> Add</Button>
    </form>
  );
}

export default function Profile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { me, state, accent, userById, canViewProfile, connectionBetween, isConnected, connectionsOf, sendRequest, endorse, updateProfile, uploadAvatar, uploadResume, addSkill, removeSkill, deleteProject } = useStore();
  const toast = useToast();
  const photoRef = useRef<HTMLInputElement>(null);
  const resumeRef = useRef<HTMLInputElement>(null);
  const user = userById(id ?? me?.id ?? '');
  if (!user || !me) return <EmptyState title="Profile not found" />;
  const isMe = user.id === me.id;

  if (!canViewProfile(user)) {
    return (
      <EmptyState icon={<Lock className="size-8" />} title="This profile is private" hint={user.privacy === 'me' ? 'Only the owner can see this profile.' : 'Only people from the same college can see this profile.'} action={<Button asChild variant="outline"><Link to="/network">Back to network</Link></Button>} />
    );
  }

  const conn = connectionBetween(me.id, user.id);
  const projects = state.projects.filter((p) => p.userId === user.id);
  const endorsementsFor = (skill: string) => state.endorsements.filter((e) => e.userId === user.id && e.skill === skill);
  const postCount = state.communities.reduce((n, c) => n + c.posts.filter((p) => p.author === user.id).length, 0) + state.groups.reduce((n, g) => n + g.posts.filter((p) => p.author === user.id).length, 0);
  const connectionCount = connectionsOf(user.id).length;
  const userRole = ROLES.find((r) => r.name === user.targetRole) ?? ROLES[0];
  const userGap = userRole ? skillGap(user.skills, userRole) : { matched: user.skills, missing: [], match: 100 };
  const extraSkills = user.skills.filter((s) => !userGap.matched.some((m) => m.toLowerCase() === s.toLowerCase()));

  const doEndorse = (skill: string, projectId?: string) => {
    const r = endorse(user.id, skill, projectId);
    toast(r.ok ? `Endorsed ${skill}` : r.error, r.ok ? 'success' : 'error');
  };

  const onPhoto = async (file?: File) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { toast('Wrong file type. Please upload a JPG, PNG, or WebP photo.', 'error'); return; }
    if (file.size > MAX_PHOTO_BYTES) { toast('Photo is too large (max 5 MB).', 'error'); return; }
    const r = await uploadAvatar(file);
    toast(r.ok ? 'Profile photo uploaded via Multer' : r.error, r.ok ? 'success' : 'error');
  };
  const onResume = async (file?: File) => {
    if (!file) return;
    if (file.type !== 'application/pdf') { toast('Wrong file type. Please upload a PDF resume.', 'error'); return; }
    if (file.size > MAX_RESUME_BYTES) { toast('Resume is too large (max 5 MB).', 'error'); return; }
    const r = await uploadResume(file);
    toast(r.ok ? 'Resume PDF uploaded to server storage' : r.error, r.ok ? 'success' : 'error');
  };

  return (
    <div className="flex flex-col gap-4">
      <Card className="overflow-hidden py-0">
        <div className="tech-grid-bg relative h-40 overflow-hidden bg-slate-950 md:h-48">
          <Suspense fallback={<div className="careerup-hero h-full w-full" />}>
            <CyberMeshCanvas variant="banner" accent={accent} nodeCount={user.skills.length} />
          </Suspense>
          <div className="pointer-events-none absolute top-3 right-3 z-10 flex items-center gap-2 rounded-md border border-white/15 bg-slate-900/75 px-2.5 py-1 font-mono text-[10px] tracking-wider text-emerald-300 uppercase backdrop-blur-xs">
            <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
            3D SKILL MESH · {user.skills.length} SKILLS · {projects.length} PROJECTS
          </div>
        </div>
        <CardContent className="relative flex flex-col gap-3 pb-5">
          <div className="-mt-14 flex items-end justify-between">
            <div className="relative">
              <UserAvatar user={user} className="size-28 border-4 border-card text-2xl" />
              {isMe && (
                <>
                  <button className="absolute right-0 bottom-0 flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow" onClick={() => photoRef.current?.click()} aria-label="Upload profile photo"><Camera className="size-4" /></button>
                  <input ref={photoRef} type="file" accept="image/*" hidden onChange={(e) => { void onPhoto(e.target.files?.[0]); e.target.value = ''; }} />
                </>
              )}
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              {isMe ? <EditProfileDialog user={user} /> : (
                <>
                  {conn?.status === 'accepted' ? <Button variant="secondary" disabled><Check /> Connected</Button>
                    : conn?.status === 'pending' ? <Button variant="secondary" disabled>Request pending</Button>
                    : <Button onClick={() => { const r = sendRequest(user.id); toast(r.ok ? 'Connection request sent' : r.error, r.ok ? 'success' : 'error'); }}><UserPlus /> Connect</Button>}
                  {isConnected(me.id, user.id) && <Button variant="outline" onClick={() => navigate(`/messages?to=${user.id}`)}><MessageSquare /> Message</Button>}
                  <AddToListButton item={{ refType: 'person', refId: user.id }} size="default" />
                </>
              )}
            </div>
          </div>
          <div>
            <h1 className="flex flex-wrap items-center gap-2 text-2xl font-bold">{user.name}
              {user.openToInternships && <Badge variant="success">Open to Internships</Badge>}
              {user.isMentor && <Badge variant="secondary">Mentor</Badge>}
              {user.isAlumnus && <Badge variant="outline">Alumnus</Badge>}
            </h1>
            <p>{user.headline || 'Add a headline'}</p>
            <p className="text-sm text-muted-foreground">{user.college}{user.location && <> · <MapPin className="inline size-3" /> {user.location}</>}</p>
          </div>
          <div className="grid max-w-md grid-cols-3 gap-3 text-center">
            {[['Profile Views', user.views], ['Connections', connectionCount], ['Posts', postCount]].map(([l, v]) => (
              <div key={l} className="rounded-lg bg-muted p-2"><p className="text-xl font-bold">{v}</p><p className="text-xs text-muted-foreground">{l}</p></div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="about">
        <TabsList>
          {['About', 'Experience', 'Skills', 'Projects', 'Achievements'].map((t) => <TabsTrigger key={t} value={t.toLowerCase()}>{t}</TabsTrigger>)}
        </TabsList>

        <TabsContent value="about" className="flex flex-col gap-4">
          <Card><CardHeader><CardTitle>About Me</CardTitle></CardHeader><CardContent className="flex flex-col gap-2">
            <p>{user.about || 'Nothing here yet.'}</p>
            <p className="text-sm text-muted-foreground">{user.degree}{user.gradYear ? ` · Class of ${user.gradYear}` : ''}</p>
            {safeExternalUrl(user.github, true) && <a className="inline-flex w-fit items-center gap-1 text-sm text-primary hover:underline" href={safeExternalUrl(user.github, true)} target="_blank" rel="noopener noreferrer"><Code2 className="size-4" /> GitHub</a>}
          </CardContent></Card>
          <Card><CardHeader><CardTitle>Education</CardTitle></CardHeader><CardContent className="flex flex-col gap-2">
            {user.education.length === 0 && <p className="text-sm text-muted-foreground">No education added.</p>}
            {user.education.map((e, i) => <div key={i}><p className="font-medium">{e.school}</p><p className="text-sm text-muted-foreground">{e.degree} · {e.years}</p></div>)}
          </CardContent></Card>
          <Card>
            <CardHeader className="flex-row items-center justify-between gap-2 space-y-0">
              <CardTitle className="flex items-center gap-2"><Award className="size-4 text-primary" /> Verified QR Certificates</CardTitle>
              {isMe && <Button size="sm" variant="outline" asChild><Link to="/certificates"><QrCode className="size-3.5" /> Certificate Vault</Link></Button>}
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {(() => {
                const userCerts = (state.certificates ?? []).filter((c) => c.userId === user.id);
                if (userCerts.length === 0) return <p className="text-sm text-muted-foreground">No verified certificates issued yet.</p>;
                return (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {userCerts.map((c) => (
                      <Link key={c.id} to={`/verify/${encodeURIComponent(c.id)}`} className="flex items-center justify-between gap-2 rounded-lg border p-3 transition-colors hover:border-primary/60 hover:bg-muted/40">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">{c.field}</p>
                          <p className="font-mono text-[11px] text-muted-foreground">{c.id} · {c.score}% verified</p>
                        </div>
                        <Badge variant="success" className="shrink-0 gap-1 text-[10px]"><QrCode className="size-3" /> Verify</Badge>
                      </Link>
                    ))}
                  </div>
                );
              })()}
            </CardContent>
          </Card>
          {isMe && (
            <Card><CardHeader><CardTitle>Resume</CardTitle></CardHeader><CardContent className="flex flex-wrap items-center gap-3">
              {user.resumeName && user.resumeUrl ? <button type="button" className="inline-flex items-center gap-2 text-sm text-primary hover:underline" onClick={() => downloadFile(user.resumeUrl!, user.resumeName!).catch((e: unknown) => toast(errorMessage(e), 'error'))}><FileText className="size-4" /> {user.resumeName}</button> : <p className="text-sm text-muted-foreground">No resume uploaded.</p>}
              <Button variant="outline" size="sm" onClick={() => resumeRef.current?.click()}><Upload /> Upload PDF</Button>
              <input ref={resumeRef} type="file" accept="application/pdf,.pdf,image/*" hidden onChange={(e) => { void onResume(e.target.files?.[0]); e.target.value = ''; }} />
            </CardContent></Card>
          )}
        </TabsContent>

        <TabsContent value="experience" className="flex flex-col gap-3">
          {user.experience.length === 0 && <EmptyState title="No experience yet" />}
          {user.experience.map((x, i) => (
            <Card key={i}><CardContent><p className="font-semibold">{x.role}</p><p className="text-sm text-muted-foreground">{x.org} · {x.years}</p><p className="mt-1 text-sm">{x.summary}</p></CardContent></Card>
          ))}
          {isMe && (
            <AddLine label="Add experience" placeholder="Role at Organisation (e.g. Intern at Acme)" onAdd={(v) => {
              const [role, org] = v.split(/\s+at\s+/i);
              updateProfile({ experience: [...user.experience, { role: role ?? v, org: org ?? '', years: String(new Date().getFullYear()), summary: '' }] });
            }} />
          )}
        </TabsContent>

        <TabsContent value="skills" className="flex flex-col gap-3">
          {user.skills.length > 0 && (
            <Suspense fallback={<div className="h-72 rounded-xl border bg-slate-950" />}>
              <SkillGraph3D
                centerLabel={`${user.name} · ${userRole?.name ?? 'Builder'}`}
                matched={userGap.matched}
                missing={userGap.missing}
                extra={extraSkills}
                accent={accent}
                heightClass="h-[310px]"
              />
            </Suspense>
          )}
          {user.skills.length === 0 && <EmptyState title="No skills listed" />}
          {user.skills.map((skill) => {
            const list = endorsementsFor(skill);
            const already = list.some((e) => e.by === me.id);
            return (
              <Card key={skill}>
                <CardContent className="flex flex-wrap items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{skill} <span className="text-sm font-normal text-muted-foreground">· {list.length} endorsement{list.length === 1 ? '' : 's'}</span></p>
                    {list.length > 0 && <p className="text-xs text-muted-foreground">Endorsed by {list.map((e) => userById(e.by)?.name).join(', ')}</p>}
                  </div>
                  {isMe ? (
                    <Button size="sm" variant="ghost" onClick={() => removeSkill(skill)} aria-label={`Remove ${skill}`}><Trash2 /></Button>
                  ) : (
                    <Button size="sm" variant={already ? 'secondary' : 'outline'} onClick={() => doEndorse(skill)} disabled={already}><ThumbsUp /> {already ? 'Endorsed' : 'Endorse'}</Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
          {isMe && <AddLine label="Add skill" placeholder="Add a skill, e.g. Node.js" onAdd={addSkill} />}
          {!isMe && !isConnected(me.id, user.id) && <p className="text-xs text-muted-foreground">Only accepted connections can endorse skills.</p>}
        </TabsContent>

        <TabsContent value="projects" className="flex flex-col gap-3">
          {isMe && <div><ProjectDialog trigger={<Button><Plus /> Add project</Button>} /></div>}
          {projects.length === 0 && <EmptyState title="No projects yet" hint="Projects are proof of your skills." />}
          <div className="grid gap-4 md:grid-cols-2">
            {projects.map((p) => (
              <Card key={p.id}>
                <CardHeader><CardTitle className="flex items-center justify-between">{p.title}
                  {isMe && <span className="flex"><ProjectDialog project={p} trigger={<Button size="icon" variant="ghost" aria-label="Edit project"><Pencil /></Button>} /><Button size="icon" variant="ghost" aria-label="Delete project" onClick={() => deleteProject(p.id)}><Trash2 /></Button></span>}
                </CardTitle></CardHeader>
                <CardContent className="flex flex-col gap-3">
                  <p className="text-sm">{p.summary}</p>
                  <div className="flex flex-wrap gap-2">
                    {p.stack.map((s) => {
                      const has = user.skills.some((x) => x.toLowerCase() === s.toLowerCase());
                      const canEndorse = !isMe && has && isConnected(me.id, user.id);
                      const skillName = user.skills.find((x) => x.toLowerCase() === s.toLowerCase()) ?? s;
                      return canEndorse ? (
                        <Button key={s} size="sm" variant="outline" className="h-7 rounded-full px-2 text-xs" onClick={() => doEndorse(skillName, p.id)}><ThumbsUp /> {s}</Button>
                      ) : <Badge key={s} variant="secondary">{s}</Badge>;
                    })}
                  </div>
                  <div className="flex gap-3 text-sm">
                    {safeExternalUrl(p.github, true) && <a className="inline-flex items-center gap-1 text-primary hover:underline" href={safeExternalUrl(p.github, true)} target="_blank" rel="noopener noreferrer"><Code2 className="size-4" /> Code</a>}
                    {safeExternalUrl(p.demo) && <a className="inline-flex items-center gap-1 text-primary hover:underline" href={safeExternalUrl(p.demo)} target="_blank" rel="noopener noreferrer"><Link2 className="size-4" /> Demo</a>}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="achievements" className="flex flex-col gap-3">
          {user.achievements.length === 0 && <EmptyState title="No achievements yet" />}
          {user.achievements.map((a, i) => <Card key={i}><CardContent className="flex items-center justify-between"><span>🏆 {a}</span>{isMe && <Button size="icon" variant="ghost" aria-label="Remove" onClick={() => updateProfile({ achievements: user.achievements.filter((_, j) => j !== i) })}><Trash2 /></Button>}</CardContent></Card>)}
          {isMe && <AddLine label="Add achievement" placeholder="Add an achievement" onAdd={(v) => updateProfile({ achievements: [...user.achievements, v] })} />}
        </TabsContent>
      </Tabs>
    </div>
  );
}
