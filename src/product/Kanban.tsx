// Kanban: the same cases by operational state. Columns are the states of the model, nothing added to fill a board.
// There is no drag and drop: a state changes only when something happens in the case (Sofia sends, a supplier
// answers, a guest replies). Moving a card by hand would mean confirming a service or skipping an authorisation.
import { useEffect, useRef, useState } from 'react';
import { Info, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';
import { guestById } from '../data/scenario';
import type { CaseState } from '../data/cases';
import { STATES, STATE_LABEL, useCases, type LiveCase } from './model';
import { Due, Owner, STATE_ICON, StateBadge, hitArea, useCaseSheet, useScope } from './caseui';

const HINT: Record<CaseState, string> = {
  'needs-you': 'Decisão, autorização ou envio seu',
  'with-aurelia': 'A Aurelia tem o próximo passo',
  waiting: 'Hóspede, fornecedor ou equipe',
  done: 'Fechados, sem nada pendente',
};
const TONE: Record<CaseState, string> = {
  'needs-you': 'text-warning', 'with-aurelia': 'text-ai', waiting: 'text-muted-foreground', done: 'text-success',
};

export function Kanban() {
  const { inState, s: { unread } } = useCases();
  const { scope } = useScope();
  // Num escopo, só a coluna dele, com os cartões em grade: nenhuma coluna vazia por obrigação.
  const cols = scope.state ? [scope.state] : STATES;
  const single = cols.length === 1;
  const { id: openId, open } = useCaseSheet();
  // When a case changes column because something happened (she sent, a reply arrived), its card arrives with a
  // short fade and a tint, so the change is seen where it lands. Never on first render, never as decoration.
  const { all } = useCases();
  const seen = useRef<Map<string, CaseState> | null>(null);
  const [moved, setMoved] = useState<Set<string>>(new Set());
  const sig = all.map((c) => `${c.id}:${c.state}`).join('|');
  useEffect(() => {
    const prev = seen.current;
    seen.current = new Map(all.map((c) => [c.id, c.state]));
    if (!prev) return;
    const ids = all.filter((c) => prev.has(c.id) && prev.get(c.id) !== c.state).map((c) => c.id);
    if (!ids.length) return;
    setMoved(new Set(ids));
    const t = window.setTimeout(() => setMoved(new Set()), 1800);
    return () => window.clearTimeout(t);
  }, [sig]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 px-6 pb-6">
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Info className="size-3.5" aria-hidden />{single && <>{HINT[cols[0]]} · </>}Sem arrastar: o estado muda com o que acontece no caso</p>
      {/* Wide enough, four columns side by side; narrower (the case open next to it), the board scrolls on its own. */}
      <div className="min-h-0 flex-1 overflow-x-auto">
        <div className={cn('grid min-h-full gap-3', single ? 'grid-cols-[repeat(auto-fill,minmax(200px,1fr))] content-start' : 'min-w-[680px] grid-cols-4')} role="list" aria-label="Casos por estado">
          {cols.map((st) => {
            const list = inState(st);
            const Icon = STATE_ICON[st];
            return (
              // Num escopo, o título da página já diz o estado: sem moldura de coluna nem cabeçalho repetido.
              <section key={st} role="listitem" aria-labelledby={`col-${st}`} className={cn('flex min-h-0 min-w-0 flex-col', single ? 'contents' : 'rounded-lg bg-muted p-2.5')}>
                <header className={cn('grid gap-0.5 px-0.5 pb-1', single && 'sr-only')}>
                  <h2 id={`col-${st}`} className="flex items-center gap-1.5 text-xs font-semibold">
                    <Icon className={cn('size-3.5 shrink-0', TONE[st])} aria-hidden />
                    <span className="min-w-0 flex-1 truncate" title={STATE_LABEL[st]}>{SHORT[st]}</span>
                    <span className="tabular-nums font-normal text-muted-foreground">{list.length}</span>
                  </h2>
                  <p className="text-xs text-muted-foreground">{HINT[st]}</p>
                </header>
                <ul className={cn('grid min-h-0 content-start gap-2', single ? 'contents' : 'mt-1')}>
                  {list.length === 0 && <li className="rounded-md border border-dashed px-3 py-6 text-center text-xs text-muted-foreground">Nenhum caso</li>}
                  {list.map((c) => <Card key={`${c.id}-${c.state}`} c={c} moved={moved.has(c.id)} unread={unread.includes(c.id)} selected={openId === c.id} onOpen={() => open(c.id)} />)}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const SHORT: Record<CaseState, string> = { 'needs-you': 'Precisa de você', 'with-aurelia': 'Com a Aurelia', waiting: 'Aguardando', done: 'Concluídos' };

// A closed card: type, title, guest and room, who holds it, and the deadline or the dependency that matters.
function Card({ c, selected, moved, unread, onOpen }: { c: LiveCase; selected: boolean; moved: boolean; unread: boolean; onOpen: () => void }) {
  const g = guestById(c.guestId);
  const compact = c.state === 'done';
  const special = c.queuedLeft !== null || (c.state === 'needs-you' && c.status !== 'Precisa de você');
  // The column already says the state: the card keeps only the nominal dependency (and a pause, which the column
  // does not say). Who holds it stays in the owner line below.
  const note = c.state === 'waiting' && c.waitingOn ? `${c.dependency?.label ?? c.waitingOn}${c.paused ? ' · Aurelia pausada' : ''}` : c.state === 'with-aurelia' ? c.nextStep : null;
  return (
    <li className={cn('relative grid min-w-0 gap-1 rounded-md border bg-card p-2.75 shadow-xs transition-[border-color,box-shadow] hover:border-foreground/25',
      selected && 'border-foreground/40 ring-[3px] ring-ring/20',
      moved && 'animate-in fade-in-0 slide-in-from-top-2 duration-500 border-ai-border ring-[3px] ring-ai/15 motion-reduce:animate-none')}>
      {c.safety && c.state !== 'done'
        ? <span className="flex items-center gap-1 text-xs font-medium text-destructive"><ShieldAlert className="size-3.5" aria-hidden />Segurança</span>
        : <span className="text-xs text-muted-foreground">{c.kind}</span>}
      {/* Unread (11/12): the same dot as the Inbox; the card title is already bold. */}
      <span className="flex items-start gap-1.5">
        {unread && <span aria-hidden data-unread-dot className={cn('mt-1.5 size-2 shrink-0 rounded-full', c.safety && c.state !== 'done' ? 'bg-destructive' : 'bg-primary')} />}
        <button type="button" onClick={onOpen} className={cn(hitArea, 'text-sm leading-snug font-semibold')} aria-label={`Abrir: ${g.name}, ${c.title}${unread ? ', novo' : ''}`}>{c.title}</button>
      </span>
      <span className="truncate text-xs text-muted-foreground">{g.name.replace('Família ', '')}{g.room ? ` · ${g.room}` : ''}</span>
      {special && <span className="mt-0.5"><StateBadge c={c} /></span>}
      {!compact && (
        <span className="mt-1.5 grid gap-1 border-t pt-2 text-xs">
          <span className="flex min-w-0 items-center justify-between gap-2">
            <Owner c={c} label />
            {c.state === 'needs-you' && c.actBy && <span className="shrink-0"><Due c={c} /></span>}
          </span>
          {note && <span className="min-w-0 text-pretty text-muted-foreground">{note}</span>}
        </span>
      )}
    </li>
  );
}
