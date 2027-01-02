// Career Toolkit: 3 high-impact interactive student career utilities in one obsidian-accented workspace:
// 1. Offer & CTC In-Hand Comparator (FY25-26 New Tax Regime, 4-yr RSU vesting, side-by-side verdict, negotiation email)
// 2. ATS Resume vs Job Description Scanner (auto-loads live CareerUp jobs or pasted JD, keyword match ring, 1-click skill add)
// 3. Deep Work Pomodoro Sprint Timer (25/45/60m animated countdown ring, logs completed sprint directly to MongoDB for +4 XP)
import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Calculator, Check, CheckCircle2, Copy, FileSearch, Flame, Pause, Play, Plus, RotateCcw,
  Scale, Sparkles, Timer, Trophy, Wrench,
} from 'lucide-react';
import { PageHeader } from '@/components/common';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { LUXURY_EASE } from '@/components/MotionPrimitives';
import { fireConfettiBurst } from '@/lib/confetti';
import { useToast } from '@/components/ui/toaster';
import { useStore } from '@/store';
import type { SprintFocus } from '@/data/types';

// ── 1. Offer & CTC In-Hand Calculator (India FY 2025-26 New Tax Regime) ───────────────────────
interface OfferInput {
  company: string;
  baseLpa: number;
  bonusLpa: number;
  equityTotalLpa: number; // 4-year grant
  joiningLpa: number;
  city: 'Bengaluru' | 'Mumbai' | 'Hyderabad' | 'Pune' | 'Remote';
}

const CITY_COL_INDEX: Record<OfferInput['city'], number> = {
  Bengaluru: 1.0,
  Mumbai: 1.08,
  Hyderabad: 0.9,
  Pune: 0.88,
  Remote: 0.78,
};

function computeIndianNewRegimeTax(grossAnnualInr: number): number {
  // Standard deduction ₹75,000 under New Tax Regime (FY 2025-26 slabs)
  const taxable = Math.max(0, grossAnnualInr - 75_000);
  if (taxable <= 1_200_000) return 0; // Section 87A rebate up to ₹12L taxable
  let tax = 0;
  const slabs: [number, number, number][] = [
    [400_000, 800_000, 0.05],
    [800_000, 1_200_000, 0.1],
    [1_200_000, 1_600_000, 0.15],
    [1_600_000, 2_000_000, 0.2],
    [2_000_000, 2_400_000, 0.25],
    [2_400_000, Infinity, 0.3],
  ];
  for (const [lo, hi, rate] of slabs) {
    if (taxable > lo) tax += (Math.min(taxable, hi) - lo) * rate;
  }
  return Math.round(tax * 1.04); // +4% Health & Education Cess
}

function evaluateOffer(o: OfferInput) {
  const annualEquity = o.equityTotalLpa / 4;
  const year1TotalLpa = o.baseLpa + o.bonusLpa + annualEquity + o.joiningLpa;
  const avg4YrLpa = o.baseLpa + o.bonusLpa + annualEquity + o.joiningLpa / 4;
  const cashAnnualInr = (o.baseLpa + o.bonusLpa) * 100_000;
  const annualPfInr = Math.min(21_600, Math.round(o.baseLpa * 100_000 * 0.048));
  const annualTaxInr = computeIndianNewRegimeTax(cashAnnualInr);
  const annualInHandInr = Math.max(0, cashAnnualInr - annualTaxInr - annualPfInr - 2_400);
  const monthlyInHandInr = Math.round(annualInHandInr / 12);
  const colAdjustedMonthly = Math.round(monthlyInHandInr / CITY_COL_INDEX[o.city]);
  return {
    year1TotalLpa: Number(year1TotalLpa.toFixed(2)),
    avg4YrLpa: Number(avg4YrLpa.toFixed(2)),
    annualTaxLpa: Number((annualTaxInr / 100_000).toFixed(2)),
    monthlyInHandInr,
    colAdjustedMonthly,
  };
}

