// Official Google OAuth 2.0 Sign-In component:
// - Uses live Google Identity Services (accounts.google.com/gsi/client) + google-auth-library when GOOGLE_CLIENT_ID is set.
// - Provides a seamless local Google Account Chooser dialog in dev mode when GOOGLE_CLIENT_ID is not yet configured.
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Mail, ShieldCheck, UserCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/toaster';
import { api } from '@/lib/api';
import { signInWithFirebaseGoogle } from '@/lib/firebase';
import { useStore } from '@/store';

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (cfg: { client_id: string; callback: (res: { credential?: string }) => void }) => void;
          renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
        };
      };
    };
  }
}

interface GoogleConfig {
  configured: boolean;
  clientId: string;
  demoFallbackEnabled: boolean;
}

interface Props {
  mode?: 'signin' | 'signup';
  signupContext?: { college?: string; targetRole?: string; gradYear?: number };
  onMfaRequired?: (challenge: { challengeId: string; email: string }) => void;
  onError?: (message: string) => void;
}

const DEMO_GOOGLE_ACCOUNTS = [
  { name: 'Anuj Jha', email: 'anuj@careerup.dev', badge: 'Links existing demo student' },
  { name: 'Priya Nair', email: 'priya.nair.dev@gmail.com', badge: 'Creates new Google student' },
];

function GoogleLogoSvg() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 shrink-0" aria-hidden="true">
      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z" />
    </svg>
  );
}

