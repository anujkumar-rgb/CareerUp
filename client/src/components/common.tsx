// Small shared building blocks used across pages.
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, BookmarkCheck, ListPlus, Loader2, BadgeCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { companyByName } from '@/data/catalog';
import { useStore } from '@/store';
import { useToast } from '@/components/ui/toaster';
import type { ListItem, User } from '@/data/types';

export const initials = (name: string) => name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

/** Renders a real company logo (official domain favicon) with crisp brand-colored monogram fallback. */
export function CompanyLogo({ name, domain, color, className }: { name: string; domain?: string; color?: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  const co = companyByName(name);
  const resolvedDomain = domain ?? co?.domain;
  const resolvedColor = color ?? co?.color;
  const logoSrc = resolvedDomain ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(resolvedDomain)}&sz=128` : null;

  if (logoSrc && !failed) {
    return (
      <div className={cn('flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-white p-2 shadow-2xs', className)} aria-hidden>
        <img
          src={logoSrc}
          alt={name}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-full w-full object-contain"
          onError={() => setFailed(true)}
        />
      </div>
    );
  }
  return (
    <div
      className={cn('flex size-12 shrink-0 items-center justify-center rounded-xl border text-lg font-bold shadow-2xs', !resolvedColor && 'bg-accent text-primary', className)}
      style={resolvedColor ? { backgroundColor: resolvedColor, color: '#ffffff', borderColor: 'transparent' } : undefined}
      aria-hidden
    >
      {name.slice(0, 1).toUpperCase()}
    </div>
  );
}

export function UserAvatar({ user, className }: { user?: User; className?: string }) {
  return (
    <Avatar className={className}>
      {user?.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.name} />}
      <AvatarFallback>{user ? initials(user.name) : '?'}</AvatarFallback>
    </Avatar>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyState({ icon, title, hint, action }: { icon?: ReactNode; title: string; hint?: string; action?: ReactNode }) {
  return (
    <Card className="border-dashed">
      <CardContent className="flex flex-col items-center gap-2 py-8 text-center">
        {icon && <div className="text-muted-foreground">{icon}</div>}
        <p className="font-medium">{title}</p>
        {hint && <p className="max-w-sm text-sm text-muted-foreground">{hint}</p>}
        {action}
      </CardContent>
    </Card>
  );
}

export function VerifiedBadge() {
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-success" title="Verified by an admin">
      <BadgeCheck className="size-4" /> Verified
    </span>
  );
}

export function LoadingButton({ loading, children, ...props }: React.ComponentProps<typeof Button> & { loading?: boolean }) {
  return (
    <Button {...props} disabled={loading || props.disabled}>
      {loading && <Loader2 className="animate-spin" />}
      {children}
    </Button>
  );
}

export function UserLink({ user }: { user?: User }) {
  if (!user) return <span className="text-muted-foreground">Unknown user</span>;
  return (
    <Link to={`/profile/${user.id}`} className="font-medium hover:underline">
      {user.name}
    </Link>
  );
}

/** Save (adds a Saved card to the tracker and the default Saved list) for jobs / internships. */
export function SaveButton({ id, type, size = 'sm' }: { id: string; type: 'job' | 'internship'; size?: 'sm' | 'default' }) {
  const { applicationFor, saveListing, removeApplication } = useStore();
  const toast = useToast();
  const app = applicationFor(id);
  const saved = Boolean(app);
  return (
    <Button
      size={size}
      variant="outline"
      aria-pressed={saved}
      onClick={() => {
        if (!app) {
          const r = saveListing(id, type);
          toast(r.ok ? 'Saved to your list and tracker' : r.error, r.ok ? 'success' : 'error');
        } else if (app.status === 'Saved') {
          removeApplication(app.id);
          toast('Removed from saved');
        } else {
          toast('Already tracked as ' + app.status);
        }
      }}
    >
      {saved ? <BookmarkCheck /> : <Bookmark />} {saved ? 'Saved' : 'Save'}
    </Button>
  );
}

/** Add any item (listing or person) to one of the user's private lists. */
export function AddToListButton({ item, label = 'Add to list', size = 'sm' }: { item: ListItem; label?: string; size?: 'sm' | 'default' }) {
  const { myLists, addToList, createList } = useStore();
  const toast = useToast();
  const compatible = myLists.filter((l) => (l.kind === 'people') === (item.refType === 'person'));
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size={size} variant="outline"><ListPlus /> {label}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add to a private list</DialogTitle>
          <DialogDescription>Lists are only visible to you.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          {compatible.length === 0 && <p className="text-sm text-muted-foreground">No compatible lists yet. Create one below.</p>}
          {compatible.map((l) => (
            <Button
              key={l.id}
              variant="secondary"
              className="justify-between"
              onClick={() => {
                const r = addToList(l.id, item);
                toast(r.ok ? `Added to ${l.name}` : r.error, r.ok ? 'success' : 'error');
              }}
            >
              {l.name} <span className="text-xs text-muted-foreground">{l.items.length} items</span>
            </Button>
          ))}
          <Button
            variant="outline"
            onClick={() => {
              const name = window.prompt('Name for the new list');
              if (name) {
                const list = createList(name, item.refType === 'person' ? 'people' : 'listings');
                if (list) {
                  addToList(list.id, item);
                  toast(`Created ${name} and added item`);
                }
              }
            }}
          >
            + New list
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function ExternalLink({ href, children, ...props }: React.ComponentProps<'a'>) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  );
}
