// Tabela operacional refinada: a Inbox real (mesmos casos, mesma ordem, mesmas regras), na linguagem nativa do
// shadcn Data Table: uma tabela contínua, com o status em cada linha, sem grupos. Também serve de recorte para a
// demonstração de risco × urgência (seção 5).
import { useState, type ReactNode } from 'react';
import { CheckCircle2, CircleDot, Clock, Hourglass, ShieldAlert } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { cases, type CaseRecord } from '../../data/cases';
import { guestById, minutesLeft } from '../../data/scenario';
import { AureliaAvatar, SofiaAvatar, dayTime, hhmm, isUrgent, placeOf, relDue } from '../../product/shared';
import { AureliaMark } from '@/components/aurelia-mark';

const isTodayCase = (c: CaseRecord) => !!c.safety || c.actBy?.slice(0, 10) === '2027-06-08';
const rank = (a: CaseRecord, b: CaseRecord) =>
  Number(!a.safety) - Number(!b.safety) || minutesLeft(a.actBy!) - minutesLeft(b.actBy!);

const mine = cases.filter((c) => c.base === 'needs-you').sort(rank);
export const TODAY = mine.filter(isTodayCase);
const WEEK = mine.filter((c) => !isTodayCase(c));
const OTHERS = cases.filter((c) => c.base === 'waiting' || c.base === 'with-aurelia');
const DONE = cases.filter((c) => c.base === 'done');

// What the spotlight demo can point at, cell by cell.
export type Spot = { row: string; cell: 'kind' | 'due' }[];

export function CasesDemo() {
  const [selected, setSelected] = useState<string | null>('hartley');
  return (
    <CasesTable>
      {[...TODAY, ...WEEK, ...OTHERS, ...DONE.slice(0, 5)].map((c) => <CaseRow key={c.id} c={c} selected={selected === c.id} onOpen={() => setSelected(c.id)} />)}
    </CasesTable>
  );
}

export function CasesTable({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('overflow-hidden rounded-lg border bg-card', className)}>
      <Table aria-label="Casos por prioridade" className="table-fixed">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-[30%] pl-4 text-muted-foreground">Caso</TableHead>
            <TableHead className="w-[22%] text-muted-foreground">Hóspede</TableHead>
            <TableHead className="w-[20%] text-muted-foreground">Status</TableHead>
            <TableHead className="w-[14%] text-muted-foreground">Responsável</TableHead>
            <TableHead className="w-[14%] pr-4 text-right text-muted-foreground">Agir até</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>{children}</TableBody>
      </Table>
    </div>
  );
}

const STATUS = {
  'needs-you': [CircleDot, 'Precisa de você', 'text-warning'],
  'with-aurelia': [AureliaMark, 'Em andamento', 'text-ai'],
  waiting: [Hourglass, 'Aguardando', 'text-muted-foreground'],
  done: [CheckCircle2, 'Concluído', 'text-success'],
} as const;

export function CaseRow({ c, muted, selected, onOpen, spot, notes }: {
  c: CaseRecord; muted?: boolean; selected?: boolean; onOpen?: () => void;
  spot?: Spot; notes?: { kind?: ReactNode; due?: ReactNode };
}) {
  const g = guestById(c.guestId);
  const on = !!spot && spot.length > 0;
  const dim = on && !spot!.some((s) => s.row === c.id);
  const focus = (cell: 'kind' | 'due') => on && spot!.some((s) => s.row === c.id && s.cell === cell);
  const inRow = on && !dim;
  return (
    <TableRow data-state={selected ? 'selected' : undefined} className={cn('group/row relative', onOpen && 'cursor-pointer')} onClick={onOpen}>
      <TableCell className="relative overflow-visible py-3 pl-4 align-top whitespace-normal">
        <span className="grid gap-0.5">
          <span className="explain-dim" data-dim={dim || (inRow && !focus('kind')) || undefined}>
            {onOpen
              ? <button type="button" className={cn('text-left font-medium outline-none focus-visible:underline', muted && 'text-foreground/70')} onClick={(e) => { e.stopPropagation(); onOpen(); }}>{c.title}</button>
              : <span className="font-medium">{c.title}</span>}
          </span>
          <span className="explain-dim inline-flex" data-dim={dim || (inRow && !focus('kind')) || undefined}>
            <span className="explain-focus -mx-1 inline-flex rounded-md px-1 text-xs" data-focus={focus('kind') || undefined}>
              {c.safety
                ? <span className="flex items-center gap-1 font-medium text-destructive"><ShieldAlert className="size-3.5" aria-hidden />Segurança</span>
                : <span className="text-muted-foreground">{c.kind}</span>}
            </span>
          </span>
        </span>
        {notes?.kind}
      </TableCell>
      <TableCell className="explain-dim py-3 align-top whitespace-normal" data-dim={dim || undefined}>
        <span className="grid gap-0.5 leading-tight">
          <span>{g.name}</span>
          <span className="text-xs text-muted-foreground">{placeOf(c.guestId)}{g.vip && ' · VIP'}</span>
        </span>
      </TableCell>
      <TableCell className="explain-dim py-3 align-top" data-dim={dim || undefined}>
        <Status c={c} />
      </TableCell>
      <TableCell className="explain-dim py-3 align-top" data-dim={dim || undefined}>
        <span className={cn('flex items-center gap-1.5', c.base !== 'needs-you' && 'text-ai')}>
          {c.base === 'needs-you' ? <><SofiaAvatar size="xs" />Você</> : <><AureliaAvatar size="xs" />Aurelia</>}
        </span>
      </TableCell>
      <TableCell className="relative overflow-visible py-3 pr-4 text-right align-top">
        <span className="explain-dim inline-flex" data-dim={dim || (inRow && !focus('due')) || undefined}>
          <span className="explain-focus inline-flex rounded-md px-1 -mx-1" data-focus={focus('due') || undefined}>
            <Due c={c} />
          </span>
        </span>
        {notes?.due}
      </TableCell>
    </TableRow>
  );
}

function Status({ c }: { c: CaseRecord }) {
  const [Icon, label, tone] = STATUS[c.base];
  return <span className={cn('flex items-center gap-1.5', tone)}><Icon className="size-3.5 shrink-0" aria-hidden />{c.base === 'waiting' ? `Aguardando ${c.waitingOn}` : label}</span>;
}

function Due({ c }: { c: CaseRecord }) {
  if (c.base === 'needs-you' && c.actBy) {
    const urgent = isUrgent(c.actBy);
    const today = c.actBy.slice(0, 10) === '2027-06-08';
    return (
      <span className="grid justify-items-end leading-tight">
        <span className="tabular-nums font-medium">{today ? hhmm(c.actBy) : dayTime(c.actBy)}</span>
        <span className={cn('tabular-nums flex items-center gap-1 text-xs', urgent ? 'font-medium text-warning' : 'text-muted-foreground')}>
          {urgent && <Clock className="size-3" aria-hidden />}{urgent && <span className="sr-only">Urgente: </span>}{relDue(c.actBy)}
        </span>
      </span>
    );
  }
  // Nada para ela agir: a coluna fica vazia em vez de trocar de significado (a data da experiência mora na Timeline).
  return <span className="text-muted-foreground/60" title="Nenhuma ação sua">—<span className="sr-only">Nenhuma ação sua</span></span>;
}
