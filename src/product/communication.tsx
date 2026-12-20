// Communication of a case: one model for every case (data/cases.ts → Message), one set of pieces.
// A case's messages are grouped into conversations, one per counterpart: the guest first, then suppliers and staff.
// Each conversation ends in exactly one state: a composer (replying is available and authorised), waiting for a
// reply, an approach still to define, or nothing recorded. Only the concierge sends to guests.
import { Fragment, useState, type ReactNode } from 'react';
import { ArrowRight, ChevronDown, Hourglass, Inbox, Languages, Mail, MessageSquare, Send, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { guestById, relied } from '../data/scenario';
import { CHEF, requestOf, type Channel, type Message } from '../data/cases';
import { CLOCK, useSession } from '../session';
import { AureliaAvatar, Who } from './shared';
import type { LiveCase } from './model';

const CHANNEL: Record<Channel, { label: string; icon: typeof Mail }> = {
  'e-mail': { label: 'E-mail', icon: Mail },
  app: { label: 'App do hotel', icon: MessageSquare },
  'formulário': { label: 'Formulário', icon: Inbox },
  interno: { label: 'Interno', icon: Users },
};
const name = (who: string) => (who === 'sofia' ? 'Você' : who === 'aurelia' ? 'Aurelia' : who);

/* ─── One message: who, to whom, when, by which channel, and in what state ─── */
// Read-only: a recorded message never looks like an editor (no field box). Collapsed (while a reply is being reviewed),
// it keeps sender, time and a one-line preview; opening it shows the full original, never a mutable copy.
// The phrases Aurelia used from a guest's message, highlighted in the message itself (the request is read here, in
// the conversation, and nowhere else in the case).
// quiet: inside Aurelia's own summary (the Pedido), the phrases are underlined only, no fill, so the paragraph reads
// as one line of thought; on the guest's words (Comunicação) they keep the fill that says "used by Aurelia".
export function Marked({ text, marks, quiet }: { text: string; marks: string[]; quiet?: boolean }) {
  const re = new RegExp(`(${marks.map((x) => x.replace(/[.*+?^${}()|[\]\\€]/g, '\\$&')).join('|')})`, 'g');
  return <>{text.split(re).map((part, i) => marks.includes(part)
    ? <mark key={i} className={cn('whitespace-nowrap text-foreground underline decoration-ai-accent', quiet ? 'bg-transparent decoration-[1.5px] underline-offset-4' : 'rounded-sm bg-ai-highlight px-0.5 underline-offset-[3px]')} title="Usado pela Aurelia">{part}</mark>
    : <Fragment key={i}>{part}</Fragment>)}</>;
}

// An answer that just arrived and still waits on her reads "Nova" (Léo, 11/12); once she has acted on it, no mark.
// Messages carry no "simulado" chip (Léo, 11/12): the Simular buttons and the data say so, not the conversation.
function useIsNew(m: Message) {
  const { s } = useSession();
  if (!m.simulated || m.direction !== 'in') return false;
  return (m.from === 'James Hartley' && s.send.status === 'sent' && s.hartleyReply === 'chose') || (m.from === CHEF && s.cases.nakamura?.step === 'replied') || (m.from === 'Recepção' && s.cases.okafor?.step === 'ready');
}

// From an Atividades entry to the message itself: Comunicação, scrolled to it, the bubble marked for a moment (Léo, 11/12).
export function revealMessage(key: string) {
  window.setTimeout(() => {
    const el = [...document.querySelectorAll<HTMLElement>('[data-case-panel] [data-msg]')].find((x) => x.dataset.msg === key);
    if (!el) return;
    el.closest('details')?.setAttribute('open', '');
    el.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    el.dataset.arrived = '';
    window.setTimeout(() => { delete el.dataset.arrived; }, 2600);
  }, 150);
}

export function MessageItem({ m, collapsed, id }: { m: Message; collapsed?: boolean; id?: string }) {
  const out = m.direction === 'out';
  const isNew = useIsNew(m);
  const head = (
    <span className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs leading-4 text-muted-foreground">
      <b className="text-sm leading-5 font-medium text-foreground">{name(m.from)}</b>
      <span>para {m.to === 'Sofia Marchetti' ? 'você' : m.to}</span>
      <span className="tabular-nums">· {m.at}</span>
      {out && <Badge variant="outline" className="h-4 px-1 py-0 font-normal">{m.from === 'sofia' ? 'Enviada por você' : 'Enviada pela Aurelia'}</Badge>}
      {isNew && <Badge className="h-4 px-1.5 py-0" data-new>Nova</Badge>}
    </span>
  );
  const body = (
    <div lang={m.lang} className={cn('text-sm leading-[22px] whitespace-pre-line', !out && 'rounded-md bg-muted px-3 py-2 transition-shadow duration-700 data-[arrived]:shadow-lg data-[arrived]:ring-1 data-[arrived]:ring-border')} data-message-body data-msg={`${m.at}|${m.from}`}>
      {m.subject && <p className={cn('font-semibold', m.text && 'mb-1.5')}>{m.subject}</p>}
      {m.marks ? <Marked text={m.text} marks={m.marks} /> : m.text}
    </div>
  );
  if (collapsed) return (
    <li id={id} className="scroll-mt-4">
      <details className="group/msg" data-message-collapsed>
        <summary className="grid cursor-pointer list-none grid-cols-[24px_1fr_auto] items-start gap-2.5 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
          <Who who={m.from} size="md" />
          <span className="grid min-w-0 gap-0.5">{head}
            <span lang={m.lang} className="truncate text-sm leading-5 text-muted-foreground group-open/msg:hidden">{m.subject ? `${m.subject} · ` : ''}{m.text.replace(/\s+/g, ' ')}</span></span>
          <ChevronDown className="mt-0.5 size-4 text-muted-foreground transition-transform group-open/msg:rotate-180" aria-hidden />
        </summary>
        <div className="mt-2 pl-[34px]">{body}</div>
      </details>
    </li>
  );
  return (
    <li id={id} tabIndex={id ? -1 : undefined} className="grid scroll-mt-4 grid-cols-[24px_1fr] gap-2.5 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
      <Who who={m.from} size="md" />
      <div className="grid min-w-0 gap-1.5">
        {head}
        {body}
      </div>
    </li>
  );
}
/* ─── The states a conversation can end in, besides a composer ─── */
export function ConversationState({ kind, children }: { kind: 'waiting' | 'approach' | 'none'; children: ReactNode }) {
  const Icon = kind === 'waiting' ? Hourglass : kind === 'approach' ? ArrowRight : Inbox;
  return (
    <p className={cn('flex items-start gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground', kind === 'none' ? 'border border-dashed' : 'bg-muted/50')}>
      <Icon className="mt-0.5 size-3.5 shrink-0" aria-hidden /><span>{children}</span>
    </p>
  );
}

/* ─── A reply in preparation: the same frame for every case and channel ─── */
export function Composer({ to, channel, state, children, footer, lang }: {
  to: string; channel: Channel; state: 'draft' | 'sent'; children: ReactNode; footer?: ReactNode; lang?: string;
}) {
  const C = CHANNEL[channel];
  return (
    <div className="overflow-hidden rounded-lg border bg-card" aria-label={`Resposta para ${to}`}>
      <div className="flex items-center gap-2 border-b px-4 py-2.5 text-sm">
        <C.icon className="size-4 text-muted-foreground" aria-hidden />Para {to}<span className="text-muted-foreground">· {C.label.toLowerCase()}</span>
        {state === 'draft' && <Badge variant="ai" className="ml-auto font-normal"><AureliaAvatar size="xs" className="-ml-1" />Rascunho da Aurelia</Badge>}
      </div>
      <div lang={lang} className="px-4 py-3 text-sm leading-relaxed whitespace-pre-line">{children}</div>
      {lang === 'en' && <div className="flex items-center gap-1.5 border-t px-4 py-2 text-xs text-muted-foreground"><Languages className="size-3.5" aria-hidden />Em inglês, o idioma dos hóspedes</div>}
      {footer && <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t bg-muted/30 px-4 py-2.5">{footer}</div>}
    </div>
  );
}

/* ─── A message of her own to the guest (20/12, Léo) ───
   The Aurelia drafts the replies a decision needs; this is for anything else Sofia wants to say, in her words.
   At the end of the guest's conversation, one line until she writes; it goes as hers and joins the conversation.
   One input at a time (20/12, Léo): while a reply is being reviewed or edited, this box is not shown. */
export function FreeComposer({ caseId, to, channel }: { caseId: string; to: string; channel: Channel }) {
  const { s, update } = useSession();
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const C = CHANNEL[channel];
  const send = () => {
    const body = text.trim(); if (!body) return;
    const m: Message = { at: `ter ${CLOCK[s.clock]}`, channel, from: 'sofia', to, direction: 'out', lang: 'en', text: body };
    update({ free: { ...(s.free ?? {}), [caseId]: [...(s.free?.[caseId] ?? []), m] } });
    setText(''); setOpen(false);
  };
  return (
    <div className="grid gap-2 rounded-lg border bg-card p-2 focus-within:ring-[3px] focus-within:ring-ring/50" aria-label={`Escrever para ${to}`} data-free-composer>
      <Textarea value={text} rows={open ? 3 : 1} placeholder={`Escrever para ${to}…`} aria-label={`Mensagem para ${to}`} lang="en"
        className="min-h-0 resize-none border-0 bg-transparent px-2 py-1.5 text-sm shadow-none focus-visible:ring-0"
        onFocus={() => setOpen(true)} onBlur={() => { if (!text.trim()) setOpen(false); }}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); send(); } }} />
      {open && (
        <div className="flex items-center gap-2 px-2 pb-0.5">
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><C.icon className="size-3.5" aria-hidden />{C.label} · em inglês, como o hóspede</span>
          <Button size="sm" className="ml-auto h-7 gap-1.5" disabled={!text.trim()} onMouseDown={(e) => e.preventDefault()} onClick={send}><Send className="size-3.5" />Enviar</Button>
        </div>
      )}
    </div>
  );
}

