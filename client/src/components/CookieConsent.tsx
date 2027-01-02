// GDPR / India DPDP-ready Cookie Consent Banner & Granular Preferences Modal.
// Persists user choice in localStorage (`careerup_cookie_consent_v1`) and listens for
// `careerup:open-cookie-settings` so any footer or Legal page link can reopen preferences.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Cookie, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { LUXURY_EASE } from '@/components/MotionPrimitives';

export interface CookiePreferences {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  updatedAt: string;
  version: number;
}

const STORAGE_KEY = 'careerup_cookie_consent_v1';

export function readCookiePreferences(): CookiePreferences | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
    if (typeof parsed.preferences !== 'boolean' || typeof parsed.analytics !== 'boolean') return null;
    return {
      essential: true,
      preferences: parsed.preferences,
      analytics: parsed.analytics,
      updatedAt: parsed.updatedAt ?? new Date().toISOString(),
      version: parsed.version ?? 1,
    };
  } catch {
    return null;
  }
}

export function openCookieSettings() {
  window.dispatchEvent(new CustomEvent('careerup:open-cookie-settings'));
}

export default function CookieConsent() {
  const [saved, setSaved] = useState<CookiePreferences | null>(() => readCookiePreferences());
  const [showBanner, setShowBanner] = useState<boolean>(() => readCookiePreferences() === null);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [prefsToggle, setPrefsToggle] = useState<boolean>(() => saved?.preferences ?? true);
  const [analyticsToggle, setAnalyticsToggle] = useState<boolean>(() => saved?.analytics ?? true);

  useEffect(() => {
    const onOpen = () => {
      const current = readCookiePreferences();
      if (current) {
        setPrefsToggle(current.preferences);
        setAnalyticsToggle(current.analytics);
      }
      setShowModal(true);
    };
    window.addEventListener('careerup:open-cookie-settings', onOpen);
    return () => window.removeEventListener('careerup:open-cookie-settings', onOpen);
  }, []);

  const persist = (preferences: boolean, analytics: boolean) => {
    const next: CookiePreferences = {
      essential: true,
      preferences,
      analytics,
      updatedAt: new Date().toISOString(),
      version: 1,
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      // Also set a clean first-party SameSite=Lax consent cookie readable by standard checks
      document.cookie = `careerup_consent=e1_p${preferences ? 1 : 0}_a${analytics ? 1 : 0}; path=/; max-age=15552000; SameSite=Lax`;
    } catch {
      // ignore storage quota / private mode restrictions
    }
    setSaved(next);
    setPrefsToggle(preferences);
    setAnalyticsToggle(analytics);
    setShowBanner(false);
    setShowModal(false);
  };

  return (
    <>
      {/* Non-intrusive Bottom-Left Obsidian Cookie Consent Banner */}
      <AnimatePresence>
        {showBanner && !showModal && (
          <motion.aside
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={{ duration: 0.28, ease: LUXURY_EASE }}
            role="dialog"
            aria-label="Cookie consent"
            className="fixed bottom-4 left-4 z-50 w-[min(430px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-emerald-400/30 bg-[#04110e]/95 p-4 text-white shadow-[0_20px_50px_-15px_rgba(0,0,0,0.75)] backdrop-blur-md"
          >
            <span className="pointer-events-none absolute top-2 left-2 h-2 w-2 border-t border-l border-emerald-400/60" aria-hidden="true" />
            <span className="pointer-events-none absolute right-2 bottom-2 h-2 w-2 border-r border-b border-emerald-400/60" aria-hidden="true" />

            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                <Cookie className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[10px] tracking-[0.14em] text-emerald-300 uppercase">
                  PRIVACY &amp; COOKIES
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  CareerUp uses essential cookies for secure login &amp; WAF protection, plus optional cookies to remember your theme and improve performance.{' '}
                  <Link to="/cookies" className="font-medium text-emerald-300 underline-offset-2 hover:underline">
                    Cookie Policy
                  </Link>
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => persist(true, true)}
                    className="h-8 rounded-full bg-emerald-500 px-3.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                  >
                    <Check className="size-3.5" /> Accept All
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => persist(false, false)}
                    className="h-8 rounded-full border-white/20 bg-white/[0.06] px-3 text-xs text-white hover:bg-white/[0.12] hover:text-white"
                  >
                    Essential Only
                  </Button>
                  <button
                    type="button"
                    onClick={() => setShowModal(true)}
                    className="ml-auto inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] text-emerald-300 hover:underline"
                  >
                    <SlidersHorizontal className="size-3" /> Customize
                  </button>
                </div>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Granular Cookie Preferences Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label="Cookie Preferences"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.24, ease: LUXURY_EASE }}
              className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-emerald-400/25 bg-[#04110e] p-5 text-white shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-emerald-300 uppercase">
                    <ShieldCheck className="size-3.5" /> COOKIE PREFERENCES
                  </span>
                  <h2 className="mt-1 text-lg font-bold tracking-tight">Manage Your Privacy Controls</h2>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Choose which optional cookies CareerUp Launchpad can store in your browser.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  aria-label="Close cookie preferences"
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="mt-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-4 rounded-xl border border-white/12 bg-white/[0.04] p-3.5">
                  <div>
                    <p className="text-sm font-semibold text-white">Strictly Necessary Cookies</p>
                    <p className="text-xs text-slate-300">
                      Required for JWT authentication, session security, CSRF/WAF protection, and core navigation.
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                    ALWAYS ON
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 rounded-xl border border-white/12 bg-white/[0.04] p-3.5">
                  <div>
                    <p className="text-sm font-semibold text-white">Preferences &amp; UI State</p>
                    <p className="text-xs text-slate-300">
                      Remembers your dark/light theme, Emerald/Violet/Coral accent, target role track, and visual effect toggles.
                    </p>
                  </div>
                  <Switch
                    checked={prefsToggle}
                    onCheckedChange={setPrefsToggle}
                    aria-label="Toggle preference cookies"
                  />
                </div>

                <div className="flex items-center justify-between gap-4 rounded-xl border border-white/12 bg-white/[0.04] p-3.5">
                  <div>
                    <p className="text-sm font-semibold text-white">Performance &amp; Telemetry</p>
                    <p className="text-xs text-slate-300">
                      Helps us monitor page load latency and catch client-side crashes without selling personal data.
                    </p>
                  </div>
                  <Switch
                    checked={analyticsToggle}
                    onCheckedChange={setAnalyticsToggle}
                    aria-label="Toggle analytics cookies"
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
                <Link
                  to="/privacy"
                  onClick={() => setShowModal(false)}
                  className="text-xs text-emerald-300 hover:underline"
                >
                  Read full Privacy &amp; Cookie Policies →
                </Link>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => persist(false, false)}
                    className="rounded-full border-white/20 bg-white/[0.06] text-xs text-white hover:bg-white/[0.12] hover:text-white"
                  >
                    Essential Only
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => persist(prefsToggle, analyticsToggle)}
                    className="rounded-full bg-emerald-500 px-4 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                  >
                    Save Preferences
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
