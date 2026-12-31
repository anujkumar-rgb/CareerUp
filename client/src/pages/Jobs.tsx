// Jobs and Internships listing pages with search, filters, pagination and saved searches (FR6, FR7, FR29, FR26).
import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { BellPlus, RefreshCw, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { EmptyState, LoadingButton, PageHeader } from '@/components/common';
import { InternshipCard, JobCard, Pagination, usePagination } from '@/components/listings';
import { LUXURY_EASE, SPRING_SNAPPY } from '@/components/MotionPrimitives';
import { useToast } from '@/components/ui/toaster';
import { JOB_CATEGORIES, INTERNSHIP_CATEGORIES } from '@/data/catalog';
import { matchPercent } from '@/lib/rules';
import { useStore } from '@/store';
import { cn } from '@/lib/utils';

function Chips({ items, value, onChange, layoutKey }: { items: string[]; value: string; onChange: (v: string) => void; layoutKey: string }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Category filter">
      {['All', ...items].map((c) => {
        const active = value === c;
        return (
          <button
            key={c}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(c)}
            className={cn(
              'relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
              active
                ? 'text-primary-foreground'
                : 'border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground',
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutKey}
                transition={SPRING_SNAPPY}
                className="absolute inset-0 rounded-full bg-primary shadow-xs"
              />
            )}
            <span className="relative z-10">{c}</span>
          </button>
        );
      })}
    </div>
  );
}

function parseMinLpa(salary?: string): number {
  if (!salary) return 0;
  const nums = salary.match(/\d+(\.\d+)?/g);
  return nums ? Math.max(...nums.map(Number)) : 0;
}

