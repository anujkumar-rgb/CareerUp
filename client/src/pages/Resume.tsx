// Resume Builder (one-page PDF in the browser) and Profile Strength Score (FR21, NFR8).
import { jsPDF } from 'jspdf';
import { Link } from 'react-router-dom';
import { Check, Download, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { PageHeader } from '@/components/common';
import { strengthScore } from '@/lib/rules';
import { useStore } from '@/store';
import { useToast } from '@/components/ui/toaster';
import type { Project, User } from '@/data/types';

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
  if (!me) return null;
  const projects = state.projects.filter((p) => p.userId === me.id);
  const { score, checks, tips } = strengthScore(me, projects);
  return (
    <>
      <PageHeader title="Resume & Profile Strength" subtitle="Generate a one-page PDF from your profile. It is created in your browser and never uploaded." actions={<Button onClick={() => { buildPdf(me, projects).save(`${me.name.replace(/\s+/g, '_')}_Resume.pdf`); toast('Resume downloaded'); }}><Download /> Download Resume</Button>} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Profile Strength: {score}%</CardTitle><CardDescription>Documented rule: photo 10, headline 10, about 10, â‰¥5 skills 20, â‰¥2 projects 20, experience 10, achievements 10, GitHub 10.</CardDescription></CardHeader>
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
              <p className="text-xs text-muted-foreground">{[me.email, me.location].filter(Boolean).join(' Â· ')}</p>
              {me.about && <><p className="mt-2 text-xs font-semibold uppercase">Summary</p><p>{me.about}</p></>}
              <p className="mt-2 text-xs font-semibold uppercase">Skills</p><p>{me.skills.join(', ') || 'â€”'}</p>
              <p className="mt-2 text-xs font-semibold uppercase">Projects</p>
              {projects.length === 0 ? <p>â€”</p> : projects.map((p) => <p key={p.id}><strong>{p.title}</strong> â€” {p.stack.join(', ')}</p>)}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