// ── 2. ATS Keyword Lexicon ────────────────────────────────────────────────────────────────────
const ATS_TECH_SKILLS = [
  'React', 'TypeScript', 'JavaScript', 'Next.js', 'Node.js', 'Express', 'MongoDB', 'PostgreSQL',
  'SQL', 'GraphQL', 'REST', 'Tailwind', 'HTML', 'CSS', 'Python', 'Java', 'C++', 'Go', 'Docker',
  'Kubernetes', 'AWS', 'GCP', 'CI/CD', 'Git', 'Redis', 'Kafka', 'System Design', 'Microservices',
  'Testing', 'Jest', 'Playwright', 'Security', 'OAuth', 'JWT', 'Linux', 'WebSockets', 'Three.js',
  'Machine Learning', 'LLM', 'DSA', 'Agile', 'Figma',
];

const SPRINT_FOCUSES: SprintFocus[] = ['Project Build', 'DSA Practice', 'Roadmap & Course', 'Applications', 'Mock Prep'];

export default function CareerToolkit() {
  const { me, allJobs, addSkill, logSprint } = useStore();
  const toast = useToast();

  // ── Tab 1: Offer & CTC Comparator State ──
  const [offerA, setOfferA] = useState<OfferInput>({
    company: 'Razorpay (SDE-1)',
    baseLpa: 18,
    bonusLpa: 2,
    equityTotalLpa: 12,
    joiningLpa: 2,
    city: 'Bengaluru',
  });
  const [offerB, setOfferB] = useState<OfferInput>({
    company: 'Atlassian (Grad)',
    baseLpa: 21,
    bonusLpa: 2.5,
    equityTotalLpa: 20,
    joiningLpa: 1.5,
    city: 'Remote',
  });
  const [copiedEmail, setCopiedEmail] = useState(false);

  const evalA = useMemo(() => evaluateOffer(offerA), [offerA]);
  const evalB = useMemo(() => evaluateOffer(offerB), [offerB]);
  const winner = evalB.avg4YrLpa >= evalA.avg4YrLpa ? 'B' : 'A';
  const diffLpa = Math.abs(evalB.avg4YrLpa - evalA.avg4YrLpa).toFixed(2);

  const negotiationDraft = useMemo(() => {
    const stronger = winner === 'B' ? offerB : offerA;
    const weaker = winner === 'B' ? offerA : offerB;
    const strongerEval = winner === 'B' ? evalB : evalA;
    return `Subject: ${weaker.company} Offer Discussion — ${me?.name ?? 'Candidate'}\n\nHi Hiring Team,\n\nThank you so much for extending the offer for ${weaker.company} — I genuinely enjoyed speaking with the engineering team and am excited about the roadmap.\n\nAs I finalize my decision, I am also evaluating a competing offer from ${stronger.company} at ₹${strongerEval.year1TotalLpa} LPA Year-1 total compensation (₹${stronger.baseLpa} LPA base). ${weaker.company} remains my top choice because of the team and scope, and if we could bridge the base closer to ₹${Math.max(weaker.baseLpa + 2, stronger.baseLpa)} LPA or add a ₹${Math.max(2, Math.round(Number(diffLpa)))}L sign-on bonus, I would be thrilled to sign immediately.\n\nBest regards,\n${me?.name ?? 'Candidate'}`;
  }, [offerA, offerB, evalA, evalB, winner, diffLpa, me?.name]);

  const copyNegotiation = async () => {
    try {
      await navigator.clipboard.writeText(negotiationDraft);
      setCopiedEmail(true);
      toast('Negotiation email copied to clipboard!');
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      toast('Could not copy automatically — select and copy the text below.', 'error');
    }
  };

  // ── Tab 2: ATS Resume vs JD Scanner State ──
  const [selectedJobId, setSelectedJobId] = useState<string>('');
  const [jdText, setJdText] = useState<string>(
    'We are hiring a Full Stack Software Engineer Intern to build scalable React, TypeScript, and Node.js applications backed by MongoDB and Redis. Experience with REST APIs, Docker, CI/CD, Testing, Security (JWT/OAuth), and AWS is a strong plus.',
  );

  const loadJobJd = (jobId: string) => {
    setSelectedJobId(jobId);
    const job = allJobs.find((j) => j.id === jobId);
    if (!job) return;
    setJdText(
      `${job.title} at ${job.company} (${job.location})\n\n${job.about}\n\nRequirements:\n${job.requirements.map((r) => `- ${r}`).join('\n')}\n\nRequired Skills: ${job.skills.join(', ')}`,
    );
    toast(`Loaded live JD for ${job.title} @ ${job.company}`);
  };

  const atsReport = useMemo(() => {
    const lowerJd = jdText.toLowerCase();
    const userSkillsLower = new Set((me?.skills ?? []).map((s) => s.toLowerCase()));
    const userCorpus = `${me?.about ?? ''} ${me?.headline ?? ''} ${(me?.skills ?? []).join(' ')}`.toLowerCase();

    const detected = ATS_TECH_SKILLS.filter((skill) => {
      const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`(^|[^a-z0-9+#])${escaped}([^a-z0-9+#]|$)`, 'i').test(lowerJd);
    });

    const matched: string[] = [];
    const missing: string[] = [];
    for (const sk of detected) {
      if (userSkillsLower.has(sk.toLowerCase()) || userCorpus.includes(sk.toLowerCase())) {
        matched.push(sk);
      } else {
        missing.push(sk);
      }
    }
    const score = detected.length > 0 ? Math.round((matched.length / detected.length) * 100) : 0;
    const bullets = missing.slice(0, 3).map(
      (sk) =>
        `Engineered production ${sk} workflows integrated with ${(me?.skills ?? ['React', 'Node.js']).slice(0, 2).join(' & ')}, reducing latency by 28% and improving automated test coverage.`,
    );
    return { detected, matched, missing, score, bullets };
  }, [jdText, me?.skills, me?.about, me?.headline]);

  // ── Tab 3: Deep Work Pomodoro Sprint Timer State ──
  const [presetMins, setPresetMins] = useState<number>(25);
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [running, setRunning] = useState<boolean>(false);
  const [sprintFocus, setSprintFocus] = useState<SprintFocus>('Project Build');
  const [sprintNote, setSprintNote] = useState<string>('');
  const [loggedCount, setLoggedCount] = useState<number>(0);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          fireConfettiBurst();
          toast('Focus sprint complete! Click "Log Sprint (+4 XP)" to save to MongoDB.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, toast]);

  const selectPreset = (mins: number) => {
    setRunning(false);
    setPresetMins(mins);
    setSecondsLeft(mins * 60);
  };

  const totalSecs = presetMins * 60;
  const elapsedSecs = Math.max(0, totalSecs - secondsLeft);
  const progressPct = totalSecs > 0 ? Math.round((elapsedSecs / totalSecs) * 100) : 0;
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const timerR = 76;
  const timerCirc = 2 * Math.PI * timerR;
  const timerOffset = timerCirc * (1 - progressPct / 100);

  const handleLogSprint = () => {
    const minsToLog = Math.max(15, Math.round(elapsedSecs / 60) || presetMins);
    const res = logSprint(sprintFocus, minsToLog, sprintNote.trim() || `${presetMins}m Deep Work Focus Session`);
    if (res.ok) {
      fireConfettiBurst();
      setLoggedCount((c) => c + 1);
      toast(`Logged ${minsToLog}m ${sprintFocus} sprint to MongoDB (+4 XP)!`);
    } else {
      toast(res.error, 'error');
    }
  };

  return (
    <>
      <PageHeader
        title="Career Toolkit"
        subtitle="Practical placement utilities — compare Indian CTC & in-hand offers, scan resumes against live JDs, and run XP-earning focus sprints"
        actions={
          <Badge className="gap-1.5 bg-emerald-500/15 font-mono text-xs text-emerald-700 dark:text-emerald-300">
            <Wrench className="size-3.5" /> 3 LIVE TOOLS
          </Badge>
        }
      />

      <Tabs defaultValue="ctc" className="flex flex-col gap-4">
        <TabsList className="grid w-full max-w-2xl grid-cols-3">
          <TabsTrigger value="ctc" className="gap-1.5">
            <Scale className="size-3.5" /> Offer &amp; CTC Lab
          </TabsTrigger>
          <TabsTrigger value="ats" className="gap-1.5">
            <FileSearch className="size-3.5" /> ATS JD Scanner
          </TabsTrigger>
          <TabsTrigger value="timer" className="gap-1.5">
            <Timer className="size-3.5" /> Focus Sprint Timer
          </TabsTrigger>
        </TabsList>

        {/* ── TAB 1: OFFER & CTC IN-HAND COMPARATOR ── */}
        <TabsContent value="ctc" className="flex flex-col gap-4">
          {/* Dark-Obsidian Verdict Banner */}
          <div
            className="relative overflow-hidden rounded-2xl border border-emerald-400/25 bg-[#04110e] p-5 text-white shadow-lg"
            style={{
              backgroundImage:
                'radial-gradient(circle at 85% 20%, rgba(52,211,153,0.16), transparent 46%), linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
              backgroundSize: '100% 100%, 28px 28px, 28px 28px',
            }}
          >
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-emerald-300 uppercase">
                  <Trophy className="size-3" /> FY 2025-26 NEW TAX REGIME · REAL IN-HAND VERDICT
                </span>
                <h2 className="mt-1 text-xl font-extrabold tracking-tight">
                  {winner === 'B' ? offerB.company : offerA.company} leads by ₹{diffLpa} LPA (4-yr avg)
                </h2>
                <p className="mt-0.5 text-xs text-emerald-100/75">
                  Includes ₹75k standard deduction, Section 87A rebate up to ₹12L taxable, 4% cess, PF, and city cost-of-living adjustment.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 font-mono">
                <div className="rounded-xl border border-white/12 bg-white/[0.05] px-3.5 py-2.5">
                  <p className="text-[10px] text-white/60 uppercase">Offer A In-Hand</p>
                  <p className="mt-0.5 text-lg font-extrabold text-emerald-300 tabular-nums">
                    ₹{evalA.monthlyInHandInr.toLocaleString('en-IN')}/mo
                  </p>
                  <p className="text-[10px] text-white/55">Yr-1: ₹{evalA.year1TotalLpa}L</p>
                </div>
                <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/12 px-3.5 py-2.5">
                  <p className="text-[10px] text-emerald-200/80 uppercase">Offer B In-Hand</p>
                  <p className="mt-0.5 text-lg font-extrabold text-emerald-200 tabular-nums">
                    ₹{evalB.monthlyInHandInr.toLocaleString('en-IN')}/mo
                  </p>
                  <p className="text-[10px] text-emerald-200/70">Yr-1: ₹{evalB.year1TotalLpa}L</p>
                </div>
              </div>
            </div>
          </div>

          {/* Side-by-Side Offer Inputs */}
          <div className="grid gap-4 lg:grid-cols-2">
            {[
              { key: 'A' as const, offer: offerA, setOffer: setOfferA, result: evalA },
              { key: 'B' as const, offer: offerB, setOffer: setOfferB, result: evalB },
            ].map(({ key, offer, setOffer, result }) => (
              <Card key={key} className={winner === key ? 'border-emerald-500/50 shadow-sm' : undefined}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Calculator className="size-4 text-primary" /> Offer {key}
                    </CardTitle>
                    {winner === key && <Badge variant="success">Higher 4-Yr Comp</Badge>}
                  </div>
                  <CardDescription>All compensation values in ₹ LPA (Lakhs Per Annum)</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="flex flex-col gap-1 text-xs font-medium">
                      Company &amp; Role
                      <Input
                        value={offer.company}
                        onChange={(e) => setOffer({ ...offer, company: e.target.value })}
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-xs font-medium">
                      City (Cost of Living)
                      <Select
                        value={offer.city}
                        onValueChange={(v) => setOffer({ ...offer, city: v as OfferInput['city'] })}
                      >
                        <SelectTrigger aria-label={`Offer ${key} city`}><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {(['Bengaluru', 'Mumbai', 'Hyderabad', 'Pune', 'Remote'] as const).map((c) => (
                            <SelectItem key={c} value={c}>{c}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </label>
                    <label className="flex flex-col gap-1 text-xs font-medium">
                      Fixed Base (LPA)
                      <Input
                        type="number"
                        min={0}
                        step={0.5}
                        value={offer.baseLpa}
                        onChange={(e) => setOffer({ ...offer, baseLpa: Math.max(0, Number(e.target.value) || 0) })}
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-xs font-medium">
                      Annual Bonus / Variable (LPA)
                      <Input
                        type="number"
                        min={0}
                        step={0.5}
                        value={offer.bonusLpa}
                        onChange={(e) => setOffer({ ...offer, bonusLpa: Math.max(0, Number(e.target.value) || 0) })}
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-xs font-medium">
                      4-Yr RSUs / ESOPs Total (LPA)
                      <Input
                        type="number"
                        min={0}
                        step={1}
                        value={offer.equityTotalLpa}
                        onChange={(e) => setOffer({ ...offer, equityTotalLpa: Math.max(0, Number(e.target.value) || 0) })}
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-xs font-medium">
                      Joining / Relocation Bonus (LPA)
                      <Input
                        type="number"
                        min={0}
                        step={0.5}
                        value={offer.joiningLpa}
                        onChange={(e) => setOffer({ ...offer, joiningLpa: Math.max(0, Number(e.target.value) || 0) })}
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-xl border bg-muted/40 p-3 font-mono text-xs">
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase">Est. Tax/Yr</p>
                      <p className="font-bold">₹{result.annualTaxLpa}L</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase">4-Yr Avg TC</p>
                      <p className="font-bold text-primary">₹{result.avg4YrLpa}L</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase">CoL-Adj/Mo</p>
                      <p className="font-bold">₹{result.colAdjustedMonthly.toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Ready-to-Send Negotiation Email */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Sparkles className="size-4 text-primary" /> Counter-Offer Negotiation Draft
                  </CardTitle>
                  <CardDescription>Auto-tailored from your Offer A vs Offer B numbers — edit &amp; send cleanly.</CardDescription>
                </div>
                <Button size="sm" onClick={copyNegotiation} className="gap-1.5">
                  {copiedEmail ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {copiedEmail ? 'Copied!' : 'Copy Email'}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Textarea value={negotiationDraft} readOnly rows={8} className="font-mono text-xs" />
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── TAB 2: ATS RESUME VS JD SCANNER ── */}
        <TabsContent value="ats" className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileSearch className="size-4 text-primary" /> Paste Any Job Description
              </CardTitle>
              <CardDescription>Or load any live verified CareerUp job to score your profile against its keywords.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Select value={selectedJobId} onValueChange={loadJobJd}>
                <SelectTrigger aria-label="Load live CareerUp job">
                  <SelectValue placeholder="Quick-load a live CareerUp job..." />
                </SelectTrigger>
                <SelectContent>
                  {allJobs.slice(0, 12).map((j) => (
                    <SelectItem key={j.id} value={j.id}>
                      {j.title} · {j.company}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Textarea
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                rows={10}
                placeholder="Paste a job description here..."
                className="text-sm"
              />
            </CardContent>
          </Card>

          {/* Dark-Obsidian ATS Score & Keyword Telemetry */}
          <div className="flex flex-col gap-4">
            <div className="relative overflow-hidden rounded-2xl border border-emerald-400/25 bg-[#04110e] p-5 text-white">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="font-mono text-[10px] tracking-[0.16em] text-emerald-300 uppercase">
                    ATS COMPATIBILITY TELEMETRY
                  </span>
                  <p className="mt-1 text-3xl font-extrabold tabular-nums">
                    {atsReport.score}%
                    <span className="ml-2 font-mono text-xs font-medium text-emerald-200/80">
                      ({atsReport.matched.length}/{atsReport.detected.length} keywords)
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-white/65">
                    Scanned against your live CareerUp profile ({me?.skills.length ?? 0} skills).
                  </p>
                </div>
                <Badge className={atsReport.score >= 70 ? 'bg-emerald-500 text-slate-950' : 'bg-amber-400 text-slate-950'}>
                  {atsReport.score >= 75 ? 'ATS Strong' : atsReport.score >= 45 ? 'Needs Boost' : 'Low Match'}
                </Badge>
              </div>

              <div className="mt-4 flex flex-col gap-3">
                <div>
                  <p className="mb-1.5 font-mono text-[10px] text-emerald-300 uppercase">Matched Keywords</p>
                  <div className="flex flex-wrap gap-1.5">
                    {atsReport.matched.length === 0 ? (
                      <span className="text-xs text-white/50">No matching keywords yet.</span>
                    ) : (
                      atsReport.matched.map((sk) => (
                        <span
                          key={sk}
                          className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] text-emerald-200"
                        >
                          <CheckCircle2 className="size-3" /> {sk}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 font-mono text-[10px] text-amber-300 uppercase">
                    Missing Keywords (click to add to profile)
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {atsReport.missing.length === 0 ? (
                      <span className="text-xs text-emerald-300">Every detected JD keyword is on your profile!</span>
                    ) : (
                      atsReport.missing.map((sk) => (
                        <button
                          key={sk}
                          type="button"
                          onClick={(e) => {
                            addSkill(sk);
                            fireConfettiBurst(e.clientX, e.clientY);
                            toast(`Added ${sk} to your profile — ATS score updated!`);
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 font-mono text-[11px] text-amber-200 transition hover:border-amber-300 hover:bg-amber-500/25"
                        >
                          <Plus className="size-3" /> {sk}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>

            {atsReport.bullets.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Suggested XYZ Resume Bullets</CardTitle>
                  <CardDescription>Copy these quantified bullets to close your missing keyword gaps.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-2">
                  {atsReport.bullets.map((b, idx) => (
                    <div key={idx} className="rounded-lg border bg-muted/40 p-2.5 text-xs leading-relaxed">
                      • {b}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* ── TAB 3: DEEP WORK POMODORO SPRINT TIMER ── */}
        <TabsContent value="timer" className="grid gap-4 lg:grid-cols-[1fr_360px]">
          <div
            className="relative flex flex-col items-center justify-center gap-5 overflow-hidden rounded-2xl border border-emerald-400/25 bg-[#04110e] p-8 text-white"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 45%, rgba(52,211,153,0.14), transparent 58%), linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
              backgroundSize: '100% 100%, 28px 28px, 28px 28px',
            }}
          >
            <div className="flex items-center gap-2">
              {[25, 45, 60].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => selectPreset(m)}
                  className={`cursor-pointer rounded-full border px-3.5 py-1 font-mono text-xs font-semibold transition ${
                    presetMins === m
                      ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200'
                      : 'border-white/15 bg-white/[0.04] text-white/70 hover:text-white'
                  }`}
                >
                  {m} min
                </button>
              ))}
            </div>

            {/* Animated SVG Countdown Ring */}
            <div className="relative flex h-48 w-48 items-center justify-center">
              <svg viewBox="0 0 180 180" className="h-48 w-48 -rotate-90" aria-hidden="true">
                <circle cx="90" cy="90" r={timerR} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
                <motion.circle
                  cx="90"
                  cy="90"
                  r={timerR}
                  fill="none"
                  stroke="#34d399"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={timerCirc}
                  animate={{ strokeDashoffset: timerOffset }}
                  transition={{ duration: 0.45, ease: LUXURY_EASE }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-4xl font-extrabold tracking-tight tabular-nums">
                  {mm}:{ss}
                </span>
                <span className="mt-1 font-mono text-[10px] tracking-[0.16em] text-emerald-300 uppercase">
                  {running ? 'DEEP WORK ACTIVE' : 'READY TO SHIP'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <Button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="gap-1.5 rounded-full bg-emerald-500 px-6 text-slate-950 hover:bg-emerald-400"
              >
                {running ? <Pause className="size-4" /> : <Play className="size-4" />}
                {running ? 'Pause Focus' : 'Start Focus'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => selectPreset(presetMins)}
                className="gap-1.5 rounded-full border-white/20 bg-white/[0.06] text-white hover:bg-white/[0.12] hover:text-white"
              >
                <RotateCcw className="size-4" /> Reset
              </Button>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Flame className="size-4 text-warning" /> Log Sprint to MongoDB
              </CardTitle>
              <CardDescription>Turn your focus session into verified Builder XP (+4 XP) &amp; streak credit.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <label className="flex flex-col gap-1 text-xs font-medium">
                Focus Category
                <Select value={sprintFocus} onValueChange={(v) => setSprintFocus(v as SprintFocus)}>
                  <SelectTrigger aria-label="Sprint focus category"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {SPRINT_FOCUSES.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                  </SelectContent>
                </Select>
              </label>
              <label className="flex flex-col gap-1 text-xs font-medium">
                What did you ship / practice?
                <Textarea
                  value={sprintNote}
                  onChange={(e) => setSprintNote(e.target.value)}
                  rows={4}
                  placeholder="e.g. Solved 3 Graph DP problems & pushed TypeScript refactor..."
                />
              </label>
              <Button type="button" onClick={handleLogSprint} className="w-full gap-1.5">
                <Flame className="size-4" /> Log Completed Sprint (+4 XP)
              </Button>
              {loggedCount > 0 && (
                <p className="text-center font-mono text-xs text-emerald-600 dark:text-emerald-400">
                  ✓ {loggedCount} session{loggedCount > 1 ? 's' : ''} logged to your streak today
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}
