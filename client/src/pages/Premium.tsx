// Premium page (design only, no payment) (FR16).
import { Check, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/components/ui/toaster';

const BENEFITS = ['Ad-free experience', 'Exclusive job opportunities', 'Advanced analytics', 'Priority support'];

export default function Premium() {
  const toast = useToast();
  return (
    <Card className="mx-auto w-full max-w-2xl overflow-hidden border-0 bg-primary py-10 text-primary-foreground">
      <CardContent className="flex flex-col items-center gap-6 text-center">
        <Crown className="size-16" aria-hidden />
        <div>
          <h1 className="text-3xl font-bold">Go Premium</h1>
          <p className="mt-1 opacity-90">Unlock exclusive features and get ahead in your career.</p>
        </div>
        <ul className="flex flex-col gap-2 text-left">
          {BENEFITS.map((b) => <li key={b} className="flex items-center gap-2"><Check className="size-4" /> {b}</li>)}
        </ul>
        <Button size="lg" variant="secondary" onClick={() => toast('Premium is coming soon. No payment is taken in this version.')}>Upgrade to Premium</Button>
        <p className="text-xs opacity-80">Design preview only. No payment is processed.</p>
      </CardContent>
    </Card>
  );
}
