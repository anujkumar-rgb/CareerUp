// Interview Question Bank with self-rating and notes (FR33).
import { useState } from 'react';
import { Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PageHeader } from '@/components/common';
import { INTERVIEW_QUESTIONS } from '@/data/catalog';
import { useStore } from '@/store';
import { cn } from '@/lib/utils';

export default function Interview() {
  const { me, state, setInterviewNote } = useStore();
  const roles = Object.keys(INTERVIEW_QUESTIONS);
  const [role, setRole] = useState(roles[0]);
  const notes = state.interviewNotes[`${me?.id}:${role}`] ?? {};
  return (
    <>
      <PageHeader title="Interview Question Bank" subtitle="Practice questions per role. Rate yourself and keep notes." />
      <div className="max-w-sm"><Select value={role} onValueChange={setRole}><SelectTrigger aria-label="Role"><SelectValue /></SelectTrigger><SelectContent>{roles.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent></Select></div>
      <div className="flex flex-col gap-3">
        {INTERVIEW_QUESTIONS[role].map((q) => {
          const n = notes[q] ?? { rating: 0, note: '' };
          return (
            <Card key={q}>
              <CardContent className="flex flex-col gap-3">
                <p className="font-medium">{q}</p>
                <div className="flex items-center gap-1" role="radiogroup" aria-label="Self rating">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Button key={s} size="icon" variant="ghost" className="size-8" role="radio" aria-checked={n.rating === s} aria-label={`${s} star`} onClick={() => setInterviewNote(role, q, s, n.note)}>
                      <Star className={cn('size-5', s <= n.rating ? 'fill-warning text-warning' : 'text-muted-foreground')} />
                    </Button>
                  ))}
                  <span className="ml-2 text-xs text-muted-foreground">{n.rating ? `Confidence ${n.rating}/5` : 'Rate your confidence'}</span>
                </div>
                <Textarea placeholder="Your notes or answer outline" value={n.note} onChange={(e) => setInterviewNote(role, q, n.rating, e.target.value)} aria-label="Notes" />
              </CardContent>
            </Card>
          );
        })}
      </div>
    </>
  );
}
