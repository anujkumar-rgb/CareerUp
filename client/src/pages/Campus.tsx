// Campus Mode & National Leaderboard: college/national rankings, streaks, and shareable LinkedIn rank card (FR25, FR35).
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Flame, Globe, Share2, Trophy } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PageHeader, UserAvatar } from '@/components/common';
import { InternshipCard, JobCard } from '@/components/listings';
import { COLLEGES } from '@/data/catalog';
import { useStore } from '@/store';
import { useToast } from '@/components/ui/toaster';

export default function Campus() {
  const { me, state, userPoints, userStreak, allJobs, allInternships } = useStore();
  const toast = useToast();
  const [scope, setScope] = useState<'national' | 'campus'>('national');
  const [college, setCollege] = useState(me?.college ?? COLLEGES[0]);
  const [copied, setCopied] = useState(false);

  const alumniNames = state.users.filter((u) => u.college === college && u.isAlumnus).map((u) => u.name);
  const posted = state.postedOpportunities.filter((p) => state.users.find((u) => u.id === p.author)?.college === college);

  const rankedAll = state.users
    .map((u) => ({
      u,
      points: userPoints(u.id),
      streak: userStreak(u.id),
      ships: state.launches.filter((l) => l.author === u.id).length,
    }))
    .sort((a, b) => b.points - a.points);

  const board = scope === 'national' ? rankedAll : rankedAll.filter((r) => r.u.college === college);
  const myRankIdx = me ? rankedAll.findIndex((r) => r.u.id === me.id) : -1;
  const myRow = myRankIdx >= 0 ? rankedAll[myRankIdx] : null;

  const campusJobs = allJobs.filter((j) => posted.some((p) => p.id === j.id));
  const campusInterns = allInternships.filter((j) => posted.some((p) => p.id === j.id));

  const shareRank = () => {
    if (!me || !myRow) return;
    const text = `I'm ranked #${myRankIdx + 1} nationally on CareerUp Launchpad with ${myRow.points} XP, ${myRow.ships} shipped projects, and a ${myRow.streak}-day Career Sprint streak! Check out CareerUp: https://careerup-launchpad.vercel.app`;
    void navigator.clipboard.writeText(text);
    setCopied(true);
    toast('LinkedIn rank post copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <PageHeader
        title="National & Campus Leaderboard"
        subtitle="Compete with builders across all campuses, track streaks, and share your verified rank on LinkedIn."
        actions={
          <div className="flex gap-1.5">
            <Button size="sm" variant={scope === 'national' ? 'default' : 'outline'} onClick={() => setScope('national')}>
              <Globe className="size-3.5" /> National
            </Button>
            <Button size="sm" variant={scope === 'campus' ? 'default' : 'outline'} onClick={() => setScope('campus')}>
              <Trophy className="size-3.5" /> My Campus
            </Button>
          </div>
        }
      />

      {me && myRow && (
        <Card className="border-primary/25 bg-primary/5">
          <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-5">
            <div className="flex items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-xl bg-primary text-lg font-extrabold text-primary-foreground">
                #{myRankIdx + 1}
              </div>
              <div>
                <p className="text-sm font-bold">{me.name} · National Rank #{myRankIdx + 1} of {rankedAll.length}</p>
                <p className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{myRow.points} XP</span> · <span>{myRow.ships} Ships</span> ·
                  <span className="inline-flex items-center gap-0.5 text-warning"><Flame className="size-3" /> {myRow.streak}d streak</span>
                </p>
              </div>
            </div>
            <Button size="sm" variant="outline" onClick={shareRank}>
              {copied ? <><Check className="size-3.5 text-success" /> Copied Post</> : <><Share2 className="size-3.5" /> Share Rank on LinkedIn</>}
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="max-w-sm">
        <Select value={college} onValueChange={setCollege}>
          <SelectTrigger aria-label="College"><SelectValue /></SelectTrigger>
          <SelectContent>{COLLEGES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Trophy className="size-4 text-warning" /> {scope === 'national' ? 'National Top Builders' : `${college} Leaderboard`}</CardTitle>
            <CardDescription>XP = 5/roadmap + 10/project + 3/quiz + 12/ship + 4/sprint + 8/mock + 10/playbook</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead className="text-right">Streak</TableHead>
                  <TableHead className="text-right">Ships</TableHead>
                  <TableHead className="text-right">XP</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {board.map(({ u, points, streak, ships }, i) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-bold">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}</TableCell>
                    <TableCell>
                      <Link to={`/profile/${u.id}`} className="flex items-center gap-2 hover:underline">
                        <UserAvatar user={u} className="size-7" />
                        <div className="min-w-0">
                          <span className="font-medium">{u.name}</span>
                          {u.id === me?.id && <Badge variant="secondary" className="ml-1.5 text-[10px]">You</Badge>}
                          {scope === 'national' && <p className="truncate text-[10px] text-muted-foreground">{u.college}</p>}
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground">{streak}d</TableCell>
                    <TableCell className="text-right text-muted-foreground">{ships}</TableCell>
                    <TableCell className="text-right font-semibold">{points}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>From your alumni</CardTitle><CardDescription>Opportunities posted by {college} alumni and seniors</CardDescription></CardHeader>
          <CardContent className="flex flex-col gap-3">
            {alumniNames.length > 0 && <p className="text-sm text-muted-foreground">Alumni on CareerUp: {alumniNames.join(', ')}</p>}
            {campusJobs.map((j) => <JobCard key={j.id} job={j} />)}
            {campusInterns.map((j) => <InternshipCard key={j.id} item={j} />)}
            {campusJobs.length + campusInterns.length === 0 && <p className="text-sm text-muted-foreground">No campus posts yet. Alumni can post from Referrals &amp; Posting.</p>}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
