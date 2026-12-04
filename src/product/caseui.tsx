// The vocabulary every view uses to show a case: state, nature, owner, deadline, guest. One component per idea,
// so a case reads the same in a table row, a card, a timeline marker, a search result and the details panel.
import { useCallback } from 'react';
import { useSearchParams } from 'react-router';
import { CheckCircle2, CircleDot, Clock, Hourglass, ShieldAlert, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { guestById } from '../data/scenario';
import type { CaseState } from '../data/cases';
import { AureliaAvatar, GuestAvatar, SofiaAvatar, dayTime, hhmm, isUrgent, placeOf, relDue } from './shared';
import type { LiveCase } from './model';

export const STATE_ICON: Record<CaseState, typeof CircleDot> = {
  'needs-you': CircleDot, 'with-aurelia': Sparkles, waiting: Hourglass, done: CheckCircle2,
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
    ? <Badge variant="destructive"><ShieldAlert />Segurança</Badge>
    : <Badge variant="outline" className="font-normal">{c.kind}</Badge>;
}

// In dense lists the nature is a plain property; only safety, which changes the order, gets a badge.
export function KindLabel({ c }: { c: LiveCase }) {
  return c.safety ? <KindBadge c={c} /> : <span className="text-sm text-muted-foreground">{c.kind}</span>;
}

export function Owner({ c, label }: { c: LiveCase; label?: boolean }) {
  const who = c.owner === 'sofia' ? 'Você' : 'Aurelia';
  return (
    <span className="flex items-center gap-1.5 text-sm" title={`Responsável: ${who}`}>
      {c.owner === 'sofia' ? <SofiaAvatar size="sm" /> : <AureliaAvatar size="sm" />}
      {label && <span>{who}</span>}
      {!label && <span className="sr-only">Responsável: {who}</span>}
    </span>
  );
}

// The deadline to act, never confused with the date of the experience.
export function Due({ c, align = 'end' }: { c: LiveCase; align?: 'start' | 'end' }) {
  const box = cn('grid leading-tight', align === 'end' ? 'justify-items-end text-right' : 'justify-items-start');
  if (c.state === 'needs-you' && c.actBy) {
    const urgent = isUrgent(c.actBy);
    const today = c.actBy.slice(0, 10) === '2027-06-08';
    return (
      <span className={box}>
        <span className="tabular font-medium">{today ? hhmm(c.actBy) : dayTime(c.actBy)}</span>
        <span className={cn('flex items-center gap-1 text-xs', urgent ? 'font-medium text-warning' : 'text-muted-foreground')}>
          {urgent && <Clock className="size-3" aria-hidden />}{urgent && <span className="sr-only">Urgente: </span>}{relDue(c.actBy)}
        </span>
      </span>
    );
  }
  if (c.experience) return <span className={box}><span className="tabular text-muted-foreground">{dayTime(c.experience.at)}</span><span className="text-xs text-muted-foreground">experiência</span></span>;
  return <span className="text-xs text-muted-foreground">sem data</span>;
}

export function GuestLine({ guestId, size = 'md', room = true }: { guestId: string; size?: 'sm' | 'md'; room?: boolean }) {
  const g = guestById(guestId);
  return (
    <span className="flex min-w-0 items-center gap-2">
      <GuestAvatar name={g.name} size={size} />
      <span className="grid min-w-0 leading-tight">
        <span className="truncate text-sm text-foreground">{g.name}</span>
        {room && <span className="flex items-center gap-1.5 text-xs text-muted-foreground">{placeOf(guestId)}{g.vip && <Badge variant="outline" className="py-0">VIP</Badge>}</span>}
      </span>
    </span>
  );
}

// The details panel lives in the address (?caso=…&aba=…), over whatever view she is in. Closing it leaves her
// exactly where she was; Back closes it too.
export type DetailTab = 'contexto' | 'atividades' | 'intervencao' | 'comunicacao';
export function useCaseSheet() {
  const [params, setParams] = useSearchParams();
  const id = params.get('caso');
  const tab = params.get('aba') as DetailTab | null;
  const open = useCallback((caseId: string, t?: DetailTab) => {
    const p = new URLSearchParams(params);
    p.set('caso', caseId);
    if (t) p.set('aba', t); else p.delete('aba');
    setParams(p);
  }, [params, setParams]);
  const setTab = useCallback((t: DetailTab) => {
    const p = new URLSearchParams(params); p.set('aba', t); setParams(p, { replace: true });
  }, [params, setParams]);
  const close = useCallback(() => {
    const p = new URLSearchParams(params); p.delete('caso'); p.delete('aba'); setParams(p);
  }, [params, setParams]);
  return { id, tab, open, setTab, close };
}

// A case title that opens the details: the one control of a row or card, its hit area covering the container.
export const hitArea = 'text-left font-medium after:absolute after:inset-0 hover:underline focus-visible:outline-none focus-visible:after:rounded-[inherit] focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50';
