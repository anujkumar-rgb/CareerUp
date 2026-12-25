// Resume Builder (one-page PDF in the browser), Profile Strength Score & Live ATS Keyword Scorer (FR21, NFR8).
import { useMemo, useState } from 'react';
import { jsPDF } from 'jspdf';
import { Link } from 'react-router-dom';
import { Check, Download, Sparkles, Target, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PageHeader } from '@/components/common';
import { JOBS, INTERNSHIPS } from '@/data/catalog';
import { strengthScore } from '@/lib/rules';
import { useStore } from '@/store';
import { useToast } from '@/components/ui/toaster';
import type { Project, User } from '@/data/types';

const COMMON_TECH_KEYWORDS = [
  'react', 'typescript', 'javascript', 'node.js', 'node', 'express', 'mongodb', 'sql', 'postgresql',
  'python', 'java', 'c++', 'docker', 'kubernetes', 'aws', 'gcp', 'azure', 'git', 'ci/cd', 'rest',
  'graphql', 'tailwind', 'next.js', 'redis', 'firebase', 'three.js', 'html', 'css', 'linux',
  'testing', 'jest', 'vitest', 'security', 'jwt', 'oauth', 'agile', 'figma', 'machine learning', 'ai',
];

function analyzeAts(user: User, projects: Project[], jdText: string) {
  const resumeBlob = [
    user.headline,
    user.about,
    user.skills.join(' '),
    ...projects.map((p) => `${p.title} ${p.summary} ${p.stack.join(' ')}`),
    ...user.experience.map((e) => `${e.role} ${e.org} ${e.summary}`),
    ...user.achievements,
  ].join(' ').toLowerCase();

  const jdLower = jdText.toLowerCase();
  const jdKeywords = COMMON_TECH_KEYWORDS.filter((kw) => jdLower.includes(kw));
  const uniqueJd = Array.from(new Set(jdKeywords));
  const matched = uniqueJd.filter((kw) => resumeBlob.includes(kw));
  const missing = uniqueJd.filter((kw) => !resumeBlob.includes(kw));
  const matchPct = uniqueJd.length ? Math.round((matched.length / uniqueJd.length) * 100) : 0;

  const hasMetrics = /\d+%|\d+\+|\d+x|\$\d+|\d+\s*(users|routes|tests|ms|hours)/i.test(resumeBlob);
  const tips: string[] = [];
  if (missing.length > 0) tips.push(`Add missing JD keywords to your Skills or Project bullets: ${missing.slice(0, 5).join(', ')}.`);
  if (!hasMetrics) tips.push('Quantify your impact — add numbers (e.g. "Reduced API latency by 40%", "20/20 automated tests passing").');
  if (projects.length < 2) tips.push('Showcase at least 2 deployed projects with live links and GitHub repos.');
  if (!user.github) tips.push('Add your GitHub profile URL so technical recruiters can inspect your code.');

  return { uniqueJd, matched, missing, matchPct, hasMetrics, tips };
}

function buildPdf(user: User, projects: Project[]) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const M = 48;
  let y = 56;
  const maxY = doc.internal.pageSize.getHeight() - 40;
  const line = (text: string, size = 10, bold = false, gap = 4) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.splitTextToSize(text, W - M * 2).forEach((l: string) => {
      if (y > maxY) return; // keep to one page
      doc.text(l, M, y);
      y += size + gap;
    });
  };
  const heading = (t: string) => {
    y += 8;
    line(t.toUpperCase(), 11, true, 2);
    doc.setDrawColor(150);
    doc.line(M, y - 6, W - M, y - 6);
    y += 2;
  };
  line(user.name, 22, true, 6);
  line(user.headline, 11);
  line([user.email, user.location, user.github].filter(Boolean).join('  |  '), 9);
  if (user.about) { heading('Summary'); line(user.about); }
  if (user.education.length || user.degree) {
    heading('Education');
    if (user.education.length) user.education.forEach((e) => line(`${e.school} - ${e.degree} (${e.years})`));
    else line(`${user.college} - ${user.degree} (Class of ${user.gradYear})`);
  }
  if (user.skills.length) { heading('Skills'); line(user.skills.join(', ')); }
  if (projects.length) {
    heading('Projects');
    projects.forEach((p) => { line(`${p.title}  [${p.stack.join(', ')}]`, 10, true, 2); if (p.summary) line(p.summary, 10, false, 2); if (p.github) line(p.github, 9, false, 6); });
  }
  if (user.experience.length) { heading('Experience'); user.experience.forEach((x) => { line(`${x.role}, ${x.org} (${x.years})`, 10, true, 2); if (x.summary) line(x.summary); }); }
  if (user.achievements.length) { heading('Achievements'); user.achievements.forEach((a) => line(`- ${a}`)); }
  return doc;
}

