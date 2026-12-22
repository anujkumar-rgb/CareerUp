// Dedicated Sign Up Page (/signup): creates a real MongoDB account via POST /api/auth/register + auto-login.
import { lazy, Suspense, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Rocket, ShieldCheck, Sparkles, UserPlus } from 'lucide-react';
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
import { useToast } from '@/components/ui/toaster';
import { COLLEGES, ROLES } from '@/data/catalog';
import { useStore } from '@/store';

const CyberMeshCanvas = lazy(() => import('@/components/three/CyberMeshCanvas'));

const GRAD_YEARS = ['2025', '2026', '2027', '2028', '2029', '2030'];

function passwordStrength(pw: string) {
  let score = 0;
  if (pw.length >= 8) score += 35;
  if (/[A-Z]/.test(pw)) score += 20;
  if (/[0-9]/.test(pw)) score += 20;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) score += 25;
  const label = score >= 80 ? 'Strong' : score >= 55 ? 'Good' : score > 0 ? 'Weak' : '';
  return { score, label };
}

export default function Signup() {
  const { me, accent, register, login, logout } = useStore();
  const navigate = useNavigate();
  const toast = useToast();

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

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) { setError('Please enter your full name.'); return; }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) { setError('Enter a valid email address.'); return; }
    if (form.password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return; }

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

    // Auto-sign into the freshly created account so the student lands right on their personalized Command Center.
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
      <div className="careerup-hero relative hidden flex-col justify-between overflow-hidden p-10 text-primary-foreground lg:flex">
        <div className="pointer-events-none absolute inset-0 z-0 opacity-75">
          <Suspense fallback={null}>
            <CyberMeshCanvas variant="auth" accent={accent} nodeCount={10} readiness={90} />
          </Suspense>
        </div>

        <div className="relative z-10 flex items-center justify-between">
          <Link to="/welcome" className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight">
            <span className="flex size-9 items-center justify-center rounded-xl bg-white/15"><Rocket className="size-5" /></span>
            CareerUp Launchpad
          </Link>
          <Button variant="ghost" size="sm" className="text-white hover:bg-white/15 hover:text-white" asChild>
            <Link to="/welcome"><ArrowLeft /> Home</Link>
          </Button>
        </div>

        <div className="relative z-10 flex flex-col gap-5">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-md border border-white/20 bg-slate-950/35 px-2.5 py-1 font-mono text-[10px] tracking-wider uppercase backdrop-blur-xs">
            <Sparkles className="size-3 text-amber-300" /> FREE STUDENT BUILDER ACCOUNT
          </span>
          <h1 className="text-4xl leading-tight font-extrabold tracking-tight">Start shipping your career proof today.</h1>
          <ul className="flex max-w-md flex-col gap-3 text-sm">
            {[
              'Instant 3D Skill Gap analysis tailored to your chosen Target Role',
              'Ship builds on Launchpad, earn XP & climb your campus leaderboard',
              'Book 1-on-1 peer mock interviews & practice in our VS Code sandbox',
              'Real-time Socket.IO messaging & alumni referral playbooks',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5 rounded-xl border border-white/15 bg-slate-950/30 p-3 backdrop-blur-xs">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-300" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 flex items-center gap-2 font-mono text-xs opacity-85">
          <ShieldCheck className="size-4" /> Secured with bcrypt password hashing, JWT auth & Zod validation
        </p>
      </div>

      {/* Right Registration Card */}
      <div className="flex flex-col items-center justify-center gap-4 p-6">
        <div className="flex w-full max-w-lg items-center justify-between">
          <Button variant="ghost" size="sm" asChild><Link to="/welcome"><ArrowLeft /> Back to Home</Link></Button>
          <span className="text-xs text-muted-foreground">
            Have an account? <Link to="/login" className="font-semibold text-primary hover:underline">Log in</Link>
          </span>
        </div>

        {me && (
          <Alert className="w-full max-w-lg">
            <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
              <span>You are currently signed in as <strong>{me.name}</strong>.</span>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => navigate('/')}>Command Center</Button>
                <Button size="sm" variant="secondary" onClick={logout}>Sign out</Button>
              </div>
            </AlertDescription>
          </Alert>
        )}

        <Card className="w-full max-w-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl font-bold"><UserPlus className="size-5 text-primary" /> Create your CareerUp account</CardTitle>
            <CardDescription>Pick your college and target track â€” your Command Center sets up automatically.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <GoogleAuthButton
              mode="signup"
              signupContext={{ college: form.college, targetRole: form.targetRole, gradYear: Number(form.gradYear) || 2027 }}
              onError={setError}
            />
            <form onSubmit={onSubmit}>
              <FieldGroup>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="su-name">Full name</FieldLabel>
                    <Input id="su-name" required placeholder="e.g. Aarav Patel" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="su-email">Email</FieldLabel>
                    <Input id="su-email" type="email" required autoComplete="email" placeholder="you@college.edu" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  </Field>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="su-pass">Password</FieldLabel>
                    <div className="relative">
                      <Input
                        id="su-pass"
                        type={showPw ? 'text' : 'password'}
                        required
                        minLength={8}
                        autoComplete="new-password"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        className="pr-9"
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
                    <Input
                      id="su-confirm"
                      type={showPw ? 'text' : 'password'}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={form.confirm}
                      onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                    />
                  </Field>
                </div>

                {form.password.length > 0 && (
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Password strength</span>
                      <span className="font-semibold text-primary">{pw.label}</span>
                    </div>
                    <Progress value={pw.score} className="h-1.5" />
                  </div>
                )}

                <Field>
                  <FieldLabel htmlFor="su-college">College / University</FieldLabel>
                  <Select value={form.college} onValueChange={(college) => setForm({ ...form, college })}>
                    <SelectTrigger id="su-college"><SelectValue /></SelectTrigger>
                    <SelectContent>{COLLEGES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                </Field>

                <div className="grid gap-4 sm:grid-cols-[1fr_130px]">
                  <Field>
                    <FieldLabel htmlFor="su-role">Target role track</FieldLabel>
                    <Select value={form.targetRole} onValueChange={(targetRole) => setForm({ ...form, targetRole })}>
                      <SelectTrigger id="su-role"><SelectValue /></SelectTrigger>
                      <SelectContent>{ROLES.map((r) => <SelectItem key={r.name} value={r.name}>{r.name}</SelectItem>)}</SelectContent>
                    </Select>
                    <FieldDescription>Powers your 3D Skill Gap & Command Center.</FieldDescription>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="su-year">Grad year</FieldLabel>
                    <Select value={form.gradYear} onValueChange={(gradYear) => setForm({ ...form, gradYear })}>
                      <SelectTrigger id="su-year"><SelectValue /></SelectTrigger>
                      <SelectContent>{GRAD_YEARS.map((y) => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent>
                    </Select>
                  </Field>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Checkbox
                    id="su-oti"
                    checked={form.openToInternships}
                    onCheckedChange={(v) => setForm({ ...form, openToInternships: v === true })}
                  />
                  <Label htmlFor="su-oti" className="text-sm font-normal">Show â€œOpen to Internshipsâ€ badge on my profile</Label>
                </div>

                {error && <FieldError>{error}</FieldError>}

                <LoadingButton type="submit" size="lg" loading={loading} className="w-full">
                  Create Account & Enter Launchpad
                </LoadingButton>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
