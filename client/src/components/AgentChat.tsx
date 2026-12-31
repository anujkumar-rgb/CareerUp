// Reusable CareerPilot Student Agent Chat UI (used on /agent and inside the global floating copilot drawer).
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Bot, Cpu, Database, Loader2, Send, Sparkles, Trash2, X, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toaster';
import { useStore } from '@/store';
import { cn } from '@/lib/utils';

const QUICK_PROMPTS = [
  { label: '7-day study plan', prompt: 'Analyze my skill gap and build a 7-day study plan for my target role' },
  { label: 'Best matching jobs', prompt: 'Find my best matching jobs and internships right now' },
  { label: 'Prep for Stripe', prompt: 'Prepare me for a Stripe interview with rounds and questions' },
  { label: 'Audit my resume', prompt: 'Review my profile & resume strength and suggest stronger project bullets' },
  { label: 'Log 45m DSA sprint', prompt: 'Log today sprint: 45 min DSA practice on sliding window and hash maps' },
  { label: 'Save top internship', prompt: 'Save the top matching internship to my tracker' },
];

/** Renders clean headings, bullet lines, inline code, and **bold** / *italic* spans safely without innerHTML. */
function RichAgentText({ text }: { text: string }) {
  const renderInline = (line: string): ReactNode[] => {
    const parts = line.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*\n]+\*)/g);
    return parts.map((p, i) => {
      if (p.startsWith('`') && p.endsWith('`')) {
        return <code key={i} className="rounded bg-background/70 px-1 py-0.5 font-mono text-[12px] text-primary">{p.slice(1, -1)}</code>;
      }
      if (p.startsWith('**') && p.endsWith('**')) return <strong key={i} className="font-semibold text-foreground">{p.slice(2, -2)}</strong>;
      if (p.startsWith('*') && p.endsWith('*') && p.length > 2) return <em key={i} className="italic">{p.slice(1, -1)}</em>;
      return <span key={i}>{p}</span>;
    });
  };

  return (
    <div className="flex flex-col gap-1.5 text-sm leading-relaxed">
      {text.split('\n').map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;
        if (/^#{1,4}\s+/.test(trimmed)) {
          return <h3 key={idx} className="pt-1 text-sm font-bold text-primary">{renderInline(trimmed.replace(/^#{1,4}\s+/, ''))}</h3>;
        }
        if (/^[-*•]\s+/.test(trimmed)) {
          return <p key={idx} className="pl-3">• {renderInline(trimmed.replace(/^[-*•]\s+/, ''))}</p>;
        }
        return <p key={idx}>{renderInline(trimmed)}</p>;
      })}
    </div>
  );
}

