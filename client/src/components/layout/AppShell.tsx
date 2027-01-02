// CareerUp AppShell: distinctive Emerald Launch brand bar, live Streak & XP pill, accent switcher, and Launchpad-first sidebar.
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Bell, Bot, Flame, LogOut, Menu, Moon, Rocket, Search, Sparkles, Sun, UserPlus, User as UserIcon, Wifi, WifiOff, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { UserAvatar } from '@/components/common';
import AgentChat from '@/components/AgentChat';
import CommandPalette from '@/components/CommandPalette';
import { openCookieSettings } from '@/components/CookieConsent';
import { LUXURY_EASE, MagneticButton, SPRING_SNAPPY } from '@/components/MotionPrimitives';
import { careerLevel } from '@/lib/rules';
import { useStore } from '@/store';
import type { AccentTheme } from '@/data/types';
import { LAUNCHPAD_NAV, PRIMARY_NAV, GROWTH_NAV } from './nav';

const ACCENT_SWATCHES: { key: AccentTheme; label: string; color: string }[] = [
  { key: 'emerald', label: 'Emerald Launch', color: 'bg-emerald-500' },
  { key: 'violet', label: 'Violet Studio', color: 'bg-violet-500' },
  { key: 'coral', label: 'Coral Spark', color: 'bg-orange-500' },
];

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 font-bold tracking-tight" aria-label="CareerUp home">
      <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <Rocket className="size-4" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-base font-extrabold">CareerUp</span>
        <span className="text-[10px] font-semibold tracking-wider text-primary uppercase">Launchpad</span>
      </span>
    </Link>
  );
}

function NavItems({ onNavigate, layoutPrefix = 'desktop' }: { onNavigate?: () => void; layoutPrefix?: string }) {
  const { me, state, userPoints } = useStore();
  const points = me ? userPoints(me.id) : 0;
  const lvl = careerLevel(points);
  const item = (n: { to: string; label: string; icon: React.ElementType }) => (
    <NavLink
      key={n.to}
      to={n.to}
      end={n.to === '/'}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-accent-foreground',
          isActive && 'font-semibold text-accent-foreground',
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span
              layoutId={`${layoutPrefix}-sidebar-active`}
              transition={SPRING_SNAPPY}
              className="absolute inset-0 rounded-lg bg-accent"
            />
          )}
          <n.icon className="relative z-10 size-4 shrink-0" />
          <span className="relative z-10 truncate">{n.label}</span>
        </>
      )}
    </NavLink>
  );
  return (
    <nav className="flex flex-col gap-1" aria-label="Main">
      <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-primary uppercase">Launchpad</p>
      {LAUNCHPAD_NAV.map(item)}
      <Separator className="my-2" />
      <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">Explore</p>
      {PRIMARY_NAV.map(item)}
      <Separator className="my-2" />
      <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">Career Studio</p>
      {GROWTH_NAV.filter((n) => n.to !== '/premium').map(item)}
      <Separator className="my-2" />
      <NavLink
        to="/launchpad"
        onClick={onNavigate}
        className="flex flex-col gap-2 rounded-xl border border-primary/25 bg-secondary p-3 text-sm transition hover:border-primary/50"
      >
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-semibold text-secondary-foreground"><Zap className="size-4 text-warning" /> Level {lvl.level}</span>
          <span className="text-xs font-medium text-muted-foreground">{points} XP</span>
        </div>
        <p className="text-xs font-medium text-primary">{lvl.title}</p>
        <Progress value={lvl.progress} className="h-1.5" aria-label="Builder level progress" />
        <span className="text-[11px] text-muted-foreground">Ship a build (+12 XP) →</span>
      </NavLink>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 px-2 text-[11px] text-muted-foreground">
        <Link to="/privacy" onClick={onNavigate} className="hover:text-foreground">Privacy</Link>
        <Link to="/terms" onClick={onNavigate} className="hover:text-foreground">Terms</Link>
        <Link to="/cookies" onClick={onNavigate} className="hover:text-foreground">Cookies</Link>
        <button type="button" onClick={() => { onNavigate?.(); openCookieSettings(); }} className="cursor-pointer hover:text-foreground">
          Cookie Settings
        </button>
      </div>
      <span className="sr-only">{state.theme}</span>
    </nav>
  );
}

