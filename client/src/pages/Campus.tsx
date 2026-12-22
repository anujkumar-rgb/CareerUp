// Campus Mode: college opportunities and leaderboard (FR25, FR35).
import { Link } from 'react-router-dom';
import { Trophy } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PageHeader, UserAvatar } from '@/components/common';
import { InternshipCard, JobCard } from '@/components/listings';
import { COLLEGES } from '@/data/catalog';
import { useStore } from '@/store';

export default function Campus() {
  const { me, state, userPoints, allJobs, allInternships } = useStore();
  const [college, setCollege] = useState(me?.college ?? COLLEGES[0]);
  const alumniNames = state.users.filter((u) => u.college === college && u.isAlumnus).map((u) => u.name);
  const posted = state.postedOpportunities.filter((p) => state.users.find((u) => u.id === p.author)?.college === college);
  const board = state.users
    .filter((u) => u.college === college)
    .map((u) => ({
      u,
      points: userPoints(u.id),
      ships: state.launches.filter((l) => l.author === u.id).length,
    }))
    .sort((a, b) => b.points - a.points);
  const campusJobs = allJobs.filter((j) => posted.some((p) => p.id === j.id));
  const campusInterns = allInternships.filter((j) => posted.some((p) => p.id === j.id));
  return (
    <>
      <PageHeader title="Campus Mode" subtitle="Opportunities and rankings from your own college" />
      <div className="max-w-sm"><Select value={college} onValueChange={setCollege}><SelectTrigger aria-label="College"><SelectValue /></SelectTrigger><SelectContent>{COLLEGES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Trophy className="size-4 text-warning" /> Leaderboard</CardTitle><CardDescription>XP = 5/roadmap step + 10/project + 3/quiz + 12/ship + 4/sprint + 8/mock + 10/playbook</CardDescription></CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>#</TableHead><TableHead>Student</TableHead><TableHead className="text-right">Ships</TableHead><TableHead className="text-right">XP</TableHead></TableRow></TableHeader>
              <TableBody>{board.map(({ u, points, ships }, i) => (
                <TableRow key={u.id}><TableCell>{i + 1}</TableCell><TableCell><Link to={`/profile/${u.id}`} className="flex items-center gap-2 hover:underline"><UserAvatar user={u} className="size-7" />{u.name}{u.id === me?.id && <Badge variant="secondary">You</Badge>}</Link></TableCell><TableCell className="text-right text-muted-foreground">{ships}</TableCell><TableCell className="text-right font-semibold">{points}</TableCell></TableRow>
              ))}</TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>From your alumni</CardTitle><CardDescription>Opportunities posted by {college} alumni and seniors</CardDescription></CardHeader>
          <CardContent className="flex flex-col gap-3">
            {alumniNames.length > 0 && <p className="text-sm text-muted-foreground">Alumni on CareerUp: {alumniNames.join(', ')}</p>}
            {campusJobs.map((j) => <JobCard key={j.id} job={j} />)}
            {campusInterns.map((j) => <InternshipCard key={j.id} item={j} />)}
            {campusJobs.length + campusInterns.length === 0 && <p className="text-sm text-muted-foreground">No campus posts yet. Alumni can post from Referrals & Posting.</p>}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