export default function AgentChat({ compact = false, onNavigate, onClose }: { compact?: boolean; onNavigate?: () => void; onClose?: () => void }) {
  const { me, state, askAgent, clearAgentHistory } = useStore();
  const navigate = useNavigate();
  const toast = useToast();
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const messages = state.agentMessages ?? [];
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, thinking]);

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || thinking) return;
    setInput('');
    setThinking(true);
    const res = await askAgent(q);
    setThinking(false);
    if (!res.ok) {
      toast(res.error, 'error');
    } else if (res.mutated) {
      toast('CareerPilot updated your MongoDB workspace!');
    }
  };

  return (
    <div className={cn('flex flex-col overflow-hidden rounded-xl border bg-card', compact ? 'h-full border-0 rounded-none' : 'h-[640px]')}>
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 border-b bg-secondary/40 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Bot className="size-4" />
          </span>
          <div>
            <p className="flex items-center gap-1.5 text-sm font-bold">
              CareerPilot Agent
              <Badge variant="success" className="h-4 px-1.5 font-mono text-[9px]">LIVE TOOLS</Badge>
            </p>
            <p className="text-[11px] text-muted-foreground">Reads & acts on your live MongoDB skills, jobs & playbooks</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {messages.length > 0 && (
            <Button size="icon" variant="ghost" className="size-8" aria-label="Clear agent chat" title="Clear chat" onClick={() => { clearAgentHistory(); toast('Chat cleared'); }}>
              <Trash2 className="size-4" />
            </Button>
          )}
          {onClose && (
            <Button size="icon" variant="ghost" className="size-8 rounded-full" aria-label="Close CareerPilot chat" title="Close" onClick={onClose}>
              <X className="size-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4" aria-live="polite">
        {messages.length === 0 && (
          <div className="my-auto flex flex-col items-center gap-4 py-6 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/12 text-primary">
              <Sparkles className="size-6" />
            </span>
            <div className="max-w-md">
              <p className="text-base font-bold">Hey {me?.name.split(' ')[0] ?? 'there'} — how can I help you launch faster?</p>
              <p className="mt-1 text-xs text-muted-foreground">
                I have live access to your skills, target role, 40+ companies, live Greenhouse ATS jobs, playbooks, and tracker — and I can log sprints or save jobs for you.
              </p>
            </div>
            <div className="flex max-w-lg flex-wrap justify-center gap-2">
              {QUICK_PROMPTS.map((qp) => (
                <Button key={qp.label} size="sm" variant="outline" className="h-8 rounded-full text-xs" onClick={() => void send(qp.prompt)}>
                  {qp.label}
                </Button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => (
          <div key={m.id} className={cn('flex flex-col gap-2', m.role === 'user' ? 'items-end' : 'items-start')}>
            <div
              className={cn(
                'max-w-[90%] rounded-2xl px-4 py-3',
                m.role === 'user' ? 'bg-primary text-primary-foreground' : 'border bg-muted/45',
              )}
            >
              {m.role === 'assistant' && m.toolsUsed?.length > 0 && (
                <div className="mb-2 flex flex-wrap items-center gap-1.5 border-b pb-2">
                  {m.toolsUsed.map((t, i) => (
                    <span
                      key={t.name + i}
                      title={t.summary}
                      className="inline-flex items-center gap-1 rounded-md border bg-background px-1.5 py-0.5 font-mono text-[10px] text-primary"
                    >
                      <Zap className="size-2.5" /> {t.name} · {t.ms}ms
                    </span>
                  ))}
                  {m.mutated && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-600 dark:text-emerald-300">
                      <Database className="size-2.5" /> DB Updated
                    </span>
                  )}
                  <span className="ml-auto inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground">
                    <Cpu className="size-2.5" /> {m.engine}
                  </span>
                </div>
              )}

              {m.role === 'user' ? <p className="text-sm">{m.text}</p> : <RichAgentText text={m.text} />}

              {m.role === 'assistant' && m.actions?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2 border-t pt-2.5">
                  {m.actions.map((a) => (
                    <Button
                      key={a.to + a.label}
                      size="sm"
                      variant="secondary"
                      className="h-7 gap-1.5 rounded-lg text-xs"
                      onClick={() => {
                        navigate(a.to);
                        onNavigate?.();
                      }}
                    >
                      <span className="max-w-48 truncate">{a.label}</span>
                      {a.meta && <Badge variant="outline" className="h-4 px-1 text-[9px]">{a.meta}</Badge>}
                      <ArrowRight className="size-3" />
                    </Button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {thinking && (
          <div className="flex items-center gap-2 self-start rounded-2xl border bg-muted/50 px-4 py-2.5 text-xs text-muted-foreground">
            <Loader2 className="size-3.5 animate-spin text-primary" /> CareerPilot is running MongoDB tools…
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Quick chips when conversation is active */}
      {messages.length > 0 && (
        <div className="flex gap-1.5 overflow-x-auto border-t bg-muted/20 px-3 py-2">
          {QUICK_PROMPTS.slice(0, 4).map((qp) => (
            <button
              key={qp.label}
              type="button"
              disabled={thinking}
              onClick={() => void send(qp.prompt)}
              className="shrink-0 rounded-full border bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
            >
              {qp.label}
            </button>
          ))}
        </div>
      )}

      {/* Input Bar */}
      <form
        className="flex gap-2 border-t p-3"
        onSubmit={(e) => {
          e.preventDefault();
          void send(input);
        }}
      >
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask CareerPilot: prep for Razorpay, match jobs, log a sprint…"
          aria-label="Ask CareerPilot Agent"
          disabled={thinking}
        />
        <Button type="submit" size="icon" disabled={thinking || !input.trim()} aria-label="Send to CareerPilot">
          <Send className="size-4" />
        </Button>
      </form>
    </div>
  );
}
