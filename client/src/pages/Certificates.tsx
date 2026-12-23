// Organization-Issued Certificates & Scannable QR Credential Vault (/certificates).
// Certificates are automatically generated & JWS-signed by CareerUp Launchpad Authority when students complete
// verified courses, pass server-graded skill quizzes (>=80%), or finish 100% of a role roadmap.
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Award, BookOpen, Check, CheckCircle2, ClipboardCheck, Copy, Download, ExternalLink, FileImage,
  FileText, Lock, Map, QrCode, RefreshCw, ShieldCheck, Smartphone, Wifi,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader, EmptyState } from '@/components/common';
import CertificatePreview from '@/components/CertificatePreview';
import { useToast } from '@/components/ui/toaster';
import { useStore } from '@/store';
import { COURSES, QUIZZES, ROADMAPS } from '@/data/catalog';
import { api } from '@/lib/api';
import { QUIZ_PASS_PERCENT, roadmapProgress } from '@/lib/rules';
import {
  buildQrPayload, buildVerifyUrl, downloadCertificatePdf, downloadCertificatePng, formatCertDate,
  generateQrDataUrl, type QrMode,
} from '@/lib/certificate';
import type { Certificate } from '@/data/types';

export default function Certificates() {
  const { me, state, roadmapDone, syncCertificates } = useStore();
  const toast = useToast();

  const myCerts = useMemo(
    () => (me ? (state.certificates ?? []).filter((c) => c.userId === me.id) : []),
    [me, state.certificates],
  );

  // Selected certificate & QR options
  const [activeId, setActiveId] = useState<string>('');
  const [qrMode, setQrMode] = useState<QrMode>('url');
  const [useLanHost, setUseLanHost] = useState(false);
  const [lanInfo, setLanInfo] = useState<{ lanIp: string | null; port: number }>({ lanIp: null, port: 5000 });
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [showPayload, setShowPayload] = useState(false);
  const [copied, setCopied] = useState(false);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    void api.get<{ lanIp: string | null; port: number }>('/certificates/host-info')
      .then(setLanInfo)
      .catch(() => null);
  }, []);

  const activeCert: Certificate | null = useMemo(
    () => myCerts.find((c) => c.id === activeId) ?? myCerts[0] ?? null,
    [myCerts, activeId],
  );

  const qrOrigin = useMemo(() => {
    if (useLanHost && lanInfo.lanIp) return `http://${lanInfo.lanIp}:${lanInfo.port}`;
    return window.location.origin;
  }, [useLanHost, lanInfo]);

  const verifyUrl = useMemo(
    () => (activeCert ? buildVerifyUrl(activeCert.id, qrOrigin) : ''),
    [activeCert, qrOrigin],
  );

  const qrPayload = useMemo(
    () => (activeCert ? buildQrPayload(activeCert, verifyUrl, qrMode) : ''),
    [activeCert, verifyUrl, qrMode],
  );

  useEffect(() => {
    if (!qrPayload) {
      setQrDataUrl('');
      return;
    }
    let cancelled = false;
    void generateQrDataUrl(qrPayload, 320).then((url) => {
      if (!cancelled) setQrDataUrl(url);
    });
    return () => { cancelled = true; };
  }, [qrPayload]);

  if (!me) return null;

  const myCourseProgress = state.courseProgress[me.id] ?? {};
  const myPassedQuizzes = state.quizResults.filter((r) => r.userId === me.id && r.passed);

  const findCert = (category: Certificate['category'], field: string) =>
    myCerts.find((c) => c.category === category && c.field.toLowerCase() === field.toLowerCase())
    ?? myCerts.find((c) => c.field.toLowerCase() === field.toLowerCase());

  const bestQuizPct = (skill: string) => {
    const rows = myPassedQuizzes.filter((q) => q.skill.toLowerCase() === skill.toLowerCase() && q.total > 0);
    if (!rows.length) return null;
    return Math.max(...rows.map((q) => Math.round((q.score / q.total) * 100)));
  };

  const handleSync = async () => {
    setSyncing(true);
    const res = await syncCertificates();
    setSyncing(false);
    if (!res.ok) {
      toast(res.error, 'error');
      return;
    }
    if (res.newlyIssuedCount > 0) {
      setActiveId(res.newlyIssued[0].id);
      toast(`CareerUp issued ${res.newlyIssuedCount} new official certificate${res.newlyIssuedCount === 1 ? '' : 's'} from your completed milestones!`);
    } else {
      toast('All completed milestones are already certified and up to date.');
    }
  };

  const copyVerifyLink = async () => {
    if (!verifyUrl) return;
    try {
      await navigator.clipboard.writeText(verifyUrl);
      setCopied(true);
      toast('Verification URL copied to clipboard!');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast('Could not copy automatically — copy from the URL preview below.', 'error');
    }
  };

  const completedCoursesCount = COURSES.filter((c) => myCourseProgress[c.id] === 'completed').length;
  const passedQuizzesCount = QUIZZES.filter((q) => bestQuizPct(q.skill) !== null).length;
  const completedRoadmapsCount = ROADMAPS.filter((r) => roadmapProgress(roadmapDone(r.role).length, r.steps.length) === 100).length;

  return (
    <>
      <PageHeader
        title="Official Certificates & QR Credentials"
        subtitle="Automatically issued and cryptographically signed (JWS-HS256) by CareerUp Launchpad Authority when you complete courses, pass skill quizzes, or finish role roadmaps."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success" className="gap-1.5 font-mono text-xs">
              <ShieldCheck className="size-3.5" /> Organization-Issued Only · {myCerts.length} Earned
            </Badge>
            <Button size="sm" variant="outline" disabled={syncing} onClick={() => void handleSync()}>
              <RefreshCw className={`size-3.5 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Checking…' : 'Sync Milestones'}
            </Button>
            {activeCert && (
              <Button size="sm" variant="outline" asChild>
                <Link to={`/verify/${encodeURIComponent(activeCert.id)}`}>
                  <ExternalLink className="size-3.5" /> Public Verification
                </Link>
              </Button>
            )}
          </div>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[390px_1fr]">
        {/* Left: Automatic Organization Certification Pathways */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="size-4 text-primary" /> Auto-Certification Pathways
            </CardTitle>
            <CardDescription>
              Students cannot self-generate certificates. Complete any verified milestone below and the organization server issues your signed QR credential automatically.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg border bg-muted/40 p-2">
                <p className="text-base font-bold text-primary">{completedCoursesCount}/{COURSES.length}</p>
                <p className="text-[11px] text-muted-foreground">Courses</p>
              </div>
              <div className="rounded-lg border bg-muted/40 p-2">
                <p className="text-base font-bold text-primary">{passedQuizzesCount}/{QUIZZES.length}</p>
                <p className="text-[11px] text-muted-foreground">Quizzes</p>
              </div>
              <div className="rounded-lg border bg-muted/40 p-2">
                <p className="text-base font-bold text-primary">{completedRoadmapsCount}/{ROADMAPS.length}</p>
                <p className="text-[11px] text-muted-foreground">Roadmaps</p>
              </div>
            </div>

            <Tabs defaultValue="quizzes" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="quizzes" className="gap-1 text-xs"><ClipboardCheck className="size-3.5" /> Quizzes</TabsTrigger>
                <TabsTrigger value="courses" className="gap-1 text-xs"><BookOpen className="size-3.5" /> Courses</TabsTrigger>
                <TabsTrigger value="roadmaps" className="gap-1 text-xs"><Map className="size-3.5" /> Roadmaps</TabsTrigger>
              </TabsList>

              <TabsContent value="quizzes" className="mt-3 flex max-h-[380px] flex-col gap-2 overflow-y-auto pr-1">
                <p className="text-xs text-muted-foreground">
                  Pass any server-graded assessment with <strong>{QUIZ_PASS_PERCENT}%+</strong> to auto-unlock a <strong>Skill Mastery</strong> certificate.
                </p>
                {QUIZZES.map((q) => {
                  const pct = bestQuizPct(q.skill);
                  const cert = findCert('Skill Mastery', q.skill);
                  return (
                    <div key={q.skill} className="flex items-center justify-between gap-2 rounded-lg border p-2.5 text-xs">
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{q.skill}</p>
                        <p className="text-muted-foreground">
                          {pct !== null ? `Passed (${pct}%) · Auto-certified` : `Requires ≥${QUIZ_PASS_PERCENT}% on 5-question server quiz`}
                        </p>
                      </div>
                      {cert ? (
                        <Button size="sm" variant="secondary" className="h-7 shrink-0 text-xs" onClick={() => setActiveId(cert.id)}>
                          <CheckCircle2 className="size-3.5 text-success" /> View
                        </Button>
                      ) : (
                        <Button size="sm" variant="outline" className="h-7 shrink-0 text-xs" asChild>
                          <Link to="/quizzes">Take Quiz <ArrowRight className="size-3" /></Link>
                        </Button>
                      )}
                    </div>
                  );
                })}
              </TabsContent>

              <TabsContent value="courses" className="mt-3 flex max-h-[380px] flex-col gap-2 overflow-y-auto pr-1">
                <p className="text-xs text-muted-foreground">
                  Complete any course in the Learning Hub to auto-unlock a <strong>Course Completion</strong> certificate.
                </p>
                {COURSES.map((c) => {
                  const status = myCourseProgress[c.id];
                  const cert = findCert('Course Completion', c.title);
                  return (
                    <div key={c.id} className="flex items-center justify-between gap-2 rounded-lg border p-2.5 text-xs">
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{c.title}</p>
                        <p className="truncate text-muted-foreground">
                          {status === 'completed' ? 'Completed · Auto-certified' : status === 'started' ? 'In progress · Finish to unlock' : `${c.provider} · ${c.level}`}
                        </p>
                      </div>
                      {cert ? (
                        <Button size="sm" variant="secondary" className="h-7 shrink-0 text-xs" onClick={() => setActiveId(cert.id)}>
                          <CheckCircle2 className="size-3.5 text-success" /> View
                        </Button>
                      ) : (
                        <Button size="sm" variant="outline" className="h-7 shrink-0 text-xs" asChild>
                          <Link to={`/learning?course=${encodeURIComponent(c.id)}`}>
                            {status === 'started' ? 'Finish' : 'Start'} <ArrowRight className="size-3" />
                          </Link>
                        </Button>
                      )}
                    </div>
                  );
                })}
              </TabsContent>

              <TabsContent value="roadmaps" className="mt-3 flex max-h-[380px] flex-col gap-2 overflow-y-auto pr-1">
                <p className="text-xs text-muted-foreground">
                  Finish <strong>100%</strong> of a Career Roadmap to auto-unlock an official <strong>Role Track</strong> certificate.
                </p>
                {ROADMAPS.map((r) => {
                  const done = roadmapDone(r.role).length;
                  const pct = roadmapProgress(done, r.steps.length);
                  const cert = findCert('Role Track', r.role);
                  return (
                    <div key={r.role} className="flex flex-col gap-1.5 rounded-lg border p-2.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate font-semibold">{r.role}</p>
                        {cert ? (
                          <Button size="sm" variant="secondary" className="h-7 shrink-0 text-xs" onClick={() => setActiveId(cert.id)}>
                            <CheckCircle2 className="size-3.5 text-success" /> View
                          </Button>
                        ) : (
                          <Button size="sm" variant="outline" className="h-7 shrink-0 text-xs" asChild>
                            <Link to="/roadmap">{pct}% · Continue</Link>
                          </Button>
                        )}
                      </div>
                      <Progress value={pct} className="h-1.5" aria-label={`${r.role} roadmap progress`} />
                      <p className="text-[11px] text-muted-foreground">{done} of {r.steps.length} milestones completed</p>
                    </div>
                  );
                })}
              </TabsContent>
            </Tabs>

            <div className="flex items-start gap-2 rounded-lg border border-primary/20 bg-primary/5 p-3 text-xs text-muted-foreground">
              <Lock className="mt-0.5 size-3.5 shrink-0 text-primary" />
              <span>
                <strong>Tamper-Proof Issuance:</strong> Every official certificate is signed on the server with <code>JWS-HS256</code> and cannot be forged, self-minted, or deleted by students.
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Right: Live Certificate Preview + Real Scannable QR Controls */}
        <div className="flex flex-col gap-4">
          {activeCert ? (
            <>
              <CertificatePreview
                cert={activeCert}
                qrDataUrl={qrDataUrl}
                verifyUrl={verifyUrl}
                qrCaption={qrMode === 'url' ? 'Scan to Open Student Profile' : 'Scan for Offline Student Card'}
              />

              {/* Action & QR Controls Card */}
              <Card>
                <CardContent className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      onClick={() => {
                        if (!qrDataUrl) return;
                        downloadCertificatePdf(activeCert, qrDataUrl, verifyUrl);
                        toast('Certificate PDF downloaded with embedded QR code!');
                      }}
                    >
                      <FileText className="size-4" /> Download PDF
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        if (!qrDataUrl) return;
                        void downloadCertificatePng(activeCert, qrDataUrl, verifyUrl).then(() =>
                          toast('High-res PNG certificate downloaded with embedded QR code!'),
                        );
                      }}
                    >
                      <FileImage className="size-4" /> Download PNG
                    </Button>
                    <Button variant="outline" asChild>
                      <Link to={`/verify/${encodeURIComponent(activeCert.id)}`}>
                        <ExternalLink className="size-4" /> Preview QR Landing Page
                      </Link>
                    </Button>
                    <Button variant="outline" onClick={() => void copyVerifyLink()}>
                      {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
                      {copied ? 'Copied!' : 'Copy Verify Link'}
                    </Button>
                    <a
                      href={`/api/certificates/${encodeURIComponent(activeCert.id)}/qr.png?mode=${qrMode}&origin=${encodeURIComponent(qrOrigin)}`}
                      download={`${activeCert.id}_QR.png`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-md border border-input bg-background px-3 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
                    >
                      <Download className="size-4" /> QR PNG Only
                    </a>
                  </div>

                  {/* QR Encoding Mode Switcher */}
                  <div className="flex flex-col gap-2 rounded-xl border bg-muted/40 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="flex items-center gap-1.5 text-xs font-semibold">
                        <QrCode className="size-4 text-primary" /> Real QR Code Scanner Mode
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        <Button
                          size="sm"
                          variant={qrMode === 'url' ? 'default' : 'outline'}
                          className="h-7 text-xs"
                          onClick={() => setQrMode('url')}
                        >
                          <ExternalLink className="size-3" /> Live Verification URL
                        </Button>
                        <Button
                          size="sm"
                          variant={qrMode === 'details' ? 'default' : 'outline'}
                          className="h-7 text-xs"
                          onClick={() => setQrMode('details')}
                        >
                          <Smartphone className="size-3" /> Offline Student Details
                        </Button>
                      </div>
                    </div>

                    <p className="text-xs text-muted-foreground">
                      {qrMode === 'url'
                        ? 'Scanning opens the live public CareerUp Verification Portal with student bio, verified skills, badges, and shipped MongoDB projects.'
                        : 'Encodes the student name, college, field, readiness score, verified skills, and verification link directly inside the QR matrix — readable by any phone camera even offline!'}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      {lanInfo.lanIp && (
                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
                          <input
                            type="checkbox"
                            checked={useLanHost}
                            onChange={(e) => setUseLanHost(e.target.checked)}
                            className="size-3.5 rounded accent-primary"
                          />
                          <Wifi className="size-3.5 text-primary" />
                          <span>Use same-Wi-Fi mobile IP (<code>{lanInfo.lanIp}:{lanInfo.port}</code>) for phone scanning</span>
                        </label>
                      )}
                      <button
                        type="button"
                        className="text-xs font-medium text-primary hover:underline"
                        onClick={() => setShowPayload((v) => !v)}
                      >
                        {showPayload ? 'Hide QR Decoded Data' : 'Inspect QR Decoded Data'}
                      </button>
                    </div>

                    {showPayload && (
                      <pre className="mt-1 overflow-x-auto rounded-lg border bg-background p-2.5 font-mono text-[11px] whitespace-pre-wrap text-foreground">
                        {qrPayload}
                      </pre>
                    )}
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <EmptyState
              icon={<Award className="size-8" />}
              title="No certificates earned yet"
              hint="Complete a course, pass a skill quiz with 80%+, or finish a role roadmap — CareerUp will automatically generate and sign your verifiable QR certificate."
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Button asChild><Link to="/quizzes">Take a Skill Quiz</Link></Button>
                  <Button variant="outline" asChild><Link to="/learning">Explore Courses</Link></Button>
                </div>
              }
            />
          )}
        </div>
      </div>

      {/* Bottom Gallery: Official Organization-Issued Certificates in MongoDB */}
      <div className="mt-2 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">Your Official Earned Certificates ({myCerts.length})</h2>
          <p className="text-xs text-muted-foreground">Auto-issued by CareerUp Launchpad Authority · Click any credential to preview or download</p>
        </div>

        {myCerts.length === 0 ? (
          <Card>
            <CardContent className="text-sm text-muted-foreground">
              Official certificates automatically appear here the moment you finish a course, pass a quiz, or complete a roadmap.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {myCerts.map((c) => {
              const selected = activeCert?.id === c.id;
              return (
                <Card
                  key={c.id}
                  className={`cursor-pointer transition-all hover:border-primary/60 ${selected ? 'border-primary ring-2 ring-primary/20' : ''}`}
                  onClick={() => setActiveId(c.id)}
                >
                  <CardContent className="flex flex-col gap-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-bold">{c.field}</p>
                        <p className="font-mono text-[11px] text-muted-foreground">{c.id} · {formatCertDate(c.issuedAt)}</p>
                      </div>
                      <Badge variant="success" className="shrink-0 font-mono text-[11px]">{c.score}%</Badge>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      <Badge variant="outline" className="text-[10px]">{c.category}</Badge>
                      {c.skillsVerified.slice(0, 3).map((sk) => (
                        <Badge key={sk} variant="secondary" className="text-[10px]">{sk}</Badge>
                      ))}
                    </div>
                    <div className="flex items-center justify-between border-t pt-2">
                      <Link
                        to={`/verify/${encodeURIComponent(c.id)}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                      >
                        <QrCode className="size-3.5" /> Verify Page
                      </Link>
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground">
                        <ShieldCheck className="size-3 text-success" /> Official · JWS
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
