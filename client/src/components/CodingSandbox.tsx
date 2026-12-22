// Live in-browser VS Code (Monaco) Interview Coding Sandbox with instant JS test case execution.
import { useState } from 'react';
import Editor, { loader } from '@monaco-editor/react';
import * as monaco from 'monaco-editor';
import EditorWorker from 'monaco-editor/editor/editor.worker.js?worker';
import TsWorker from 'monaco-editor/language/typescript/ts.worker.js?worker';
import { CheckCircle2, Flame, Play, RotateCcw, Terminal, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/toaster';
import { useStore } from '@/store';

// Wire Vite-bundled workers explicitly so Monaco never falls back to relative blob URLs.
(self as unknown as { MonacoEnvironment?: { getWorker: (_id: string, label: string) => Worker } }).MonacoEnvironment = {
  getWorker(_id: string, label: string) {
    if (label === 'typescript' || label === 'javascript') return new TsWorker();
    return new EditorWorker();
  },
};
loader.config({ monaco });

interface Challenge {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium';
  fnName: string;
  prompt: string;
  starter: string;
  tests: { label: string; args: unknown[]; expected: unknown }[];
}

const CHALLENGES: Challenge[] = [
  {
    id: 'two-sum',
    title: 'Two Sum Indices',
    difficulty: 'Easy',
    fnName: 'twoSum',
    prompt: 'Return the indices [i, j] of two numbers in nums that add up to target. Assume exactly one solution.',
    starter: `function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}\n`,
    tests: [
      { label: 'twoSum([2, 7, 11, 15], 9)', args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { label: 'twoSum([3, 2, 4], 6)', args: [[3, 2, 4], 6], expected: [1, 2] },
      { label: 'twoSum([3, 3], 6)', args: [[3, 3], 6], expected: [0, 1] },
    ],
  },
  {
    id: 'group-by',
    title: 'Group Records by Key',
    difficulty: 'Easy',
    fnName: 'groupBy',
    prompt: 'Group an array of objects into a plain object keyed by item[key] (common MERN aggregation helper).',
    starter: `function groupBy(items, key) {\n  return items.reduce((acc, item) => {\n    const k = item[key];\n    (acc[k] ||= []).push(item);\n    return acc;\n  }, {});\n}\n`,
    tests: [
      {
        label: 'Groups jobs by company',
        args: [[{ id: 1, c: 'Google' }, { id: 2, c: 'Razorpay' }, { id: 3, c: 'Google' }], 'c'],
        expected: { Google: [{ id: 1, c: 'Google' }, { id: 3, c: 'Google' }], Razorpay: [{ id: 2, c: 'Razorpay' }] },
      },
      { label: 'Empty array returns {}', args: [[], 'c'], expected: {} },
    ],
  },
  {
    id: 'sliding-max',
    title: 'Max Sum Subarray (Size k)',
    difficulty: 'Medium',
    fnName: 'maxWindowSum',
    prompt: 'Find the maximum sum of any contiguous subarray of length k in O(n) time.',
    starter: `function maxWindowSum(nums, k) {\n  if (nums.length < k || k <= 0) return 0;\n  let sum = 0;\n  for (let i = 0; i < k; i++) sum += nums[i];\n  let best = sum;\n  for (let i = k; i < nums.length; i++) {\n    sum += nums[i] - nums[i - k];\n    if (sum > best) best = sum;\n  }\n  return best;\n}\n`,
    tests: [
      { label: 'maxWindowSum([2, 1, 5, 1, 3, 2], 3)', args: [[2, 1, 5, 1, 3, 2], 3], expected: 9 },
      { label: 'maxWindowSum([2, 3, 4, 1, 5], 2)', args: [[2, 3, 4, 1, 5], 2], expected: 7 },
    ],
  },
  {
    id: 'skill-match',
    title: 'Case-Insensitive Skill Match %',
    difficulty: 'Easy',
    fnName: 'matchSkills',
    prompt: 'Compute rounded match percentage (0â€“100) between a studentâ€™s skills and a jobâ€™s required skills.',
    starter: `function matchSkills(profile, required) {\n  if (!required.length) return 0;\n  const have = new Set(profile.map((s) => s.trim().toLowerCase()));\n  const hits = required.filter((s) => have.has(s.trim().toLowerCase())).length;\n  return Math.round((hits / required.length) * 100);\n}\n`,
    tests: [
      { label: '2 of 4 skills -> 50%', args: [['react', 'Node.js'], ['React', 'Node.js', 'MongoDB', 'Git']], expected: 50 },
      { label: 'All skills -> 100%', args: [['SQL', 'Python'], ['sql', 'python']], expected: 100 },
    ],
  },
];

interface TestOutcome {
  label: string;
  passed: boolean;
  actual: string;
  expected: string;
}

export default function CodingSandbox() {
  const { state, logSprint } = useStore();
  const toast = useToast();
  const [idx, setIdx] = useState(0);
  const challenge = CHALLENGES[idx];
  const [codes, setCodes] = useState<Record<string, string>>(() =>
    Object.fromEntries(CHALLENGES.map((c) => [c.id, c.starter])),
  );
  const [results, setResults] = useState<TestOutcome[]>([]);
  const [runError, setRunError] = useState('');

  const code = codes[challenge.id] ?? challenge.starter;
  const allPassed = results.length === challenge.tests.length && results.every((r) => r.passed);

  const runTests = () => {
    setRunError('');
    try {
      const fn = new Function(`"use strict";\n${code}\nreturn typeof ${challenge.fnName} === 'function' ? ${challenge.fnName} : null;`)() as
        | ((...a: unknown[]) => unknown)
        | null;
      if (!fn) {
        setRunError(`Function "${challenge.fnName}" not found.`);
        setResults([]);
        return;
      }
      const outcomes: TestOutcome[] = challenge.tests.map((tc) => {
        const clonedArgs = JSON.parse(JSON.stringify(tc.args)) as unknown[];
        const actual = fn(...clonedArgs);
        const actualJson = JSON.stringify(actual);
        const expectedJson = JSON.stringify(tc.expected);
        return { label: tc.label, passed: actualJson === expectedJson, actual: actualJson, expected: expectedJson };
      });
      setResults(outcomes);
    } catch (e) {
      setRunError(e instanceof Error ? e.message : String(e));
      setResults([]);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {CHALLENGES.map((c, i) => (
          <Button
            key={c.id}
            size="sm"
            className="rounded-full"
            variant={idx === i ? 'default' : 'outline'}
            onClick={() => { setIdx(i); setResults([]); setRunError(''); }}
          >
            {c.title}
          </Button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Terminal className="size-4 text-primary" /> {challenge.title}
                <Badge variant={challenge.difficulty === 'Easy' ? 'success' : 'warning'}>{challenge.difficulty}</Badge>
              </CardTitle>
              <CardDescription className="mt-1">{challenge.prompt}</CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => { setCodes({ ...codes, [challenge.id]: challenge.starter }); setResults([]); setRunError(''); }}>
                <RotateCcw /> Reset
              </Button>
              <Button size="sm" onClick={runTests}><Play /> Run Tests</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="overflow-hidden rounded-xl border border-slate-800">
            <Editor
              height="270px"
              defaultLanguage="javascript"
              theme={state.theme === 'dark' ? 'vs-dark' : 'vs-dark'}
              value={code}
              onChange={(v) => setCodes({ ...codes, [challenge.id]: v ?? '' })}
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                scrollBeyondLastLine: false,
                padding: { top: 12, bottom: 12 },
                automaticLayout: true,
              }}
            />
          </div>

          {runError && (
            <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 font-mono text-xs text-destructive">
              Runtime Error: {runError}
            </div>
          )}

          {results.length > 0 && (
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold">
                  Test Results: {results.filter((r) => r.passed).length}/{results.length} passed
                </span>
                {allPassed && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      const r = logSprint('DSA Practice', 30, `Solved "${challenge.title}" in the Monaco Live Coding Sandbox`);
                      toast(r.ok ? 'Logged to your Daily Career Sprint (+4 XP)!' : r.error, r.ok ? 'success' : 'error');
                    }}
                  >
                    <Flame className="size-3.5 text-warning" /> Log Solve as Sprint (+4 XP)
                  </Button>
                )}
              </div>
              {results.map((r) => (
                <div key={r.label} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-2.5 font-mono text-xs">
                  <span className="inline-flex items-center gap-2">
                    {r.passed ? <CheckCircle2 className="size-4 text-success" /> : <XCircle className="size-4 text-destructive" />}
                    {r.label}
                  </span>
                  <span className="text-muted-foreground">
                    {r.passed ? `Output: ${r.actual}` : `Expected ${r.expected}, got ${r.actual}`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
