// Dedicated 4-Step Animated Onboarding Wizard (/signup):
// Segmented top progress bar (Step X of 4), custom vector illustration with animated dotted path,
// outlined icon-prefixed inputs, rounded pill CTA, and real MongoDB registration + auto-login.
import { lazy, Suspense, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, GraduationCap, Lock, Mail, Rocket,
  ShieldCheck, Sparkles, Target, User,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LoadingButton } from '@/components/common';
import GoogleAuthButton from '@/components/GoogleAuthButton';
import { CheckmarkDraw } from '@/components/MotionPrimitives';
import { useToast } from '@/components/ui/toaster';
import { COLLEGES, ROLES } from '@/data/catalog';
import { useStore } from '@/store';

const CyberMeshCanvas = lazy(() => import('@/components/three/CyberMeshCanvas'));

const GRAD_YEARS = ['2025', '2026', '2027', '2028', '2029', '2030'];

const STEP_META = [
  { step: 1, title: 'Your builder identity', subtitle: 'Start with your name and campus or personal email.' },
  { step: 2, title: 'Secure your launchpad', subtitle: 'Choose a strong password (hashed server-side with bcrypt).' },
  { step: 3, title: 'Campus & target track', subtitle: 'Personalize your 3D Skill Gap & placement playbooks.' },
  { step: 4, title: 'Ready to launch', subtitle: 'Review your profile and enter your Command Center.' },
] as const;

function passwordStrength(pw: string) {
  let score = 0;
  if (pw.length >= 8) score += 35;
  if (/[A-Z]/.test(pw)) score += 20;
  if (/[0-9]/.test(pw)) score += 20;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) score += 25;
  const label = score >= 80 ? 'Strong' : score >= 55 ? 'Good' : score > 0 ? 'Weak' : '';
  return { score, label };
}

