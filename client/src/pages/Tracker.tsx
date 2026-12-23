// Application Tracker: Kanban board with HTML5 drag and drop (FR20, FR41).
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Code2, FileText, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CompanyLogo, EmptyState, PageHeader } from '@/components/common';
import { safeExternalUrl } from '@/lib/sanitize';
import { useStore } from '@/store';
import { cn } from '@/lib/utils';
import type { AppStatus } from '@/data/types';

const COLUMNS: AppStatus[] = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];
// FR41 mapping: Applied -> Applied, Shortlisted -> Interview, Rejected -> Rejected.
const APPLICANT_LABEL: Record<AppStatus, string> = { Saved: 'Saved', Applied: 'Applied', Interview: 'Shortlisted', Offer: 'Shortlisted', Rejected: 'Rejected' };

export default function Tracker() {
  const { myApplications, allJobs, allInternships, moveApplication, setApplicationNotes, removeApplication } = useStore();
  const [dragId, setDragId] = useState<string | null>(null);
  const [over, setOver] = useState<AppStatus | null>(null);
  const find = (id: string, t: 'job' | 'internship') => (t === 'job' ? allJobs : allInternships).find((x) => x.id === id);

  return (
    <>
      <PageHeader title="Application Tracker" subtitle="Drag cards between columns as your applications progress" />
      {myApplications.length === 0 && <EmptyState title="Nothing tracked yet" hint="Save or apply to a job or internship and it will appear here." action={<Button asChild><Link to="/jobs">Browse jobs</Link></Button>} />}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {COLUMNS.map((col) => {
          const cards = myApplications.filter((a) => a.status === col);
          return (
            <section
              key={col}
              aria-label={`${col} column`}
              className={cn('flex min-h-48 flex-col gap-2 rounded-xl border bg-muted/50 p-2 transition-colors', over === col && 'border-primary bg-accent')}
              onDragOver={(e) => { e.preventDefault(); setOver(col); }}
              onDragLeave={() => setOver((o) => (o === col ? null : o))}
              onDrop={(e) => { e.preventDefault(); const id = e.dataTransfer.getData('text/plain') || dragId; if (id) moveApplication(id, col); setDragId(null); setOver(null); }}
            >
              <h2 className="flex items-center justify-between px-1 text-sm font-semibold">{col}<Badge variant="secondary">{cards.length}</Badge></h2>
              {cards.map((a) => {
                const item = find(a.jobId, a.jobType);
                return (
                  <Card key={a.id} draggable onDragStart={(e) => { e.dataTransfer.setData('text/plain', a.id); setDragId(a.id); }} onDragEnd={() => { setDragId(null); setOver(null); }} className={cn('cursor-grab gap-2 py-3 active:cursor-grabbing', dragId === a.id && 'opacity-50')}>
                    <CardContent className="flex flex-col gap-2 px-3">
                      <div className="flex items-start gap-2">
                        <CompanyLogo name={item?.company ?? '?'} className="size-8 text-sm" />
                        <div className="min-w-0 flex-1">
                          <Link to={`/${a.jobType === 'job' ? 'jobs' : 'internships'}/${a.jobId}`} className="block truncate text-sm font-medium hover:underline">{item?.title ?? 'Removed listing'}</Link>
                          <p className="truncate text-xs text-muted-foreground">{item?.company}</p>
                        </div>
                        <Button size="icon" variant="ghost" className="size-7" aria-label="Remove" onClick={() => removeApplication(a.id)}><Trash2 className="size-3.5" /></Button>
                      </div>
                      <div className="flex items-center justify-between text-xs"><Badge variant="outline">{APPLICANT_LABEL[a.status]}</Badge><span className="text-muted-foreground">{new Date(a.updatedAt).toLocaleDateString()}</span></div>
                      {a.applicant?.fullName && (
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="outline" className="h-7 w-full justify-center gap-1.5 text-xs">
                              <FileText className="size-3.5 text-primary" /> View Submitted Form
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-md">
                            <DialogHeader>
                              <DialogTitle>Submitted Student Application</DialogTitle>
                              <DialogDescription>{item?.title ?? a.jobId} · {item?.company ?? ''}</DialogDescription>
                            </DialogHeader>
                            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                              <div><dt className="text-muted-foreground">Full Name</dt><dd className="font-medium">{a.applicant.fullName}</dd></div>
                              <div><dt className="text-muted-foreground">Email</dt><dd className="font-medium break-all">{a.applicant.email}</dd></div>
                              <div><dt className="text-muted-foreground">Phone</dt><dd className="font-medium">{a.applicant.phone || '—'}</dd></div>
                              <div><dt className="text-muted-foreground">College</dt><dd className="font-medium">{a.applicant.college || '—'}</dd></div>
                              <div><dt className="text-muted-foreground">Degree</dt><dd className="font-medium">{a.applicant.degree || '—'}{a.applicant.gradYear ? ` (${a.applicant.gradYear})` : ''}</dd></div>
                              <div><dt className="text-muted-foreground">CGPA / %</dt><dd className="font-medium">{a.applicant.cgpa || '—'}</dd></div>
                              <div><dt className="text-muted-foreground">Availability</dt><dd className="font-medium">{a.applicant.availability || '—'}</dd></div>
                              <div><dt className="text-muted-foreground">Resume PDF</dt><dd className="font-medium">{a.applicant.resumeName || '—'}</dd></div>
                            </dl>
                            <div className="flex flex-wrap gap-3 pt-1 text-xs">
                              {safeExternalUrl(a.applicant.portfolioUrl, true) && (
                                <a href={safeExternalUrl(a.applicant.portfolioUrl, true)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
                                  <Code2 className="size-3.5" /> GitHub / Portfolio
                                </a>
                              )}
                              {a.applicant.certificateId && (
                                <Link to={`/verify/${encodeURIComponent(a.applicant.certificateId)}`} className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
                                  <Award className="size-3.5" /> Verified QR Cert ({a.applicant.certificateId})
                                </Link>
                              )}
                            </div>
                            {a.applicant.coverNote && (
                              <div className="rounded-lg border bg-muted/40 p-2.5 text-xs">
                                <p className="mb-1 font-semibold text-muted-foreground">Cover Note</p>
                                <p className="whitespace-pre-wrap">{a.applicant.coverNote}</p>
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                      )}
                      {/* Keyboard / touch alternative to drag and drop */}
                      <Select value={a.status} onValueChange={(v) => moveApplication(a.id, v as AppStatus)}>
                        <SelectTrigger className="h-8 text-xs" aria-label="Move to column"><SelectValue /></SelectTrigger>
                        <SelectContent>{COLUMNS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                      </Select>
                      <Textarea className="min-h-12 text-xs" placeholder="Notes" value={a.notes} onChange={(e) => setApplicationNotes(a.id, e.target.value)} aria-label="Notes" />
                    </CardContent>
                  </Card>
                );
              })}
              {cards.length === 0 && <p className="px-1 py-4 text-center text-xs text-muted-foreground">Drop cards here</p>}
            </section>
          );
        })}
      </div>
    </>
  );
}
