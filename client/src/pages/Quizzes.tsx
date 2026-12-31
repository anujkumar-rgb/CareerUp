// Practice Quizzes & Mock Exams: 14 server-graded tracks with animated SVG circular progress rings,
// staggered card reveals, and a lightweight canvas confetti celebration burst on passing.
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Award, CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageHeader } from '@/components/common';
import ProgressRing from '@/components/ProgressRing';
import { LUXURY_EASE } from '@/components/MotionPrimitives';
import { fireConfettiBurst } from '@/lib/confetti';
import { QUIZZES } from '@/data/catalog';
import { QUIZ_PASS_PERCENT } from '@/lib/rules';
import { useStore } from '@/store';
import { cn } from '@/lib/utils';
import type { QuizQuestion } from '@/data/types';

const QUESTIONS_PER_QUIZ = 5;
const pick = (qs: QuizQuestion[]) => [...qs].sort(() => Math.random() - 0.5).slice(0, QUESTIONS_PER_QUIZ);

function QuizRunner({ skill, onExit }: { skill: string; onExit: () => void }) {
  const { submitQuiz } = useStore();
  const questions = useMemo(() => pick(QUIZZES.find((q) => q.skill === skill)?.questions ?? []), [skill]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<{ score: number; passed: boolean } | null>(null);
  const answeredCount = Object.keys(answers).length;
  const done = answeredCount === questions.length;
  const ringPct = result
    ? Math.round((result.score / Math.max(1, questions.length)) * 100)
    : Math.round((answeredCount / Math.max(1, questions.length)) * 100);

  const submit = () => {
    const score = questions.filter((q, i) => answers[i] === q.answer).length;
    const responses = questions.map((q, i) => ({ text: q.text, choice: answers[i] }));
    const passed = submitQuiz(skill, score, questions.length, QUIZ_PASS_PERCENT, responses);
    setResult({ score, passed });
    if (passed) {
      fireConfettiBurst();
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle>{skill} mock exam</CardTitle>
          <CardDescription>{questions.length} questions · pass mark {QUIZ_PASS_PERCENT}%</CardDescription>
        </div>
        <ProgressRing
          value={ringPct}
          size={58}
          strokeWidth={5}
          label={result ? 'Exam score' : 'Questions answered'}
          indicatorClassName={result ? (result.passed ? 'text-success' : 'text-destructive') : undefined}
        />
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {questions.map((q, i) => (
          <fieldset key={q.text} className="flex flex-col gap-2" disabled={Boolean(result)}>
            <legend className="mb-1 font-medium">{i + 1}. {q.text}</legend>
            {q.options.map((o, j) => {
              const chosen = answers[i] === j;
              const reveal = Boolean(result);
              return (
                <label key={o} className={cn('flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm transition-colors', chosen && !reveal && 'border-primary bg-accent', reveal && j === q.answer && 'border-success bg-success/10', reveal && chosen && j !== q.answer && 'border-destructive bg-destructive/5')}>
                  <input type="radio" name={`q${i}`} className="accent-primary" checked={chosen} onChange={() => setAnswers({ ...answers, [i]: j })} />
                  <span className="flex-1">{o}</span>
                  {reveal && j === q.answer && <CheckCircle2 className="size-4 text-success" />}
                  {reveal && chosen && j !== q.answer && <XCircle className="size-4 text-destructive" />}
                </label>
              );
            })}
          </fieldset>
        ))}
        {result ? (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-muted/40 p-4">
            <Badge variant={result.passed ? 'success' : 'destructive'} className="text-sm">
              Score {result.score}/{questions.length}
            </Badge>
            <span className="text-sm">
              {result.passed
                ? `Passed! CareerUp automatically issued your ${skill} Skill Mastery QR certificate and Quiz Pass badge.`
                : 'Not passed yet. Review the answers and try again.'}
            </span>
            {result.passed && (
              <Button size="sm" asChild>
                <Link to="/certificates"><Award className="size-4" /> View QR Certificate</Link>
              </Button>
            )}
            <Button variant="outline" onClick={onExit}>Back to mock exams</Button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Button disabled={!done} onClick={submit}>Submit answers</Button>
            <Button variant="ghost" onClick={onExit}>Cancel</Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function Quizzes() {
  const { me, state } = useStore();
  const [active, setActive] = useState<string | null>(null);
  const history = state.quizResults.filter((r) => r.userId === me?.id).sort((a, b) => b.date.localeCompare(a.date));
  const badges = (state.badges[me?.id ?? ''] ?? []).filter((b) => b.endsWith('Quiz Pass'));

  const bestScoreBySkill = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of history) {
      const pct = Math.round((r.score / Math.max(1, r.total)) * 100);
      if (pct > (map.get(r.skill) ?? -1)) map.set(r.skill, pct);
    }
    return map;
  }, [history]);

  const passedCount = QUIZZES.filter((q) => badges.includes(`${q.skill} Quiz Pass`)).length;
  const overallPct = QUIZZES.length ? Math.round((passedCount / QUIZZES.length) * 100) : 0;

  if (active) return <><PageHeader title="Practice Quizzes & Mock Exams" /><QuizRunner skill={active} onExit={() => setActive(null)} /></>;

  return (
    <>
      <PageHeader
        title="Practice Quizzes & Mock Exams"
        subtitle="Test a skill across 14 exam tracks. Pass with 80%+ to celebrate and automatically earn a verified QR certificate."
      />

      <Card>
        <CardContent className="flex flex-wrap items-center gap-4">
          <ProgressRing value={overallPct} size={64} strokeWidth={5.5} label="Mock exams mastered" />
          <div className="min-w-[200px] flex-1">
            <p className="text-base font-semibold">{passedCount} of {QUIZZES.length} mock exams mastered</p>
            <p className="text-xs text-muted-foreground">
              Every passing score triggers an automatic cryptographically signed QR certificate in your Certificates vault.
            </p>
          </div>
          <Badge variant="secondary" className="gap-1.5 font-mono text-xs">
            <Sparkles className="size-3.5 text-primary" /> {history.length} Total Attempts
          </Badge>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {QUIZZES.map((q, idx) => {
          const passed = badges.includes(`${q.skill} Quiz Pass`);
          const bestPct = bestScoreBySkill.get(q.skill) ?? (passed ? 100 : 0);
          return (
            <motion.div
              key={q.skill}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: Math.min(idx, 8) * 0.045, ease: LUXURY_EASE }}
              className="h-full"
            >
              <Card className="h-full">
                <CardContent className="flex h-full flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-lg font-semibold">{q.skill}</p>
                      <p className="text-xs text-muted-foreground">
                        {QUESTIONS_PER_QUIZ} random questions from a bank of {q.questions.length}
                      </p>
                    </div>
                    <ProgressRing value={bestPct} size={46} strokeWidth={4} label={`${q.skill} best score`} />
                  </div>
                  <div className="flex flex-col gap-2.5">
                    {passed && <Badge variant="success" className="w-fit"><Award className="size-3.5" /> Badge &amp; QR Earned</Badge>}
                    <Button onClick={() => setActive(q.skill)}>{passed ? 'Retake exam' : 'Start mock exam'}</Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <Card>
        <CardHeader><CardTitle>Score history</CardTitle></CardHeader>
        <CardContent>
          {history.length === 0 ? <p className="text-sm text-muted-foreground">No attempts yet.</p> : (
            <Table>
              <TableHeader><TableRow><TableHead>Skill</TableHead><TableHead>Score</TableHead><TableHead>Result</TableHead><TableHead>Date</TableHead></TableRow></TableHeader>
              <TableBody>{history.map((r) => <TableRow key={r.id}><TableCell>{r.skill}</TableCell><TableCell>{r.score}/{r.total}</TableCell><TableCell><Badge variant={r.passed ? 'success' : 'destructive'}>{r.passed ? 'Passed' : 'Try again'}</Badge></TableCell><TableCell>{new Date(r.date).toLocaleString()}</TableCell></TableRow>)}</TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </>
  );
}
