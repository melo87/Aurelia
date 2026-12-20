// The vocabulary every view uses to show a case: state, nature, owner, deadline, guest. One component per idea,
// so a case reads the same in a table row, a card, a timeline marker, a search result and the details panel.
import { useCallback, useSyncExternalStore } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import { CheckCircle2, CircleDot, Clock, Hourglass, Layers, ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { guestById } from '../data/scenario';
import type { CaseState } from '../data/cases';
import { AureliaAvatar, GuestAvatar, SofiaAvatar, dayTime, hhmm, isUrgent, placeOf, relDue } from './shared';
import type { LiveCase } from './model';
import { useNow } from '../session';
import { AureliaMark } from '@/components/aurelia-mark';

export const STATE_ICON: Record<CaseState, typeof CircleDot> = {
  'needs-you': CircleDot, 'with-aurelia': AureliaMark, waiting: Hourglass, done: CheckCircle2,
};
// State = icon + word, one colour meaning per state (DESIGN.md §2).
export function StateBadge({ c, short }: { c: LiveCase; short?: boolean }) {
  const queued = c.queuedLeft !== null;
  const Icon = queued ? Hourglass : STATE_ICON[c.state];
  const variant = c.state === 'needs-you' ? 'warning' : c.state === 'with-aurelia' ? 'ai' : c.state === 'done' ? 'success' : 'outline';
  return <Badge variant={variant} className={cn(c.state === 'waiting' && 'font-normal')}><Icon />{short && c.state === 'needs-you' && !queued ? 'Precisa de você' : c.status}</Badge>;
}

export function KindBadge({ c }: { c: LiveCase }) {
  return c.safety
    ? <SafetyBadge />
    : <Badge variant="outline" className="font-normal">{c.kind}</Badge>;
}

// Segurança: o único tipo com cor. Badge do shadcn com a tinta da cor de estado, como os demais estados.
export function SafetyBadge() {
  return <Badge variant="destructive" className="border-destructive/20 bg-destructive-muted text-destructive"><ShieldAlert />Segurança</Badge>;
}

// In dense lists the nature is a plain property; only safety, which changes the order, gets a badge.
export function KindLabel({ c }: { c: LiveCase }) {
  return c.safety ? <KindBadge c={c} /> : <span className="text-muted-foreground">{c.kind}</span>;
}

// Quem está com o caso e, quando não é o óbvio "precisa de você", em que estado: nome como valor, estado como
// propriedade secundária, com o ícone e a cor do estado (DESIGN.md §2).
export function OwnerState({ c, showState = true }: { c: LiveCase; showState?: boolean }) {
  const queued = c.queuedLeft !== null;
  const Icon = queued ? Hourglass : STATE_ICON[c.state];
  const tone = c.state === 'needs-you' ? 'text-warning' : c.state === 'with-aurelia' ? 'text-ai' : c.state === 'done' ? 'text-success' : 'text-muted-foreground';
  return (
    <span className="grid min-w-0 gap-0.5 leading-tight">
      <span className={cn('flex items-center gap-1.5 font-medium', c.owner === 'aurelia' && 'text-ai')}>{c.owner === 'sofia' ? <SofiaAvatar size="xs" /> : <AureliaAvatar size="xs" />}{c.owner === 'sofia' ? 'Você' : 'Aurelia'}</span>
      {showState && <span className={cn('flex min-w-0 items-start gap-1 text-xs [&>svg]:mt-0.5', tone)}><Icon className="size-3 shrink-0" aria-hidden /><span>{c.status}</span></span>}
    </span>
  );
}

export function Owner({ c, label }: { c: LiveCase; label?: boolean }) {
  const who = c.owner === 'sofia' ? 'Você' : 'Aurelia';
  return (
    <span className={cn('flex items-center gap-1.5 text-xs', c.owner === 'aurelia' && 'text-ai')} title={`Responsável: ${who}${c.paused ? ' · Aurelia pausada' : ''}`}>
      {c.owner === 'sofia' ? <SofiaAvatar size="xs" /> : <AureliaAvatar size="xs" />}
      {label && <span>{who}</span>}
      {!label && <span className="sr-only">Responsável: {who}</span>}
    </span>
  );
}

// The deadline to act, never confused with the date of the experience.
// actOnly: numa coluna "Agir até", sem ação dela a célula fica com travessão; a data da experiência mora na
// Timeline e nos Detalhes do caso, nunca na mesma coluna que o prazo.
export function Due({ c, align = 'end', actOnly }: { c: LiveCase; align?: 'start' | 'end'; actOnly?: boolean }) {
  const now = useNow();
  const box = cn('grid leading-tight', align === 'end' ? 'justify-items-end text-right' : 'justify-items-start');
  if (c.state === 'needs-you' && c.actBy) {
    const urgent = isUrgent(c.actBy, now);
    const today = c.actBy.slice(0, 10) === now.slice(0, 10);
    return (
      <span className={box}>
        <span className="tabular-nums font-medium">{today ? hhmm(c.actBy) : dayTime(c.actBy)}</span>
        <span className={cn('flex items-center gap-1 text-xs', urgent ? 'font-medium text-warning' : 'text-muted-foreground')}>
          {urgent && <Clock className="size-3" aria-hidden />}{urgent && <span className="sr-only">Urgente: </span>}{relDue(c.actBy, now)}
        </span>
      </span>
    );
  }
  if (actOnly) return <span className="text-muted-foreground/60" title="Nenhuma ação sua">—<span className="sr-only">Nenhuma ação sua</span></span>;
  if (c.experience) return <span className={box}><span className="tabular-nums text-muted-foreground">{dayTime(c.experience.at)}</span><span className="text-xs text-muted-foreground">experiência</span></span>;
  return <span className="text-xs text-muted-foreground">sem data</span>;
}

export function GuestLine({ guestId, size = 'lg', room = true, wrap }: { guestId: string; size?: 'sm' | 'md' | 'lg'; room?: boolean; wrap?: boolean }) {
  const g = guestById(guestId);
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <GuestAvatar name={g.name} size={size} />
      <span className="grid min-w-0 leading-tight">
        <span className={cn('text-foreground', !wrap && 'truncate')} title={g.name}>{g.name}</span>
        {room && <span className="flex items-center gap-1.5 text-xs text-muted-foreground">{placeOf(guestId)}{g.vip && <><span aria-hidden>·</span>VIP</>}</span>}
      </span>
    </span>
  );
}

