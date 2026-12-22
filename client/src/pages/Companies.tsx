// Real Companies Hub (/companies) & Company Detail Page (/companies/:id) with official logos,
// live Greenhouse ATS job sync, MongoDB follow toggles, company playbooks, and alumni directory.
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, BadgeCheck, BookMarked, Building2, Check, ExternalLink as ExtIcon, MapPin, Radio,
  RefreshCw, Search, Users, Wallet,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { CompanyLogo, EmptyState, LoadingButton, PageHeader, UserAvatar, UserLink } from '@/components/common';
import { InternshipCard, JobCard } from '@/components/listings';
import { useToast } from '@/components/ui/toaster';
import { COMPANIES } from '@/data/catalog';
import { useStore } from '@/store';

export function Companies() {
  const { me, state, allJobs, allInternships, toggleFollowCompany, syncLiveCompanies } = useStore();
  const toast = useToast();
  const [q, setQ] = useState('');
  const [industry, setIndustry] = useState('All');
  const [liveOnly, setLiveOnly] = useState(false);
  const [followingOnly, setFollowingOnly] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const list = state.companies.length > 0 ? state.companies : COMPANIES;
  const industries = useMemo(() => ['All', ...Array.from(new Set(list.map((c) => c.industry))).sort()], [list]);
  const liveConnectedCount = list.filter((c) => Boolean(c.greenhouseBoard)).length;

  const filtered = useMemo(
    () => list.filter((c) => {
      const hay = `${c.name} ${c.industry} ${c.hq} ${c.techStack.join(' ')} ${c.about}`.toLowerCase();
      if (q && !hay.includes(q.toLowerCase())) return false;
      if (industry !== 'All' && c.industry !== industry) return false;
      if (liveOnly && !c.greenhouseBoard) return false;
      if (followingOnly && (!me || !c.followers.includes(me.id))) return false;
      return true;
    }),
    [list, q, industry, liveOnly, followingOnly, me],
  );

  const handleSync = async () => {
    setSyncing(true);
    const res = await syncLiveCompanies();
    setSyncing(false);
    if (res.ok) {
      toast(`Synced ${res.syncedJobs} live jobs & ${res.syncedInternships} internships from ${res.companiesSynced.length} companies!`);
    } else {
      toast(res.error, 'error');
    }
  };

  return (
    <>
      <PageHeader
        title="Companies Hub"
        subtitle={`${list.length} real Indian & global tech companies Â· ${liveConnectedCount} connected directly to live Greenhouse ATS boards`}
        actions={
          <LoadingButton loading={syncing} onClick={handleSync}>
            <RefreshCw className="size-4" /> Sync Live ATS Openings
          </LoadingButton>
        }
      />

      <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
        <div className="relative">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search company, tech stack, or cityâ€¦" aria-label="Search companies" />
        </div>
        <Button variant={liveOnly ? 'default' : 'outline'} onClick={() => setLiveOnly((v) => !v)}>
          <Radio className="size-4" /> Live ATS ({liveConnectedCount})
        </Button>
        <Button variant={followingOnly ? 'default' : 'outline'} onClick={() => setFollowingOnly((v) => !v)}>
          Following
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {industries.map((ind) => (
          <Button key={ind} size="sm" className="rounded-full" variant={industry === ind ? 'default' : 'outline'} onClick={() => setIndustry(ind)}>
            {ind}
          </Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<Building2 className="size-8" />} title="No companies match these filters" hint="Try clearing your search or industry filter." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((co) => {
            const openJobs = allJobs.filter((j) => j.company.toLowerCase() === co.name.toLowerCase()).length;
            const openInterns = allInternships.filter((i) => i.company.toLowerCase() === co.name.toLowerCase()).length;
            const pbCount = state.playbooks.filter((p) => p.company.toLowerCase() === co.name.toLowerCase()).length;
            const following = Boolean(me && co.followers.includes(me.id));
            return (
              <Card key={co.id} className="flex flex-col transition hover:shadow-md">
                <CardContent className="flex h-full flex-col gap-3">
                  <div className="flex items-start gap-3">
                    <CompanyLogo name={co.name} domain={co.domain} color={co.color} className="size-13" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Link to={`/companies/${co.id}`} className="truncate text-base font-bold hover:underline">{co.name}</Link>
                        <BadgeCheck className="size-4 shrink-0 text-success" />
                      </div>
                      <p className="truncate text-xs text-muted-foreground">{co.industry} Â· <MapPin className="inline size-3" /> {co.hq}</p>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {co.greenhouseBoard && <Badge variant="success" className="gap-1 font-mono text-[10px]"><Radio className="size-2.5" /> Live ATS</Badge>}
                        {co.avgCTC && <Badge variant="outline" className="text-[10px]">{co.avgCTC}</Badge>}
                      </div>
                    </div>
                  </div>

                  <p className="line-clamp-2 text-xs text-muted-foreground">{co.about}</p>

                  <div className="flex flex-wrap gap-1">
                    {co.techStack.slice(0, 4).map((t) => <Badge key={t} variant="secondary" className="text-[11px]">{t}</Badge>)}
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                    <span className="text-xs text-muted-foreground">
                      <strong className="text-foreground">{openJobs + openInterns}</strong> openings{pbCount > 0 ? ` Â· ${pbCount} playbook${pbCount === 1 ? '' : 's'}` : ''}
                    </span>
                    <div className="flex gap-1.5">
                      <Button size="sm" variant={following ? 'secondary' : 'outline'} onClick={() => toggleFollowCompany(co.id)}>
                        {following ? <><Check className="size-3.5" /> Following</> : 'Follow'}
                      </Button>
                      <Button size="sm" asChild><Link to={`/companies/${co.id}`}>Open Hub</Link></Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}

export function CompanyDetails() {
  const { id } = useParams();
  const { me, state, allJobs, allInternships, toggleFollowCompany, syncLiveCompanies } = useStore();
  const toast = useToast();
  const [syncing, setSyncing] = useState(false);

  const list = state.companies.length > 0 ? state.companies : COMPANIES;
  const co = list.find((c) => c.id === id);
  if (!co) {
    return <EmptyState icon={<Building2 className="size-8" />} title="Company not found" action={<Button asChild><Link to="/companies">All Companies</Link></Button>} />;
  }

  const jobs = allJobs.filter((j) => j.company.toLowerCase() === co.name.toLowerCase());
  const interns = allInternships.filter((i) => i.company.toLowerCase() === co.name.toLowerCase());
  const playbooks = state.playbooks.filter((p) => p.company.toLowerCase() === co.name.toLowerCase());
  const insiders = state.users.filter((u) => u.experience.some((e) => e.org.toLowerCase().includes(co.name.toLowerCase())));
  const following = Boolean(me && co.followers.includes(me.id));

  const onSync = async () => {
    setSyncing(true);
    const res = await syncLiveCompanies();
    setSyncing(false);
    if (res.ok) toast(`Synced latest live openings across ${res.companiesSynced.length} companies!`);
    else toast(res.error, 'error');
  };

  return (
    <>
      <Button variant="ghost" className="w-fit" asChild><Link to="/companies"><ArrowLeft /> Back to Companies</Link></Button>

      <Card>
        <CardContent className="flex flex-col gap-5">
          <div className="flex flex-wrap items-start gap-4">
            <CompanyLogo name={co.name} domain={co.domain} color={co.color} className="size-16" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold">{co.name}</h1>
                <Badge variant="secondary">{co.industry}</Badge>
                {co.greenhouseBoard && <Badge variant="success" className="gap-1 font-mono text-xs"><Radio className="size-3" /> Live Greenhouse ATS</Badge>}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                <MapPin className="inline size-3.5" /> {co.hq} Â· <Users className="inline size-3.5" /> {co.size} employees Â· {co.followers.length} CareerUp followers
              </p>
              <p className="mt-2 max-w-2xl text-sm">{co.about}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant={following ? 'secondary' : 'default'} onClick={() => toggleFollowCompany(co.id)}>
                {following ? <><Check /> Following</> : 'Follow Company'}
              </Button>
              <Button variant="outline" asChild>
                <a href={co.careersUrl} target="_blank" rel="noopener noreferrer"><ExtIcon /> Official Careers</a>
              </Button>
              {co.greenhouseBoard && (
                <LoadingButton variant="outline" loading={syncing} onClick={onSync}>
                  <RefreshCw className="size-4" /> Pull Live Jobs
                </LoadingButton>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-muted/60 p-3">
              <p className="text-xs text-muted-foreground">Typical Fresher CTC</p>
              <p className="mt-0.5 text-lg font-bold">{co.avgCTC || 'Competitive'}</p>
            </div>
            <div className="rounded-xl bg-muted/60 p-3">
              <p className="text-xs text-muted-foreground">Intern Stipend</p>
              <p className="mt-0.5 flex items-center gap-1 text-lg font-bold"><Wallet className="size-4 text-primary" /> {co.avgStipend || 'Paid'}</p>
            </div>
            <div className="rounded-xl bg-muted/60 p-3">
              <p className="text-xs text-muted-foreground">Open Roles</p>
              <p className="mt-0.5 text-lg font-bold">{jobs.length + interns.length}</p>
            </div>
            <div className="rounded-xl bg-muted/60 p-3">
              <p className="text-xs text-muted-foreground">Campus Hiring</p>
              <p className="mt-0.5 text-lg font-bold text-success">{co.campusHiring ? 'Active' : 'Off-Campus'}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-muted-foreground uppercase">Core Tech Stack:</span>
            {co.techStack.map((t) => <Badge key={t} variant="secondary">{t}</Badge>)}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-4">
          <h2 className="text-lg font-bold">Open Roles at {co.name} ({jobs.length + interns.length})</h2>
          {jobs.map((j) => <JobCard key={j.id} job={j} />)}
          {interns.map((i) => <InternshipCard key={i.id} item={i} />)}
          {jobs.length + interns.length === 0 && (
            <EmptyState title="No openings synced yet" hint="Click Pull Live Jobs above or open the company's official careers page." />
          )}
        </div>

        <aside className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base"><BookMarked className="size-4 text-primary" /> Interview Playbooks</CardTitle>
              <CardDescription>Real candidate rounds & questions</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {playbooks.length === 0 ? (
                <p className="text-sm text-muted-foreground">No playbooks yet for {co.name}. <Link to="/playbooks" className="text-primary underline">Share one</Link>.</p>
              ) : playbooks.map((pb) => (
                <div key={pb.id} className="rounded-lg border p-3 text-xs">
                  <p className="font-semibold">{pb.role} Â· <Badge variant="outline">{pb.difficulty}</Badge></p>
                  {pb.rounds.length > 0 && <p className="mt-1 text-muted-foreground">{pb.rounds.join(' â†’ ')}</p>}
                  <p className="mt-1.5">{pb.tips}</p>
                </div>
              ))}
              {playbooks.length > 0 && (
                <Button size="sm" variant="outline" asChild><Link to={`/playbooks?company=${encodeURIComponent(co.name)}`}>View all playbooks</Link></Button>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">CareerUp Alumni & Insiders</CardTitle>
              <CardDescription>Members with {co.name} experience</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2.5">
              {insiders.length === 0 ? (
                <p className="text-sm text-muted-foreground">No alumni listed from {co.name} yet.</p>
              ) : insiders.map((u) => (
                <div key={u.id} className="flex items-center gap-2.5 text-sm">
                  <UserAvatar user={u} className="size-9" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium"><UserLink user={u} /></p>
                    <p className="truncate text-xs text-muted-foreground">{u.headline}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </aside>
      </div>
    </>
  );
}
