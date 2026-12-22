// Interactive Career Analytics Charts built with Recharts (Sprint minutes, Skill Radar, Application Funnel).
import { useMemo } from 'react';
import {
  Bar, BarChart, CartesianGrid, PolarAngleAxis, PolarGrid, Radar, RadarChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useStore } from '@/store';
import type { AccentTheme, AppStatus } from '@/data/types';

const STROKE_BY_ACCENT: Record<AccentTheme, string> = {
  emerald: '#10b981',
  violet: '#8b5cf6',
  coral: '#f97316',
};

const SKILL_DOMAINS: { domain: string; skills: string[] }[] = [
  { domain: 'Frontend', skills: ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript'] },
  { domain: 'Backend', skills: ['Node.js', 'Express', 'Java', 'GraphQL', 'Security'] },
  { domain: 'Data/DB', skills: ['MongoDB', 'SQL', 'Python', 'Statistics', 'Machine Learning'] },
  { domain: 'Cloud', skills: ['AWS', 'Docker', 'Kubernetes', 'Linux', 'CI/CD'] },
  { domain: 'CS Core', skills: ['Data Structures', 'System Design', 'Git', 'Testing', 'C++'] },
  { domain: 'Product', skills: ['Figma', 'Prototyping', 'User Research', 'Product Thinking', 'Analytics'] },
];

const PIPELINE: AppStatus[] = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];

const dayIsoOffset = (daysAgo: number) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d.toISOString().slice(0, 10);
};

export default function AnalyticsCharts() {
  const { me, state, accent, myApplications } = useStore();
  const color = STROKE_BY_ACCENT[accent];

  const sprintData = useMemo(() => {
    const mine = state.sprints.filter((sp) => sp.userId === me?.id);
    const byDay = new Map(mine.map((sp) => [sp.day, sp.minutes]));
    return Array.from({ length: 7 }, (_, i) => {
      const iso = dayIsoOffset(6 - i);
      const day = new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-IN', { weekday: 'short' });
      return { day, minutes: byDay.get(iso) ?? 0 };
    });
  }, [state.sprints, me?.id]);

  const radarData = useMemo(() => {
    const have = new Set((me?.skills ?? []).map((s) => s.toLowerCase()));
    return SKILL_DOMAINS.map(({ domain, skills }) => {
      const matched = skills.filter((s) => have.has(s.toLowerCase())).length;
      return { domain, score: Math.round((matched / skills.length) * 100) };
    });
  }, [me?.skills]);

  const funnelData = useMemo(
    () => PIPELINE.map((stage) => ({ stage, count: myApplications.filter((a) => a.status === stage).length })),
    [myApplications],
  );

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight"><BarChart3 className="size-5 text-primary" /> Career Telemetry & Analytics</h2>
          <p className="text-sm text-muted-foreground">Live Recharts insights generated from your MongoDB sprints, skills, and applications</p>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">7-Day Sprint Volume (mins)</CardTitle>
            <CardDescription>Daily coding & career focus logged</CardDescription>
          </CardHeader>
          <CardContent className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sprintData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                <Bar dataKey="minutes" name="Minutes" fill={color} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Skill Domain Coverage (%)</CardTitle>
            <CardDescription>Profile breadth across 6 engineering pillars</CardDescription>
          </CardHeader>
          <CardContent className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} outerRadius="72%">
                <PolarGrid opacity={0.25} />
                <PolarAngleAxis dataKey="domain" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                <Radar name="Coverage %" dataKey="score" stroke={color} fill={color} fillOpacity={0.32} />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Application Funnel</CardTitle>
            <CardDescription>Current pipeline stage distribution</CardDescription>
          </CardHeader>
          <CardContent className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                <Bar dataKey="count" name="Applications" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