function Conversation({ title, channel, guest, messages, end, collapsed, requestFirst }: { title: string; channel?: Channel; guest?: boolean; messages: Message[]; end: ReactNode; collapsed?: boolean; requestFirst?: boolean }) {
  const C = channel ? CHANNEL[channel] : null;
  return (
    <section className="grid gap-3" aria-label={`Conversa com ${title}`}>
      <h3 className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        {C ? <C.icon className="size-3.5" aria-hidden /> : <MessageSquare className="size-3.5" aria-hidden />}
        <span className="text-foreground">{title}</span>{guest ? '· hóspede' : '· fornecedor ou equipe'}{C && <span>· {C.label}</span>}
      </h3>
      {messages.length > 0 && <ol className={cn('grid', collapsed ? 'gap-3' : 'gap-6')}>{messages.map((m, i) => <MessageItem key={i} m={m} collapsed={collapsed} id={requestFirst && i === 0 ? 'case-request' : undefined} />)}</ol>}
      {end}
    </section>
  );
}

// "Ver pedido" from the reply under review: the guest's own request, in this same tab (opened when folded).
export const goToRequest = () => {
  const li = document.getElementById('case-request'); if (!li) return false;
  const d = li.querySelector('details'); if (d) d.open = true;
  li.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  (li.querySelector<HTMLElement>('summary') ?? li).focus?.({ preventScroll: true });
  return true;
};

