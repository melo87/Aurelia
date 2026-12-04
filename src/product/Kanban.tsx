// Kanban: the same cases by operational state. Columns are the states of the model, nothing added to fill a board.
// There is no drag and drop: a state changes only when something happens in the case (Sofia sends, a supplier
// answers, a guest replies). Moving a card by hand would mean confirming a service or skipping an authorisation.
import { Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { guestById } from '../data/scenario';
import type { CaseState } from '../data/cases';
import { STATES, STATE_LABEL, useCases, type LiveCase } from './model';
import { Due, KindBadge, Owner, STATE_ICON, StateBadge, hitArea, useCaseSheet } from './caseui';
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
  const { id: openId, open } = useCaseSheet();
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 px-8 pb-6">
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Info className="size-3.5" aria-hidden />Sem arrastar: o estado muda com o que acontece no caso.</p>
      <div className="grid min-h-0 flex-1 grid-cols-4 gap-4" role="list" aria-label="Casos por estado">
        {STATES.map((st) => {
          const list = inState(st);
          const Icon = STATE_ICON[st];
          return (
            <section key={st} role="listitem" aria-labelledby={`col-${st}`} className="flex min-h-0 min-w-0 flex-col rounded-xl border bg-muted/30">
              <header className="grid gap-0.5 border-b px-3 py-2.5">
                <h2 id={`col-${st}`} className="flex items-center gap-2 text-sm font-semibold">
                  <Icon className={cn('size-4', TONE[st])} aria-hidden />{STATE_LABEL[st]}
                  <span className="tabular ml-auto rounded-md bg-background px-1.5 text-xs font-medium text-muted-foreground">{list.length}</span>
                </h2>
                <p className="text-xs text-muted-foreground">{HINT[st]}</p>
              </header>
              <ul className="grid min-h-0 flex-1 grid-cols-1 content-start gap-2 overflow-y-auto p-2">
                {list.length === 0 && <li className="px-2 py-6 text-center text-xs text-muted-foreground">Nenhum caso</li>}
                {list.map((c) => <Card key={c.id} c={c} selected={openId === c.id} onOpen={() => open(c.id)} />)}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function Card({ c, selected, onOpen }: { c: LiveCase; selected: boolean; onOpen: () => void }) {
  const g = guestById(c.guestId);
  const compact = c.state === 'done';
  const special = c.queuedLeft !== null || (c.state === 'needs-you' && c.status !== 'Precisa de você');
  const note = c.state === 'waiting' && c.waitingOn ? `Aguarda ${c.waitingOn}${c.owner === 'sofia' ? ' · com você' : ''}` : c.state === 'with-aurelia' ? c.nextStep : null;
  return (
    <li className={cn('relative grid min-w-0 gap-2 rounded-lg border bg-card p-3 shadow-xs transition-colors hover:border-foreground/25',
      selected && 'border-ring ring-[3px] ring-ring/20', c.safety && c.state !== 'done' && 'border-l-[3px] border-l-destructive')}>
      {!compact && <span className="flex flex-wrap items-center gap-1.5"><KindBadge c={c} />{special && <StateBadge c={c} />}</span>}
      <button type="button" onClick={onOpen} className={cn(hitArea, 'text-sm leading-snug')} aria-label={`Abrir: ${g.name}, ${c.title}`}>{c.title}</button>
      <span className="flex min-w-0 items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="flex min-w-0 items-center gap-1.5"><GuestAvatar name={g.name} size="sm" /><span className="truncate">{g.name.replace('Família ', '')}{g.room ? ` · ${g.room}` : ''}</span></span>
        {!compact && <Owner c={c} />}
      </span>
      {!compact && (
        <span className="flex min-w-0 items-end justify-between gap-2 border-t pt-2 text-xs">
          <span className="min-w-0 truncate text-muted-foreground">{note}</span>
          <span className="shrink-0"><Due c={c} /></span>
        </span>
      )}
    </li>
  );
}
