// Login / Phone OTP / Register (FR1) with smooth fluid screen transitions across auth modes.
import { lazy, Suspense, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft, ArrowRight, BookMarked, KeyRound, Lock, Mail, Phone, Rocket, ShieldCheck, Swords, User,
} from 'lucide-react';
import { api, setToken } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LoadingButton } from '@/components/common';
import GoogleAuthButton from '@/components/GoogleAuthButton';
import { SPRING_SNAPPY } from '@/components/MotionPrimitives';
import { COLLEGES, DEMO_EMAIL, DEMO_PASSWORD } from '@/data/catalog';
import { useStore } from '@/store';

const CyberMeshCanvas = lazy(() => import('@/components/three/CyberMeshCanvas'));

export default function Auth() {
  const { me, accent, login, verifyMfaLogin, register } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [shakeCount, setShakeCount] = useState(0);
  const [notice, setNotice] = useState('');

  const triggerError = (msg: string) => {
    setError(msg);
    setShakeCount((c) => c + 1);
  };
  const [login_, setLogin] = useState({ email: '', password: '' });
  const [mfaChallenge, setMfaChallenge] = useState<{ challengeId: string; email: string } | null>(null);
  const [mfaCode, setMfaCode] = useState('');
  const [mfaMethod, setMfaMethod] = useState<'totp' | 'recovery'>('totp');
  const [reg, setReg] = useState({ name: '', email: '', password: '', college: COLLEGES[0] });
  const [phoneInput, setPhoneInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [phoneName, setPhoneName] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [demoOtpHint, setDemoOtpHint] = useState('');

  if (me) {
    return <Navigate to="/" replace />;
  }

  const onLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const r = await login(login_.email, login_.password);
    setLoading(false);
    if (r.ok && r.requiresMfa) {
      setMfaChallenge({ challengeId: r.challengeId, email: r.email });
      setMfaCode('');
      setMfaMethod('totp');
      return;
    }
    if (r.ok) navigate('/');
    else triggerError(r.error);
  };

  const onVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaChallenge) return;
    setError('');
    setLoading(true);
    const r = await verifyMfaLogin(mfaChallenge.challengeId, mfaCode, mfaMethod);
    setLoading(false);
    if (r.ok) navigate('/');
    else triggerError(r.error);
  };

  const onRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (reg.password.length < 8) {
      triggerError('Password must be at least 8 characters.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(reg.email)) {
      triggerError('Enter a valid email address.');
      return;
    }
    setLoading(true);
    const r = await register(reg.name, reg.email, reg.password, reg.college);
    setLoading(false);
    if (r.ok) {
      setNotice('Account created. Please log in.');
      setLogin({ email: reg.email, password: '' });
      setTab('login');
    } else {
      triggerError(r.error);
    }
  };

  const onSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const r = await api.post<{ ok: boolean; phone: string; demoMode?: boolean; demoOtp?: string }>('/auth/phone/send-otp', { phone: phoneInput });
      setOtpSent(true);
      setDemoOtpHint(r.demoMode && r.demoOtp ? r.demoOtp : '');
      setNotice(`6-digit OTP sent to ${r.phone} (valid for 5 minutes).`);
    } catch (err) {
      triggerError(err instanceof Error ? err.message : 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const onVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const r = await api.post<{ ok: boolean; token: string }>('/auth/phone/verify-otp', {
        phone: phoneInput,
        otp: otpInput,
        name: phoneName,
      });
      setToken(r.token);
      window.location.href = '/';
    } catch (err) {
      triggerError(err instanceof Error ? err.message : 'OTP verification failed');
      setLoading(false);
    }
  };

  const activeViewKey = mfaChallenge ? 'mfa' : tab === 'phone' ? (otpSent ? 'phone-verify' : 'phone-send') : tab;

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="aura-obsidian relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:flex">
        <div aria-hidden="true" className="aura-rings pointer-events-none absolute inset-0 opacity-75" />
        <div className="pointer-events-none absolute inset-0 z-0 opacity-65">
          <Suspense fallback={null}>
            <CyberMeshCanvas variant="auth" accent={accent} nodeCount={10} readiness={85} />
          </Suspense>
        </div>
        <div className="relative z-10 flex items-center gap-2.5 text-xl font-extrabold tracking-tight">
          <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-500 text-slate-950">
            <Rocket className="size-5" />
          </span>
          CareerUp Launchpad
        </div>
        <div className="relative z-10 flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-emerald-300 uppercase backdrop-blur-xs">
              <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" /> MERN · THREE.JS WEBGL · BUILDER LAUNCHPAD
            </span>
            <h1 className="font-editorial text-5xl leading-[1.05] font-normal tracking-tight">
              Build <span className="italic text-emerald-300">proof,</span> not just a profile.
            </h1>
            <p className="max-w-md text-sm text-slate-300">
              Your student career launchpad built on MERN — ship projects, practice mock interviews with peers, and read real campus placement playbooks.
            </p>
          </div>
          <div className="grid max-w-md gap-3">
            {[
              { icon: Rocket, title: 'Ship Launchpad', desc: 'Launch builds, earn Rocket Boosts & structured peer reviews.' },
              { icon: Swords, title: 'Peer Prep Arena', desc: 'Book 1-on-1 mock interviews & get honest resume roasts.' },
              { icon: BookMarked, title: 'Placement Playbooks', desc: 'Company-by-company rounds, real questions & alumni tips.' },
            ].map((item) => (
              <div key={item.title} className="ambient-glass flex items-start gap-3 rounded-xl p-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-300">
                  <item.icon className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{item.title}</p>
                  <p className="text-xs text-slate-400">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="relative z-10 font-mono text-xs text-slate-400">
          CareerUp · Student Builder &amp; Career Launchpad · Full MERN + Three.js
        </p>
      </div>

      <div className="flex flex-col items-center justify-center gap-4 p-6">
        <div className="flex w-full max-w-md items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full" asChild>
            <Link to="/welcome"><ArrowLeft className="size-4" /> Back to Home</Link>
          </Button>
          <span className="text-xs text-muted-foreground">
            New here? <Link to="/signup" className="font-semibold text-primary hover:underline">4-Step Sign up</Link>
          </span>
        </div>

        <Card className="w-full max-w-md overflow-hidden shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl font-bold">Welcome to CareerUp</CardTitle>
            <CardDescription>Log in with Email, Google, or 6-digit Phone OTP.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {/* Shared-Element layoutId Spring-Morphing Auth Tabs */}
            <div className="grid w-full grid-cols-3 rounded-full bg-muted p-1" role="tablist" aria-label="Authentication methods">
              {([
                { id: 'login', label: 'Login' },
                { id: 'phone', label: 'Phone OTP', icon: Phone },
                { id: 'register', label: 'Register' },
              ] as const).map((item) => {
                const active = tab === item.id;
                const Icon = 'icon' in item ? item.icon : null;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => { setTab(item.id); setMfaChallenge(null); setError(''); setNotice(''); }}
                    className={`relative inline-flex items-center justify-center gap-1 rounded-full py-1.5 text-xs font-semibold transition-colors ${
                      active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="auth-tab-pill"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded-full bg-background shadow-xs"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1">
                      {Icon && <Icon className="size-3.5" />} {item.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {notice && <Alert variant="success"><AlertDescription>{notice}</AlertDescription></Alert>}

            <AnimatePresence mode="wait">
              <motion.div
                key={activeViewKey}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                {mfaChallenge ? (
                  <form onSubmit={onVerifyMfa} className="flex flex-col gap-3 pt-1">
                    <div className="flex items-start gap-2.5 rounded-xl border border-primary/30 bg-primary/10 p-3 text-xs">
                      <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                      <div>
                        <p className="font-semibold text-foreground">Two-Factor Verification Required</p>
                        <p className="text-muted-foreground">Enter the 6-digit code from your authenticator app (or a recovery code) for <strong>{mfaChallenge.email}</strong>.</p>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <Button type="button" size="sm" variant={mfaMethod === 'totp' ? 'default' : 'outline'} className="h-8 flex-1 rounded-full text-xs" onClick={() => { setMfaMethod('totp'); setMfaCode(''); }}>
                        <ShieldCheck className="size-3.5" /> 6-Digit TOTP
                      </Button>
                      <Button type="button" size="sm" variant={mfaMethod === 'recovery' ? 'default' : 'outline'} className="h-8 flex-1 rounded-full text-xs" onClick={() => { setMfaMethod('recovery'); setMfaCode(''); }}>
                        <KeyRound className="size-3.5" /> Recovery Code
                      </Button>
                    </div>
                    <Field>
                      <FieldLabel htmlFor="mfa-code">{mfaMethod === 'totp' ? 'Authenticator Code' : 'Recovery Backup Code'}</FieldLabel>
                      <Input
                        id="mfa-code"
                        required
                        autoFocus
                        value={mfaCode}
                        onChange={(e) => setMfaCode(e.target.value)}
                        placeholder={mfaMethod === 'totp' ? '123456' : 'ABCD-1234'}
                        className="font-mono tracking-widest"
                      />
                    </Field>
                    {error && (
                      <motion.div key={shakeCount} animate={{ x: [0, -6, 6, -4, 4, 0] }} transition={{ duration: 0.34 }}>
                        <FieldError>{error}</FieldError>
                      </motion.div>
                    )}
                    <LoadingButton type="submit" loading={loading} className="rounded-full">
                      Verify &amp; Sign In <ArrowRight className="size-4" />
                    </LoadingButton>
                    <button type="button" className="text-xs text-muted-foreground underline" onClick={() => { setMfaChallenge(null); setError(''); }}>
                      ← Use a different account
                    </button>
                  </form>
                ) : tab === 'login' ? (
                  <div className="flex flex-col gap-3 pt-1">
                    <GoogleAuthButton
                      mode="signin"
                      onMfaRequired={(ch) => { setMfaChallenge(ch); setMfaCode(''); setMfaMethod('totp'); }}
                      onError={setError}
                    />
                    <form onSubmit={onLogin}>
                      <FieldGroup>
                        <Field>
                          <FieldLabel htmlFor="l-email">Email</FieldLabel>
                          <div className="relative">
                            <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input id="l-email" type="email" required autoComplete="email" value={login_.email} onChange={(e) => setLogin({ ...login_, email: e.target.value })} className="pl-9" />
                          </div>
                        </Field>
                        <Field>
                          <FieldLabel htmlFor="l-pass">Password</FieldLabel>
                          <div className="relative">
                            <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input id="l-pass" type="password" required autoComplete="current-password" value={login_.password} onChange={(e) => setLogin({ ...login_, password: e.target.value })} className="pl-9" />
                          </div>
                        </Field>
                        {error && (
                      <motion.div key={shakeCount} animate={{ x: [0, -6, 6, -4, 4, 0] }} transition={{ duration: 0.34 }}>
                        <FieldError>{error}</FieldError>
                      </motion.div>
                    )}
                        <LoadingButton type="submit" loading={loading} className="rounded-full">
                          Sign In <ArrowRight className="size-4" />
                        </LoadingButton>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                          <button type="button" className="text-left underline" onClick={() => setLogin({ email: DEMO_EMAIL, password: DEMO_PASSWORD })}>
                            Use demo account ({DEMO_EMAIL})
                          </button>
                          <Link to="/signup" className="font-semibold text-primary hover:underline">Create an account →</Link>
                        </div>
                      </FieldGroup>
                    </form>
                  </div>
                ) : tab === 'phone' ? (
                  !otpSent ? (
                    <form onSubmit={onSendOtp} className="pt-1">
                      <FieldGroup>
                        <Field>
                          <FieldLabel htmlFor="p-phone">Mobile Number</FieldLabel>
                          <div className="relative">
                            <Phone className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                              id="p-phone"
                              type="tel"
                              required
                              placeholder="+91 98765 43210"
                              value={phoneInput}
                              onChange={(e) => setPhoneInput(e.target.value)}
                              className="pl-9"
                            />
                          </div>
                          <FieldDescription>Enter a valid 10-digit Indian mobile number or E.164 format (+91...).</FieldDescription>
                        </Field>
                        <Field>
                          <FieldLabel htmlFor="p-name">Full Name (for new accounts)</FieldLabel>
                          <div className="relative">
                            <User className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                              id="p-name"
                              placeholder="e.g. Anuj Jha"
                              value={phoneName}
                              onChange={(e) => setPhoneName(e.target.value)}
                              className="pl-9"
                            />
                          </div>
                        </Field>
                        {error && (
                      <motion.div key={shakeCount} animate={{ x: [0, -6, 6, -4, 4, 0] }} transition={{ duration: 0.34 }}>
                        <FieldError>{error}</FieldError>
                      </motion.div>
                    )}
                        <LoadingButton type="submit" loading={loading} className="rounded-full">
                          Send 6-Digit OTP <ArrowRight className="size-4" />
                        </LoadingButton>
                      </FieldGroup>
                    </form>
                  ) : (
                    <form onSubmit={onVerifyOtp} className="pt-1">
                      <FieldGroup>
                        {demoOtpHint && (
                          <div className="rounded-xl border border-primary/30 bg-primary/10 p-3 text-xs">
                            <p className="font-semibold text-foreground">Demo Mode OTP (Free Tier)</p>
                            <p className="mt-0.5 text-muted-foreground">
                              Your 6-digit verification code is <strong className="font-mono text-sm tracking-widest text-foreground">{demoOtpHint}</strong>
                            </p>
                          </div>
                        )}
                        <Field>
                          <FieldLabel htmlFor="p-otp">Enter 6-Digit OTP</FieldLabel>
                          <Input
                            id="p-otp"
                            required
                            autoFocus
                            maxLength={6}
                            placeholder="123456"
                            className="font-mono tracking-widest"
                            value={otpInput}
                            onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          />
                        </Field>
                        {error && (
                      <motion.div key={shakeCount} animate={{ x: [0, -6, 6, -4, 4, 0] }} transition={{ duration: 0.34 }}>
                        <FieldError>{error}</FieldError>
                      </motion.div>
                    )}
                        <LoadingButton type="submit" loading={loading} className="rounded-full">
                          Verify OTP &amp; Sign In <ArrowRight className="size-4" />
                        </LoadingButton>
                        <button
                          type="button"
                          className="text-xs text-muted-foreground underline"
                          onClick={() => { setOtpSent(false); setOtpInput(''); setDemoOtpHint(''); setError(''); }}
                        >
                          ← Change phone number or resend OTP
                        </button>
                      </FieldGroup>
                    </form>
                  )
                ) : (
                  <form onSubmit={onRegister} className="pt-1">
                    <FieldGroup>
                      <Field>
                        <FieldLabel htmlFor="r-name">Full name</FieldLabel>
                        <div className="relative">
                          <User className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                          <Input id="r-name" required value={reg.name} onChange={(e) => setReg({ ...reg, name: e.target.value })} className="pl-9" />
                        </div>
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="r-email">Email</FieldLabel>
                        <div className="relative">
                          <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                          <Input id="r-email" type="email" required value={reg.email} onChange={(e) => setReg({ ...reg, email: e.target.value })} className="pl-9" />
                        </div>
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="r-pass">Password</FieldLabel>
                        <div className="relative">
                          <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                          <Input id="r-pass" type="password" required minLength={8} value={reg.password} onChange={(e) => setReg({ ...reg, password: e.target.value })} className="pl-9" />
                        </div>
                        <FieldDescription>At least 8 characters.</FieldDescription>
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="r-college">College</FieldLabel>
                        <Select value={reg.college} onValueChange={(college) => setReg({ ...reg, college })}>
                          <SelectTrigger id="r-college"><SelectValue /></SelectTrigger>
                          <SelectContent>{COLLEGES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                        </Select>
                      </Field>
                      {error && (
                      <motion.div key={shakeCount} animate={{ x: [0, -6, 6, -4, 4, 0] }} transition={{ duration: 0.34 }}>
                        <FieldError>{error}</FieldError>
                      </motion.div>
                    )}
                      <LoadingButton type="submit" loading={loading} className="rounded-full">
                        Create account <ArrowRight className="size-4" />
                      </LoadingButton>
                    </FieldGroup>
                  </form>
                )}
              </motion.div>
            </AnimatePresence>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
