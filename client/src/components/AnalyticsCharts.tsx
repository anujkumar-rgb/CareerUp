// Fintech-Style Career Velocity Analytics Widget (@kartikeysinggh) + Recharts Telemetry:
// Oversized headline metric with subtle delta, minimalist single-highlight bar chart, category breakdown list,
// ambient-lit layered glass card, plus Skill Domain Radar and Application Funnel.
import { useMemo, useState } from 'react';
import {
  Bar, BarChart, CartesianGrid, Cell, PolarAngleAxis, PolarGrid, Radar, RadarChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { ArrowDownRight, ArrowUpRight, BarChart3 } from 'lucide-react';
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

const FOCUS_COLORS: Record<string, string> = {
  'Project Build': '#34d399',
  'DSA Practice': '#38bdf8',
  'Roadmap & Course': '#fbbf24',
  Applications: '#a78bfa',
  'Mock Prep': '#fb7185',
};

const dayIsoOffset = (daysAgo: number) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d.toISOString().slice(0, 10);
};

export default function AnalyticsCharts() {
  const { me, state, accent, myApplications, userPoints } = useStore();
  const color = STROKE_BY_ACCENT[accent];

  const mySprints = useMemo(
    () => state.sprints.filter((sp) => sp.userId === me?.id),
    [state.sprints, me?.id],
  );

  const sprintData = useMemo(() => {
    const byDay = new Map<string, number>();
    for (const sp of mySprints) {
      byDay.set(sp.day, (byDay.get(sp.day) ?? 0) + sp.minutes);
    }
    return Array.from({ length: 7 }, (_, i) => {
      const iso = dayIsoOffset(6 - i);
      const day = new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-IN', { weekday: 'short' });
      return { day, iso, minutes: byDay.get(iso) ?? 0 };
    });
  }, [mySprints]);

  const peakIndex = useMemo(() => {
    let bestIdx = sprintData.length - 1;
    let bestVal = -1;
    sprintData.forEach((d, idx) => {
      if (d.minutes >= bestVal) {
        bestVal = d.minutes;
        bestIdx = idx;
      }
    });
    return bestIdx;
  }, [sprintData]);

  const [activeBarIdx, setActiveBarIdx] = useState<number | null>(null);
  const highlightedIdx = activeBarIdx ?? peakIndex;
  const activeDay = sprintData[highlightedIdx] ?? sprintData[sprintData.length - 1];

  const total7dMins = useMemo(() => sprintData.reduce((s, d) => s + d.minutes, 0), [sprintData]);
  const prev7dMins = useMemo(() => {
    const prevIsos = new Set(Array.from({ length: 7 }, (_, i) => dayIsoOffset(13 - i)));
    return mySprints.filter((sp) => prevIsos.has(sp.day)).reduce((s, sp) => s + sp.minutes, 0);
  }, [mySprints]);

  const deltaMeta = useMemo(() => {
    if (prev7dMins === 0) {
      return { text: total7dMins > 0 ? '+100%' : '+0.0%', negative: false };
    }
    const diff = ((total7dMins - prev7dMins) / prev7dMins) * 100;
    return {
      text: `${diff >= 0 ? '+' : ''}${diff.toFixed(1)}%`,
      negative: diff < 0,
    };
  }, [total7dMins, prev7dMins]);

  const categoryBreakdown = useMemo(() => {
    const last7Isos = new Set(sprintData.map((d) => d.iso));
    const recent = mySprints.filter((sp) => last7Isos.has(sp.day));
    const source = recent.length > 0 ? recent : mySprints;
    const totals = new Map<string, number>();
    for (const sp of source) {
      totals.set(sp.focus, (totals.get(sp.focus) ?? 0) + sp.minutes);
    }
    const grand = Array.from(totals.values()).reduce((a, b) => a + b, 0) || 1;
    const rows = Array.from(totals.entries())
      .map(([name, mins]) => ({
        name,
        mins,
        pct: Math.round((mins / grand) * 100),
        dot: FOCUS_COLORS[name] ?? color,
      }))
      .sort((a, b) => b.mins - a.mins)
      .slice(0, 4);
    if (rows.length > 0) return rows;
    return [
      { name: 'Project Build', mins: 0, pct: 0, dot: FOCUS_COLORS['Project Build'] },
      { name: 'DSA Practice', mins: 0, pct: 0, dot: FOCUS_COLORS['DSA Practice'] },
      { name: 'Mock Prep', mins: 0, pct: 0, dot: FOCUS_COLORS['Mock Prep'] },
    ];
  }, [mySprints, sprintData, color]);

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

  const xpTotal = me ? userPoints(me.id) : 0;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight">
            <BarChart3 className="size-5 text-primary" /> Career Telemetry &amp; Velocity
          </h2>
          <p className="text-sm text-muted-foreground">
            Click any day bar to spotlight focus volume — live from MongoDB Atlas
          </p>
        </div>
      </div>

      {/* Fintech-Style Ambient-Lit Layered Glass Primary Summary Widget */}
      <div className="ambient-glass relative overflow-hidden rounded-3xl p-6 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full opacity-20 blur-3xl"
          style={{ background: color }}
        />

        <div className="relative z-10 grid gap-6 lg:grid-cols-[1.15fr_1fr_0.85fr] lg:items-center">
          {/* Oversized Primary Metric + Subtle Delta */}
          <div className="flex flex-col gap-2">
            <span className="font-mono text-[10px] tracking-[0.2em] text-slate-400 uppercase">
              7-Day Deep Focus · {xpTotal} Total XP
            </span>
            <div className="flex flex-wrap items-baseline gap-3">
              <p className="font-mono text-4xl font-extrabold tracking-tight text-white tabular-nums sm:text-5xl">
                {total7dMins.toLocaleString('en-IN')}
                <span className="ml-1.5 text-lg font-medium text-slate-400">min</span>
              </p>
              <span
                className={`inline-flex items-center gap-0.5 rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums ${
                  deltaMeta.negative
                    ? 'border-amber-400/35 bg-amber-400/15 text-amber-300'
                    : 'border-emerald-400/30 bg-emerald-400/15 text-emerald-300'
                }`}
              >
                {deltaMeta.negative ? <ArrowDownRight className="size-3.5" /> : <ArrowUpRight className="size-3.5" />}
                {deltaMeta.text}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Selected day: <strong className="text-white">{activeDay?.day}</strong> ·{' '}
              <span className="font-mono text-emerald-300 tabular-nums">{activeDay?.minutes ?? 0} mins</span> logged
            </p>
          </div>

          {/* Minimalist Bar Chart with Single Highlighted Active Bar */}
          <div className="h-36 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sprintData} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                  contentStyle={{
                    borderRadius: 12,
                    fontSize: 12,
                    background: '#0f172a',
                    border: '1px solid rgba(255,255,255,0.12)',
                    color: '#f8fafc',
                  }}
                />
                <Bar
                  dataKey="minutes"
                  name="Minutes"
                  radius={[8, 8, 8, 8]}
                  onClick={(_data, idx) => setActiveBarIdx(idx)}
                  className="cursor-pointer"
                >
                  {sprintData.map((entry, idx) => (
                    <Cell
                      key={entry.iso}
                      fill={idx === highlightedIdx ? color : 'rgba(148, 163, 184, 0.24)'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Clean Category Breakdown List */}
          <div className="flex flex-col gap-2.5 border-t border-white/10 pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
            <p className="font-mono text-[10px] tracking-[0.18em] text-slate-400 uppercase">Focus Breakdown</p>
            {categoryBreakdown.map((cat) => (
              <div key={cat.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-200">
                  <span className="size-2 rounded-full" style={{ background: cat.dot }} />
                  {cat.name}
                </span>
                <span className="font-mono text-slate-300 tabular-nums">
                  {cat.mins}m <span className="text-slate-500">({cat.pct}%)</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Supporting Telemetry Cards */}
      <div className="grid gap-4 lg:grid-cols-2">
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