export default function GoogleAuthButton({ mode = 'signin', signupContext, onMfaRequired, onError }: Props) {
  const { loginWithGoogle, loginWithFirebase, loginWithGoogleDemo } = useStore();
  const navigate = useNavigate();
  const toast = useToast();

  const handleFirebaseGoogle = async () => {
    setBusy(true);
    try {
      const idToken = await signInWithFirebaseGoogle();
      const r = await loginWithFirebase(idToken, signupContext);
      setBusy(false);
      if (r.ok && r.requiresMfa) {
        onMfaRequired?.({ challengeId: r.challengeId, email: r.email });
        return;
      }
      if (r.ok) {
        toast(r.isNewUser ? 'Account created via Firebase Google Auth!' : 'Signed in via Firebase Google Auth!');
        navigate('/');
      } else {
        onError?.(r.error);
        toast(r.error, 'error');
      }
    } catch (err: unknown) {
      setBusy(false);
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return;
      const msg = code === 'auth/unauthorized-domain'
        ? 'Domain not yet authorized in Firebase Console (add localhost under Authentication → Settings → Authorized domains).'
        : 'Firebase Google Sign-In popup could not complete. You can also use the local demo chooser below.';
      onError?.(msg);
      toast(msg, 'error');
    }
  };

  const [cfg, setCfg] = useState<GoogleConfig | null>(null);
  const [busy, setBusy] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customEmail, setCustomEmail] = useState('');
  const gsiContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    void api.get<GoogleConfig>('/auth/google/config')
      .then((res) => { if (!cancelled) setCfg(res); })
      .catch(() => { if (!cancelled) setCfg({ configured: false, clientId: '', demoFallbackEnabled: true }); });
    return () => { cancelled = true; };
  }, []);

  // Load Google Identity Services when a real GOOGLE_CLIENT_ID is configured on the server
  useEffect(() => {
    if (!cfg?.configured || !cfg.clientId || !gsiContainerRef.current) return;

    const handleCredential = async (response: { credential?: string }) => {
      if (!response.credential) return;
      setBusy(true);
      const r = await loginWithGoogle(response.credential, signupContext);
      setBusy(false);
      if (r.ok && r.requiresMfa) {
        onMfaRequired?.({ challengeId: r.challengeId, email: r.email });
        return;
      }
      if (r.ok) {
        toast(r.isNewUser ? 'Account created with Google!' : 'Signed in with Google!');
        navigate('/');
      } else {
        onError?.(r.error);
        toast(r.error, 'error');
      }
    };

    const renderGsi = () => {
      if (!window.google?.accounts?.id || !gsiContainerRef.current) return;
      gsiContainerRef.current.innerHTML = '';
      window.google.accounts.id.initialize({
        client_id: cfg.clientId,
        callback: (res) => { void handleCredential(res); },
      });
      window.google.accounts.id.renderButton(gsiContainerRef.current, {
        theme: 'outline',
        size: 'large',
        width: 360,
        text: mode === 'signup' ? 'signup_with' : 'continue_with',
        shape: 'rectangular',
      });
    };

    if (window.google?.accounts?.id) {
      renderGsi();
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener('load', renderGsi);
      return () => existing.removeEventListener('load', renderGsi);
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = renderGsi;
    document.head.appendChild(script);
  }, [cfg, mode, signupContext, loginWithGoogle, navigate, onError, onMfaRequired, toast]);

  const signInDemoAccount = async (name: string, email: string) => {
    if (!name.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      onError?.('Enter a valid name and Google email address.');
      return;
    }
    setBusy(true);
    const r = await loginWithGoogleDemo({ name: name.trim(), email: email.trim(), ...signupContext });
    setBusy(false);
    if (r.ok && r.requiresMfa) {
      setPickerOpen(false);
      onMfaRequired?.({ challengeId: r.challengeId, email: r.email });
      return;
    }
    if (r.ok) {
      setPickerOpen(false);
      toast(r.isNewUser ? `Welcome! Account created via Google (${email.trim()})` : `Signed in with Google (${email.trim()})`);
      navigate('/');
    } else {
      onError?.(r.error);
      toast(r.error, 'error');
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {cfg?.configured ? (
        <div className="flex flex-col items-center gap-2">
          <div ref={gsiContainerRef} className="flex min-h-[44px] w-full justify-center" />
          {busy && <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"><Loader2 className="size-3.5 animate-spin" /> Verifying Google ID Token…</p>}
        </div>
      ) : (
        <>
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={busy}
            className="w-full gap-2.5 bg-background font-semibold hover:bg-muted"
            onClick={() => void handleFirebaseGoogle()}
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : <GoogleLogoSvg />}
            {mode === 'signup' ? 'Sign up with Google (Firebase)' : 'Continue with Google (Firebase)'}
          </Button>

          {cfg?.demoFallbackEnabled !== false && (
            <button
              type="button"
              disabled={busy}
              onClick={() => setPickerOpen(true)}
              className="text-center text-xs text-muted-foreground hover:text-primary hover:underline"
            >
              Offline dev? Use local Google account chooser
            </button>
          )}

          <Dialog open={pickerOpen} onOpenChange={setPickerOpen}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <GoogleLogoSvg /> Choose a Google Account
                </DialogTitle>
                <DialogDescription>
                  Sign in to <strong>CareerUp Launchpad</strong> using Google OAuth. Links automatically to MongoDB & respects 2FA.
                </DialogDescription>
              </DialogHeader>

              <div className="flex flex-col gap-2.5">
                {DEMO_GOOGLE_ACCOUNTS.map((acct) => (
                  <button
                    key={acct.email}
                    type="button"
                    disabled={busy}
                    onClick={() => void signInDemoAccount(acct.name, acct.email)}
                    className="flex items-center justify-between gap-3 rounded-xl border p-3 text-left transition-colors hover:border-primary/60 hover:bg-muted/50"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary">
                        {acct.name[0]}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{acct.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{acct.email}</p>
                      </div>
                    </div>
                    <Badge variant="secondary" className="shrink-0 text-[10px]">{acct.badge}</Badge>
                  </button>
                ))}

                <div className="relative my-1 flex items-center">
                  <div className="flex-1 border-t" />
                  <span className="px-2 text-[11px] text-muted-foreground">or use another Gmail</span>
                  <div className="flex-1 border-t" />
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void signInDemoAccount(customName, customEmail);
                  }}
                  className="flex flex-col gap-2.5"
                >
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div className="flex flex-col gap-1">
                      <Label htmlFor="g-name" className="text-xs">Display name</Label>
                      <Input id="g-name" required value={customName} onChange={(e) => setCustomName(e.target.value)} placeholder="Aarav Sharma" className="h-9 text-xs" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <Label htmlFor="g-email" className="text-xs">Google email</Label>
                      <Input id="g-email" type="email" required value={customEmail} onChange={(e) => setCustomEmail(e.target.value)} placeholder="you@gmail.com" className="h-9 text-xs" />
                    </div>
                  </div>
                  <Button type="submit" size="sm" disabled={busy} className="w-full gap-1.5">
                    {busy ? <Loader2 className="size-3.5 animate-spin" /> : <UserCheck className="size-3.5" />}
                    Continue with this Google Account
                  </Button>
                </form>

                <p className="flex items-start gap-1.5 rounded-lg bg-muted/60 p-2.5 text-[11px] text-muted-foreground">
                  <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" />
                  <span>
                    Local OAuth sandbox active. Add <code>GOOGLE_CLIENT_ID</code> to <code>server/.env</code> anytime to switch to live Google Identity Services (<code>google-auth-library</code>).
                  </span>
                </p>
              </div>
            </DialogContent>
          </Dialog>
        </>
      )}

      <div className="relative flex items-center py-0.5">
        <div className="flex-1 border-t" />
        <span className="inline-flex items-center gap-1 px-2.5 text-xs text-muted-foreground">
          <Mail className="size-3" /> or continue with email
        </span>
        <div className="flex-1 border-t" />
      </div>
    </div>
  );
}
