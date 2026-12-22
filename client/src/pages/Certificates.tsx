// Verifiable Certificate Generator & Scannable QR Credential Studio (/certificates).
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award, Check, Copy, Download, ExternalLink, FileImage, FileText, Loader2, Plus, QrCode, ShieldCheck,
  Smartphone, Sparkles, Trash2, Wifi, X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PageHeader, EmptyState } from '@/components/common';
import CertificatePreview from '@/components/CertificatePreview';
import { useToast } from '@/components/ui/toaster';
import { useStore } from '@/store';
import { COURSES, QUIZZES, ROLES } from '@/data/catalog';
import { api } from '@/lib/api';
import { skillGap } from '@/lib/rules';
import {
  CERT_THEMES, buildQrPayload, buildVerifyUrl, downloadCertificatePdf, downloadCertificatePng, formatCertDate,
  generateQrDataUrl, type QrMode,
} from '@/lib/certificate';
import type { Certificate, CertificateCategory, CertificateTheme } from '@/data/types';

const CATEGORIES: CertificateCategory[] = ['Role Track', 'Skill Mastery', 'Course Completion', 'Custom Field'];
const THEMES: CertificateTheme[] = ['emerald', 'obsidian', 'violet'];

export default function Certificates() {
  const { me, state, issueCertificate, deleteCertificate } = useStore();
  const toast = useToast();

  const myCerts = useMemo(
    () => (me ? (state.certificates ?? []).filter((c) => c.userId === me.id) : []),
    [me, state.certificates],
  );

  // Generator form state
  const [category, setCategory] = useState<CertificateCategory>('Role Track');
  const [selectedField, setSelectedField] = useState<string>(() => me?.targetRole || ROLES[0]?.name || 'Full Stack Intern');
  const [customField, setCustomField] = useState('');
  const [theme, setTheme] = useState<CertificateTheme>('emerald');
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState('');
  const [issuing, setIssuing] = useState(false);

  // Selected certificate & QR options
  const [activeId, setActiveId] = useState<string>('');
  const [qrMode, setQrMode] = useState<QrMode>('url');
  const [useLanHost, setUseLanHost] = useState(false);
  const [lanInfo, setLanInfo] = useState<{ lanIp: string | null; port: number }>({ lanIp: null, port: 5000 });
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [showPayload, setShowPayload] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    void api.get<{ lanIp: string | null; port: number }>('/certificates/host-info')
      .then(setLanInfo)
      .catch(() => null);
  }, []);

  // Keep activeId pointed to a valid issued certificate
  const activeCert: Certificate | null = useMemo(
    () => myCerts.find((c) => c.id === activeId) ?? myCerts[0] ?? null,
    [myCerts, activeId],
  );

  // Field options based on selected category
  const fieldOptions = useMemo(() => {
    if (category === 'Role Track') return ROLES.map((r) => r.name);
    if (category === 'Skill Mastery') {
      const set = new Set<string>([...QUIZZES.map((q) => q.skill), ...(me?.skills ?? [])]);
      return [...set];
    }
    if (category === 'Course Completion') return COURSES.map((c) => c.title);
    return [];
  }, [category, me?.skills]);

  // Sync default field & suggested skills when category or field changes
  useEffect(() => {
    if (category !== 'Custom Field' && fieldOptions.length > 0 && !fieldOptions.includes(selectedField)) {
      setSelectedField(fieldOptions[0]);
    }
  }, [category, fieldOptions, selectedField]);

  const effectiveField = category === 'Custom Field' ? customField.trim() : selectedField;

  useEffect(() => {
    if (!me) return;
    if (category === 'Role Track') {
      const role = ROLES.find((r) => r.name === selectedField);
      if (role) {
        const gap = skillGap(me.skills, role);
        setSkills(gap.matched.length ? gap.matched : role.skills.slice(0, 5));
        return;
      }
    }
    if (category === 'Course Completion') {
      const course = COURSES.find((c) => c.title === selectedField);
      if (course) {
        setSkills(course.skills);
        return;
      }
    }
    if (category === 'Skill Mastery' && selectedField) {
      const extra = me.skills.filter((s) => s.toLowerCase() !== selectedField.toLowerCase()).slice(0, 4);
      setSkills([selectedField, ...extra]);
      return;
    }
    if (category === 'Custom Field' && skills.length === 0) {
      setSkills(me.skills.slice(0, 5));
    }
  }, [category, selectedField, me]);

  // Build verification URL + real scannable QR data URL whenever activeCert or QR settings change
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

  const previewRole = category === 'Role Track' ? ROLES.find((r) => r.name === selectedField) : null;
  const previewGap = previewRole ? skillGap(me.skills, previewRole) : null;

  const addCustomSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (!skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setSkills((prev) => [...prev, trimmed].slice(0, 12));
    }
    setNewSkill('');
  };

  const handleIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveField) {
      toast('Enter or choose a required field first.', 'error');
      return;
    }
    setIssuing(true);
    const res = await issueCertificate({
      field: effectiveField,
      category,
      skillsVerified: skills.length ? skills : [effectiveField],
      theme,
    });
    setIssuing(false);
    if (!res.ok) {
      toast(res.error, 'error');
      return;
    }
    setActiveId(res.certificate.id);
    if (category === 'Custom Field') setCustomField('');
    toast(`Issued verified certificate ${res.certificate.id} for ${res.certificate.field}!`);
  };

  const copyVerifyLink = async () => {
    if (!verifyUrl) return;
    try {
      await navigator.clipboard.writeText(verifyUrl);
      setCopied(true);
      toast('Verification URL copied to clipboard!');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast('Could not copy automatically â€” copy from the URL preview below.', 'error');
    }
  };

  return (
    <>
      <PageHeader
        title="Verifiable Certificates & QR Credentials"
        subtitle="Generate official CareerUp certificates for any required career field â€” complete with a real scannable QR code linked to your live MongoDB student profile."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success" className="gap-1.5 font-mono text-xs">
              <ShieldCheck className="size-3.5" /> {myCerts.length} Issued
            </Badge>
            {activeCert && (
              <Button size="sm" variant="outline" asChild>
                <Link to={`/verify/${encodeURIComponent(activeCert.id)}`}>
                  <ExternalLink className="size-3.5" /> Open Public Verification
                </Link>
              </Button>
            )}
          </div>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        {/* Left: Generator Form */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="size-4 text-primary" /> Issue New Certificate
            </CardTitle>
            <CardDescription>
              Pick any required career track, skill, course, or custom field. Saved permanently in MongoDB.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleIssue} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label>Certificate Category</Label>
                <div className="grid grid-cols-2 gap-1.5">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCategory(c)}
                      className={`rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                        category === c
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border bg-background hover:bg-muted'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="cert-field">Required Field / Track</Label>
                {category === 'Custom Field' ? (
                  <Input
                    id="cert-field"
                    value={customField}
                    onChange={(e) => setCustomField(e.target.value)}
                    placeholder="e.g. MERN Stack Engineering, Cloud DevOps, GenAI..."
                    required
                  />
                ) : (
                  <select
                    id="cert-field"
                    value={selectedField}
                    onChange={(e) => setSelectedField(e.target.value)}
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {fieldOptions.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                )}
                {previewGap && (
                  <p className="text-xs text-muted-foreground">
                    Live MongoDB readiness for <strong>{selectedField}</strong>: <strong className="text-primary">{previewGap.match}%</strong> ({previewGap.matched.length}/{previewGap.matched.length + previewGap.missing.length} core skills matched)
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label>Verified Skills on Certificate ({skills.length})</Label>
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((sk) => (
                    <Badge key={sk} variant="secondary" className="gap-1 pr-1 text-xs">
                      {sk}
                      <button
                        type="button"
                        aria-label={`Remove ${sk}`}
                        className="rounded-full p-0.5 hover:bg-background"
                        onClick={() => setSkills((prev) => prev.filter((x) => x !== sk))}
                      >
                        <X className="size-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <div className="mt-1 flex gap-1.5">
                  <Input
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustomSkill(); } }}
                    placeholder="Add skill (e.g. Docker, TypeScript)"
                    className="h-8 text-xs"
                  />
                  <Button type="button" size="sm" variant="outline" className="h-8 px-2.5" onClick={addCustomSkill}>
                    <Plus className="size-3.5" /> Add
                  </Button>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label>Certificate Design Theme</Label>
                <div className="grid grid-cols-3 gap-2">
                  {THEMES.map((t) => {
                    const pal = CERT_THEMES[t];
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTheme(t)}
                        className={`flex flex-col items-center gap-1 rounded-lg border p-2 text-[11px] font-medium transition-all ${
                          theme === t ? 'border-primary ring-2 ring-primary/30' : 'border-border hover:bg-muted'
                        }`}
                      >
                        <span
                          className="h-4 w-full rounded"
                          style={{ background: `linear-gradient(90deg, ${pal.borderOuter}, ${pal.accent})` }}
                        />
                        <span>{pal.name.split(' ')[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <Button type="submit" disabled={issuing} className="w-full">
                {issuing ? <Loader2 className="size-4 animate-spin" /> : <Award className="size-4" />}
                {issuing ? 'Issuing & Generating QRâ€¦' : 'Generate Verified Certificate'}
              </Button>
            </form>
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
                  {/* Download & Public Verify Toolbar */}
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
                        : 'Encodes the student name, college, field, readiness score, verified skills, and verification link directly inside the QR matrix â€” readable by any phone camera even offline!'}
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
              title="No certificates issued yet"
              hint="Select a required career field on the left and click Generate Verified Certificate to mint your first scannable QR credential."
            />
          )}
        </div>
      </div>

      {/* Bottom Gallery: Issued Certificates in MongoDB */}
      <div className="mt-2 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">Your Issued Certificates ({myCerts.length})</h2>
          <p className="text-xs text-muted-foreground">Click any credential to preview, scan, or download</p>
        </div>

        {myCerts.length === 0 ? (
          <Card>
            <CardContent className="text-sm text-muted-foreground">
              Issued certificates will appear here with unique verification IDs and QR codes.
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
                        <p className="font-mono text-[11px] text-muted-foreground">{c.id} Â· {formatCertDate(c.issuedAt)}</p>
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
                      <Button
                        size="icon"
                        variant="ghost"
                        className="size-7 text-muted-foreground hover:text-destructive"
                        aria-label={`Delete certificate ${c.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteCertificate(c.id);
                          toast('Certificate removed');
                        }}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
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
