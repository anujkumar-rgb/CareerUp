// Real-time Socket.IO 1-on-1 messaging with live online presence & typing indicators (FR15).
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send, Wifi } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { EmptyState, PageHeader, UserAvatar } from '@/components/common';
import { useStore } from '@/store';
import { cn } from '@/lib/utils';

export default function Messages() {
  const { me, state, connectionsOf, userById, sendMessage, onlineUserIds, socketConnected, typingUsers, emitTyping } = useStore();
  const [params] = useSearchParams();
  const peers = me ? connectionsOf(me.id) : [];
  const [active, setActive] = useState<string>(params.get('to') ?? peers[0] ?? '');
  const [text, setText] = useState('');
  const end = useRef<HTMLDivElement>(null);
  const typingTimer = useRef<number | null>(null);

  const thread = state.messages.filter((m) => me && ((m.from === me.id && m.to === active) || (m.from === active && m.to === me.id)));
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [thread.length, active]);
  const peer = userById(active);
  const peerOnline = Boolean(active && onlineUserIds.includes(active));
  const peerTyping = Boolean(active && typingUsers[active]);
  const last = (id: string) => [...state.messages].reverse().find((m) => me && ((m.from === me.id && m.to === id) || (m.from === id && m.to === me.id)));

  const onType = (value: string) => {
    setText(value);
    if (!active) return;
    emitTyping(active, value.trim().length > 0);
    if (typingTimer.current) window.clearTimeout(typingTimer.current);
    typingTimer.current = window.setTimeout(() => emitTyping(active, false), 1500);
  };

  return (
    <>
      <PageHeader
        title="Messages"
        subtitle="Real-time chat powered by Socket.IO"
        actions={
          <Badge variant={socketConnected ? 'success' : 'secondary'} className="gap-1.5 font-mono text-xs">
            <Wifi className="size-3.5" /> {socketConnected ? `Live Â· ${onlineUserIds.length} online` : 'Connectingâ€¦'}
          </Badge>
        }
      />
      {peers.length === 0 ? <EmptyState title="No connections to message yet" hint="Connect with people from My Network first." /> : (
        <Card className="grid min-h-[28rem] grid-cols-1 gap-0 overflow-hidden py-0 md:grid-cols-[280px_1fr]">
          <ul className="max-h-60 overflow-y-auto border-b md:max-h-none md:border-r md:border-b-0" aria-label="Chats">
            {peers.map((id) => {
              const u = userById(id);
              const isOnline = onlineUserIds.includes(id);
              return (
                <li key={id}>
                  <button className={cn('flex w-full items-center gap-3 p-3 text-left hover:bg-accent', active === id && 'bg-accent')} onClick={() => setActive(id)}>
                    <span className="relative">
                      <UserAvatar user={u} />
                      {isOnline && <span className="absolute right-0 bottom-0 size-2.5 rounded-full bg-emerald-500 ring-2 ring-card" aria-label="Online" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{u?.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">{typingUsers[id] ? 'Typingâ€¦' : (last(id)?.text ?? 'Say hello')}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="flex min-h-80 flex-col">
            <div className="flex items-center justify-between gap-3 border-b p-3">
              <div className="flex items-center gap-3">
                <span className="relative">
                  <UserAvatar user={peer} />
                  {peerOnline && <span className="absolute right-0 bottom-0 size-2.5 rounded-full bg-emerald-500 ring-2 ring-card" />}
                </span>
                <div>
                  <span className="block font-medium">{peer?.name ?? 'Select a chat'}</span>
                  {peer && <span className="text-xs text-muted-foreground">{peerTyping ? 'Typingâ€¦' : peerOnline ? 'Online now' : 'Offline'}</span>}
                </div>
              </div>
            </div>
            <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-4" aria-live="polite">
              {thread.map((m) => (
                <div key={m.id} className={cn('max-w-[75%] rounded-2xl px-3 py-2 text-sm', m.from === me?.id ? 'self-end bg-primary text-primary-foreground' : 'self-start bg-muted')}>{m.text}</div>
              ))}
              {peerTyping && <div className="self-start rounded-2xl bg-muted px-3 py-2 text-xs text-muted-foreground italic">{peer?.name} is typingâ€¦</div>}
              <div ref={end} />
            </div>
            <form
              className="flex gap-2 border-t p-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (active && sendMessage(active, text).ok) {
                  setText('');
                  emitTyping(active, false);
                }
              }}
            >
              <Input value={text} onChange={(e) => onType(e.target.value)} placeholder="Type a messageâ€¦" aria-label="Message" disabled={!active} />
              <Button type="submit" size="icon" disabled={!active || !text.trim()} aria-label="Send"><Send /></Button>
            </form>
          </div>
        </Card>
      )}
    </>
  );
}
