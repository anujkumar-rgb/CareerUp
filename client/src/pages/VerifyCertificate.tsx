// Public QR Verification Landing Page (/verify/:id) — works completely logged-out for recruiters & phone scanners!
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, Award, CheckCircle2, Code2, ExternalLink, FileImage, FileText, Flame, GraduationCap,
  MapPin, Rocket, Search, ShieldAlert, ShieldCheck, Sparkles, Trophy,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { initials } from '@/components/common';
import CertificatePreview from '@/components/CertificatePreview';
import { useToast } from '@/components/ui/toaster';
import { api, errorMessage } from '@/lib/api';
import { safeExternalUrl } from '@/lib/sanitize';
import {
  buildVerifyUrl, downloadCertificatePdf, downloadCertificatePng, formatCertDate, generateQrDataUrl,
} from '@/lib/certificate';
import type { Certificate } from '@/data/types';

interface VerificationResponse {
  valid: boolean;
  cryptography?: {
    signatureValid: boolean;
    algorithm: string;
    fingerprint: string;
    jwsPreview: string;
  };
  certificate: Certificate;
  student: {
    id: string;
    name: string;
    college: string;
    headline: string;
    degree: string;
    gradYear: number;
    location: string;
    about: string;
    avatarUrl: string;
    github: string;
    skills: string[];
    targetRole: string;
    isAlumnus: boolean;
    isMentor: boolean;
  };
  projects: Array<{ id: string; title: string; stack: string[]; summary: string; github: string; demo: string }>;
  launches: Array<{ id: string; title: string; tagline: string; category: string; techStack: string[]; liveUrl: string; repoUrl: string; upvotesCount: number }>;
  badges: string[];
  passedQuizzes: Array<{ skill: string; score: number; total: number; date: string }>;
  sprintCount: number;
}

