// Career Command Center: personalized target role readiness, Daily Career Sprint + 7-day streak,
// live campus pulse, open mock interview slots, trending student ships, and matched opportunities.
import { lazy, Suspense, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight, BookMarked, CheckCircle2, Flame, MessageSquare, Rocket, RotateCcw, Swords, Target, Trophy, Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CompanyLogo, UserAvatar, UserLink } from '@/components/common';
import ActivityHeatmap from '@/components/ActivityHeatmap';
import ReadinessTelemetryHud from '@/components/ReadinessTelemetryHud';
import { ApplyButton, MatchBadge } from '@/components/listings';
import { CheckmarkDraw, LUXURY_EASE } from '@/components/MotionPrimitives';
import { useToast } from '@/components/ui/toaster';
import { ROLES } from '@/data/catalog';
import { careerLevel, rankListings, skillGap, strengthScore } from '@/lib/rules';
import { useStore } from '@/store';
import { cn } from '@/lib/utils';
import type { SprintFocus } from '@/data/types';

const AnalyticsCharts = lazy(() => import('@/components/AnalyticsCharts'));

const SPRINT_FOCUSES: SprintFocus[] = ['Project Build', 'DSA Practice', 'Roadmap & Course', 'Applications', 'Mock Prep'];

const dayIsoOffset = (daysAgo: number) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d.toISOString().slice(0, 10);
};