// The case lives in the address (?caso=…&aba=…&expandido=1), next to whatever view she is in. Closing it leaves her
// exactly where she was, and the focus goes back to the row, card or marker she opened it from. Back closes it too.
// Expanding only changes the composition: same case, same tab, same work, the view kept (hidden) behind it.
export type DetailTab = 'contexto' | 'atividades' | 'intervencao' | 'comunicacao';
let opener: HTMLElement | null = null;

// Entering from the case study: the Inbox shows for a beat, then the Hartley case slides in next to it (the queue,
// then the exception). Only on that click, never on reload or a shared link, and never with reduced motion. While it
// holds, the open case reads as closed; the address already names it, so nothing else changes.
let introHold = false;
const introSubs = new Set<() => void>();
const setIntro = (v: boolean) => { introHold = v; introSubs.forEach((f) => f()); };
// The navigation arrives folded (icons); the Inbox shows for a beat, then the case slides in. Nothing else moves.
export const ENTRY_INTRO = { openCase: 600 };
let slideNext = false; // the case panel that mounts right after the intro takes the long, soft slide
export const takeEntrySlide = () => { const v = slideNext; slideNext = false; return v; };
export function startEntryIntro() {
  if (typeof window !== 'undefined' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) setIntro(true);
}
export const endEntryIntro = () => { slideNext = true; setIntro(false); };
export function useEntryIntro() {
  return useSyncExternalStore((f) => { introSubs.add(f); return () => { introSubs.delete(f); }; }, () => introHold);
}
export function useCaseSheet() {
  const [params, setParams] = useSearchParams();
  const hold = useEntryIntro();
  const id = hold ? null : params.get('caso');
  const tab = params.get('aba') as DetailTab | null;
  const expanded = !!id && params.get('expandido') === '1';
  const open = useCallback((caseId: string, t?: DetailTab) => {
    if (!params.get('caso')) opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const p = new URLSearchParams(params);
    p.set('caso', caseId);
    if (t) p.set('aba', t); else p.delete('aba');
    setParams(p);
  }, [params, setParams]);
  const setTab = useCallback((t: DetailTab) => {
    const p = new URLSearchParams(params); p.set('aba', t); setParams(p, { replace: true });
  }, [params, setParams]);
  const setExpanded = useCallback((on: boolean) => {
    const p = new URLSearchParams(params); if (on) p.set('expandido', '1'); else p.delete('expandido'); setParams(p, { replace: true });
  }, [params, setParams]);
  const close = useCallback(() => {
    const p = new URLSearchParams(params); p.delete('caso'); p.delete('aba'); p.delete('expandido'); setParams(p);
    const back = opener; opener = null;
    requestAnimationFrame(() => { if (back?.isConnected) back.focus({ preventScroll: false }); });
  }, [params, setParams]);
  return { id, tab, expanded, open, setTab, setExpanded, close };
}