export default function Resume() {
  const { me, state } = useStore();
  const toast = useToast();
  const allRoles = useMemo(() => [...JOBS.slice(0, 10), ...INTERNSHIPS.slice(0, 6)], []);
  const [selectedId, setSelectedId] = useState<string>('custom');
  const [jdText, setJdText] = useState<string>(
    'Looking for a Full Stack Developer Intern skilled in React, TypeScript, Node.js, Express, MongoDB, REST APIs, Git, Tailwind CSS, JWT authentication, and CI/CD testing.'
  );

  if (!me) return null;
  const projects = state.projects.filter((p) => p.userId === me.id);
  const { score, checks, tips } = strengthScore(me, projects);
  const ats = analyzeAts(me, projects, jdText);

  const handleSelectRole = (id: string) => {
    setSelectedId(id);
    if (id === 'custom') return;
    const item = allRoles.find((r) => r.id === id);
    if (item) {
      const desc = 'description' in item ? item.description : '';
      setJdText(`${item.title} at ${item.company}\nRequired Skills: ${item.skills.join(', ')}${desc ? `\n${desc}` : ''}`);
    }
  };

  return (
    <>
      <PageHeader title="Resume Studio & ATS Scorer" subtitle="Generate a one-page PDF and score your resume against live Job Descriptions." actions={<Button onClick={() => { buildPdf(me, projects).save(`${me.name.replace(/\s+/g, '_')}_Resume.pdf`); toast('Resume downloaded'); }}><Download /> Download Resume</Button>} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Profile Strength: {score}%</CardTitle><CardDescription>Documented rule: photo 10, headline 10, about 10, ≥5 skills 20, ≥2 projects 20, experience 10, achievements 10, GitHub 10.</CardDescription></CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Progress value={score} aria-label="Profile strength" className="h-3" />
            <ul className="flex flex-col gap-2">
              {checks.map((c) => (
                <li key={c.label} className="flex items-center gap-2 text-sm">
                  {c.ok ? <Check className="size-4 text-success" /> : <X className="size-4 text-destructive" />}
                  <span className={c.ok ? '' : 'text-muted-foreground'}>{c.label}</span><span className="ml-auto text-xs text-muted-foreground">+{c.weight}</span>
                </li>
              ))}
            </ul>
            {tips.length > 0 && <p className="text-sm">Next best step: <strong>{tips.sort((a, b) => b.weight - a.weight)[0].label.toLowerCase()}</strong> (+{tips[0].weight}). <Link className="text-primary underline" to={`/profile/${me.id}`}>Open profile</Link></p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Resume preview</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-col gap-2 rounded-lg border bg-background p-5 text-sm">
              <p className="text-xl font-bold">{me.name}</p>
              <p>{me.headline}</p>
              <p className="text-xs text-muted-foreground">{[me.email, me.location].filter(Boolean).join(' · ')}</p>
              {me.about && <><p className="mt-2 text-xs font-semibold uppercase">Summary</p><p>{me.about}</p></>}
              <p className="mt-2 text-xs font-semibold uppercase">Skills</p><p>{me.skills.join(', ') || '—'}</p>
              <p className="mt-2 text-xs font-semibold uppercase">Projects</p>
              {projects.length === 0 ? <p>—</p> : projects.map((p) => <p key={p.id}><strong>{p.title}</strong> — {p.stack.join(', ')}</p>)}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Target className="size-5 text-primary" /> ATS Job Description Keyword Matcher</CardTitle>
          <CardDescription>Compare your live CareerUp profile &amp; projects against any target Job Description to spot missing keywords before applying.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-2">
          <div className="flex flex-col gap-3">
            <Select value={selectedId} onValueChange={handleSelectRole}>
              <SelectTrigger aria-label="Target job description"><SelectValue placeholder="Pick a live CareerUp role or paste custom JD" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="custom">Custom Job Description</SelectItem>
                {allRoles.map((r) => <SelectItem key={r.id} value={r.id}>{r.title} — {r.company}</SelectItem>)}
              </SelectContent>
            </Select>
            <Textarea rows={6} value={jdText} onChange={(e) => { setSelectedId('custom'); setJdText(e.target.value); }} placeholder="Paste a target job description here..." aria-label="Job description text" />
          </div>
          <div className="flex flex-col gap-3 rounded-lg border bg-muted/30 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">ATS Keyword Match Score</span>
              <Badge variant={ats.matchPct >= 75 ? 'default' : 'secondary'}>{ats.matchPct}% ({ats.matched.length}/{ats.uniqueJd.length})</Badge>
            </div>
            <Progress value={ats.matchPct} aria-label="ATS keyword match score" className="h-2.5" />
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase text-muted-foreground">Matched Keywords ({ats.matched.length})</p>
              <div className="flex flex-wrap gap-1.5">
                {ats.matched.length ? ats.matched.map((k) => <Badge key={k} variant="outline" className="border-success/40 bg-success/10 text-success">{k}</Badge>) : <span className="text-xs text-muted-foreground">No matched keywords yet</span>}
              </div>
            </div>
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase text-muted-foreground">Missing Keywords ({ats.missing.length})</p>
              <div className="flex flex-wrap gap-1.5">
                {ats.missing.length ? ats.missing.map((k) => <Badge key={k} variant="outline" className="border-warning/40 bg-warning/10 text-warning">{k}</Badge>) : <span className="text-xs text-success">Great! All detected JD keywords are covered.</span>}
              </div>
            </div>
            {ats.tips.length > 0 && (
              <div className="mt-1 rounded-md border bg-background p-3 text-xs">
                <p className="mb-1 flex items-center gap-1 font-semibold"><Sparkles className="size-3.5 text-primary" /> Actionable Resume Upgrades</p>
                <ul className="list-disc space-y-1 pl-4 text-muted-foreground">
                  {ats.tips.map((t) => <li key={t}>{t}</li>)}
                </ul>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </>
  );
}
