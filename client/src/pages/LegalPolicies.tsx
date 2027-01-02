// Public Legal & Policies Center: Privacy Policy, Terms of Service, Cookie Policy, and Refund Policy.
// Accessible to both guests and signed-in students (/legal, /privacy, /terms, /cookies, /refund).
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Cookie, FileText, ReceiptIndianRupee, Rocket, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { openCookieSettings } from '@/components/CookieConsent';

type PolicyTab = 'privacy' | 'terms' | 'cookies' | 'refund';

function tabFromPath(pathname: string): PolicyTab {
  if (pathname.includes('/terms')) return 'terms';
  if (pathname.includes('/cookies')) return 'cookies';
  if (pathname.includes('/refund')) return 'refund';
  return 'privacy';
}

const COOKIE_TABLE = [
  {
    name: 'careerup_token / httpOnly session',
    category: 'Strictly Necessary',
    purpose: 'Authenticates your signed-in session and protects against CSRF / unauthorized API calls.',
    duration: '7 days (or until logout)',
  },
  {
    name: 'careerup_consent / careerup_cookie_consent_v1',
    category: 'Strictly Necessary',
    purpose: 'Stores your cookie consent selections so we respect your privacy choices across visits.',
    duration: '180 days',
  },
  {
    name: 'careerup_theme & accent',
    category: 'Preferences',
    purpose: 'Remembers your Light/Dark mode, Emerald/Violet/Coral accent palette, and visual effect toggles.',
    duration: 'Persistent (localStorage)',
  },
  {
    name: 'careerup_telemetry_perf',
    category: 'Performance & Telemetry',
    purpose: 'Measures anonymized client latency and crash diagnostics to keep CareerUp fast and reliable.',
    duration: 'Session / 30 days',
  },
];

