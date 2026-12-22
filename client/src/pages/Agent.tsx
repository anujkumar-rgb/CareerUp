// Dedicated CareerPilot AI Student Agent Page (/agent).
import { useEffect, useState } from 'react';
import { Bot, Cpu, Database, Flame, ShieldCheck, Target, Wrench } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { PageHeader } from '@/components/common';
import AgentChat from '@/components/AgentChat';
import { api } from '@/lib/api';
import { ROLES } from '@/data/catalog';
import { skillGap } from '@/lib/rules';
import { useStore } from '@/store';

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
  const [status, setStatus] = useState<{ mode: string; geminiConfigured: boolean; toolCount: number } | null>(null);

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
        subtitle="Your tool-calling MERN career mentor â€” grounded in your live profile, 40+ companies, and MongoDB workspace"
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
                <span className="inline-flex items-center gap-1 font-semibold"><Flame className="size-3 text-warning" /> {userStreak(me.id)}d Â· {userPoints(me.id)} XP</span>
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
                <Database className="size-3" /> Persisted in MongoDB Â· <ShieldCheck className="size-3" /> JWT Scoped
              </p>
            </CardContent>
          </Card>
        </aside>

        <AgentChat />
      </div>
    </>
  );
}
