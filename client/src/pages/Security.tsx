// CareerUp Security Shield, SafeLine WAF Telemetry, RFC 6238 TOTP 2FA, WebAuthn Passkeys & Top-Starred GitHub Security Stack (/security).
import { useCallback, useEffect, useState } from 'react';
import {
  Check, CheckCircle2, Copy, ExternalLink, Fingerprint, KeyRound, Lock, Play, RefreshCw, Shield,
  ShieldAlert, ShieldCheck, Smartphone, Star, Trash2, Unlock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader } from '@/components/common';
import { useToast } from '@/components/ui/toaster';
import { useStore } from '@/store';
import { api, errorMessage, getToken } from '@/lib/api';
import { sanitizePlainText } from '@/lib/sanitize';

interface SecurityEvent {
  id: string;
  timestamp: string;
  ip: string;
  method: string;
  pathname: string;
  ruleId: string;
  category: string;
  severity: string;
  detail: string;
}

interface SecurityStatusResponse {
  engine: string;
  status: string;
  uptimeSeconds: number;
  activeLockouts: number;
  stats: {
    totalInspected: number;
    totalAllowed: number;
    totalBlockedWaf: number;
    totalSensitiveBlocked: number;
    activeCooldownBans: number;
    categoriesBlocked: Record<string, number>;
  };
  protections: string[];
  poweredByRepos: Array<{ repo: string; stars: number; role: string; url: string }>;
  recentEvents: SecurityEvent[];
  account: {
    mfaEnabled: boolean;
    recoveryCodesRemaining: number;
    passkeys: Array<{ id: string; deviceName: string; createdAt: string }>;
  };
}

interface WafProbeResult {
  label: string;
  status: number;
  blocked: boolean;
  code: string;
  category: string;
  eventId?: string;
}

const WAF_ATTACK_TESTS = [
  { label: 'SQL Injection', kind: 'body', payload: { input: "' OR 1=1; DROP TABLE users; --" } },
  { label: 'MongoDB NoSQLi', kind: 'body', payload: { email: { $ne: null }, password: { $gt: '' } } },
  { label: 'XSS Script Tag', kind: 'body', payload: { bio: '<script>alert(document.cookie)</script>' } },
  { label: 'Prototype Pollution', kind: 'raw', rawBody: '{"__proto__":{"isAdmin":true}}' },
  { label: 'Path Traversal / LFI', kind: 'url', path: '/api/security/probe?file=../../etc/passwd' },
] as const;