export default function VerifyCertificate() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [data, setData] = useState<VerificationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [lookupId, setLookupId] = useState(id);

  const verifyUrl = buildVerifyUrl(id);

  useEffect(() => {
    setLookupId(id);
    if (!id) {
      setErr('Missing credential ID.');
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setErr('');
    void api.get<VerificationResponse>(`/certificates/verify/${encodeURIComponent(id)}`)
      .then((res) => {
        if (!cancelled) {
          setData(res);
          setLoading(false);
        }
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setData(null);
          setErr(errorMessage(e));
          setLoading(false);
        }
      });
    return () => { cancelled = true; };
  }, [id]);

  useEffect(() => {
    if (!data?.certificate) return;
    let cancelled = false;
    void generateQrDataUrl(buildVerifyUrl(data.certificate.id), 280).then((url) => {
      if (!cancelled) setQrDataUrl(url);
    });
    return () => { cancelled = true; };
  }, [data?.certificate]);

  const onLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupId.trim();
    if (cleaned) navigate(`/verify/${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Public Top Navigation */}
      <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-bold">
            <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Award className="size-4" />
            </span>
            <span>CareerUp <span className="text-xs font-normal text-muted-foreground">Verification Portal</span></span>
          </Link>

          <form onSubmit={onLookup} className="flex items-center gap-1.5">
            <Input
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
              placeholder="Verify ID (e.g. CUP-2026-ANUJ01)"
              className="h-8 w-52 font-mono text-xs"
            />
            <Button type="submit" size="sm" variant="secondary" className="h-8">
              <Search className="size-3.5" /> Check
            </Button>
          </form>

          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" asChild>
              <Link to="/certificates"><ArrowLeft className="size-3.5" /> Studio</Link>
            </Button>
            <Button size="sm" asChild>
              <Link to="/welcome">Explore CareerUp</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6 sm:py-8">
        {loading && (
          <div className="flex flex-col gap-4">
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-72 w-full rounded-xl" />
            <Skeleton className="h-44 w-full rounded-xl" />
          </div>
        )}

        {!loading && err && (
          <Card className="border-destructive/40 bg-destructive/5">
            <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
              <ShieldAlert className="size-10 text-destructive" />
              <h1 className="text-xl font-bold">Credential Could Not Be Verified</h1>
              <p className="max-w-md text-sm text-muted-foreground">{err}</p>
              <p className="font-mono text-xs text-muted-foreground">Queried ID: {id}</p>
              <Button asChild className="mt-2">
                <Link to="/certificates">Go to Certificate Studio</Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {!loading && data && (
          <>
            {/* Authenticity Status Banner */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/30 bg-primary/10 p-5">
              <div className="flex items-start gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <ShieldCheck className="size-6" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-lg font-extrabold sm:text-xl">
                      {data.valid ? 'Verified Authentic Credential' : 'Revoked Credential'}
                    </h1>
                    <Badge variant={data.valid ? 'success' : 'destructive'} className="font-mono text-xs">
                      {data.valid ? 'ACTIVE IN MONGODB' : 'REVOKED'}
                    </Badge>
                    {data.cryptography?.signatureValid && (
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {data.cryptography.algorithm}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    Credential <strong className="font-mono text-foreground">{data.certificate.id}</strong> issued to{' '}
                    <strong className="text-foreground">{data.student.name}</strong> for{' '}
                    <strong className="text-primary">{data.certificate.field}</strong> on{' '}
                    {formatCertDate(data.certificate.issuedAt)}.
                  </p>
                  {data.cryptography?.fingerprint && (
                    <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                      Cryptographic Fingerprint: <strong className="text-foreground">{data.cryptography.fingerprint}</strong>
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  onClick={() => {
                    if (!qrDataUrl) return;
                    downloadCertificatePdf(data.certificate, qrDataUrl, verifyUrl);
                    toast('Verified certificate PDF downloaded!');
                  }}
                >
                  <FileText className="size-3.5" /> PDF
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (!qrDataUrl) return;
                    void downloadCertificatePng(data.certificate, qrDataUrl, verifyUrl).then(() =>
                      toast('Verified certificate PNG downloaded!'),
                    );
                  }}
                >
                  <FileImage className="size-3.5" /> PNG
                </Button>
              </div>
            </div>

            {/* Verified Student Details + Credential Summary */}
            <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <GraduationCap className="size-4 text-primary" /> Verified Student Details
                  </CardTitle>
                  <CardDescription>Live student record loaded directly from CareerUp MongoDB</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <div className="flex items-start gap-3.5">
                    <Avatar className="size-14 shrink-0 border">
                      {data.student.avatarUrl && <AvatarImage src={data.student.avatarUrl} alt={data.student.name} />}
                      <AvatarFallback className="text-base font-bold">{initials(data.student.name)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <h2 className="flex flex-wrap items-center gap-2 text-xl font-bold">
                        {data.student.name}
                        {data.student.isAlumnus && <Badge variant="outline">Alumnus</Badge>}
                        {data.student.isMentor && <Badge variant="secondary">Mentor</Badge>}
                      </h2>
                      <p className="text-sm text-foreground">{data.student.headline || data.certificate.headline}</p>
                      <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span>{data.student.college || data.certificate.college}</span>
                        {(data.student.degree || data.certificate.degree) && (
                          <span>· {data.student.degree || data.certificate.degree} (Class of {data.student.gradYear || data.certificate.gradYear})</span>
                        )}
                        {data.student.location && (
                          <span className="inline-flex items-center gap-0.5">· <MapPin className="size-3" /> {data.student.location}</span>
                        )}
                      </p>
                    </div>
                  </div>

                  {data.student.about && (
                    <p className="rounded-lg bg-muted/50 p-3 text-sm leading-relaxed">{data.student.about}</p>
                  )}

                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    <div className="rounded-lg border bg-card p-2.5">
                      <p className="text-lg font-extrabold text-primary">{data.certificate.score}%</p>
                      <p className="text-[11px] text-muted-foreground">Field Score</p>
                    </div>
                    <div className="rounded-lg border bg-card p-2.5">
                      <p className="text-lg font-extrabold">{data.projects.length}</p>
                      <p className="text-[11px] text-muted-foreground">Shipped Projects</p>
                    </div>
                    <div className="rounded-lg border bg-card p-2.5">
                      <p className="inline-flex items-center gap-1 text-lg font-extrabold">
                        <Flame className="size-4 text-warning" /> {data.sprintCount}
                      </p>
                      <p className="text-[11px] text-muted-foreground">Daily Sprints</p>
                    </div>
                  </div>

                  <div>
                    <p className="mb-1.5 text-xs font-semibold text-muted-foreground uppercase">All Verified Profile Skills</p>
                    <div className="flex flex-wrap gap-1.5">
                      {(data.student.skills.length ? data.student.skills : data.certificate.skillsVerified).map((sk) => (
                        <Badge key={sk} variant="secondary" className="text-xs">{sk}</Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 border-t pt-3 text-xs">
                    {safeExternalUrl(data.student.github, true) && (
                      <a
                        href={safeExternalUrl(data.student.github, true)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                      >
                        <Code2 className="size-3.5" /> GitHub Portfolio <ExternalLink className="size-3" />
                      </a>
                    )}
                    <Link to={`/profile/${data.student.id}`} className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
                      <Sparkles className="size-3.5" /> View Full CareerUp Profile
                    </Link>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Trophy className="size-4 text-primary" /> Verified Credentials & Quizzes
                  </CardTitle>
                  <CardDescription>Earned milestones backing this certificate</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Required Field</span>
                      <span className="font-bold text-primary">{data.certificate.field}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Track Category</span>
                      <span className="font-semibold">{data.certificate.category}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Issuing Authority</span>
                      <span className="font-semibold">{data.certificate.issuer}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Issued Date</span>
                      <span className="font-semibold">{formatCertDate(data.certificate.issuedAt)}</span>
                    </div>
                  </div>

                  <div>
                    <p className="mb-1.5 text-xs font-semibold text-muted-foreground uppercase">
                      Earned Badges ({data.badges.length})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {data.badges.length === 0 ? (
                        <p className="text-xs text-muted-foreground">No badges recorded yet.</p>
                      ) : data.badges.map((b) => (
                        <Badge key={b} variant="success" className="gap-1 text-[11px]">
                          <CheckCircle2 className="size-3" /> {b}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {data.passedQuizzes.length > 0 && (
                    <div>
                      <p className="mb-1.5 text-xs font-semibold text-muted-foreground uppercase">
                        Server-Graded Skill Quizzes Passed
                      </p>
                      <div className="flex flex-col gap-1.5">
                        {data.passedQuizzes.slice(0, 4).map((q, idx) => (
                          <div key={`${q.skill}-${idx}`} className="flex items-center justify-between rounded-lg bg-muted/60 px-2.5 py-1.5 text-xs">
                            <span className="font-medium">{q.skill}</span>
                            <Badge variant="outline" className="font-mono text-[10px]">
                              {q.score}/{q.total} Passed
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Proof of Work: Student's Real Shipped Projects & Launches */}
            {(data.projects.length > 0 || data.launches.length > 0) && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Rocket className="size-4 text-primary" /> Verified Proof of Work (Projects & Ships)
                  </CardTitle>
                  <CardDescription>Real builds linked to {data.student.name}'s account in MongoDB</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  {data.projects.map((p) => (
                    <div key={p.id} className="flex flex-col gap-1.5 rounded-xl border p-3.5">
                      <p className="font-semibold">{p.title}</p>
                      {p.summary && <p className="text-xs text-muted-foreground">{p.summary}</p>}
                      <div className="mt-1 flex flex-wrap gap-1">
                        {p.stack.map((s) => <Badge key={s} variant="secondary" className="text-[10px]">{s}</Badge>)}
                      </div>
                      <div className="mt-1 flex gap-3 text-xs">
                        {safeExternalUrl(p.github, true) && <a href={safeExternalUrl(p.github, true)} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">GitHub</a>}
                        {safeExternalUrl(p.demo) && <a href={safeExternalUrl(p.demo)} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Live Demo</a>}
                      </div>
                    </div>
                  ))}
                  {data.launches.map((l) => (
                    <div key={l.id} className="flex flex-col gap-1.5 rounded-xl border border-primary/20 bg-primary/5 p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold">{l.title}</p>
                        <Badge variant="outline" className="text-[10px]">{l.upvotesCount} boosts</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{l.tagline}</p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {l.techStack.map((s) => <Badge key={s} variant="secondary" className="text-[10px]">{s}</Badge>)}
                      </div>
                      {(safeExternalUrl(l.repoUrl, true) || safeExternalUrl(l.liveUrl)) && (
                        <div className="mt-1 flex gap-3 text-xs">
                          {safeExternalUrl(l.repoUrl, true) && <a href={safeExternalUrl(l.repoUrl, true)} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">GitHub</a>}
                          {safeExternalUrl(l.liveUrl) && <a href={safeExternalUrl(l.liveUrl)} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Live</a>}
                        </div>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Official Certificate Preview with Scannable QR */}
            <CertificatePreview
              cert={data.certificate}
              qrDataUrl={qrDataUrl}
              verifyUrl={verifyUrl}
              qrCaption="Verified QR Credential"
            />
          </>
        )}
      </main>
    </div>
  );
}