// A case title that opens the details: the one control of a row or card, its hit area covering the container.
export const hitArea = 'text-left font-medium after:absolute after:inset-0 hover:underline focus-visible:outline-none focus-visible:after:rounded-[inherit] focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50';

// Escopo: qual conjunto de casos ela acompanha (faixa de filtros no topo do workspace, compartilhada pelas três
// visualizações). A visualização (Inbox, Timeline, Kanban) é como ela vê esse conjunto. É só um filtro sobre o mesmo
// modelo, guardado no endereço (?escopo=), nunca uma página à parte: trocar de visualização leva o escopo junto.
export type ScopeId = 'todos' | 'precisa' | 'aurelia' | 'aguardando' | 'concluidos';
export const SCOPES: { id: ScopeId; label: string; icon: typeof CircleDot; state: CaseState | null; tone: string }[] = [
  // Precisa de você primeiro (Léo, 20/12): é o escopo em que a Inbox abre.
  { id: 'precisa', label: 'Precisa de você', icon: CircleDot, state: 'needs-you', tone: 'text-warning' },
  { id: 'todos', label: 'Todos', icon: Layers, state: null, tone: 'text-muted-foreground' },
  { id: 'aurelia', label: 'Com a Aurelia', icon: AureliaMark, state: 'with-aurelia', tone: 'text-ai' },
  { id: 'aguardando', label: 'Aguardando', icon: Hourglass, state: 'waiting', tone: 'text-muted-foreground' },
  { id: 'concluidos', label: 'Concluídos', icon: CheckCircle2, state: 'done', tone: 'text-success' },
];
// A Inbox abre em Precisa de você (Léo, 20/12): o que pede a pessoa primeiro, Todos a um clique. Timeline e Kanban
// continuam abrindo em Todos. Por isso o escopo vai sempre explícito no endereço, Todos inclusive.
const INBOX_PATH = '/aurelia';
export const defaultScope = (pathname: string): ScopeId => (pathname.replace(/\/$/, '') === INBOX_PATH ? 'precisa' : 'todos');
export const scopeHref = (path: string, id: ScopeId) => (id === defaultScope(path) ? path : `${path}?escopo=${id}`);
export function useScope() {
  const [params] = useSearchParams();
  const { pathname } = useLocation();
  const fallback = defaultScope(pathname);
  const scope = SCOPES.find((x) => x.id === params.get('escopo')) ?? SCOPES.find((x) => x.id === fallback)!;
  const inScope = useCallback((c: LiveCase) => !scope.state || c.state === scope.state, [scope]);
  return { scope, inScope };
}

// Status = a situação operacional, em ícone + palavra, com a cor do estado (DESIGN.md §2). Não diz quem conduz:
// isso é o Responsável, numa coluna própria. Os textos são os do modelo (c.status), nunca deduzidos do responsável.
// In a list (short), waiting reads only "Aguardando", the scope's own word (Léo, 10/12): on whom it waits (guest,
// supplier, an internal team) is in the case header; the full text stays for screen readers.
export function StatusLabel({ c, short }: { c: LiveCase; short?: boolean }) {
  // Same soft chip as the case header and the Kanban (Léo, 11/12): one look for the state wherever it appears.
  const brief = short && c.state === 'waiting' && c.queuedLeft === null;
  const queued = c.queuedLeft !== null;
  const Icon = queued ? Hourglass : STATE_ICON[c.state];
  const variant = c.state === 'needs-you' ? 'warning' : c.state === 'with-aurelia' ? 'ai' : c.state === 'done' ? 'success' : 'outline';
  return <Badge variant={variant} className={cn('max-w-full', c.state === 'waiting' && 'font-normal text-muted-foreground')} data-status={c.state}><Icon aria-hidden />{brief ? <span title={c.status}>Aguardando<span className="sr-only">: {c.status}</span></span> : <span className="truncate">{c.status}</span>}</Badge>;
}

// Responsável = quem conduz o caso agora (a concierge ou a Aurelia), com avatar.
export function OwnerLabel({ c }: { c: LiveCase }) {
  return (
    <span className={cn('flex items-center gap-1.5', c.owner === 'aurelia' && 'text-ai')} data-owner={c.owner}>
      {c.owner === 'sofia' ? <SofiaAvatar size="xs" /> : <AureliaAvatar size="xs" />}{c.owner === 'sofia' ? 'Você' : 'Aurelia'}
    </span>
  );
}
