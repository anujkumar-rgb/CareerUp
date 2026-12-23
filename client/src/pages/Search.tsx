// Global search results grouped by type (FR2).
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CompanyLogo, EmptyState, PageHeader, UserAvatar } from '@/components/common';
import { ApplyButton } from '@/components/listings';
import { COURSES, HACKATHONS } from '@/data/catalog';
import { useStore } from '@/store';

export default function Search() {
  const [params] = useSearchParams();
  const q = (params.get('q') ?? '').trim().toLowerCase();
  const { allJobs, allInternships, state, me, canViewProfile } = useStore();
  const has = (...parts: string[]) => parts.join(' ').toLowerCase().includes(q);
  const jobs = q ? allJobs.filter((j) => has(j.title, j.company, j.category, ...j.skills)) : [];
  const ints = q ? allInternships.filter((j) => has(j.title, j.company, j.category, ...j.skills)) : [];
  const hacks = q ? HACKATHONS.filter((h) => has(h.title, h.organizer)) : [];
  const courses = q ? COURSES.filter((c) => has(c.title, c.provider, c.category, ...c.skills)) : [];
  const people = q ? state.users.filter((u) => u.id !== me?.id && canViewProfile(u) && has(u.name, u.headline, u.college, ...u.skills)) : [];
  const groups = q ? state.communities.filter((c) => has(c.name, c.topic, c.description)) : [];
  const connGroups = q ? state.groups.filter((g) => me && g.members.includes(me.id) && has(g.name, g.description)) : [];
  const ships = q ? state.launches.filter((l) => has(l.title, l.tagline, l.category, l.buildLog, ...l.techStack)) : [];
  const playbooks = q ? state.playbooks.filter((p) => has(p.company, p.role, p.college, p.tips, ...p.questionsAsked)) : [];
  const total = jobs.length + ints.length + hacks.length + courses.length + people.length + groups.length + connGroups.length + ships.length + playbooks.length;

  const Row = ({ logo, title, sub, action }: { logo: string; title: React.ReactNode; sub: string; action?: React.ReactNode }) => (
    <Card><CardContent className="flex items-center gap-3"><CompanyLogo name={logo} className="size-10" /><div className="min-w-0 flex-1"><p className="truncate font-medium">{title}</p><p className="text-xs text-muted-foreground">{sub}</p></div>{action}</CardContent></Card>
  );
  const section = (items: React.ReactNode[], label: string) => (items.length ? <div className="flex flex-col gap-2"><h2 className="text-sm font-semibold text-muted-foreground">{label}</h2>{items}</div> : null);
  const jobRows = jobs.map((j) => <Row key={j.id} logo={j.company} title={<Link className="hover:underline" to={`/jobs/${j.id}`}>{j.title}</Link>} sub={`${j.company} · ${j.location}`} action={<ApplyButton id={j.id} type="job" />} />);
  const intRows = ints.map((j) => <Row key={j.id} logo={j.company} title={<Link className="hover:underline" to={`/internships/${j.id}`}>{j.title}</Link>} sub={`${j.company} · ${j.stipend}`} action={<ApplyButton id={j.id} type="internship" />} />);
  const hackRows = hacks.map((h) => <Row key={h.id} logo={h.organizer} title={h.title} sub={`${h.organizer} · ${h.dates}`} action={<Button size="sm" variant="outline" asChild><Link to="/hackathons">Register</Link></Button>} />);
  const courseRows = courses.map((c) => <Row key={c.id} logo={c.provider} title={<Link className="hover:underline" to={`/learning?course=${encodeURIComponent(c.id)}`}>{c.title}</Link>} sub={`Course · ${c.provider} · ${c.level}`} action={<Button size="sm" asChild><Link to={`/learning?course=${encodeURIComponent(c.id)}`}>Watch &amp; Learn</Link></Button>} />);
  const peopleRows = people.map((u) => <Card key={u.id}><CardContent className="flex items-center gap-3"><UserAvatar user={u} /><div className="min-w-0 flex-1"><Link className="font-medium hover:underline" to={`/profile/${u.id}`}>{u.name}</Link><p className="truncate text-xs text-muted-foreground">{u.headline}</p></div>{u.openToInternships && <Badge variant="success">Open to Internships</Badge>}</CardContent></Card>);
  const groupRows = [
    ...connGroups.map((g) => <Row key={g.id} logo={g.name} title={<Link className="hover:underline" to="/communities?tab=groups">{g.name}</Link>} sub={`Connection Group · ${g.members.length} members`} action={<Button size="sm" variant="outline" asChild><Link to="/communities?tab=groups">Open Group</Link></Button>} />),
    ...groups.map((g) => <Row key={g.id} logo={g.name} title={<Link className="hover:underline" to="/communities">{g.name}</Link>} sub={`Community · ${g.topic}`} action={<Button size="sm" variant="outline" asChild><Link to="/communities">View</Link></Button>} />),
  ];
  const shipRows = ships.map((s) => <Row key={s.id} logo={s.title} title={s.title} sub={`Ship · ${s.category} · ${s.upvotes.length} boosts`} action={<Button size="sm" variant="outline" asChild><Link to="/launchpad">Open</Link></Button>} />);
  const playbookRows = playbooks.map((p) => <Row key={p.id} logo={p.company} title={`${p.company} · ${p.role}`} sub={`Playbook · ${p.difficulty} · ${p.outcome}`} action={<Button size="sm" variant="outline" asChild><Link to={`/playbooks?company=${encodeURIComponent(p.company)}`}>Read</Link></Button>} />);

  return (
    <>
      <PageHeader title={q ? `Search Results for “${params.get('q')}”` : 'Search'} subtitle={q ? `${total} results` : 'Type in the search bar above.'} />
      {q && total === 0 && <EmptyState title="No results found" hint="Try a different keyword." />}
      {total > 0 && (
        <Tabs defaultValue="all">
          <TabsList className="flex-wrap">
            <TabsTrigger value="all">All</TabsTrigger><TabsTrigger value="ships">Ships</TabsTrigger><TabsTrigger value="playbooks">Playbooks</TabsTrigger>
            <TabsTrigger value="jobs">Jobs</TabsTrigger><TabsTrigger value="internships">Internships</TabsTrigger>
            <TabsTrigger value="hackathons">Hackathons</TabsTrigger><TabsTrigger value="learning">Learning</TabsTrigger><TabsTrigger value="people">People</TabsTrigger><TabsTrigger value="groups">Groups</TabsTrigger>
          </TabsList>
          <TabsContent value="all" className="flex flex-col gap-4">{section(shipRows, 'Ship Launchpad')}{section(playbookRows, 'Placement Playbooks')}{section(jobRows, 'Jobs')}{section(intRows, 'Internships')}{section(hackRows, 'Hackathons')}{section(courseRows, 'Learning')}{section(peopleRows, 'People')}{section(groupRows, 'Groups')}</TabsContent>
          <TabsContent value="ships" className="flex flex-col gap-2">{shipRows}</TabsContent>
          <TabsContent value="playbooks" className="flex flex-col gap-2">{playbookRows}</TabsContent>
          <TabsContent value="jobs" className="flex flex-col gap-2">{jobRows}</TabsContent>
          <TabsContent value="internships" className="flex flex-col gap-2">{intRows}</TabsContent>
          <TabsContent value="hackathons" className="flex flex-col gap-2">{hackRows}</TabsContent>
          <TabsContent value="learning" className="flex flex-col gap-2">{courseRows}</TabsContent>
          <TabsContent value="people" className="flex flex-col gap-2">{peopleRows}</TabsContent>
          <TabsContent value="groups" className="flex flex-col gap-2">{groupRows}</TabsContent>
        </Tabs>
      )}
    </>
  );
}
