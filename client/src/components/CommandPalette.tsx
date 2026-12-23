// Global Ctrl+K / Cmd+K Command Palette powered by dip/cmdk (13.4k★ on GitHub).
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Command } from 'cmdk';
import {
  Award, Bot, Building2, Layers, Moon, Palette, Play, Search, ShieldCheck, Sparkles, Sun,
} from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { COURSES } from '@/data/catalog';
import { useStore } from '@/store';
import { GROWTH_NAV, LAUNCHPAD_NAV, PRIMARY_NAV } from '@/components/layout/nav';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenAgent: () => void;
}

export default function CommandPalette({ open, onOpenChange, onOpenAgent }: Props) {
  const navigate = useNavigate();
  const { state, toggleTheme, setAccentTheme } = useStore();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  const go = (to: string) => {
    onOpenChange(false);
    navigate(to);
  };

  const navPages = [...LAUNCHPAD_NAV, ...PRIMARY_NAV, ...GROWTH_NAV];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden p-0 shadow-2xl sm:max-w-xl" aria-label="Quick command menu">
        <DialogTitle className="sr-only">CareerUp Command Palette</DialogTitle>
        <DialogDescription className="sr-only">
          Jump to any page, company, video course, or theme action using the keyboard.
        </DialogDescription>
        <Command className="flex flex-col bg-popover text-popover-foreground">
          <div className="flex items-center gap-2 border-b px-3.5">
            <Search className="size-4 shrink-0 text-muted-foreground" />
            <Command.Input
              placeholder="Jump to pages, 24 video courses, 40 companies, or quick actions…"
              className="flex h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            <kbd className="hidden rounded border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline">
              ESC
            </kbd>
          </div>

          <Command.List className="max-h-[380px] overflow-y-auto p-2">
            <Command.Empty className="py-8 text-center text-sm text-muted-foreground">
              No matching pages, companies, or courses found.
            </Command.Empty>

            <Command.Group heading="Quick Actions" className="px-1 py-1 text-[11px] font-semibold text-muted-foreground">
              <Command.Item
                value="Ask CareerPilot AI Copilot Agent"
                onSelect={() => { onOpenChange(false); onOpenAgent(); }}
                className="mt-1 flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-foreground aria-selected:bg-accent aria-selected:text-accent-foreground"
              >
                <Bot className="size-4 text-primary" />
                <span>Ask CareerPilot AI Copilot</span>
                <Sparkles className="ml-auto size-3.5 text-primary" />
              </Command.Item>
              <Command.Item
                value="Toggle Dark Light Mode Theme"
                onSelect={() => { toggleTheme(); onOpenChange(false); }}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-foreground aria-selected:bg-accent aria-selected:text-accent-foreground"
              >
                {state.theme === 'dark' ? <Sun className="size-4 text-warning" /> : <Moon className="size-4 text-primary" />}
                <span>Switch to {state.theme === 'dark' ? 'Light' : 'Dark'} Mode</span>
              </Command.Item>
              <Command.Item
                value="View Official QR Certificates Vault"
                onSelect={() => go('/certificates')}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-foreground aria-selected:bg-accent aria-selected:text-accent-foreground"
              >
                <Award className="size-4 text-primary" />
                <span>View Official QR Certificates &amp; Vault</span>
              </Command.Item>
              <Command.Item
                value="Open System Design Studio Architecture"
                onSelect={() => go('/system-design')}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-foreground aria-selected:bg-accent aria-selected:text-accent-foreground"
              >
                <Layers className="size-4 text-primary" />
                <span>Open System Design Studio (381k★ Primer)</span>
              </Command.Item>
              <Command.Item
                value="Security Shield WAF 2FA Authenticator"
                onSelect={() => go('/security')}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-foreground aria-selected:bg-accent aria-selected:text-accent-foreground"
              >
                <ShieldCheck className="size-4 text-primary" />
                <span>Security Shield, SafeLine WAF & 2FA</span>
              </Command.Item>
              <Command.Item
                value="Accent Theme Emerald Violet Coral"
                onSelect={() => {
                  const order = ['emerald', 'violet', 'coral'] as const;
                  const next = order[(order.indexOf(state.users.find((u) => u.id === state.sessionUserId)?.accentTheme ?? 'emerald') + 1) % order.length];
                  setAccentTheme(next);
                  onOpenChange(false);
                }}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-foreground aria-selected:bg-accent aria-selected:text-accent-foreground"
              >
                <Palette className="size-4 text-primary" />
                <span>Cycle Brand Accent Theme (Emerald / Violet / Coral)</span>
              </Command.Item>
            </Command.Group>

            <Command.Group heading="Pages & Workspaces" className="mt-2 px-1 py-1 text-[11px] font-semibold text-muted-foreground">
              {navPages.map((p) => (
                <Command.Item
                  key={p.to}
                  value={`page ${p.label} ${p.to}`}
                  onSelect={() => go(p.to)}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-foreground aria-selected:bg-accent aria-selected:text-accent-foreground"
                >
                  <p.icon className="size-4 text-muted-foreground" />
                  <span>{p.label}</span>
                  <span className="ml-auto font-mono text-[10px] text-muted-foreground">{p.to}</span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group heading="Video Courses & Study Guides (24)" className="mt-2 px-1 py-1 text-[11px] font-semibold text-muted-foreground">
              {COURSES.slice(0, 12).map((c) => (
                <Command.Item
                  key={c.id}
                  value={`course video ${c.title} ${c.skills.join(' ')}`}
                  onSelect={() => go(`/learning?course=${encodeURIComponent(c.id)}`)}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-foreground aria-selected:bg-accent aria-selected:text-accent-foreground"
                >
                  <Play className="size-3.5 text-primary" />
                  <span className="truncate">{c.title}</span>
                  <span className="ml-auto shrink-0 font-mono text-[10px] text-muted-foreground">{c.videos?.length ?? 3} videos</span>
                </Command.Item>
              ))}
            </Command.Group>

            {(state.companies?.length ?? 0) > 0 && (
              <Command.Group heading="Companies Hub" className="mt-2 px-1 py-1 text-[11px] font-semibold text-muted-foreground">
                {state.companies.slice(0, 14).map((co) => (
                  <Command.Item
                    key={co.id}
                    value={`company ${co.name} ${co.industry} ${co.techStack.join(' ')}`}
                    onSelect={() => go(`/companies/${encodeURIComponent(co.id)}`)}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-foreground aria-selected:bg-accent aria-selected:text-accent-foreground"
                  >
                    <Building2 className="size-3.5 text-muted-foreground" />
                    <span>{co.name}</span>
                    <span className="ml-auto text-[11px] text-muted-foreground">{co.avgCTC || co.industry}</span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
