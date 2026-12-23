// Shared job / internship cards, apply button and pagination.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronLeft, ChevronRight, ExternalLink as ExtIcon, MapPin, Radio, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { CompanyLogo, SaveButton, VerifiedBadge } from '@/components/common';
import StudentApplyDialog from '@/components/StudentApplyDialog';
import { companyByName } from '@/data/catalog';
import { useStore } from '@/store';
import { matchPercent } from '@/lib/rules';
import type { Internship, Job } from '@/data/types';

export const PAGE_SIZE = 6;

export function usePagination<T>(items: T[], size = PAGE_SIZE) {
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(items.length / size));
  const safePage = Math.min(page, pages);
  return { page: safePage, pages, setPage, slice: items.slice((safePage - 1) * size, safePage * size) };
}

export function Pagination({ page, pages, setPage }: { page: number; pages: number; setPage: (n: number) => void }) {
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-3" role="navigation" aria-label="Pagination">
      <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft /> Prev</Button>
      <span className="text-sm text-muted-foreground">Page {page} of {pages}</span>
      <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next <ChevronRight /></Button>
    </div>
  );
}

export function ApplyButton({ id, type, size = 'sm' }: { id: string; type: 'job' | 'internship'; size?: 'sm' | 'default' }) {
  const { applicationFor, applyTo, allJobs, allInternships } = useStore();
  const app = applicationFor(id);
  if (app?.applied) {
    return (
      <Button size={size} variant="secondary" disabled>
        <CheckCircle2 /> {app.status === 'Interview' || app.status === 'Offer' ? 'Shortlisted' : app.status}
      </Button>
    );
  }
  const listing = (type === 'job' ? allJobs : allInternships).find((x) => x.id === id);
  return (
    <StudentApplyDialog
      target={{
        kind: type,
        id,
        title: listing?.title ?? (type === 'job' ? 'Job Opportunity' : 'Internship Opportunity'),
        organization: listing?.company ?? 'CareerUp Partner',
        meta: listing ? `${listing.location}${'stipend' in listing ? ` · ${listing.stipend}` : listing.salary ? ` · ${listing.salary}` : ''}` : undefined,
        skills: listing?.skills ?? [],
        externalUrl: listing?.url,
      }}
      trigger={<Button size={size}>Apply Now</Button>}
      onSubmitDetails={(details) => applyTo(id, type, details)}
    />
  );
}

export function MatchBadge({ percent }: { percent: number }) {
  return (
    <Badge variant={percent >= 70 ? 'success' : percent >= 40 ? 'warning' : 'secondary'} title="Match % = matched skills ÷ required skills × 100">
      {percent}% match
    </Badge>
  );
}

export function JobCard({ job }: { job: Job }) {
  const { me } = useStore();
  const match = matchPercent(me?.skills ?? [], job.skills);
  const co = companyByName(job.company);
  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="flex flex-wrap items-center gap-4">
        <CompanyLogo name={job.company} />
        <div className="min-w-[12rem] flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link to={`/jobs/${job.id}`} className="font-semibold hover:underline">{job.title}</Link>
            {job.live && <Badge variant="success" className="gap-1 font-mono text-[10px]"><Radio className="size-3" /> LIVE ATS</Badge>}
          </div>
          <p className="text-sm text-muted-foreground">
            {co ? <Link to={`/companies/${co.id}`} className="font-medium text-foreground/85 hover:underline">{job.company}</Link> : job.company}
            {' · '}<MapPin className="inline size-3" /> {job.location} · {job.type}{job.remote && ' · Remote'}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>{job.posted}</span>
            {job.verified && <VerifiedBadge />}
            {job.salary && <span className="font-medium text-foreground">{job.salary}</span>}
            <MatchBadge percent={match} />
          </div>
        </div>
        <div className="flex gap-2">
          <SaveButton id={job.id} type="job" />
          <ApplyButton id={job.id} type="job" />
        </div>
      </CardContent>
    </Card>
  );
}

export function InternshipCard({ item }: { item: Internship }) {
  const { me } = useStore();
  const match = matchPercent(me?.skills ?? [], item.skills);
  const co = companyByName(item.company);
  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="flex flex-wrap items-center gap-4">
        <CompanyLogo name={item.company} />
        <div className="min-w-[12rem] flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link to={`/internships/${item.id}`} className="font-semibold hover:underline">{item.title}</Link>
            {item.live && <Badge variant="success" className="gap-1 font-mono text-[10px]"><Radio className="size-3" /> LIVE ATS</Badge>}
          </div>
          <p className="text-sm text-muted-foreground">
            {co ? <Link to={`/companies/${co.id}`} className="font-medium text-foreground/85 hover:underline">{item.company}</Link> : item.company}
            {' · '}<MapPin className="inline size-3" /> {item.location} · {item.duration}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 font-medium"><Wallet className="size-3" /> Stipend: {item.stipend}</span>
            {item.verified && <VerifiedBadge />}
            <MatchBadge percent={match} />
          </div>
        </div>
        <div className="flex gap-2">
          <SaveButton id={item.id} type="internship" />
          <ApplyButton id={item.id} type="internship" />
        </div>
      </CardContent>
    </Card>
  );
}

export function OutLink({ href, label }: { href: string; label: string }) {
  if (href === '#') return null;
  return (
    <Button variant="outline" size="sm" asChild>
      <a href={href} target="_blank" rel="noopener noreferrer"><ExtIcon /> {label}</a>
    </Button>
  );
}