// Who the conversation is with: the party that is neither Sofia nor Aurelia.
const counterpart = (m: Message) => (m.direction === 'out' ? m.to : m.from);
const waitingSince = (msgs: Message[]) => { const last = msgs.at(-1); return last?.direction === 'out' ? last.at : null; };

export function CommunicationView({ c, composer, guestEnd, goIntervention, collapseHistory }: {
  collapseHistory?: boolean; // a reply is under review: earlier messages fold to sender, time and preview
  c: LiveCase;
  composer?: ReactNode;     // the case's own reply, when replying is available and authorised
  guestEnd?: ReactNode;     // the case's own state of the guest conversation, when it has one (a block, a rule)
  goIntervention?: () => void;
}) {
  const g = guestById(c.guestId);
  const surname = g.name.split(' ').at(-1)!;
  // The original request opens the guest's conversation, also when it came in for several services at once.
  const req = requestOf(c);
  const isGuest = (who: string) => who === req?.from || who.includes(surname);
  const all: Message[] = [
    ...(req ? [{ at: req.at, channel: req.channel, from: req.from, to: 'o hotel', direction: 'in' as const, text: req.text, lang: req.lang, marks: c.id === 'hartley' ? relied : undefined }] : []),
    ...c.messages,
  ];
  const guestMsgs = all.filter((m) => isGuest(counterpart(m)));
  const others = new Map<string, Message[]>();
  all.filter((m) => !isGuest(counterpart(m))).forEach((m) => others.set(counterpart(m), [...(others.get(counterpart(m)) ?? []), m]));
  // A supplier asked by Aurelia, with no message recorded here: the request is in the activity, the content is not.
  const askedAt = c.state === 'waiting' && c.waitingOn && !isGuest(c.waitingOn) && !others.has(c.waitingOn)
    ? c.log.find((a) => a.who === 'aurelia')?.at : undefined;

  const guestSince = waitingSince(guestMsgs);
  const guestEndNode = composer ?? guestEnd ?? (
    guestSince && c.state === 'waiting'
      ? <ConversationState kind="waiting">Aguardando resposta desde {guestSince}</ConversationState>
      : c.state === 'needs-you' && !c.workspace
        ? <ConversationState kind="approach">A resposta depende da decisão em {goIntervention ? <Button variant="link" className="h-auto p-0" onClick={goIntervention}>Intervenção</Button> : 'Intervenção'}.</ConversationState>
        : guestMsgs.length === 0 ? <ConversationState kind="none">Nenhuma mensagem registrada com o hóspede</ConversationState> : null
  );

  return (
    <div className="grid gap-6">
      <Conversation title={g.name} guest channel={guestMsgs[0]?.channel} messages={guestMsgs} collapsed={collapseHistory} requestFirst={!!req}
        end={<>{guestEndNode}{!composer && !collapseHistory && <FreeComposer caseId={c.id} to={g.name} channel={guestMsgs[0]?.channel === 'formulário' || !guestMsgs[0] ? 'e-mail' : guestMsgs[0].channel} />}</>} />
      {[...others].map(([who, msgs]) => {
        const since = waitingSince(msgs);
        return (
          <Conversation key={who} title={who} channel={msgs[0].channel} messages={msgs} collapsed={collapseHistory}
            end={since && c.state !== 'done' ? <ConversationState kind="waiting">Sem resposta desde {since}</ConversationState> : null} />
        );
      })}
      {askedAt && (
        <Conversation title={c.waitingOn!} messages={[]}
          end={<ConversationState kind="waiting">A Aurelia fez o pedido em {askedAt}. Aguardando resposta; o conteúdo da troca não é simulado.</ConversationState>} />
      )}
    </div>
  );
}