/** Custom lightweight vector illustration with animated dotted journey path */
function OnboardingPathIllustration({ step }: { step: number }) {
  const nodes = [
    { x: 36, y: 46, label: 'ID' },
    { x: 118, y: 22, label: 'KEY' },
    { x: 202, y: 46, label: 'TRACK' },
    { x: 284, y: 22, label: 'SHIP' },
  ];
  return (
    <div className="flex items-center justify-center rounded-2xl border bg-muted/40 px-4 py-3">
      <svg viewBox="0 0 320 68" className="h-16 w-full max-w-[320px]" aria-hidden="true">
        <path
          d="M 36 46 Q 77 10 118 22 T 202 46 T 284 22"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.2"
          strokeWidth="2"
        />
        <path
          d="M 36 46 Q 77 10 118 22 T 202 46 T 284 22"
          fill="none"
          stroke="var(--primary)"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="animate-dotted-path"
        />
        {nodes.map((n, i) => {
          const active = i + 1 <= step;
          const current = i + 1 === step;
          return (
            <g key={n.label}>
              {current && (
                <circle cx={n.x} cy={n.y} r="13" fill="var(--primary)" opacity="0.18" />
              )}
              <circle
                cx={n.x}
                cy={n.y}
                r="8"
                fill={active ? 'var(--primary)' : 'var(--card)'}
                stroke={active ? 'var(--primary)' : 'var(--border)'}
                strokeWidth="2"
              />
              <text
                x={n.x}
                y={n.y + 19}
                textAnchor="middle"
                fontSize="8"
                fontFamily="JetBrains Mono, monospace"
                fill="currentColor"
                opacity={active ? 0.9 : 0.45}
              >
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function Signup() {
  const { me, accent, register, login, logout } = useStore();
  const navigate = useNavigate();
  const toast = useToast();

  const [step, setStep] = useState(1);
  const [dir, setDir] = useState(1);
  const [shakeCount, setShakeCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirm: '',
    college: COLLEGES[0] ?? 'SRTCE, Maharashtra',
    targetRole: ROLES[0]?.name ?? 'Full Stack Intern',
    gradYear: '2027',
    openToInternships: true,
  });

  const pw = useMemo(() => passwordStrength(form.password), [form.password]);
  const currentMeta = STEP_META[step - 1] ?? STEP_META[0];

  const failValidation = (msg: string) => {
    setError(msg);
    setShakeCount((c) => c + 1);
    return false;
  };

  const validateCurrentStep = () => {
    setError('');
    if (step === 1) {
      if (!form.name.trim()) return failValidation('Please enter your full name.');
      if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return failValidation('Enter a valid email address.');
    }
    if (step === 2) {
      if (form.password.length < 8) return failValidation('Password must be at least 8 characters.');
      if (form.password !== form.confirm) return failValidation('Passwords do not match.');
    }
    return true;
  };

  const nextStep = () => {
    if (!validateCurrentStep()) return;
    setDir(1);
    setStep((s) => Math.min(4, s + 1));
  };

  const prevStep = () => {
    setError('');
    setDir(-1);
    setStep((s) => Math.max(1, s - 1));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 4) {
      nextStep();
      return;
    }
    if (!validateCurrentStep()) return;

    setLoading(true);
    const created = await register(form.name, form.email, form.password, form.college, {
      targetRole: form.targetRole,
      gradYear: Number(form.gradYear) || 2027,
      openToInternships: form.openToInternships,
    });
    if (!created.ok) {
      setLoading(false);
      setError(created.error);
      return;
    }

    const loggedIn = await login(form.email, form.password);
    setLoading(false);
    if (loggedIn.ok) {
      toast(`Welcome to CareerUp, ${form.name.trim().split(' ')[0]}!`);
      navigate('/');
    } else {
      toast('Account created! Please log in.');
      navigate('/login');
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left 3D Brand Showcase */}
      <div className="aura-obsidian relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:flex">
        <div aria-hidden="true" className="aura-rings pointer-events-none absolute inset-0 opacity-75" />
        <div className="pointer-events-none absolute inset-0 z-0 opacity-65">
          <Suspense fallback={null}>
            <CyberMeshCanvas variant="auth" accent={accent} nodeCount={10} readiness={90} />
          </Suspense>
        </div>

        <div className="relative z-10 flex items-center justify-between">
          <Link to="/welcome" className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight">
            <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-500 text-slate-950">
              <Rocket className="size-5" />
            </span>
            CareerUp Launchpad
          </Link>
          <Button variant="ghost" size="sm" className="rounded-full text-white hover:bg-white/15 hover:text-white" asChild>
            <Link to="/welcome"><ArrowLeft className="size-4" /> Home</Link>
          </Button>
        </div>

        <div className="relative z-10 flex flex-col gap-5">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-emerald-300 uppercase backdrop-blur-xs">
            <Sparkles className="size-3 text-amber-300" /> 4-STEP STUDENT ONBOARDING
          </span>
          <h1 className="font-editorial text-5xl leading-[1.04] font-normal tracking-tight">
            Start shipping your <span className="italic text-emerald-300">career proof</span> today.
          </h1>
          <ul className="flex max-w-md flex-col gap-3 text-sm">
            {[
              'Instant 3D Skill Gap analysis tailored to your chosen Target Role',
              'Ship builds on Launchpad, earn XP & climb your campus leaderboard',
              'Book 1-on-1 peer mock interviews & practice in our VS Code sandbox',
              'Real-time Socket.IO messaging & verifiable QR certificates',
            ].map((item) => (
              <li key={item} className="ambient-glass flex items-start gap-2.5 rounded-xl p-3 text-slate-200">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 flex items-center gap-2 font-mono text-xs text-slate-400">
          <ShieldCheck className="size-4 text-emerald-400" /> Secured with bcrypt hashing, JWT auth, RBAC &amp; Zod validation
        </p>
      </div>

      {/* Right Multi-Step Onboarding Wizard Card */}
      <div className="flex flex-col items-center justify-center gap-4 p-6">
        <div className="flex w-full max-w-lg items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full" asChild>
            <Link to="/welcome"><ArrowLeft className="size-4" /> Back to Home</Link>
          </Button>
          <span className="text-xs text-muted-foreground">
            Have an account? <Link to="/login" className="font-semibold text-primary hover:underline">Log in</Link>
          </span>
        </div>

        {me && (
          <Alert className="w-full max-w-lg">
            <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
              <span>Signed in as <strong>{me.name}</strong>.</span>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => navigate('/')}>Command Center</Button>
                <Button size="sm" variant="secondary" onClick={logout}>Sign out</Button>
              </div>
            </AlertDescription>
          </Alert>
        )}

        <Card className="w-full max-w-lg overflow-hidden shadow-sm">
          <CardHeader className="gap-3">
            {/* Segmented Top Progress Bar (Step X of 4) */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
                <span className="font-semibold text-primary uppercase">Step {step} of 4</span>
                <span>{Math.round((step / 4) * 100)}% complete</span>
              </div>
              <div className="grid grid-cols-4 gap-2" role="progressbar" aria-valuenow={step} aria-valuemin={1} aria-valuemax={4}>
                {[1, 2, 3, 4].map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={s > step}
                    onClick={() => { if (s < step) { setDir(-1); setStep(s); setError(''); } }}
                    aria-label={`Step ${s}`}
                    className={`h-1.5 rounded-full transition-all ${
                      s <= step ? 'bg-primary' : 'bg-muted'
                    }`}
                  />
                ))}
              </div>
            </div>

            <OnboardingPathIllustration step={step} />

            <div>
              <CardTitle className="text-2xl font-bold tracking-tight">{currentMeta.title}</CardTitle>
              <CardDescription className="mt-1">{currentMeta.subtitle}</CardDescription>
            </div>
          </CardHeader>

          <CardContent className="flex flex-col gap-4">
            {step === 1 && (
              <GoogleAuthButton
                mode="signup"
                signupContext={{ college: form.college, targetRole: form.targetRole, gradYear: Number(form.gradYear) || 2027 }}
                onError={setError}
              />
            )}

            <form onSubmit={onSubmit}>
              <AnimatePresence mode="wait" custom={dir}>
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: dir * 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: dir * -20 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  <FieldGroup>
                    {step === 1 && (
                      <>
                        <Field>
                          <FieldLabel htmlFor="su-name">Full name</FieldLabel>
                          <div className="relative">
                            <User className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                              id="su-name"
                              required
                              autoFocus
                              placeholder="e.g. Aarav Patel"
                              value={form.name}
                              onChange={(e) => setForm({ ...form, name: e.target.value })}
                              className="pl-9"
                            />
                          </div>
                        </Field>
                        <Field>
                          <FieldLabel htmlFor="su-email">Email address</FieldLabel>
                          <div className="relative">
                            <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                              id="su-email"
                              type="email"
                              required
                              autoComplete="email"
                              placeholder="you@college.edu"
                              value={form.email}
                              onChange={(e) => setForm({ ...form, email: e.target.value })}
                              className="pl-9"
                            />
                          </div>
                        </Field>
                      </>
                    )}

                    {step === 2 && (
                      <>
                        <Field>
                          <FieldLabel htmlFor="su-pass">Password</FieldLabel>
                          <div className="relative">
                            <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                              id="su-pass"
                              type={showPw ? 'text' : 'password'}
                              required
                              autoFocus
                              minLength={8}
                              autoComplete="new-password"
                              value={form.password}
                              onChange={(e) => setForm({ ...form, password: e.target.value })}
                              className="pr-9 pl-9"
                            />
                            <button
                              type="button"
                              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                              onClick={() => setShowPw((v) => !v)}
                              aria-label={showPw ? 'Hide password' : 'Show password'}
                            >
                              {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                            </button>
                          </div>
                        </Field>
                        <Field>
                          <FieldLabel htmlFor="su-confirm">Confirm password</FieldLabel>
                          <div className="relative">
                            <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                              id="su-confirm"
                              type={showPw ? 'text' : 'password'}
                              required
                              minLength={8}
                              autoComplete="new-password"
                              value={form.confirm}
                              onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                              className="pl-9"
                            />
                          </div>
                        </Field>
                        {form.password.length > 0 && (
                          <div className="flex flex-col gap-1">
                            <div className="flex justify-between text-xs">
                              <span className="text-muted-foreground">Password strength</span>
                              <span className="font-semibold text-primary">{pw.label}</span>
                            </div>
                            <Progress value={pw.score} className="h-1.5" />
                          </div>
                        )}
                      </>
                    )}

                    {step === 3 && (
                      <>
                        <Field>
                          <FieldLabel htmlFor="su-college" className="inline-flex items-center gap-1.5">
                            <GraduationCap className="size-3.5 text-primary" /> College / University
                          </FieldLabel>
                          <Select value={form.college} onValueChange={(college) => setForm({ ...form, college })}>
                            <SelectTrigger id="su-college"><SelectValue /></SelectTrigger>
                            <SelectContent>{COLLEGES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                          </Select>
                        </Field>
                        <div className="grid gap-4 sm:grid-cols-[1fr_130px]">
                          <Field>
                            <FieldLabel htmlFor="su-role" className="inline-flex items-center gap-1.5">
                              <Target className="size-3.5 text-primary" /> Target role track
                            </FieldLabel>
                            <Select value={form.targetRole} onValueChange={(targetRole) => setForm({ ...form, targetRole })}>
                              <SelectTrigger id="su-role"><SelectValue /></SelectTrigger>
                              <SelectContent>{ROLES.map((r) => <SelectItem key={r.name} value={r.name}>{r.name}</SelectItem>)}</SelectContent>
                            </Select>
                            <FieldDescription>Powers your 3D Skill Gap &amp; Command Center.</FieldDescription>
                          </Field>
                          <Field>
                            <FieldLabel htmlFor="su-year">Grad year</FieldLabel>
                            <Select value={form.gradYear} onValueChange={(gradYear) => setForm({ ...form, gradYear })}>
                              <SelectTrigger id="su-year"><SelectValue /></SelectTrigger>
                              <SelectContent>{GRAD_YEARS.map((y) => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent>
                            </Select>
                          </Field>
                        </div>
                      </>
                    )}

                    {step === 4 && (
                      <>
                        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                          <CheckmarkDraw className="shrink-0 text-emerald-500" />
                          <span>All steps verified — ready to launch your CareerUp Command Center.</span>
                        </div>
                        <div className="flex flex-col gap-2.5 rounded-2xl border bg-muted/40 p-4 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Builder</span>
                            <span className="font-semibold text-foreground">{form.name}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Email</span>
                            <span className="font-mono text-foreground">{form.email}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Campus</span>
                            <span className="font-medium text-foreground">{form.college} ({form.gradYear})</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Target Track</span>
                            <span className="font-semibold text-primary">{form.targetRole}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <Checkbox
                            id="su-oti"
                            checked={form.openToInternships}
                            onCheckedChange={(v) => setForm({ ...form, openToInternships: v === true })}
                          />
                          <Label htmlFor="su-oti" className="text-sm font-normal">
                            Show “Open to Internships” badge on my profile
                          </Label>
                        </div>
                      </>
                    )}

                    {error && (
                      <motion.div
                        key={shakeCount}
                        animate={{ x: [0, -6, 6, -4, 4, 0] }}
                        transition={{ duration: 0.34 }}
                      >
                        <FieldError>{error}</FieldError>
                      </motion.div>
                    )}

                    <div className="flex items-center gap-2 pt-2">
                      {step > 1 && (
                        <Button type="button" variant="outline" size="lg" onClick={prevStep} className="rounded-full">
                          <ArrowLeft className="size-4" /> Back
                        </Button>
                      )}
                      {step < 4 ? (
                        <Button type="submit" size="lg" className="flex-1 rounded-full">
                          Continue <ArrowRight className="size-4" />
                        </Button>
                      ) : (
                        <LoadingButton type="submit" size="lg" loading={loading} className="flex-1 rounded-full">
                          Create Account &amp; Launch <ArrowRight className="size-4" />
                        </LoadingButton>
                      )}
                    </div>
                  </FieldGroup>
                </motion.div>
              </AnimatePresence>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
