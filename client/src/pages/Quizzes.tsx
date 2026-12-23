// Practice Quizzes: 5 random MCQs per skill, history and badges (FR27).
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageHeader } from '@/components/common';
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
  const done = Object.keys(answers).length === questions.length;

  const submit = () => {
    const score = questions.filter((q, i) => answers[i] === q.answer).length;
    const responses = questions.map((q, i) => ({ text: q.text, choice: answers[i] }));
    const passed = submitQuiz(skill, score, questions.length, QUIZ_PASS_PERCENT, responses);
    setResult({ score, passed });
  };

  return (
    <Card>
      <CardHeader><CardTitle>{skill} quiz</CardTitle><CardDescription>{questions.length} questions · pass mark {QUIZ_PASS_PERCENT}%</CardDescription></CardHeader>
      <CardContent className="flex flex-col gap-5">
        {questions.map((q, i) => (
          <fieldset key={q.text} className="flex flex-col gap-2" disabled={Boolean(result)}>
            <legend className="mb-1 font-medium">{i + 1}. {q.text}</legend>
            {q.options.map((o, j) => {
              const chosen = answers[i] === j;
              const reveal = Boolean(result);
              return (
                <label key={o} className={cn('flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm', chosen && !reveal && 'border-primary bg-accent', reveal && j === q.answer && 'border-success bg-success/10', reveal && chosen && j !== q.answer && 'border-destructive bg-destructive/5')}>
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
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant={result.passed ? 'success' : 'destructive'} className="text-sm">Score {result.score}/{questions.length}</Badge>
            <span className="text-sm">
              {result.passed
                ? `Passed! CareerUp automatically issued your ${skill} Skill Mastery QR certificate and Quiz Pass badge.`
                : 'Not passed yet. Review the answers and try again.'}
            </span>
            {result.passed && (
              <Button size="sm" asChild>
                <Link to="/certificates"><Award className="size-4" /> View Certificate</Link>
              </Button>
            )}
            <Button variant="outline" onClick={onExit}>Back to quizzes</Button>
          </div>
        ) : (
          <div className="flex gap-2"><Button disabled={!done} onClick={submit}>Submit answers</Button><Button variant="ghost" onClick={onExit}>Cancel</Button></div>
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
  if (active) return <><PageHeader title="Practice Quizzes" /><QuizRunner skill={active} onExit={() => setActive(null)} /></>;
  return (
    <>
      <PageHeader title="Practice Quizzes" subtitle="Test a skill. Pass with 80%+ to automatically earn a verified Skill Mastery QR certificate and badge." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {QUIZZES.map((q) => (
          <Card key={q.skill}>
            <CardContent className="flex flex-col gap-3">
              <p className="text-lg font-semibold">{q.skill}</p>
              <p className="text-sm text-muted-foreground">{QUESTIONS_PER_QUIZ} random questions from a bank of {q.questions.length}</p>
              {badges.includes(`${q.skill} Quiz Pass`) && <Badge variant="success" className="w-fit"><Award /> Badge earned</Badge>}
              <Button onClick={() => setActive(q.skill)}>Start quiz</Button>
            </CardContent>
          </Card>
        ))}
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
