// Events Calendar with reminders (FR34): events and hackathon dates in a month view.
import { useState } from 'react';
import { Bell, BellOff, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/common';
import { EVENTS, HACKATHONS } from '@/data/catalog';
import { useStore } from '@/store';
import { cn } from '@/lib/utils';

interface Entry { id: string; title: string; date: string; kind: 'Event' | 'Hackathon start' | 'Hackathon end' }

const ENTRIES: Entry[] = [
  ...EVENTS.map((e): Entry => ({ id: e.id, title: e.title, date: e.date, kind: 'Event' })),
  ...HACKATHONS.flatMap((h): Entry[] => [
    { id: h.id, title: h.title, date: h.start, kind: 'Hackathon start' },
    { id: `${h.id}-end`, title: h.title, date: h.end, kind: 'Hackathon end' },
  ]),
];

export default function Calendar() {
  const { me, state, toggleReminder } = useStore();
  const [cursor, setCursor] = useState(new Date(2026, 11, 1));
  const reminders = state.reminders[me?.id ?? ''] ?? [];
  const y = cursor.getFullYear();
  const m = cursor.getMonth();
  const first = new Date(y, m, 1).getDay();
  const days = new Date(y, m + 1, 0).getDate();
  const iso = (d: number) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const inMonth = ENTRIES.filter((e) => e.date.startsWith(`${y}-${String(m + 1).padStart(2, '0')}`)).sort((a, b) => a.date.localeCompare(b.date));
  return (
    <>
      <PageHeader title="Events Calendar" subtitle="Events and hackathons, with remind-me" />
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <Button variant="outline" size="icon" aria-label="Previous month" onClick={() => setCursor(new Date(y, m - 1, 1))}><ChevronLeft /></Button>
            {cursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
            <Button variant="outline" size="icon" aria-label="Next month" onClick={() => setCursor(new Date(y, m + 1, 1))}><ChevronRight /></Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d}>{d}</div>)}</div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {Array.from({ length: first }).map((_, i) => <div key={`b${i}`} />)}
            {Array.from({ length: days }, (_, i) => i + 1).map((d) => {
              const todays = ENTRIES.filter((e) => e.date === iso(d));
              return (
                <div key={d} className={cn('flex min-h-14 flex-col items-center gap-0.5 rounded-md border p-1 text-sm', todays.length && 'border-primary bg-accent')}>
                  <span>{d}</span>
                  {todays.length > 0 && <span className="size-1.5 rounded-full bg-primary" aria-label={`${todays.length} entries`} />}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
      <div className="flex flex-col gap-2">
        {inMonth.length === 0 && <p className="text-sm text-muted-foreground">Nothing scheduled this month.</p>}
        {inMonth.map((e) => {
          const on = reminders.includes(e.id);
          return (
            <Card key={e.id}><CardContent className="flex items-center gap-3">
              <span className="w-16 text-sm font-semibold">{new Date(e.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
              <span className="flex-1">{e.title} <Badge variant="outline" className="ml-1">{e.kind}</Badge></span>
              <Button size="sm" variant={on ? 'secondary' : 'outline'} onClick={() => toggleReminder(e.id)} aria-pressed={on}>{on ? <BellOff /> : <Bell />} {on ? 'Reminder on' : 'Remind me'}</Button>
            </CardContent></Card>
          );
        })}
      </div>
    </>
  );
}