export function Jobs() {
  const { allJobs, me, addSavedSearch, syncLiveCompanies } = useStore();
  const toast = useToast();
  const [syncing, setSyncing] = useState(false);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('All');
  const [type, setType] = useState('all');
  const [location, setLocation] = useState('all');
  const [minCtc, setMinCtc] = useState('0');
  const [remote, setRemote] = useState(false);
  const [sort, setSort] = useState('newest');

  const locations = useMemo(() => Array.from(new Set(allJobs.map((j) => j.location))).sort(), [allJobs]);
  const filtered = useMemo(() => {
    const floor = Number(minCtc) || 0;
    const list = allJobs.filter((j) =>
      (!q || `${j.title} ${j.company} ${j.skills.join(' ')}`.toLowerCase().includes(q.toLowerCase())) &&
      (category === 'All' || j.category === category) &&
      (type === 'all' || j.type === type) &&
      (location === 'all' || j.location === location) &&
      (floor === 0 || parseMinLpa(j.salary) >= floor) &&
      (!remote || j.remote),
    );
    return sort === 'match'
      ? [...list].sort((a, b) => matchPercent(me?.skills ?? [], b.skills) - matchPercent(me?.skills ?? [], a.skills))
      : list;
  }, [allJobs, q, category, type, location, minCtc, remote, sort, me]);
  const pg = usePagination(filtered);

  return (
    <>
      <PageHeader
        title="Jobs"
        subtitle="Find your dream job"
        actions={
          <div className="flex flex-wrap gap-2">
            <LoadingButton
              variant="secondary"
              loading={syncing}
              onClick={async () => {
                setSyncing(true);
                const r = await syncLiveCompanies();
                setSyncing(false);
                if (r.ok) toast(`Synced ${r.syncedJobs} live jobs from ${r.companiesSynced.length} company ATS boards!`);
                else toast(r.error, 'error');
              }}
            >
              <RefreshCw className="size-4" /> Sync Live ATS Jobs
            </LoadingButton>
            <Button variant="outline" onClick={() => { addSavedSearch('job', q, category, location === 'all' ? '' : location); toast('Search saved. You will get an in-app alert for new matches.'); }}>
              <BellPlus /> Save this search
            </Button>
          </div>
        }
      />
      <div className="relative">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder="Search jobs, companies or skills…" value={q} onChange={(e) => { setQ(e.target.value); pg.setPage(1); }} aria-label="Search jobs" />
      </div>
      <Chips items={JOB_CATEGORIES} value={category} onChange={(v) => { setCategory(v); pg.setPage(1); }} layoutKey="jobs-cat-pill" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Select value={type} onValueChange={setType}>
          <SelectTrigger aria-label="Job type"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            {['Full-time', 'Part-time', 'Contract'].map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={location} onValueChange={setLocation}>
          <SelectTrigger aria-label="Location"><SelectValue placeholder="Location" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All locations</SelectItem>
            {locations.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={minCtc} onValueChange={(v) => { setMinCtc(v); pg.setPage(1); }}>
          <SelectTrigger aria-label="Minimum compensation"><SelectValue placeholder="Min CTC" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="0">Any Salary / CTC</SelectItem>
            <SelectItem value="8">₹8+ LPA</SelectItem>
            <SelectItem value="15">₹15+ LPA</SelectItem>
            <SelectItem value="25">₹25+ LPA</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger aria-label="Sort"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest first</SelectItem>
            <SelectItem value="match">Best match (Smart Recommendations)</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex items-center gap-2">
          <Checkbox id="remote" checked={remote} onCheckedChange={(v) => setRemote(v === true)} />
          <Label htmlFor="remote">Remote only</Label>
        </div>
      </div>
      <p className="text-sm text-muted-foreground">{filtered.length} jobs found</p>
      <div className="flex flex-col gap-3">
        {pg.slice.map((j, idx) => (
          <motion.div
            key={j.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: Math.min(idx, 8) * 0.045, ease: LUXURY_EASE }}
          >
            <JobCard job={j} />
          </motion.div>
        ))}
        {filtered.length === 0 && <EmptyState title="No jobs match these filters" hint="Try clearing a filter or searching a different keyword." />}
      </div>
      <Pagination {...pg} />
    </>
  );
}

export function Internships() {
  const { allInternships, addSavedSearch } = useStore();
  const toast = useToast();
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('All');
  const [location, setLocation] = useState('all');
  const locations = useMemo(() => Array.from(new Set(allInternships.map((j) => j.location))).sort(), [allInternships]);
  const filtered = allInternships.filter((i) =>
    (!q || `${i.title} ${i.company} ${i.skills.join(' ')}`.toLowerCase().includes(q.toLowerCase())) &&
    (category === 'All' || i.category === category) &&
    (location === 'all' || i.location === location),
  );
  const pg = usePagination(filtered);
  return (
    <>
      <PageHeader
        title="Internships"
        subtitle="Kickstart your career with top internships"
        actions={
          <Button variant="outline" onClick={() => { addSavedSearch('internship', q, category, location === 'all' ? '' : location); toast('Search saved. You will get an in-app alert for new matches.'); }}>
            <BellPlus /> Save this search
          </Button>
        }
      />
      <div className="relative">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder="Search internships…" value={q} onChange={(e) => { setQ(e.target.value); pg.setPage(1); }} aria-label="Search internships" />
      </div>
      <Chips items={INTERNSHIP_CATEGORIES} value={category} onChange={(v) => { setCategory(v); pg.setPage(1); }} layoutKey="internships-cat-pill" />
      <div className="max-w-xs">
        <Select value={location} onValueChange={setLocation}>
          <SelectTrigger aria-label="Location"><SelectValue placeholder="Location" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All locations</SelectItem>
            {locations.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <p className="text-sm text-muted-foreground">{filtered.length} internships found</p>
      <div className="flex flex-col gap-3">
        {pg.slice.map((i, idx) => (
          <motion.div
            key={i.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: Math.min(idx, 8) * 0.045, ease: LUXURY_EASE }}
          >
            <InternshipCard item={i} />
          </motion.div>
        ))}
        {filtered.length === 0 && <EmptyState title="No internships match" hint="Try a different keyword or category." />}
      </div>
      <Pagination {...pg} />
    </>
  );
}
