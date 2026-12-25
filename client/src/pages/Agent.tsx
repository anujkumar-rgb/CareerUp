// Dedicated CareerPilot AI Student Agent Page (/agent).
import { useEffect, useState } from 'react';
import { Bot, Check, Copy, Cpu, Database, Flame, Lightbulb, Send, ShieldCheck, Target, Wrench } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PageHeader } from '@/components/common';
import AgentChat from '@/components/AgentChat';
import { api } from '@/lib/api';
import { COMPANIES, ROLES } from '@/data/catalog';
import { skillGap } from '@/lib/rules';
import { useStore } from '@/store';
import { useToast } from '@/components/ui/toaster';

const AGENT_TOOLS = [
  'inspect_skill_gap',
  'match_live_jobs',
  'fetch_company_playbook',
  'review_resume_and_profile',
  'find_mentors_and_mocks',
  'build_7day_study_plan',
  'log_daily_sprint (Write)',
  'save_to_tracker (Write)',
  'switch_target_role (Write)',
];

export default function Agent() {
  const { me, myApplications, userPoints, userStreak } = useStore();
  const toast = useToast();
  const [status, setStatus] = useState<{ mode: string; geminiConfigured: boolean; toolCount: number } | null>(null);
  const [outreachCompany, setOutreachCompany] = useState<string>(COMPANIES[0]?.name ?? 'Google');
  const [outreachType, setOutreachType] = useState<'referral' | 'recruiter' | 'whatsapp'>('referral');
  const [projectTrack, setProjectTrack] = useState<'mern' | 'genai' | 'cloud' | 'appsec'>('mern');
  const [copiedId, setCopiedId] = useState<string>('');

  useEffect(() => {
    void api.get<{ mode: string; geminiConfigured: boolean; toolCount: number }>('/agent/status')
      .then(setStatus)
      .catch(() => null);
  }, []);

  if (!me) return null;
  const targetRole = ROLES.find((r) => r.name === (me.targetRole || ROLES[0]?.name)) ?? ROLES[0];
  const gap = targetRole ? skillGap(me.skills, targetRole) : { matched: [], missing: [], match: 0 };

  return (
    <>
      <PageHeader
        title="CareerPilot AI Agent"
        subtitle="Your tool-calling MERN career mentor — grounded in your live profile, 40+ companies, and MongoDB workspace"
        actions={
          <Badge variant="secondary" className="gap-1.5 font-mono text-xs">
            <Cpu className="size-3.5 text-primary" /> Engine: {status?.mode ?? 'careerpilot-mern'}
          </Badge>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[310px_1fr]">
        <aside className="flex flex-col gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm"><Target className="size-4 text-primary" /> Live Context Loaded</CardTitle>
              <CardDescription>Injected into every agent turn</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Target Role</span>
                <span className="font-semibold">{targetRole?.name}</span>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Role Readiness</span>
                  <span className="font-semibold">{gap.match}%</span>
                </div>
                <Progress value={gap.match} className="h-1.5" />
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Skills Listed</span>
                <span className="font-semibold">{me.skills.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tracked Roles</span>
                <span className="font-semibold">{myApplications.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Streak & XP</span>
                <span className="inline-flex items-center gap-1 font-semibold"><Flame className="size-3 text-warning" /> {userStreak(me.id)}d · {userPoints(me.id)} XP</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm"><Wrench className="size-4 text-primary" /> Connected MERN Tools ({status?.toolCount ?? 9})</CardTitle>
              <CardDescription>Real read & write database actions</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-1.5">
              {AGENT_TOOLS.map((t) => (
                <Badge key={t} variant={t.includes('(Write)') ? 'secondary' : 'outline'} className="font-mono text-[10px]">
                  {t}
                </Badge>
              ))}
            </CardContent>
          </Card>

          <Card className="border-primary/25 bg-secondary/35">
            <CardContent className="flex flex-col gap-2 text-xs">
              <p className="flex items-center gap-1.5 font-semibold">
                <Bot className="size-4 text-primary" /> Hybrid AI Architecture
              </p>
              <p className="text-muted-foreground">
                {status?.geminiConfigured
                  ? 'Live Gemini 4 Hydrogen LLM (@google/genai) is active and grounded on your MongoDB tools.'
                  : 'Running zero-key CareerPilot MERN Tool Agent right now. Add GEMINI_API_KEY to server/.env anytime to enable Gemini 4 Hydrogen synthesis.'}
              </p>
              <p className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
                <Database className="size-3" /> Persisted in MongoDB · <ShieldCheck className="size-3" /> JWT Scoped
              </p>
            </CardContent>
          </Card>
        </aside>

        <AgentChat />
      </div>

      {/* Interactive AI Career Studios: Cold Referral Writer & Capstone Project Architect */}
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base"><Send className="size-4 text-primary" /> AI Cold Referral &amp; Outreach Writer</CardTitle>
            <CardDescription>Auto-personalized using your live CareerUp profile, skills, and target role.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="grid gap-2 sm:grid-cols-2">
              <Select value={outreachCompany} onValueChange={setOutreachCompany}>
                <SelectTrigger aria-label="Target company"><SelectValue /></SelectTrigger>
                <SelectContent>{COMPANIES.slice(0, 20).map((c) => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
              <Select value={outreachType} onValueChange={(v) => setOutreachType(v as 'referral' | 'recruiter' | 'whatsapp')}>
                <SelectTrigger aria-label="Outreach style"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="referral">LinkedIn Referral DM</SelectItem>
                  <SelectItem value="recruiter">Recruiter Cold Email</SelectItem>
                  <SelectItem value="whatsapp">WhatsApp Mentor Intro</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {(() => {
              const topSkills = (me.skills.slice(0, 4).join(', ') || 'React, Node.js, MongoDB');
              const roleName = targetRole?.name ?? 'Full Stack Intern';
              const draft =
                outreachType === 'referral'
                  ? `Hi! I'm ${me.name} (${me.college}), currently preparing for ${roleName} roles. I've built production projects with ${topSkills} and saw an opening at ${outreachCompany}. If you have 2 minutes, would you be open to reviewing my profile for a referral? Happy to share my live demo & GitHub!`
                  : outreachType === 'recruiter'
                    ? `Subject: ${roleName} Candidate — ${me.name} (${topSkills})\n\nHi ${outreachCompany} Hiring Team,\n\nI'm ${me.name} from ${me.college}. I recently shipped a full-stack platform using ${topSkills} with automated CI/CD testing and cloud deployment. I'd love to be considered for upcoming ${roleName} opportunities at ${outreachCompany}.\n\nBest regards,\n${me.name}`
                    : `Hi! I'm ${me.name} from CareerUp Launchpad (${me.college}). I'm targeting ${roleName} at ${outreachCompany} using ${topSkills}. Could I get 5 minutes of your advice on interview prep?`;
              return (
                <>
                  <pre className="whitespace-pre-wrap rounded-lg border bg-muted/40 p-3 font-sans text-xs leading-relaxed text-foreground">{draft}</pre>
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-fit"
                    onClick={() => {
                      void navigator.clipboard.writeText(draft);
                      setCopiedId('outreach');
                      toast('Outreach message copied!');
                      setTimeout(() => setCopiedId(''), 1800);
                    }}
                  >
                    {copiedId === 'outreach' ? <><Check className="size-3.5 text-success" /> Copied</> : <><Copy className="size-3.5" /> Copy Message</>}
                  </Button>
                </>
              );
            })()}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base"><Lightbulb className="size-4 text-warning" /> AI Capstone Project Architect</CardTitle>
            <CardDescription>Generate a resume-ready project blueprint tailored to close your skill gaps ({gap.missing.slice(0, 3).join(', ') || 'All core skills matched'}).</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Select value={projectTrack} onValueChange={(v) => setProjectTrack(v as 'mern' | 'genai' | 'cloud' | 'appsec')}>
              <SelectTrigger aria-label="Project track"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="mern">Full Stack MERN + Real-Time</SelectItem>
                <SelectItem value="genai">GenAI / RAG + Gemini Agents</SelectItem>
                <SelectItem value="cloud">Cloud &amp; DevOps (Docker + CI/CD)</SelectItem>
                <SelectItem value="appsec">Cybersecurity &amp; Zero-Trust AppSec</SelectItem>
              </SelectContent>
            </Select>
            {(() => {
              const blueprints = {
                mern: {
                  title: 'Real-Time Collaborative Code & Placement Hub',
                  stack: 'React 18, TypeScript, Node.js, Express, MongoDB Atlas, Socket.IO',
                  bullet: 'Engineered a full-stack MERN platform with edge caching, JWT/OTP auth, and 20/20 automated API integration tests, cutting reload latency by 80%.',
                },
                genai: {
                  title: 'Verified Campus RAG & AI Career Copilot',
                  stack: 'Gemini API, Vector Embeddings, Structured JSON Output, Express, React',
                  bullet: 'Built a tool-calling RAG assistant grounded in live MongoDB collections with structured JSON outputs and automated hallucination guardrails.',
                },
                cloud: {
                  title: 'Zero-Downtime Multi-Service CI/CD Pipeline',
                  stack: 'Docker, GitHub Actions, Vercel Serverless, MongoDB Atlas, OpenTelemetry',
                  bullet: 'Automated lint, build, and 20-check integration tests in GitHub Actions with p95 latency telemetry (/api/metrics) and instant cloud rollbacks.',
                },
                appsec: {
                  title: 'Tamper-Proof JWS Credential & SafeLine WAF Gateway',
                  stack: 'panva/jose (JWS-HS256/RS256), bcryptjs, Helmet HSTS, TOTP 2FA, WebAuthn',
                  bullet: 'Implemented cryptographic JWS-HS256 QR verification, NoSQLi/XSS WAF filtering, and RFC 6238 TOTP 2FA achieving zero high-severity findings.',
                },
              }[projectTrack];
              const text = `Project: ${blueprints.title}\nStack: ${blueprints.stack}\nResume Bullet: ${blueprints.bullet}`;
              return (
                <>
                  <div className="flex flex-col gap-1.5 rounded-lg border bg-muted/40 p-3 text-xs">
                    <p className="font-semibold text-foreground">{blueprints.title}</p>
                    <p className="font-mono text-[11px] text-primary">{blueprints.stack}</p>
                    <p className="mt-1 text-muted-foreground"><strong>Resume Bullet:</strong> {blueprints.bullet}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-fit"
                    onClick={() => {
                      void navigator.clipboard.writeText(text);
                      setCopiedId('project');
                      toast('Project blueprint copied!');
                      setTimeout(() => setCopiedId(''), 1800);
                    }}
                  >
                    {copiedId === 'project' ? <><Check className="size-3.5 text-success" /> Copied</> : <><Copy className="size-3.5" /> Copy Blueprint</>}
                  </Button>
                </>
              );
            })()}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
