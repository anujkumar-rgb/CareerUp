// Private personal lists for people and saved listings (FR10).
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Field, FieldLabel } from '@/components/ui/field';
import { EmptyState, PageHeader } from '@/components/common';
import { COURSES, HACKATHONS } from '@/data/catalog';
import { useStore } from '@/store';
import type { ListItem } from '@/data/types';

export default function Lists() {
  const { myLists, createList, deleteList, removeFromList, userById, allJobs, allInternships } = useStore();
  const [name, setName] = useState('');
  const [kind, setKind] = useState<'people' | 'listings'>('listings');
  const [active, setActive] = useState('');
  const current = myLists.find((l) => l.id === active) ?? myLists[0];

  const describe = (i: ListItem) => {
    switch (i.refType) {
      case 'person': { const u = userById(i.refId); return { title: u?.name ?? 'Unknown', sub: u?.headline ?? '', to: `/profile/${i.refId}` }; }
      case 'job': { const j = allJobs.find((x) => x.id === i.refId); return { title: j?.title ?? 'Removed listing', sub: j?.company ?? '', to: `/jobs/${i.refId}` }; }
      case 'internship': { const j = allInternships.find((x) => x.id === i.refId); return { title: j?.title ?? 'Removed listing', sub: j?.company ?? '', to: `/internships/${i.refId}` }; }
      case 'hackathon': { const h = HACKATHONS.find((x) => x.id === i.refId); return { title: h?.title ?? 'Removed', sub: h?.organizer ?? '', to: '/hackathons' }; }
      default: { const c = COURSES.find((x) => x.id === i.refId); return { title: c?.title ?? 'Removed', sub: c?.provider ?? '', to: `/learning?course=${encodeURIComponent(i.refId)}` }; }
    }
  };

  return (
    <>
      <PageHeader title="My Lists" subtitle="Private lists that only you can see" />
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Lock className="size-4" /> New list</CardTitle><CardDescription>For example “Mentors”, “Recruiters” (people) or “Interested” (listings).</CardDescription></CardHeader>
        <CardContent className="flex flex-wrap items-end gap-3">
          <Field className="w-60"><FieldLabel htmlFor="ln">List name</FieldLabel><Input id="ln" value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field className="w-48"><FieldLabel>Holds</FieldLabel>
            <Select value={kind} onValueChange={(v) => setKind(v as 'people' | 'listings')}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="listings">Jobs, internships, courses…</SelectItem><SelectItem value="people">People</SelectItem></SelectContent></Select>
          </Field>
          <Button disabled={!name.trim()} onClick={() => { const l = createList(name, kind); if (l) setActive(l.id); setName(''); }}><Plus /> Create list</Button>
        </CardContent>
      </Card>
      {myLists.length === 0 ? <EmptyState title="No lists yet" hint="Create one above, or use “Add to list” on any job, course or person." /> : (
        <div className="grid gap-4 md:grid-cols-[240px_1fr]">
          <ul className="flex flex-col gap-1" aria-label="Your lists">
            {myLists.map((l) => (
              <li key={l.id}><Button variant={current?.id === l.id ? 'secondary' : 'ghost'} className="w-full justify-between" onClick={() => setActive(l.id)}>{l.name}<span className="text-xs text-muted-foreground">{l.items.length}</span></Button></li>
            ))}
          </ul>
          {current && (
            <Card>
              <CardHeader><CardTitle className="flex items-center justify-between">{current.name}<Button variant="ghost" size="sm" onClick={() => { deleteList(current.id); setActive(''); }}><Trash2 /> Delete list</Button></CardTitle><CardDescription>{current.kind === 'people' ? 'People' : 'Listings'} · private to you</CardDescription></CardHeader>
              <CardContent className="flex flex-col gap-2">
                {current.items.length === 0 && <p className="text-sm text-muted-foreground">This list is empty.</p>}
                {current.items.map((i) => {
                  const d = describe(i);
                  return (
                    <div key={`${i.refType}-${i.refId}`} className="flex items-center gap-3 rounded-lg border p-3">
                      <div className="min-w-0 flex-1"><Link to={d.to} className="font-medium hover:underline">{d.title}</Link><p className="text-xs text-muted-foreground">{d.sub}</p></div>
                      <Button size="icon" variant="ghost" aria-label="Remove" onClick={() => removeFromList(current.id, i)}><Trash2 /></Button>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </>
  );
}