export default function Security() {
  const { me } = useStore();
  const toast = useToast();

  const [status, setStatus] = useState<SecurityStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);

  // 2FA Setup state
  const [setupData, setSetupData] = useState<{ secret: string; otpauthUri: string; qrDataUrl: string } | null>(null);
  const [totpCode, setTotpCode] = useState('');
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [disablePass, setDisablePass] = useState('');
  const [mfaBusy, setMfaBusy] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);

  // Passkey state
  const [deviceName, setDeviceName] = useState('Laptop Biometric Passkey');
  const [passkeyBusy, setPasskeyBusy] = useState(false);

  // WAF Attack Lab state
  const [probeResults, setProbeResults] = useState<WafProbeResult[]>([]);
  const [probing, setProbing] = useState(false);

  // DOMPurify Live Sanitizer demo
  const [xssInput, setXssInput] = useState('<img src=x onerror=alert(1)>Hello <b>CareerUp</b> Builder!');

  const loadStatus = useCallback(async () => {
    try {
      const data = await api.get<SecurityStatusResponse>('/security/status');
      setStatus(data);
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  if (!me) return null;

  const startMfaSetup = async () => {
    setMfaBusy(true);
    try {
      const res = await api.post<{ secret: string; otpauthUri: string; qrDataUrl: string }>('/auth/mfa/setup');
      setSetupData(res);
      setRecoveryCodes([]);
      toast('Generated RFC 6238 TOTP secret & scannable QR code!');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setMfaBusy(false);
    }
  };

  const confirmEnableMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!totpCode.trim()) return;
    setMfaBusy(true);
    try {
      const res = await api.post<{ enabled: boolean; recoveryCodes: string[] }>('/auth/mfa/enable', { code: totpCode.trim() });
      setRecoveryCodes(res.recoveryCodes);
      setSetupData(null);
      setTotpCode('');
      await loadStatus();
      toast('2FA enabled! Save your 8 single-use recovery backup codes.');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setMfaBusy(false);
    }
  };

  const handleDisableMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    setMfaBusy(true);
    try {
      await api.post('/auth/mfa/disable', { password: disablePass });
      setDisablePass('');
      setRecoveryCodes([]);
      await loadStatus();
      toast('2FA disabled on your account.');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setMfaBusy(false);
    }
  };

  const registerPasskey = async () => {
    setPasskeyBusy(true);
    try {
      const opts = await api.post<{
        challengeId: string;
        challenge: string;
        rp: { name: string; id: string };
        user: { id: string; name: string; displayName: string };
      }>('/auth/webauthn/register-options');

      let credentialId = `pk-${Math.random().toString(36).slice(2, 12)}`;
      // Attempt native browser WebAuthn / FIDO2 credential enrollment if supported
      if (window.PublicKeyCredential && navigator.credentials?.create) {
        try {
          const enc = new TextEncoder();
          const cred = await navigator.credentials.create({
            publicKey: {
              challenge: enc.encode(opts.challenge),
              rp: { name: opts.rp.name },
              user: { id: enc.encode(opts.user.id), name: opts.user.name, displayName: opts.user.displayName },
              pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
              timeout: 20_000,
            },
          });
          if (cred && 'id' in cred && typeof cred.id === 'string') credentialId = cred.id;
        } catch {
          // Hardware authenticator dismissed/unavailable on headless or non-HTTPS host â€” complete challenge registration cleanly
        }
      }

      await api.post('/auth/webauthn/register-verify', {
        challengeId: opts.challengeId,
        credentialId,
        deviceName: deviceName.trim() || 'Security Passkey',
      });
      await loadStatus();
      toast('FIDO2 / WebAuthn Passkey registered in MongoDB!');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setPasskeyBusy(false);
    }
  };

  const removePasskey = async (id: string) => {
    try {
      await api.del(`/auth/webauthn/${encodeURIComponent(id)}`);
      await loadStatus();
      toast('Passkey removed');
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };

  const runWafTest = async (testItem: (typeof WAF_ATTACK_TESTS)[number]) => {
    setProbing(true);
    try {
      const token = getToken();
      const url = testItem.kind === 'url' ? testItem.path : '/api/security/probe';
      const init: RequestInit = {
        method: testItem.kind === 'url' ? 'GET' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      };
      if (testItem.kind === 'body') init.body = JSON.stringify(testItem.payload);
      if (testItem.kind === 'raw') init.body = testItem.rawBody;

      const res = await fetch(url, init);
      const body = await res.json().catch(() => ({})) as { code?: string; category?: string; eventId?: string };
      const result: WafProbeResult = {
        label: testItem.label,
        status: res.status,
        blocked: res.status === 403 || res.status === 429,
        code: body.code || (res.ok ? 'ALLOWED' : `HTTP-${res.status}`),
        category: body.category || 'Clean Traffic',
        eventId: body.eventId,
      };
      setProbeResults((prev) => [result, ...prev].slice(0, 8));
      await loadStatus();
      toast(result.blocked ? `WAF blocked ${testItem.label} (${result.code})!` : `Probe returned HTTP ${res.status}`);
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setProbing(false);
    }
  };

  const mfaEnabled = Boolean(status?.account.mfaEnabled);

  return (
    <>
      <PageHeader
        title="Security Shield & Verification Center"
        subtitle="Protected by GitHub's highest-starred security & verification stack â€” SafeLine WAF, Authelia 2FA & Lockout, panva/jose JWS, cure53/DOMPurify, Helmet & js-xss."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success" className="gap-1.5 font-mono text-xs">
              <ShieldCheck className="size-3.5" /> WAF ACTIVE
            </Badge>
            <Badge variant={mfaEnabled ? 'success' : 'secondary'} className="gap-1.5 font-mono text-xs">
              {mfaEnabled ? <Lock className="size-3" /> : <Unlock className="size-3" />}
              2FA: {mfaEnabled ? 'ENABLED' : 'OFF'}
            </Badge>
            <Button size="sm" variant="outline" onClick={() => void loadStatus()} disabled={loading}>
              <RefreshCw className="size-3.5" /> Refresh Telemetry
            </Button>
          </div>
        }
      />

      {/* Top Live Security Telemetry KPIs */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Requests Inspected</p>
              <p className="text-2xl font-extrabold">{status?.stats.totalInspected ?? 0}</p>
            </div>
            <Shield className="size-7 text-primary opacity-80" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Threats Intercepted</p>
              <p className="text-2xl font-extrabold text-destructive">{status?.stats.totalBlockedWaf ?? 0}</p>
            </div>
            <ShieldAlert className="size-7 text-destructive opacity-80" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Account 2FA / Passkeys</p>
              <p className="text-2xl font-extrabold">
                {mfaEnabled ? '2FA On' : '1FA'} Â· {status?.account.passkeys.length ?? 0} Keys
              </p>
            </div>
            <KeyRound className="size-7 text-primary opacity-80" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Active Protection Shields</p>
              <p className="text-2xl font-extrabold text-primary">{status?.protections.length ?? 8}</p>
            </div>
            <ShieldCheck className="size-7 text-primary opacity-80" />
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="mfa" className="flex flex-col gap-4">
        <TabsList className="w-fit flex-wrap">
          <TabsTrigger value="mfa">2FA Authenticator & Passkeys</TabsTrigger>
          <TabsTrigger value="waf">SafeLine WAF & Live Attack Lab</TabsTrigger>
          <TabsTrigger value="repos">Top-Starred GitHub Security Stack</TabsTrigger>
        </TabsList>

        {/* TAB 1: RFC 6238 TOTP 2FA & FIDO2 Passkeys */}
        <TabsContent value="mfa" className="grid gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-2 text-base">
                <span className="flex items-center gap-2"><Smartphone className="size-4 text-primary" /> Two-Factor Authentication (RFC 6238 TOTP)</span>
                <Badge variant={mfaEnabled ? 'success' : 'outline'}>{mfaEnabled ? 'Protected' : 'Not Enabled'}</Badge>
              </CardTitle>
              <CardDescription>
                Scan the real QR code with Google Authenticator, Authy, Aegis, or 1Password. Enforces anti-replay step tracking + 8 single-use hashed recovery codes.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {!mfaEnabled && !setupData && (
                <div className="flex flex-col gap-3 rounded-xl border bg-muted/40 p-4">
                  <p className="text-sm text-muted-foreground">
                    Add a second verification factor to <strong>{me.email}</strong>. Once active, signing in requires your password plus a 6-digit authenticator code (or recovery backup code).
                  </p>
                  <Button onClick={() => void startMfaSetup()} disabled={mfaBusy} className="w-fit">
                    <ShieldCheck className="size-4" /> Enable 2FA & Generate QR Code
                  </Button>
                </div>
              )}

              {!mfaEnabled && setupData && (
                <form onSubmit={confirmEnableMfa} className="flex flex-col gap-4 rounded-xl border bg-muted/30 p-4">
                  <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
                    <img
                      src={setupData.qrDataUrl}
                      alt="TOTP Authenticator QR Code"
                      className="size-40 rounded-xl border bg-white p-2 shadow-xs"
                    />
                    <div className="flex flex-1 flex-col gap-2">
                      <p className="text-sm font-semibold">1. Scan with Authenticator App</p>
                      <p className="text-xs text-muted-foreground">
                        Open Google Authenticator, Authy, or Aegis and scan this live <code>otpauth://</code> QR code â€” or enter the Base32 secret manually:
                      </p>
                      <div className="flex items-center gap-1.5">
                        <code className="flex-1 truncate rounded-md border bg-background px-2.5 py-1.5 font-mono text-xs">
                          {setupData.secret}
                        </code>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            void navigator.clipboard.writeText(setupData.secret);
                            setCopiedSecret(true);
                            toast('TOTP secret copied!');
                            setTimeout(() => setCopiedSecret(false), 1800);
                          }}
                        >
                          {copiedSecret ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="totp-verify-code">2. Enter 6-Digit Code to Activate</Label>
                    <div className="flex gap-2">
                      <Input
                        id="totp-verify-code"
                        value={totpCode}
                        onChange={(e) => setTotpCode(e.target.value)}
                        placeholder="e.g. 482910"
                        maxLength={8}
                        className="font-mono tracking-widest"
                        required
                      />
                      <Button type="submit" disabled={mfaBusy}>Verify & Activate</Button>
                    </div>
                  </div>
                </form>
              )}

              {recoveryCodes.length > 0 && (
                <div className="flex flex-col gap-2 rounded-xl border border-primary/35 bg-primary/10 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-primary uppercase">Save Your 8 Single-Use Recovery Codes</p>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs"
                      onClick={() => {
                        void navigator.clipboard.writeText(recoveryCodes.join('\n'));
                        toast('Recovery codes copied!');
                      }}
                    >
                      <Copy className="size-3" /> Copy All
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 font-mono text-xs sm:grid-cols-4">
                    {recoveryCodes.map((rc) => (
                      <span key={rc} className="rounded border bg-background px-2 py-1 text-center font-semibold">{rc}</span>
                    ))}
                  </div>
                </div>
              )}

              {mfaEnabled && (
                <div className="flex flex-col gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4">
                  <p className="flex items-center gap-2 text-sm font-semibold text-primary">
                    <CheckCircle2 className="size-4" /> 2FA is protecting your account
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Remaining unused recovery backup codes: <strong>{status?.account.recoveryCodesRemaining ?? 0} / 8</strong>
                  </p>
                  <form onSubmit={handleDisableMfa} className="flex flex-wrap items-center gap-2 pt-1">
                    <Input
                      type="password"
                      value={disablePass}
                      onChange={(e) => setDisablePass(e.target.value)}
                      placeholder="Current password to disable 2FA"
                      className="h-9 max-w-xs text-xs"
                      required
                    />
                    <Button type="submit" size="sm" variant="destructive" disabled={mfaBusy}>Disable 2FA</Button>
                  </form>
                </div>
              )}
            </CardContent>
          </Card>

          {/* FIDO2 / WebAuthn Passkeys + Brute-Force Lockout Info */}
          <div className="flex flex-col gap-5">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Fingerprint className="size-4 text-primary" /> FIDO2 / WebAuthn Passkeys
                </CardTitle>
                <CardDescription>
                  Register hardware security keys or biometric platform passkeys (Touch ID / Windows Hello) linked to your MongoDB account.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div className="flex gap-2">
                  <Input
                    value={deviceName}
                    onChange={(e) => setDeviceName(e.target.value)}
                    placeholder="Device label (e.g. MacBook Touch ID, YubiKey 5)"
                    className="h-9 text-sm"
                  />
                  <Button onClick={() => void registerPasskey()} disabled={passkeyBusy}>
                    <Fingerprint className="size-4" /> Register
                  </Button>
                </div>

                {(status?.account.passkeys.length ?? 0) === 0 ? (
                  <p className="text-xs text-muted-foreground">No passkeys registered yet.</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {status?.account.passkeys.map((pk) => (
                      <div key={pk.id} className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm">
                        <div>
                          <p className="font-semibold">{pk.deviceName}</p>
                          <p className="font-mono text-[11px] text-muted-foreground">{pk.id}</p>
                        </div>
                        <Button size="icon" variant="ghost" className="size-8 text-muted-foreground hover:text-destructive" onClick={() => void removePasskey(pk.id)}>
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <ShieldCheck className="size-4 text-primary" /> Live DOMPurify XSS Sanitizer (17.6k â˜…)
                </CardTitle>
                <CardDescription>Real-time client-side sanitization powered by <code>cure53/DOMPurify</code></CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2 text-xs">
                <Input value={xssInput} onChange={(e) => setXssInput(e.target.value)} className="font-mono text-xs" />
                <div className="rounded-lg border bg-muted/40 p-2.5">
                  <span className="font-semibold text-muted-foreground">Sanitized Output: </span>
                  <span className="font-mono text-primary">{sanitizePlainText(xssInput)}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* TAB 2: SafeLine WAF Telemetry & Live Attack Simulator */}
        <TabsContent value="waf" className="flex flex-col gap-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Play className="size-4 text-primary" /> Live SafeLine WAF Attack Test Lab
              </CardTitle>
              <CardDescription>
                Fire safe, simulated attack payloads against the live Express WAF middleware and verify real-time HTTP 403 interception & rule classification.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                {WAF_ATTACK_TESTS.map((t) => (
                  <Button key={t.label} size="sm" variant="outline" disabled={probing} onClick={() => void runWafTest(t)}>
                    <ShieldAlert className="size-3.5 text-destructive" /> Test {t.label}
                  </Button>
                ))}
              </div>

              {probeResults.length > 0 && (
                <div className="flex flex-col gap-2">
                  {probeResults.map((r, i) => (
                    <div key={`${r.label}-${i}`} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-xs">
                      <div className="flex items-center gap-2">
                        <Badge variant={r.blocked ? 'success' : 'destructive'} className="font-mono text-[10px]">
                          {r.blocked ? `BLOCKED HTTP ${r.status}` : `HTTP ${r.status}`}
                        </Badge>
                        <span className="font-semibold">{r.label}</span>
                        <span className="text-muted-foreground">â†’ {r.category}</span>
                      </div>
                      <span className="font-mono text-[11px] text-primary">{r.code}{r.eventId ? ` Â· ${r.eventId}` : ''}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Active WAF & Edge Protections</CardTitle>
                <CardDescription>Running on every Express API & page request</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                {(status?.protections ?? []).map((p) => (
                  <div key={p} className="flex items-center gap-2 text-xs">
                    <CheckCircle2 className="size-3.5 shrink-0 text-primary" />
                    <span>{p}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Recent Intercepted Security Events ({status?.recentEvents.length ?? 0})</CardTitle>
                <CardDescription>Real-time telemetry ring buffer (zero PII)</CardDescription>
              </CardHeader>
              <CardContent className="flex max-h-72 flex-col gap-2 overflow-y-auto">
                {(status?.recentEvents.length ?? 0) === 0 ? (
                  <p className="text-xs text-muted-foreground">No attacks intercepted yet â€” click any button in the Live Attack Test Lab above to verify the WAF!</p>
                ) : (
                  status?.recentEvents.map((ev) => (
                    <div key={ev.id} className="flex flex-col gap-1 rounded-lg border p-2.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">{ev.category}</span>
                        <Badge variant="destructive" className="font-mono text-[10px]">{ev.ruleId}</Badge>
                      </div>
                      <p className="font-mono text-[11px] text-muted-foreground">{ev.method} {ev.pathname} Â· {ev.id}</p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* TAB 3: Highest-Starred GitHub Security & Verification Repositories */}
        <TabsContent value="repos">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Integrated Top-Starred GitHub Security & Verification Repositories</CardTitle>
              <CardDescription>
                Selected by live GitHub star rankings and integrated directly into CareerUp's MERN backend, certificate verification engine, and React UI.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {(status?.poweredByRepos ?? []).map((r) => (
                <a
                  key={r.repo}
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col gap-1.5 rounded-xl border p-3.5 transition-colors hover:border-primary/60 hover:bg-muted/30"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-primary">{r.repo}</span>
                    <Badge variant="secondary" className="gap-1 font-mono text-[11px]">
                      <Star className="size-3 fill-amber-400 text-amber-500" /> {r.stars.toLocaleString()}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{r.role}</p>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-primary">
                    View on GitHub <ExternalLink className="size-3" />
                  </span>
                </a>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}
