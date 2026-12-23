// Reusable Student Application & Registration Detail Form Dialog.
// Pre-fills from the signed-in student's MongoDB profile and persists structured details on submit.
import { useRef, useState } from 'react';
import { Award, Briefcase, CalendarDays, CheckCircle2, ExternalLink, FileText, Loader2, Send, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/toaster';
import { useStore } from '@/store';
import { safeExternalUrl } from '@/lib/sanitize';
import type { ApplicantDetails } from '@/data/types';

export interface StudentApplyTarget {
  kind: 'job' | 'internship' | 'hackathon' | 'event';
  id: string;
  title: string;
  organization: string;
  meta?: string;
  skills?: string[];
  externalUrl?: string;
}

interface Props {
  target: StudentApplyTarget;
  trigger: React.ReactNode;
  onSubmitDetails: (details: ApplicantDetails) => { ok: boolean; error?: string } | void;
}

const AVAILABILITY_OPTIONS = [
  'Immediate',
  'Within 2 weeks',
  'Within 1 month',
  'Summer 2027',
  'After semester exams',
];

const MAX_RESUME_BYTES = 5 * 1024 * 1024;

export default function StudentApplyDialog({ target, trigger, onSubmitDetails }: Props) {
  const { me, state, uploadResume } = useStore();
  const toast = useToast();
  const resumeRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');

  const myCerts = me ? (state.certificates ?? []).filter((c) => c.userId === me.id) : [];
  const isJobLike = target.kind === 'job' || target.kind === 'internship';

  const makeInitial = () => {
    const matched = (target.skills ?? []).filter((sk) =>
      (me?.skills ?? []).some((ms) => ms.toLowerCase() === sk.toLowerCase()),
    );
    const defaultNote = isJobLike
      ? `Hi ${target.organization} hiring team, I am ${me?.name ?? 'a student'} (${me?.degree || 'B.E.'}, Class of ${me?.gradYear ?? 2027} at ${me?.college || 'my university'}).${matched.length ? ` I have hands-on experience with ${matched.slice(0, 4).join(', ')} and shipped projects on GitHub.` : ''} Excited to contribute to the ${target.title} role.`
      : `Excited to participate in ${target.title} hosted by ${target.organization} and collaborate with builders.`;

    return {
      fullName: me?.name ?? '',
      email: me?.email ?? '',
      phone: '',
      college: me?.college ?? '',
      degree: me?.degree ?? 'B.E. Computer Engineering',
      gradYear: String(me?.gradYear ?? 2027),
      cgpa: '',
      portfolioUrl: me?.github ?? '',
      resumeName: me?.resumeName ?? '',
      certificateId: myCerts[0]?.id ?? 'none',
      availability: 'Immediate',
      teamName: '',
      coverNote: defaultNote,
    };
  };

  const [f, setF] = useState(makeInitial);

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) {
      setF(makeInitial());
      setErr('');
    }
  };

  const onResumeFile = async (file?: File) => {
    if (!file) return;
    if (file.type !== 'application/pdf') {
      setErr('Please attach a PDF resume file (.pdf).');
      return;
    }
    if (file.size > MAX_RESUME_BYTES) {
      setErr('Resume PDF must be 5 MB or smaller.');
      return;
    }
    setUploading(true);
    setErr('');
    const res = await uploadResume(file);
    setUploading(false);
    if (!res.ok) {
      setErr(res.error);
      return;
    }
    setF((prev) => ({ ...prev, resumeName: file.name }));
    toast('Resume PDF attached to your profile and application!');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.fullName.trim()) { setErr('Full name is required.'); return; }
    if (!f.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) {
      setErr('Enter a valid email address.');
      return;
    }
    const digits = f.phone.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      setErr('Enter a valid contact phone number (7–15 digits).');
      return;
    }
    if (!f.college.trim()) { setErr('College / University name is required.'); return; }
    if (isJobLike && f.coverNote.trim().length < 15) {
      setErr('Please add a brief note (at least 15 characters) about why you fit this role.');
      return;
    }

    const details: ApplicantDetails = {
      fullName: f.fullName.trim(),
      email: f.email.trim(),
      phone: f.phone.trim(),
      college: f.college.trim(),
      degree: f.degree.trim(),
      gradYear: Number(f.gradYear) || me?.gradYear || 2027,
      cgpa: f.cgpa.trim(),
      portfolioUrl: safeExternalUrl(f.portfolioUrl, true) || f.portfolioUrl.trim(),
      resumeName: f.resumeName.trim(),
      certificateId: f.certificateId && f.certificateId !== 'none' ? f.certificateId : '',
      availability: isJobLike ? f.availability : '',
      teamName: !isJobLike ? f.teamName.trim() : '',
      coverNote: f.coverNote.trim(),
    };

    const result = onSubmitDetails(details);
    if (result && !result.ok) {
      setErr(result.error || 'Could not submit application.');
      return;
    }
    setOpen(false);
    toast(
      isJobLike
        ? `Application submitted for ${target.title} at ${target.organization}! Track it on your Application Tracker.`
        : `Student registration recorded for ${target.title}!`,
      'success',
    );
  };

  const safeExternal = safeExternalUrl(target.externalUrl);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isJobLike ? <Briefcase className="size-4 text-primary" /> : <CalendarDays className="size-4 text-primary" />}
            {isJobLike ? 'Student Application Form' : 'Student Registration Form'}
          </DialogTitle>
          <DialogDescription>
            Review and submit your student details for <strong>{target.title}</strong> at <strong>{target.organization}</strong>.
            {target.meta ? ` (${target.meta})` : ''}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-xs">
            <span className="font-medium text-foreground">Auto-filled from your verified CareerUp profile</span>
            <Badge variant="outline" className="capitalize">{target.kind}</Badge>
          </div>

          <FieldGroup className="gap-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="sa-name">Full Name *</FieldLabel>
                <Input
                  id="sa-name"
                  autoComplete="name"
                  required
                  value={f.fullName}
                  onChange={(e) => setF({ ...f, fullName: e.target.value })}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="sa-email">Email Address *</FieldLabel>
                <Input
                  id="sa-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={f.email}
                  onChange={(e) => setF({ ...f, email: e.target.value })}
                />
              </Field>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="sa-phone">Phone Number *</FieldLabel>
                <Input
                  id="sa-phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  placeholder="+91 98765 43210"
                  value={f.phone}
                  onChange={(e) => setF({ ...f, phone: e.target.value })}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="sa-college">College / University *</FieldLabel>
                <Input
                  id="sa-college"
                  required
                  value={f.college}
                  onChange={(e) => setF({ ...f, college: e.target.value })}
                />
              </Field>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <Field className="sm:col-span-1">
                <FieldLabel htmlFor="sa-degree">Degree</FieldLabel>
                <Input
                  id="sa-degree"
                  placeholder="B.E. / B.Tech"
                  value={f.degree}
                  onChange={(e) => setF({ ...f, degree: e.target.value })}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="sa-grad">Graduation Year</FieldLabel>
                <Input
                  id="sa-grad"
                  type="number"
                  min={1990}
                  max={2035}
                  value={f.gradYear}
                  onChange={(e) => setF({ ...f, gradYear: e.target.value })}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="sa-cgpa">CGPA / %</FieldLabel>
                <Input
                  id="sa-cgpa"
                  placeholder="e.g. 8.8 / 10"
                  value={f.cgpa}
                  onChange={(e) => setF({ ...f, cgpa: e.target.value })}
                />
              </Field>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="sa-gh">GitHub / Portfolio URL</FieldLabel>
                <Input
                  id="sa-gh"
                  type="text"
                  placeholder="https://github.com/username"
                  value={f.portfolioUrl}
                  onChange={(e) => setF({ ...f, portfolioUrl: e.target.value })}
                />
              </Field>
              {isJobLike ? (
                <Field>
                  <FieldLabel>Availability / Notice Period</FieldLabel>
                  <Select value={f.availability} onValueChange={(v) => setF({ ...f, availability: v })}>
                    <SelectTrigger aria-label="Availability"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {AVAILABILITY_OPTIONS.map((opt) => (
                        <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              ) : (
                <Field>
                  <FieldLabel htmlFor="sa-team">Team Name / Track (Optional)</FieldLabel>
                  <Input
                    id="sa-team"
                    placeholder="Solo or team name"
                    value={f.teamName}
                    onChange={(e) => setF({ ...f, teamName: e.target.value })}
                  />
                </Field>
              )}
            </div>

            {/* Resume PDF & Official CareerUp QR Certificate Attachment */}
            <div className="grid gap-3 rounded-lg border bg-muted/25 p-3 sm:grid-cols-2">
              <div className="flex min-w-0 flex-col gap-1.5">
                <FieldLabel className="flex items-center gap-1.5 text-xs">
                  <FileText className="size-3.5 text-primary" /> Resume PDF
                </FieldLabel>
                <div className="flex min-w-0 items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                    {f.resumeName ? (
                      <span className="inline-flex items-center gap-1 font-medium text-foreground">
                        <CheckCircle2 className="size-3 shrink-0 text-success" /> <span className="truncate">{f.resumeName}</span>
                      </span>
                    ) : 'No PDF uploaded yet'}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 shrink-0 px-2 text-xs"
                    disabled={uploading}
                    onClick={() => resumeRef.current?.click()}
                  >
                    {uploading ? <Loader2 className="size-3 animate-spin" /> : <Upload className="size-3" />}
                    {f.resumeName ? 'Replace' : 'Upload PDF'}
                  </Button>
                  <input
                    ref={resumeRef}
                    type="file"
                    accept="application/pdf,.pdf"
                    hidden
                    onChange={(e) => { void onResumeFile(e.target.files?.[0]); e.target.value = ''; }}
                  />
                </div>
              </div>

              <div className="flex min-w-0 flex-col gap-1.5">
                <FieldLabel className="flex items-center gap-1.5 text-xs">
                  <Award className="size-3.5 text-primary" /> Attach Verified QR Certificate
                </FieldLabel>
                <Select value={f.certificateId} onValueChange={(v) => setF({ ...f, certificateId: v })}>
                  <SelectTrigger className="h-8 w-full min-w-0 overflow-hidden text-xs [&>span]:truncate" aria-label="Attach verified certificate">
                    <SelectValue placeholder="Optional certificate" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None attached</SelectItem>
                    {myCerts.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.field} ({c.id})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Field>
              <FieldLabel htmlFor="sa-note">
                {isJobLike ? 'Why are you a strong fit? (Cover Note) *' : 'Goals / Project Idea (Optional)'}
              </FieldLabel>
              <Textarea
                id="sa-note"
                rows={3}
                value={f.coverNote}
                onChange={(e) => setF({ ...f, coverNote: e.target.value })}
                placeholder="Highlight relevant projects, stack, and measurable impact…"
              />
            </Field>

            {err && <FieldError>{err}</FieldError>}
          </FieldGroup>

          <DialogFooter className="flex-wrap items-center justify-between gap-2 pt-1">
            {safeExternal && target.externalUrl !== '#' ? (
              <a
                href={safeExternal}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary hover:underline"
              >
                Official listing page <ExternalLink className="size-3" />
              </a>
            ) : <span />}
            <div className="flex gap-2">
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit">
                <Send className="size-4" /> {isJobLike ? 'Submit Application' : 'Submit Registration'}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
