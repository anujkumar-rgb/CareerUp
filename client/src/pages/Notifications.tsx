// Notifications grouped under All / Mentions / Updates / Messages + Nodemailer Email Alert Outbox (FR14).
import { Link } from 'react-router-dom';
import { Bell, Briefcase, CalendarDays, Heart, Mail, MessageSquare, UserPlus, AtSign } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { EmptyState, PageHeader } from '@/components/common';
import { useStore } from '@/store';
import { cn } from '@/lib/utils';

const ICONS = { likes: Heart, jobs: Briefcase, requests: UserPlus, events: CalendarDays, messages: MessageSquare, mentions: AtSign, updates: Bell } as const;

export default function Notifications() {
  const { state, myNotifications, markNotification, markAllNotifications } = useStore();
  const sorted = [...myNotifications].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const outbox = state.mailOutbox ?? [];

  const render = (tab: string) => {
    const list = sorted.filter((n) => tab === 'All' || n.tab === tab);
    if (list.length === 0) return <EmptyState icon={<Bell />} title="You are all caught up" />;
    return (
      <Card className="gap-0 py-0">
        <ul className="divide-y">
          {list.map((n) => {
            const Icon = ICONS[n.type];
            return (
              <li key={n.id}>
                <button className={cn('flex w-full items-center gap-3 p-4 text-left hover:bg-accent', !n.read && 'bg-accent/40')} onClick={() => markNotification(n.id)}>
                  <span className="flex size-9 items-center justify-center rounded-full bg-accent text-primary"><Icon className="size-4" /></span>
                  <span className="flex-1 text-sm">{n.text}</span>
                  <span className="text-xs text-muted-foreground">{new Date(n.createdAt).toLocaleDateString()}</span>
                  {!n.read && <span className="size-2 rounded-full bg-primary" aria-label="Unread" />}
                </button>
              </li>
            );
          })}
        </ul>
      </Card>
    );
  };

  return (
    <>
      <PageHeader title="Notifications" subtitle="Real-time in-app alerts + Nodemailer email dispatch log" actions={<><Button variant="outline" size="sm" onClick={markAllNotifications}>Mark all as read</Button><Button variant="outline" size="sm" asChild><Link to="/settings">Saved searches</Link></Button></>} />
      <Tabs defaultValue="All">
        <TabsList>
          {['All', 'Mentions', 'Updates', 'Messages'].map((t) => <TabsTrigger key={t} value={t}>{t}</TabsTrigger>)}
          <TabsTrigger value="Email"><Mail className="size-3.5" /> Email Alerts ({outbox.length})</TabsTrigger>
        </TabsList>
        {['All', 'Mentions', 'Updates', 'Messages'].map((t) => <TabsContent key={t} value={t}>{render(t)}</TabsContent>)}
        <TabsContent value="Email">
          {outbox.length === 0 ? (
            <EmptyState icon={<Mail />} title="No email alerts dispatched yet" hint="New job matches, mock bookings, messages, and connection requests automatically trigger Nodemailer email alerts." />
          ) : (
            <Card className="gap-0 py-0">
              <ul className="divide-y">
                {outbox.map((mail) => (
                  <li key={mail.id} className="flex flex-col gap-1 p-4 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold">{mail.subject}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="font-mono text-[10px]">{mail.transport}</Badge>
                        <span className="text-xs text-muted-foreground">{new Date(mail.createdAt).toLocaleString()}</span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">To: {mail.to}</p>
                    <p className="mt-0.5 text-sm">{mail.text}</p>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </>
  );
}