export default function LegalPolicies() {
  const location = useLocation();
  const navigate = useNavigate();
  const [tab, setTab] = useState<PolicyTab>(() => tabFromPath(location.pathname));

  useEffect(() => {
    setTab(tabFromPath(location.pathname));
  }, [location.pathname]);

  const handleTabChange = (next: string) => {
    const t = next as PolicyTab;
    setTab(t);
    const routeMap: Record<PolicyTab, string> = {
      privacy: '/privacy',
      terms: '/terms',
      cookies: '/cookies',
      refund: '/refund',
    };
    navigate(routeMap[t], { replace: true });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Compact Public Legal Header */}
      <header className="sticky top-0 z-30 border-b bg-card/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/welcome" className="flex items-center gap-2.5 font-bold tracking-tight">
            <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Rocket className="size-4" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-base font-extrabold">CareerUp</span>
              <span className="text-[10px] font-semibold tracking-wider text-primary uppercase">Legal &amp; Trust Center</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={openCookieSettings} className="gap-1.5 rounded-full text-xs">
              <SlidersHorizontal className="size-3.5" /> Cookie Settings
            </Button>
            <Button variant="ghost" size="sm" className="gap-1.5 rounded-full text-xs" asChild>
              <Link to="/"><ArrowLeft className="size-3.5" /> Back to App</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6">
        {/* Obsidian Trust Hero */}
        <section className="relative overflow-hidden rounded-2xl border border-emerald-400/25 bg-[#04110e] p-6 text-white">
          <span className="font-mono text-[10px] tracking-[0.16em] text-emerald-300 uppercase">
            ZERO-TRUST COMPLIANCE · LAST UPDATED JANUARY 2027
          </span>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
            CareerUp Policies &amp; Cookie Controls
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-emerald-100/80">
            Transparent, student-first terms covering how we protect your profile data, issue cryptographically signed QR certificates, handle cookies, and process Pro billing.
          </p>
        </section>

        <Tabs value={tab} onValueChange={handleTabChange} className="flex flex-col gap-4">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
            <TabsTrigger value="privacy" className="gap-1.5 text-xs">
              <ShieldCheck className="size-3.5" /> Privacy Policy
            </TabsTrigger>
            <TabsTrigger value="terms" className="gap-1.5 text-xs">
              <FileText className="size-3.5" /> Terms of Service
            </TabsTrigger>
            <TabsTrigger value="cookies" className="gap-1.5 text-xs">
              <Cookie className="size-3.5" /> Cookie Policy
            </TabsTrigger>
            <TabsTrigger value="refund" className="gap-1.5 text-xs">
              <ReceiptIndianRupee className="size-3.5" /> Refund Policy
            </TabsTrigger>
          </TabsList>

          {/* ── PRIVACY POLICY ── */}
          <TabsContent value="privacy">
            <Card>
              <CardHeader>
                <CardTitle>Privacy Policy</CardTitle>
                <CardDescription>Aligned with India&apos;s Digital Personal Data Protection (DPDP) Act &amp; GDPR principles.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm leading-relaxed text-muted-foreground">
                <section>
                  <h2 className="mb-1 text-base font-semibold text-foreground">1. Information We Collect</h2>
                  <p>
                    When you create a CareerUp Launchpad account, we collect your name, email address, college/graduation details, skills, projects, daily career sprints, and optional phone number (used solely for OTP authentication). We never collect or store raw card details — payments are processed securely through PCI-DSS compliant gateways.
                  </p>
                </section>
                <section>
                  <h2 className="mb-1 text-base font-semibold text-foreground">2. How We Use &amp; Protect Your Data</h2>
                  <p>
                    Your data powers personalized role readiness scoring, job/internship matching, AI CareerPilot assistance, and JWS-HS256 signed QR certificates. Passwords are hashed using strong salted cryptography, all secret API keys remain strictly server-side, and endpoints enforce strict RBAC and IDOR ownership verification.
                  </p>
                </section>
                <section>
                  <h2 className="mb-1 text-base font-semibold text-foreground">3. Zero Data Selling &amp; Your Rights</h2>
                  <p>
                    We do <strong>not</strong> sell student profiles or personal contact information to third-party data brokers. You may update your privacy visibility (`Only Me`, `Campus Only`, or `Everyone`), export your data, or request permanent account deletion anytime from <strong>Settings &amp; Privacy</strong> or by emailing <a href="mailto:privacy@careerup.dev" className="text-primary underline">privacy@careerup.dev</a>.
                  </p>
                </section>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── TERMS OF SERVICE ── */}
          <TabsContent value="terms">
            <Card>
              <CardHeader>
                <CardTitle>Terms of Service</CardTitle>
                <CardDescription>Rules for using CareerUp Launchpad, Ship Launchpad, Peer Prep Arena, and QR Certificates.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm leading-relaxed text-muted-foreground">
                <section>
                  <h2 className="mb-1 text-base font-semibold text-foreground">1. Eligibility &amp; Account Integrity</h2>
                  <p>
                    CareerUp Launchpad is built for students, early-career builders, and mentors. You are responsible for keeping your login credentials and MFA/passkey devices secure and providing truthful portfolio and academic information.
                  </p>
                </section>
                <section>
                  <h2 className="mb-1 text-base font-semibold text-foreground">2. Acceptable Use &amp; Community Conduct</h2>
                  <p>
                    Do not scrape endpoints, attempt automated brute-force attacks, upload malicious binaries, impersonate recruiters, or spam peer communities. Violations trigger automated WAF rate-limiting and account suspension.
                  </p>
                </section>
                <section>
                  <h2 className="mb-1 text-base font-semibold text-foreground">3. Verified QR Certificates &amp; Content Ownership</h2>
                  <p>
                    You retain full ownership of the projects, code, and playbooks you publish on CareerUp. Organization-issued QR certificates reflect server-graded exam/course completions and may be publicly verified via <code>/verify/:id</code>; forging or tampering with certificate signatures invalidates verification.
                  </p>
                </section>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── COOKIE POLICY ── */}
          <TabsContent value="cookies">
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle>Cookie Policy</CardTitle>
                    <CardDescription>Clear breakdown of every cookie and browser storage key used on CareerUp.</CardDescription>
                  </div>
                  <Button type="button" size="sm" onClick={openCookieSettings} className="gap-1.5 rounded-full">
                    <SlidersHorizontal className="size-3.5" /> Manage Cookie Preferences
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-muted-foreground">
                <p className="leading-relaxed">
                  Cookies and browser storage keep you signed in securely, remember your chosen theme/role track, and help us monitor platform reliability. You can opt out of optional categories at any time using the button above.
                </p>
                <div className="overflow-x-auto rounded-xl border">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b bg-muted/50 font-mono text-[11px] text-foreground uppercase">
                      <tr>
                        <th className="px-3.5 py-2.5">Key / Cookie</th>
                        <th className="px-3.5 py-2.5">Category</th>
                        <th className="px-3.5 py-2.5">Purpose</th>
                        <th className="px-3.5 py-2.5">Duration</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {COOKIE_TABLE.map((row) => (
                        <tr key={row.name}>
                          <td className="px-3.5 py-2.5 font-mono font-medium text-foreground">{row.name}</td>
                          <td className="px-3.5 py-2.5">{row.category}</td>
                          <td className="px-3.5 py-2.5">{row.purpose}</td>
                          <td className="px-3.5 py-2.5 whitespace-nowrap">{row.duration}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── REFUND & CANCELLATION POLICY ── */}
          <TabsContent value="refund">
            <Card>
              <CardHeader>
                <CardTitle>Refund &amp; Cancellation Policy</CardTitle>
                <CardDescription>Fair, transparent billing terms for CareerUp Pro memberships and verified upgrades.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm leading-relaxed text-muted-foreground">
                <section>
                  <h2 className="mb-1 text-base font-semibold text-foreground">1. Free Forever Core Platform</h2>
                  <p>
                    Core CareerUp Launchpad features — including Command Center, Skill Gap 3D Topology, Daily Sprints, Jobs/Internships discovery, and Career Toolkit — are free for students.
                  </p>
                </section>
                <section>
                  <h2 className="mb-1 text-base font-semibold text-foreground">2. 7-Day No-Questions-Asked Refund Window</h2>
                  <p>
                    If you upgrade to CareerUp Pro via UPI/Razorpay and are not satisfied, request a full refund within <strong>7 calendar days</strong> of purchase by emailing <a href="mailto:billing@careerup.dev" className="text-primary underline">billing@careerup.dev</a> with your payment reference ID. Approved refunds are processed back to the original payment source within 5–7 business days.
                  </p>
                </section>
                <section>
                  <h2 className="mb-1 text-base font-semibold text-foreground">3. Cancel Anytime</h2>
                  <p>
                    You can cancel recurring plans anytime from <strong>Settings &amp; Privacy</strong> before the next billing cycle — you will retain Pro access through the end of your current paid period with no hidden cancellation fees.
                  </p>
                </section>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