export default function Home() {
  const {
    me, state, allJobs, myApplications, userPoints, userStreak, userById, updateProfile,
    logSprint, toggleLaunchUpvote,
  } = useStore();
  const toast = useToast();

  const today = dayIsoOffset(0);
  const existingToday = state.sprints.find((sp) => sp.userId === me?.id && sp.day === today);
  const [focus, setFocus] = useState<SprintFocus>(existingToday?.focus ?? 'Project Build');
  const [minutes, setMinutes] = useState(String(existingToday?.minutes ?? 45));
  const [note, setNote] = useState(existingToday?.note ?? '');
  const [completingQuest, setCompletingQuest] = useState<string | null>(null);
  const [dismissedQuests, setDismissedQuests] = useState<string[]>([]);
  const [bonusXp, setBonusXp] = useState(0);

  const targetRoleName = me?.targetRole || ROLES[0]?.name || 'Full Stack Intern';
  const targetRole = ROLES.find((r) => r.name === targetRoleName) ?? ROLES[0];
  const gap = useMemo(
    () => (targetRole ? skillGap(me?.skills ?? [], targetRole) : { matched: [], missing: [], match: 0 }),
    [me?.skills, targetRole],
  );

  const myProjects = state.projects.filter((p) => p.userId === me?.id);
  const strength = me ? strengthScore(me, myProjects) : { score: 0, checks: [], tips: [] };
  const points = me ? userPoints(me.id) : 0;
  const streak = me ? userStreak(me.id) : 0;
  const lvl = careerLevel(points);

  const campusRank = useMemo(() => {
    if (!me) return 1;
    const peers = state.users
      .filter((u) => u.college === me.college)
      .map((u) => ({ id: u.id, pts: userPoints(u.id) }))
      .sort((a, b) => b.pts - a.pts);
    return Math.max(1, peers.findIndex((p) => p.id === me.id) + 1);
  }, [me, state.users, state.launches, state.sprints, state.projects, state.roadmapProgress, state.quizResults, state.mockSessions, state.playbooks]);

  const mySprintMinutesByDay = useMemo(() => {
    const map = new Map<string, number>();
    for (const sp of state.sprints) {
      if (sp.userId === me?.id) {
        map.set(sp.day, (map.get(sp.day) ?? 0) + (sp.minutes || 30));
      }
    }
    return map;
  }, [state.sprints, me?.id]);
  const last7Days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => {
      const iso = dayIsoOffset(6 - i);
      const label = new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-IN', { weekday: 'short' });
      const mins = mySprintMinutesByDay.get(iso) ?? 0;
      return { iso, label, done: mins > 0, isToday: iso === today, minutes: mins };
    }),
    [mySprintMinutesByDay, today],
  );

  const livePulse = state.sprints.filter((sp) => sp.userId !== me?.id).slice(0, 4);
  const trendingShips = useMemo(
    () => [...state.launches].sort((a, b) => b.upvotes.length - a.upvotes.length).slice(0, 3),
    [state.launches],
  );
  const openMocks = state.mockSessions.filter((m) => m.status === 'open' && m.host !== me?.id).slice(0, 2);
  const featuredJobs = rankListings(me?.skills ?? [], allJobs.filter((j) => j.verified)).slice(0, 3);

  const firstName = me?.name.split(' ')[0] ?? 'Builder';
  const pipelineActive = myApplications.filter((a) => a.status !== 'Rejected').length;

  const allQuests = [
    !existingToday && { id: 'sprint', label: 'Check in your Daily Career Sprint', xp: '+4 XP', xpNum: 4, to: '#sprint-box' },
    gap.missing[0] && { id: 'gap', label: `Close your ${targetRoleName} gap: learn ${gap.missing[0]}`, xp: '+5 XP', xpNum: 5, to: '/skill-gap' },
    openMocks.length > 0 && { id: 'mock', label: `Book a 1-on-1 ${openMocks[0].topic} mock`, xp: '+8 XP', xpNum: 8, to: '/arena' },
    state.launches.every((l) => l.author !== me?.id)
      ? { id: 'ship', label: 'Ship your first build on Launchpad', xp: '+12 XP', xpNum: 12, to: '/launchpad' }
      : { id: 'review', label: 'Review a peer build on Ship Launchpad', xp: '+6 XP', xpNum: 6, to: '/launchpad' },
  ].filter(Boolean) as { id: string; label: string; xp: string; xpNum: number; to: string }[];

  const visibleQuests = allQuests.filter((q) => !dismissedQuests.includes(q.id));

  const completeQuest = (q: { id: string; label: string; xp: string; xpNum: number }) => {
    if (completingQuest) return;
    setCompletingQuest(q.id);
    setBonusXp((x) => x + q.xpNum);
    window.setTimeout(() => {
      setDismissedQuests((prev) => [...prev, q.id]);
      setCompletingQuest(null);
    }, 680);
  };

  const submitSprint = (e: React.FormEvent) => {
    e.preventDefault();
    const r = logSprint(focus, Number(minutes) || 45, note);
    if (r.ok) {
      toast(existingToday ? 'Today’s sprint updated!' : 'Sprint logged! +4 XP & streak extended');
    } else {
      toast(r.error, 'error');
    }
  };

  return (
    <>
      {/* Hero Command Center with Live Readiness Telemetry HUD */}
      <section
        className="relative overflow-hidden rounded-2xl border border-emerald-400/20 bg-gradient-to-br from-[#06211a] via-[#083326] to-[#0b4735] p-5 text-white shadow-[0_18px_48px_-24px_rgba(4,24,18,0.85)] md:p-6"
        style={{
          backgroundImage:
            'radial-gradient(circle at 82% 18%, rgba(52,211,153,0.18), transparent 46%), linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(135deg, #06211a 0%, #083326 52%, #0b4735 100%)',
          backgroundSize: '100% 100%, 28px 28px, 28px 28px, 100% 100%',
        }}
      >
        <div className="relative z-10 grid gap-5 md:grid-cols-[minmax(0,1fr)_292px] md:items-center xl:grid-cols-[minmax(0,1fr)_316px]">
          <div className="flex min-w-0 flex-col gap-4">
            {/* Compact top bar: status badges + right-aligned Target Role selector */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="border-emerald-300/25 bg-emerald-400/15 text-emerald-100 hover:bg-emerald-400/20">
                  <Zap className="size-3.5 text-emerald-300" /> Level {lvl.level} · {lvl.title}
                </Badge>
                <Badge className="border-amber-300/25 bg-amber-400/12 text-amber-100 hover:bg-amber-400/20">
                  <Flame className="size-3.5 text-amber-300" /> {streak}-day streak
                </Badge>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-black/25 px-2.5 py-1 backdrop-blur-xs">
                <span className="font-mono text-[10px] font-semibold tracking-wider text-emerald-200/80 uppercase">Track</span>
                <Select
                  value={targetRoleName}
                  onValueChange={(v) => { updateProfile({ targetRole: v }); toast(`Target role set to ${v}`); }}
                >
                  <SelectTrigger
                    className="h-7 w-auto min-w-[152px] border-0 bg-transparent px-1.5 text-xs font-semibold text-white shadow-none focus:ring-0 [&>svg]:text-emerald-200"
                    aria-label="Target role"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLES.map((r) => <SelectItem key={r.name} value={r.name}>{r.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Headline & concise value line */}
            <div className="flex flex-col gap-1.5">
              <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
                Hey {firstName}, ready to ship today?
              </h1>
              <p className="max-w-xl text-sm text-emerald-50/80">
                Your Career Command Center — log daily sprints, close role gaps, boost student builds, and practice live.
              </p>
            </div>

            {/* Compact missing-skill unlock pills (only when gaps remain) */}
            {gap.missing.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="inline-flex items-center gap-1 font-mono text-[10px] tracking-wider text-emerald-200/75 uppercase">
                  <Target className="size-3 text-amber-300" /> Unlock next:
                </span>
                {gap.missing.slice(0, 4).map((s) => (
                  <Link
                    key={s}
                    to="/skill-gap"
                    className="rounded-full border border-amber-300/30 bg-amber-400/12 px-2.5 py-0.5 font-medium text-amber-100 transition hover:border-amber-300/60 hover:bg-amber-400/20"
                  >
                    + {s}
                  </Link>
                ))}
              </div>
            )}

            {/* Deduplicated 3-column KPI strip (Readiness % lives in the Telemetry HUD) */}
            <div className="grid grid-cols-3 gap-2.5">
              <Link
                to="/campus"
                className="rounded-xl border border-white/12 bg-white/[0.06] px-3.5 py-2.5 transition hover:border-emerald-300/35 hover:bg-white/[0.1]"
              >
                <p className="text-[11px] text-emerald-100/75">Builder XP & Rank</p>
                <p className="mt-0.5 text-xl font-extrabold tabular-nums md:text-2xl">
                  {points} <span className="text-xs font-semibold text-emerald-300">(#{campusRank})</span>
                </p>
              </Link>
              <Link
                to="/tracker"
                className="rounded-xl border border-white/12 bg-white/[0.06] px-3.5 py-2.5 transition hover:border-emerald-300/35 hover:bg-white/[0.1]"
              >
                <p className="text-[11px] text-emerald-100/75">Active Pipeline</p>
                <p className="mt-0.5 text-xl font-extrabold tabular-nums md:text-2xl">
                  {pipelineActive} <span className="text-xs font-medium text-emerald-100/75">roles</span>
                </p>
              </Link>
              <Link
                to="/resume"
                className="rounded-xl border border-white/12 bg-white/[0.06] px-3.5 py-2.5 transition hover:border-emerald-300/35 hover:bg-white/[0.1]"
              >
                <p className="text-[11px] text-emerald-100/75">Profile Strength</p>
                <p className="mt-0.5 text-xl font-extrabold tabular-nums md:text-2xl">{strength.score}%</p>
              </Link>
            </div>
          </div>

          {/* Live Readiness Telemetry HUD */}
          <ReadinessTelemetryHud
            readinessPct={gap.match}
            profileStrengthPct={strength.score}
            matchedCount={gap.matched.length}
            missingCount={gap.missing.length}
            nextSkill={gap.missing[0]}
            level={lvl.level}
            campusRank={campusRank}
            checkedInToday={Boolean(existingToday)}
            last7Days={last7Days}
          />
        </div>
      </section>

      {/* Daily Career Sprint + Live Campus Pulse */}
      <section className="grid gap-4 lg:grid-cols-3" id="sprint-box">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2"><Flame className="size-5 text-warning" /> Daily Career Sprint</CardTitle>
                <CardDescription>Log one focused win today to extend your streak (+4 XP, saved in MongoDB).</CardDescription>
              </div>
              <Badge variant={existingToday ? 'success' : 'secondary'}>
                {existingToday ? <><CheckCircle2 className="size-3.5" /> Checked in today</> : `${streak}-day streak active`}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid grid-cols-7 gap-2" aria-label="Last 7 days sprint streak">
              {last7Days.map((d) => (
                <div
                  key={d.iso}
                  className={cn(
                    'flex flex-col items-center gap-1 rounded-lg border py-2 text-xs',
                    d.done ? 'border-primary/40 bg-secondary font-semibold text-primary' : 'bg-muted/40 text-muted-foreground',
                    d.isToday && 'ring-2 ring-primary/40',
                  )}
                >
                  <span>{d.label}</span>
                  {d.done ? <CheckCircle2 className="size-4" /> : <span className="size-4 rounded-full border border-dashed" />}
                </div>
              ))}
            </div>
            <form onSubmit={submitSprint} className="grid gap-3 sm:grid-cols-[180px_100px_1fr_auto]">
              <Select value={focus} onValueChange={(v) => setFocus(v as SprintFocus)}>
                <SelectTrigger aria-label="Sprint focus"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SPRINT_FOCUSES.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                </SelectContent>
              </Select>
              <Input type="number" min={10} max={480} value={minutes} onChange={(e) => setMinutes(e.target.value)} aria-label="Minutes spent" placeholder="Mins" />
              <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="What did you finish or learn today?" aria-label="Sprint note" />
              <Button type="submit">{existingToday ? 'Update' : 'Log Sprint'}</Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-3">
          <ActivityHeatmap
            sprintDates={state.sprints.filter((s) => s.userId === me?.id).map((s) => s.day)}
            totalShipped={state.launches.filter((l) => l.author === me?.id).length}
            streakDays={streak}
          />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Live Campus Build Pulse</CardTitle>
            <CardDescription>Recent wins from fellow builders</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {livePulse.map((sp) => {
              const peer = userById(sp.userId);
              return (
                <div key={sp.id} className="flex items-start gap-2.5 text-sm">
                  <UserAvatar user={peer} className="mt-0.5 size-8" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate"><UserLink user={peer} /> <span className="text-xs text-muted-foreground">· {sp.minutes}m</span></p>
                    <p className="line-clamp-2 text-xs text-muted-foreground">{sp.note}</p>
                    <Badge variant="outline" className="mt-1 h-5 text-[10px]">{sp.focus}</Badge>
                  </div>
                </div>
              );
            })}
            {livePulse.length === 0 && <p className="text-sm text-muted-foreground">No peer sprints yet today.</p>}
          </CardContent>
        </Card>
      </section>

      {/* Recharts Live Career Telemetry & Analytics */}
      <Suspense fallback={<div className="h-64 rounded-xl border bg-muted/40" />}>
        <AnalyticsCharts />
      </Suspense>

      {/* Next Quests + Open Mock Interview Slots */}
      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-base"><Trophy className="size-4 text-warning" /> Next Quests</CardTitle>
              <CardDescription>Click a quest to check it off and claim XP</CardDescription>
            </div>
            {dismissedQuests.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 gap-1 px-2 text-xs text-muted-foreground"
                onClick={() => { setDismissedQuests([]); setBonusXp(0); }}
              >
                <RotateCcw className="size-3" /> Reset
              </Button>
            )}
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5">
            <AnimatePresence mode="popLayout">
              {visibleQuests.map((q) => {
                const isDone = completingQuest === q.id;
                return (
                  <motion.div
                    key={q.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 24, transition: { duration: 0.22, ease: LUXURY_EASE } }}
                    whileHover={{ scale: 1.008 }}
                    whileTap={{ scale: 0.992 }}
                    onClick={() => completeQuest(q)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); completeQuest(q); } }}
                    aria-label={`Complete quest: ${q.label} (${q.xp})`}
                    className={cn(
                      'relative flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 text-sm transition-colors',
                      isDone
                        ? 'border-emerald-500/50 bg-emerald-500/10'
                        : 'hover:border-primary/45 hover:bg-accent/60',
                    )}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      <span
                        className={cn(
                          'flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors',
                          isDone ? 'border-emerald-500 text-emerald-500' : 'border-muted-foreground/35',
                        )}
                      >
                        {isDone && <CheckmarkDraw className="size-5 text-emerald-500" />}
                      </span>
                      <span
                        className={cn(
                          'truncate font-medium transition-all duration-200',
                          isDone && 'text-muted-foreground line-through opacity-75',
                        )}
                      >
                        {q.label}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <Badge variant="secondary" className="xp-pill-shimmer font-mono text-[11px] font-semibold text-primary">
                        {q.xp}
                      </Badge>
                      {q.to.startsWith('#') ? (
                        <a
                          href={q.to}
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`Open ${q.label}`}
                          className="rounded-md p-1 text-muted-foreground transition hover:bg-background hover:text-foreground"
                        >
                          <ArrowRight className="size-3.5" />
                        </a>
                      ) : (
                        <Link
                          to={q.to}
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`Open ${q.label}`}
                          className="rounded-md p-1 text-muted-foreground transition hover:bg-background hover:text-foreground"
                        >
                          <ArrowRight className="size-3.5" />
                        </Link>
                      )}
                    </div>

                    {/* Floating +XP Burst Rising Toward Profile Level */}
                    {isDone && (
                      <motion.span
                        initial={{ opacity: 1, y: 0, scale: 0.9 }}
                        animate={{ opacity: 0, y: -32, scale: 1.18 }}
                        transition={{ duration: 0.62, ease: LUXURY_EASE }}
                        className="pointer-events-none absolute right-10 z-20 font-mono text-xs font-extrabold text-emerald-500"
                      >
                        {q.xp}!
                      </motion.span>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {visibleQuests.length === 0 && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                <CheckmarkDraw className="size-5 shrink-0 text-emerald-500" />
                <span>All daily quests cleared (+{bonusXp} XP claimed today)!</span>
              </div>
            )}

            <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
              <span>Level {lvl.level} progress {bonusXp > 0 && <strong className="text-emerald-500">(+{bonusXp} XP)</strong>}</span>
              <span>{Math.min(100, lvl.progress + bonusXp)}% toward next level</span>
            </div>
            <Progress value={Math.min(100, lvl.progress + bonusXp)} className="h-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2 text-base"><Swords className="size-4 text-primary" /> Open Mock Interviews</CardTitle>
                <CardDescription>Practice live with alumni and seniors</CardDescription>
              </div>
              <Button variant="link" size="sm" asChild><Link to="/arena">Open Arena <ArrowRight /></Link></Button>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {openMocks.map((m) => {
              const host = userById(m.host);
              return (
                <div key={m.id} className="flex flex-wrap items-center gap-3 rounded-lg border p-3">
                  <UserAvatar user={host} className="size-10" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{m.topic}</p>
                    <p className="text-xs text-muted-foreground">{host?.name} · {m.scheduledAt}</p>
                  </div>
                  <Button size="sm" variant="outline" asChild><Link to="/arena">Book</Link></Button>
                </div>
              );
            })}
            <div className="flex flex-wrap gap-2 pt-1">
              <Button variant="secondary" size="sm" asChild><Link to="/playbooks"><BookMarked /> Browse {state.playbooks.length} Placement Playbooks</Link></Button>
              <Button variant="outline" size="sm" asChild><Link to="/arena">Roast my resume</Link></Button>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Trending Student Ships */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight">Trending Student Ships</h2>
            <p className="text-sm text-muted-foreground">Real proof-of-work builds launched on CareerUp</p>
          </div>
          <Button variant="link" asChild><Link to="/launchpad">Explore Launchpad <ArrowRight /></Link></Button>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {trendingShips.map((ship) => {
            const boosted = Boolean(me && ship.upvotes.includes(me.id));
            const author = userById(ship.author);
            return (
              <Card key={ship.id} className="transition hover:shadow-md">
                <CardContent className="flex h-full flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <Badge variant="secondary">{ship.category}</Badge>
                    <Button
                      size="sm"
                      variant={boosted ? 'default' : 'outline'}
                      className="h-8 gap-1 rounded-full px-3"
                      onClick={() => toggleLaunchUpvote(ship.id)}
                      aria-pressed={boosted}
                      aria-label={`Boost ${ship.title}`}
                    >
                      <Rocket className="size-3.5" /> {ship.upvotes.length}
                    </Button>
                  </div>
                  <div className="flex-1">
                    <Link to="/launchpad" className="text-base font-bold hover:underline">{ship.title}</Link>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{ship.tagline}</p>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {ship.techStack.slice(0, 3).map((t) => <Badge key={t} variant="outline" className="text-[11px]">{t}</Badge>)}
                  </div>
                  <div className="flex items-center justify-between border-t pt-2.5 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5"><UserAvatar user={author} className="size-5 text-[10px]" /> {author?.name}</span>
                    <span className="inline-flex items-center gap-1"><MessageSquare className="size-3.5" /> {ship.comments.length}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Matched Verified Opportunities */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight">Top Matched Opportunities</h2>
            <p className="text-sm text-muted-foreground">Ranked transparently by your profile skills</p>
          </div>
          <Button variant="link" asChild><Link to="/jobs">See all {allJobs.length} jobs <ArrowRight /></Link></Button>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {featuredJobs.map(({ item, match }) => (
            <Card key={item.id}>
              <CardContent className="flex flex-col items-center gap-2 text-center">
                <CompanyLogo name={item.company} className="size-14" />
                <p className="font-semibold">{item.company}</p>
                <Link to={`/jobs/${item.id}`} className="text-sm hover:underline">{item.title}</Link>
                <p className="text-xs text-muted-foreground">{item.location}{item.salary && ` · ${item.salary}`}</p>
                <MatchBadge percent={match} />
                <ApplyButton id={item.id} type="job" size="default" />
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </>
  );
}
