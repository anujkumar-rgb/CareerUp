// Login / Register (FR1). Passwords are hashed with bcrypt on the server; sessions use a JWT.
import { lazy, Suspense, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, BookMarked, KeyRound, Phone, Rocket, ShieldCheck, Swords } from 'lucide-react';
import { api, setToken } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LoadingButton } from '@/components/common';
import GoogleAuthButton from '@/components/GoogleAuthButton';
import { COLLEGES, DEMO_EMAIL, DEMO_PASSWORD } from '@/data/catalog';
import { useStore } from '@/store';

const CyberMeshCanvas = lazy(() => import('@/components/three/CyberMeshCanvas'));

export default function Auth() {
  const { me, accent, login, verifyMfaLogin, register } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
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
    else setError(r.error);
  };

  const onVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaChallenge) return;
    setError('');
    setLoading(true);
    const r = await verifyMfaLogin(mfaChallenge.challengeId, mfaCode, mfaMethod);
    setLoading(false);
    if (r.ok) navigate('/');
    else setError(r.error);
  };

  const onRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (reg.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(reg.email)) {
      setError('Enter a valid email address.');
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
      setError(r.error);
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
      setError(err instanceof Error ? err.message : 'Failed to send OTP');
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
      setError(err instanceof Error ? err.message : 'OTP verification failed');
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="careerup-hero relative hidden flex-col justify-between overflow-hidden p-10 text-primary-foreground lg:flex">
        <div className="pointer-events-none absolute inset-0 z-0 opacity-75">
          <Suspense fallback={null}>
            <CyberMeshCanvas variant="auth" accent={accent} nodeCount={10} readiness={85} />
          </Suspense>
        </div>
        <div className="relative z-10 flex items-center gap-2.5 text-xl font-extrabold tracking-tight"><span className="flex size-9 items-center justify-center rounded-xl bg-white/15"><Rocket className="size-5" /></span> CareerUp Launchpad</div>
        <div className="relative z-10 flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-md border border-white/20 bg-slate-950/35 px-2.5 py-1 font-mono text-[10px] tracking-wider uppercase backdrop-blur-xs">
              <span className="size-1.5 animate-pulse rounded-full bg-emerald-300" /> MERN · THREE.JS WEBGL · BUILDER LAUNCHPAD
            </span>
            <h1 className="text-4xl leading-tight font-extrabold tracking-tight">Build proof, not just a profile.</h1>
            <p className="max-w-md text-base opacity-90">Your student career launchpad built on MERN — ship projects, practice mock interviews with peers, and read real campus placement playbooks.</p>
          </div>
          <div className="grid max-w-md gap-3">
            {[
              { icon: Rocket, title: 'Ship Launchpad', desc: 'Launch builds, earn Rocket Boosts & structured peer reviews.' },
              { icon: Swords, title: 'Peer Prep Arena', desc: 'Book 1-on-1 mock interviews & get honest resume roasts.' },
              { icon: BookMarked, title: 'Placement Playbooks', desc: 'Company-by-company rounds, real questions & alumni tips.' },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3 rounded-xl border border-white/15 bg-slate-950/30 p-3 backdrop-blur-xs">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/15"><item.icon className="size-4" /></span>
                <div><p className="text-sm font-semibold">{item.title}</p><p className="text-xs opacity-85">{item.desc}</p></div>
              </div>
            ))}
          </div>
        </div>
        <p className="relative z-10 font-mono text-xs opacity-80">CareerUp · Student Builder & Career Launchpad · Full MERN + Three.js</p>
      </div>
      <div className="flex flex-col items-center justify-center gap-4 p-6">
        <div className="flex w-full max-w-md items-center justify-between">
          <Button variant="ghost" size="sm" asChild><Link to="/welcome"><ArrowLeft /> Back to Home</Link></Button>
          <span className="text-xs text-muted-foreground">
            New here? <Link to="/signup" className="font-semibold text-primary hover:underline">Sign up</Link>
          </span>
        </div>
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-xl">Welcome to CareerUp</CardTitle>
            <CardDescription>Log in or create your student account.</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={tab} onValueChange={(v) => { setTab(v); setError(''); setNotice(''); }}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="phone" className="gap-1"><Phone className="size-3.5" /> Phone OTP</TabsTrigger>
                <TabsTrigger value="register">Register</TabsTrigger>
              </TabsList>
              {notice && <Alert variant="success"><AlertDescription>{notice}</AlertDescription></Alert>}
              <TabsContent value="login">
                {mfaChallenge ? (
                  <form onSubmit={onVerifyMfa} className="flex flex-col gap-3 pt-2">
                    <div className="flex items-start gap-2.5 rounded-xl border border-primary/30 bg-primary/10 p-3 text-xs">
                      <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                      <div>
                        <p className="font-semibold text-foreground">Two-Factor Verification Required</p>
                        <p className="text-muted-foreground">Enter the 6-digit code from your authenticator app (or a recovery code) for <strong>{mfaChallenge.email}</strong>.</p>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <Button type="button" size="sm" variant={mfaMethod === 'totp' ? 'default' : 'outline'} className="h-7 flex-1 text-xs" onClick={() => { setMfaMethod('totp'); setMfaCode(''); }}>
                        <ShieldCheck className="size-3.5" /> 6-Digit TOTP
                      </Button>
                      <Button type="button" size="sm" variant={mfaMethod === 'recovery' ? 'default' : 'outline'} className="h-7 flex-1 text-xs" onClick={() => { setMfaMethod('recovery'); setMfaCode(''); }}>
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
                    {error && <FieldError>{error}</FieldError>}
                    <LoadingButton type="submit" loading={loading}>Verify & Sign In</LoadingButton>
                    <button type="button" className="text-xs text-muted-foreground underline" onClick={() => { setMfaChallenge(null); setError(''); }}>
                      ← Use a different account
                    </button>
                  </form>
                ) : (
                  <div className="flex flex-col gap-3 pt-2">
                    <GoogleAuthButton
                      mode="signin"
                      onMfaRequired={(ch) => { setMfaChallenge(ch); setMfaCode(''); setMfaMethod('totp'); }}
                      onError={setError}
                    />
                    <form onSubmit={onLogin}>
                      <FieldGroup>
                      <Field>
                        <FieldLabel htmlFor="l-email">Email</FieldLabel>
                        <Input id="l-email" type="email" required autoComplete="email" value={login_.email} onChange={(e) => setLogin({ ...login_, email: e.target.value })} />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="l-pass">Password</FieldLabel>
                        <Input id="l-pass" type="password" required autoComplete="current-password" value={login_.password} onChange={(e) => setLogin({ ...login_, password: e.target.value })} />
                      </Field>
                      {tab === 'login' && error && <FieldError>{error}</FieldError>}
                      <LoadingButton type="submit" loading={loading}>Login</LoadingButton>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                        <button type="button" className="text-left underline" onClick={() => setLogin({ email: DEMO_EMAIL, password: DEMO_PASSWORD })}>
                          Use demo account ({DEMO_EMAIL})
                        </button>
                        <Link to="/signup" className="font-semibold text-primary hover:underline">Create an account →</Link>
                      </div>
                    </FieldGroup>
                  </form>
                  </div>
                )}
              </TabsContent>
              <TabsContent value="phone">
                <motion.div key={otpSent ? 'otp-step' : 'phone-step'} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
                {!otpSent ? (
                  <form onSubmit={onSendOtp} className="pt-2">
                    <FieldGroup>
                      <Field>
                        <FieldLabel htmlFor="p-phone">Mobile Number</FieldLabel>
                        <Input
                          id="p-phone"
                          type="tel"
                          required
                          placeholder="+91 98765 43210"
                          value={phoneInput}
                          onChange={(e) => setPhoneInput(e.target.value)}
                        />
                        <FieldDescription>Enter a 10-digit Indian mobile number or E.164 format (+91...).</FieldDescription>
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="p-name">Full Name (for new accounts)</FieldLabel>
                        <Input
                          id="p-name"
                          placeholder="e.g. Anuj Jha"
                          value={phoneName}
                          onChange={(e) => setPhoneName(e.target.value)}
                        />
                      </Field>
                      {tab === 'phone' && error && <FieldError>{error}</FieldError>}
                      <LoadingButton type="submit" loading={loading}>Send 6-Digit OTP</LoadingButton>
                    </FieldGroup>
                  </form>
                ) : (
                  <form onSubmit={onVerifyOtp} className="pt-2">
                    <FieldGroup>
                      {demoOtpHint && (
                        <div className="rounded-lg border border-primary/30 bg-primary/10 p-3 text-xs">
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
                      {tab === 'phone' && error && <FieldError>{error}</FieldError>}
                      <LoadingButton type="submit" loading={loading}>Verify OTP &amp; Sign In</LoadingButton>
                      <button
                        type="button"
                        className="text-xs text-muted-foreground underline"
                        onClick={() => { setOtpSent(false); setOtpInput(''); setDemoOtpHint(''); setError(''); }}
                      >
                        ← Change phone number or resend OTP
                      </button>
                    </FieldGroup>
                  </form>
                )}
                </motion.div>
              </TabsContent>
              <TabsContent value="register">
                <form onSubmit={onRegister}>
                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor="r-name">Full name</FieldLabel>
                      <Input id="r-name" required value={reg.name} onChange={(e) => setReg({ ...reg, name: e.target.value })} />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="r-email">Email</FieldLabel>
                      <Input id="r-email" type="email" required value={reg.email} onChange={(e) => setReg({ ...reg, email: e.target.value })} />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="r-pass">Password</FieldLabel>
                      <Input id="r-pass" type="password" required minLength={8} value={reg.password} onChange={(e) => setReg({ ...reg, password: e.target.value })} />
                      <FieldDescription>At least 8 characters.</FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="r-college">College</FieldLabel>
                      <Select value={reg.college} onValueChange={(college) => setReg({ ...reg, college })}>
                        <SelectTrigger id="r-college"><SelectValue /></SelectTrigger>
                        <SelectContent>{COLLEGES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                      </Select>
                    </Field>
                    {tab === 'register' && error && <FieldError>{error}</FieldError>}
                    <LoadingButton type="submit" loading={loading}>Create account</LoadingButton>
                  </FieldGroup>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
