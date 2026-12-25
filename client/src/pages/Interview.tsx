// Interview Question Bank with Timed Mock Simulator, Readiness Score & STAR Answer Analyzer (FR33).
import { useEffect, useMemo, useState } from 'react';
import { Clock, Play, RotateCcw, Sparkles, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PageHeader } from '@/components/common';
import { INTERVIEW_QUESTIONS } from '@/data/catalog';
import { useStore } from '@/store';
import { cn } from '@/lib/utils';

function analyzeStar(text: string) {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const hasSituation = /\b(when|during|while|project|context|team|at\s+\w+)\b/i.test(text);
  const hasAction = /\b(built|designed|implemented|refactored|created|fixed|led|debugged|deployed|used)\b/i.test(text);
  const hasResult = /\b(reduced|improved|increased|achieved|result|passed|deployed|saved|\d+%|\d+x)\b/i.test(text);
  const score = (hasSituation ? 30 : 0) + (hasAction ? 35 : 0) + (hasResult ? 35 : 0);
  return { words, hasSituation, hasAction, hasResult, score };
}

export default function Interview() {
  const { me, state, setInterviewNote } = useStore();
  const roles = Object.keys(INTERVIEW_QUESTIONS);
  const [role, setRole] = useState(roles[0] ?? 'Full Stack Intern');
  const [timerOn, setTimerOn] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(120);

  useEffect(() => {
    if (!timerOn) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerOn]);

  const questions = useMemo(() => INTERVIEW_QUESTIONS[role] ?? [], [role]);
  const notes = state.interviewNotes[`${me?.id}:${role}`] ?? {};
  const ratedCount = questions.filter((q) => (notes[q]?.rating ?? 0) > 0).length;
  const avgConfidence = ratedCount
    ? Math.round((questions.reduce((acc, q) => acc + (notes[q]?.rating ?? 0), 0) / (questions.length * 5)) * 100)
    : 0;

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <>
      <PageHeader
        title="Interview Question Bank & Mock Simulator"
        subtitle="Practice role-specific technical & STAR behavioral questions with a 2-minute mock timer and instant answer analysis."
      />
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Role Track &amp; Readiness ({avgConfidence}%)</CardTitle>
            <CardDescription>{ratedCount} of {questions.length} questions rated in {role}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger aria-label="Role"><SelectValue /></SelectTrigger>
              <SelectContent>{roles.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
            </Select>
            <Progress value={avgConfidence} aria-label="Interview readiness score" className="h-2.5" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base"><Clock className="size-4 text-primary" /> 2-Min Mock Timer</CardTitle>
            <CardDescription>Practice concise interview delivery</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between gap-2">
            <span className={cn('font-mono text-2xl font-bold', secondsLeft <= 20 && 'text-destructive')}>{mins}:{secs}</span>
            <div className="flex gap-1.5">
              <Button size="sm" variant={timerOn ? 'secondary' : 'default'} onClick={() => setTimerOn((v) => !v)}>
                <Play className="size-3.5" /> {timerOn ? 'Pause' : 'Start'}
              </Button>
              <Button size="sm" variant="outline" aria-label="Reset timer" onClick={() => { setTimerOn(false); setSecondsLeft(120); }}>
                <RotateCcw className="size-3.5" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-4 flex flex-col gap-3">
        {questions.map((q) => {
          const n = notes[q] ?? { rating: 0, note: '' };
          const star = analyzeStar(n.note);
          return (
            <Card key={q}>
              <CardContent className="flex flex-col gap-3 pt-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="font-medium">{q}</p>
                  {star.words > 0 && (
                    <Badge variant={star.score >= 70 ? 'default' : 'secondary'} className="gap-1">
                      <Sparkles className="size-3" /> STAR {star.score}% · {star.words}w
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-1" role="radiogroup" aria-label="Self rating">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Button key={s} size="icon" variant="ghost" className="size-8" role="radio" aria-checked={n.rating === s} aria-label={`${s} star`} onClick={() => setInterviewNote(role, q, s, n.note)}>
                      <Star className={cn('size-5', s <= n.rating ? 'fill-warning text-warning' : 'text-muted-foreground')} />
                    </Button>
                  ))}
                  <span className="ml-2 text-xs text-muted-foreground">{n.rating ? `Confidence ${n.rating}/5` : 'Rate your confidence'}</span>
                </div>
                <Textarea placeholder="Draft your answer using STAR (Situation, Task, Action, Result + metrics)..." value={n.note} onChange={(e) => setInterviewNote(role, q, n.rating, e.target.value)} aria-label="Notes" />
                {star.words > 0 && (
                  <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                    <span className={star.hasSituation ? 'text-success' : ''}>{star.hasSituation ? '✓' : '○'} Context/Situation</span>
                    <span className={star.hasAction ? 'text-success' : ''}>{star.hasAction ? '✓' : '○'} Concrete Action</span>
                    <span className={star.hasResult ? 'text-success' : ''}>{star.hasResult ? '✓' : '○'} Quantified Result</span>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </>
  );
}
