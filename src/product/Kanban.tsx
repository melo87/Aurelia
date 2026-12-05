// Kanban: the same cases by operational state. Columns are the states of the model, nothing added to fill a board.
// There is no drag and drop: a state changes only when something happens in the case (Sofia sends, a supplier
// answers, a guest replies). Moving a card by hand would mean confirming a service or skipping an authorisation.
import { useEffect, useRef, useState } from 'react';
import { Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { guestById } from '../data/scenario';
import type { CaseState } from '../data/cases';
import { STATES, STATE_LABEL, useCases, type LiveCase } from './model';
import { Due, KindBadge, Owner, STATE_ICON, StateBadge, hitArea, useCaseSheet, useScope } from './caseui';
import { GuestAvatar } from './shared';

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
  const { inState } = useCases();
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
    <div className="flex min-h-0 flex-1 flex-col gap-3 px-8 pb-6">
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Info className="size-3.5" aria-hidden />{single && <>{HINT[cols[0]]} · </>}Sem arrastar: o estado muda com o que acontece no caso</p>
      <div className={cn('grid min-h-0 flex-1 gap-4', single ? 'grid-cols-1' : 'grid-cols-4')} role="list" aria-label="Casos por estado">
        {cols.map((st) => {
          const list = inState(st);
          const Icon = STATE_ICON[st];
          return (
            // Num escopo, o título da página já diz o estado: sem moldura de coluna nem cabeçalho repetido.
            <section key={st} role="listitem" aria-labelledby={`col-${st}`} className={cn('flex min-h-0 min-w-0 flex-col', !single && 'rounded-xl bg-muted/50')}>
              <header className={cn('grid gap-0.5 px-3 pt-3 pb-2', single && 'sr-only')}>
                <h2 id={`col-${st}`} className="flex items-start gap-2 text-sm leading-5 font-semibold">
                  <Icon className={cn('mt-0.5 size-4 shrink-0', TONE[st])} aria-hidden />
                  <span>{STATE_LABEL[st]} <span className="tabular-nums ml-1 font-normal text-muted-foreground">{list.length}</span></span>
                </h2>
                <p className="text-xs text-muted-foreground">{HINT[st]}</p>
              </header>
              <ul className={cn('grid min-h-0 flex-1 content-start gap-2 overflow-y-auto px-2 pb-2', single ? 'grid-cols-3 gap-3 px-0' : 'grid-cols-1')}>
                {list.length === 0 && <li className="rounded-lg border border-dashed px-3 py-6 text-center text-xs text-muted-foreground">Nenhum caso</li>}
                {list.map((c) => <Card key={`${c.id}-${c.state}`} c={c} moved={moved.has(c.id)} selected={openId === c.id} onOpen={() => open(c.id)} />)}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function Card({ c, selected, moved, onOpen }: { c: LiveCase; selected: boolean; moved: boolean; onOpen: () => void }) {
  const g = guestById(c.guestId);
  const compact = c.state === 'done';
  const special = c.queuedLeft !== null || (c.state === 'needs-you' && c.status !== 'Precisa de você');
  const note = c.state === 'waiting' && c.waitingOn ? `Aguarda ${c.waitingOn}${c.owner === 'sofia' ? ' · com você' : ''}${c.paused ? ' · Aurelia pausada' : ''}` : c.state === 'with-aurelia' ? c.nextStep : null;
  return (
    <li className={cn('relative grid min-w-0 gap-2 rounded-lg border bg-card p-3 shadow-xs transition-[border-color,box-shadow] hover:border-foreground/20 hover:shadow-sm',
      selected && 'border-ring ring-[3px] ring-ring/20',
      moved && 'animate-in fade-in-0 slide-in-from-top-2 duration-500 border-ai/40 ring-[3px] ring-ai/15 motion-reduce:animate-none')}>
      {!compact && (c.safety || special) && <span className="flex flex-wrap items-center gap-1.5">{c.safety && <KindBadge c={c} />}{special && <StateBadge c={c} />}</span>}
      {!compact && !c.safety && <span className="text-xs text-muted-foreground">{c.kind}</span>}
      <button type="button" onClick={onOpen} className={cn(hitArea, 'text-sm leading-snug')} aria-label={`Abrir: ${g.name}, ${c.title}`}>{c.title}</button>
      <span className="flex min-w-0 items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="flex min-w-0 items-center gap-1.5"><GuestAvatar name={g.name} size="sm" /><span className="truncate">{g.name.replace('Família ', '')}{g.room ? ` · ${g.room}` : ''}</span></span>
        {!compact && <Owner c={c} />}
      </span>
      {/* Rodapé: o próximo passo de quem está com o caso, ou o prazo dela. Nunca a data da experiência no lugar do prazo. */}
      {!compact && (note || (c.state === 'needs-you' && c.actBy)) && (
        <span className="flex min-w-0 items-end justify-between gap-2 border-t pt-2 text-xs">
          {note && <span className="min-w-0 text-pretty text-muted-foreground">{note}</span>}
          {c.state === 'needs-you' && c.actBy && <span className="ml-auto shrink-0"><Due c={c} /></span>}
        </span>
      )}
    </li>
  );
}