function TopBar({ onMenu, onCommandOpen }: { onMenu: () => void; onCommandOpen: () => void }) {
  const { me, logout, unreadCount, pendingIncoming, toggleTheme, state, accent, setAccentTheme, userPoints, userStreak, socketConnected, onlineUserIds } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [q, setQ] = useState('');
  const searchTimerRef = useRef<number | null>(null);
  const points = me ? userPoints(me.id) : 0;
  const streak = me ? userStreak(me.id) : 0;

  useEffect(() => {
    if (searchTimerRef.current !== null) {
      window.clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
    if (location.pathname.startsWith('/search')) {
      const params = new URLSearchParams(location.search);
      setQ(params.get('q') ?? '');
    } else {
      setQ('');
    }
  }, [location.pathname, location.search]);

  useEffect(() => () => {
    if (searchTimerRef.current !== null) window.clearTimeout(searchTimerRef.current);
  }, []);

  const handleSearchChange = (value: string) => {
    setQ(value);
    if (searchTimerRef.current !== null) {
      window.clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
    const trimmed = value.trim();
    if (!trimmed) return;
    searchTimerRef.current = window.setTimeout(() => {
      searchTimerRef.current = null;
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    }, 300);
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b bg-card/95 px-4 backdrop-blur">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onMenu} aria-label="Open menu">
        <Menu />
      </Button>
      <div className="hidden w-52 sm:block"><Logo /></div>
      <form
        role="search"
        className="relative mx-auto w-full max-w-lg"
        onSubmit={(e) => {
          e.preventDefault();
          if (searchTimerRef.current !== null) {
            window.clearTimeout(searchTimerRef.current);
            searchTimerRef.current = null;
          }
          if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`);
        }}
      >
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Search ships, playbooks, jobs, courses, people…"
          className="rounded-full bg-muted pr-20 pl-9"
          aria-label="Global search"
        />
        <button
          type="button"
          onClick={onCommandOpen}
          className="absolute top-1/2 right-2 hidden -translate-y-1/2 items-center gap-1 rounded-full border bg-background px-2 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground transition hover:border-primary/60 hover:text-foreground sm:inline-flex"
          title="Open Command Palette (Ctrl+K)"
          aria-label="Open Command Palette"
        >
          Ctrl K
        </button>
      </form>
      <div className="flex items-center gap-1.5">
        {me && (
          <Link
            to="/messages"
            className="hidden items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-600 transition hover:bg-emerald-500/20 dark:text-emerald-300 2xl:flex"
            title="Socket.IO real-time status"
          >
            <Wifi className="size-3" /> {socketConnected ? `${onlineUserIds.length} live` : 'sync'}
          </Link>
        )}
        {me && (
          <Link
            to="/campus"
            className="hidden items-center gap-2 rounded-full border border-primary/25 bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground transition hover:border-primary/60 xl:flex"
            title="Daily sprint streak & CareerUp builder XP"
          >
            <span className="inline-flex items-center gap-1 text-warning"><Flame className="size-3.5" /> {streak}d</span>
            <span className="h-3 w-px bg-border" aria-hidden />
            <span className="inline-flex items-center gap-1 text-primary"><Zap className="size-3.5" /> {points} XP</span>
          </Link>
        )}
        <div className="hidden items-center gap-1 rounded-full border bg-muted/60 px-2 py-1 md:flex" role="group" aria-label="Brand accent theme">
          {ACCENT_SWATCHES.map((sw) => (
            <button
              key={sw.key}
              type="button"
              onClick={() => setAccentTheme(sw.key)}
              title={sw.label}
              aria-label={`Switch theme to ${sw.label}`}
              aria-pressed={accent === sw.key}
              className={cn(
                'size-3.5 rounded-full transition-transform',
                sw.color,
                accent === sw.key ? 'scale-110 ring-2 ring-foreground ring-offset-1 ring-offset-background' : 'opacity-65 hover:opacity-100',
              )}
            />
          ))}
        </div>
        <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
          {state.theme === 'dark' ? <Sun /> : <Moon />}
        </Button>
        <Button variant="ghost" size="icon" className="relative" asChild aria-label={`Network, ${pendingIncoming.length} pending requests`}>
          <Link to="/network">
            <UserPlus />
            {pendingIncoming.length > 0 && (
              <Badge className="absolute -top-1 -right-1 h-5 min-w-5 justify-center px-1" data-testid="network-badge">{pendingIncoming.length}</Badge>
            )}
          </Link>
        </Button>
        <Button variant="ghost" size="icon" className="relative" asChild aria-label={`Notifications, ${unreadCount} unread`}>
          <Link to="/notifications">
            <Bell />
            {unreadCount > 0 && <span className="absolute top-2 right-2 size-2 rounded-full bg-destructive" />}
          </Link>
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50" aria-label="Profile menu">
              <UserAvatar user={me ?? undefined} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{me?.name}</DropdownMenuLabel>
            <DropdownMenuItem onSelect={() => navigate(`/profile/${me?.id}`)}><UserIcon /> My profile</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => navigate('/launchpad')}><Rocket /> Ship a build</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => navigate('/welcome')}>Public Home page</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => navigate('/signup')}>Sign up page</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => navigate('/settings')}>Settings & Privacy</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => { logout(); navigate('/'); }}><LogOut /> Logout</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

export function AppShell() {
  const [open, setOpen] = useState(false);
  const [agentOpen, setAgentOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [offline, setOffline] = useState(() => (typeof navigator !== 'undefined' ? !navigator.onLine : false));
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    const goOffline = () => setOffline(true);
    const goOnline = () => setOffline(false);
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);
  useEffect(() => {
    if (!agentOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setAgentOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [agentOpen]);

  return (
    <div className="min-h-screen bg-background">
      <TopBar onMenu={() => setOpen(true)} onCommandOpen={() => setCmdOpen(true)} />
      {offline && (
        <div role="status" className="flex items-center justify-center gap-2 border-b bg-amber-500/15 px-4 py-1.5 text-xs font-medium text-amber-800 dark:text-amber-200">
          <WifiOff className="size-3.5" /> Offline mode — viewing cached CareerUp content. Reconnect to sync changes.
        </div>
      )}
      <CommandPalette open={cmdOpen} onOpenChange={setCmdOpen} onOpenAgent={() => setAgentOpen(true)} />
      <div className="mx-auto flex max-w-[1520px]">
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 overflow-y-auto border-r bg-sidebar p-3 lg:block">
          <NavItems />
        </aside>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent side="left" className="overflow-y-auto">
            <SheetHeader>
              <SheetTitle><Logo /></SheetTitle>
              <SheetDescription className="sr-only">Site navigation</SheetDescription>
            </SheetHeader>
            <div className="p-3 pt-0"><NavItems layoutPrefix="mobile" onNavigate={() => setOpen(false)} /></div>
          </SheetContent>
        </Sheet>
        <main className="min-w-0 flex-1 p-4 md:p-6">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: LUXURY_EASE }}
            className="mx-auto flex max-w-6xl flex-col gap-6"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      {/* Floating Magnetic "Ask CareerPilot" Pill -> Smoothly Morphing Chat Drawer */}
      {pathname !== '/agent' && (
        <>
          <AnimatePresence>
            {agentOpen && (
              <motion.div
                key="careerpilot-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setAgentOpen(false)}
                aria-hidden="true"
                className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]"
              />
            )}
          </AnimatePresence>

          <AnimatePresence mode="popLayout">
            {!agentOpen ? (
              <div key="careerpilot-pill-wrap" className="fixed right-5 bottom-5 z-40">
                <MagneticButton strength={0.2}>
                  <motion.button
                    layoutId="careerpilot-launcher"
                    type="button"
                    onClick={() => setAgentOpen(true)}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    transition={SPRING_SNAPPY}
                    aria-label="Open CareerPilot AI Agent"
                    className="group inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-[0_12px_28px_-8px_rgba(16,185,129,0.55)] transition-shadow hover:shadow-[0_16px_34px_-8px_rgba(16,185,129,0.72)]"
                  >
                    <Bot className="size-4" />
                    <span>Ask CareerPilot</span>
                    <Sparkles className="size-3.5 transition-transform duration-200 ease-out group-hover:rotate-15" />
                  </motion.button>
                </MagneticButton>
              </div>
            ) : (
              <motion.section
                key="careerpilot-drawer"
                layoutId="careerpilot-launcher"
                transition={SPRING_SNAPPY}
                role="dialog"
                aria-modal="true"
                aria-label="CareerPilot AI Student Agent"
                className="fixed right-4 bottom-4 z-50 flex h-[min(620px,82vh)] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-primary/25 bg-card shadow-2xl sm:w-[440px]"
              >
                <AgentChat compact onNavigate={() => setAgentOpen(false)} onClose={() => setAgentOpen(false)} />
              </motion.section>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
