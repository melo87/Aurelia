// Tabela operacional refinada: a Inbox real (mesmos casos, mesma ordem, mesmas regras), na linguagem nativa do
// shadcn Data Table. Também serve de recorte para a demonstração de risco × urgência (seção 5).
import { useState, type ReactNode } from 'react';
import { ChevronRight, Clock, ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { cases, type CaseRecord } from '../../data/cases';
import { guestById, minutesLeft } from '../../data/scenario';
import { AureliaAvatar, GuestAvatar, SofiaAvatar, dayTime, hhmm, isUrgent, placeOf, relDue } from '../../product/shared';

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

export function LabTable() {
  const [selected, setSelected] = useState<string | null>('hartley');
  const [showDone, setShowDone] = useState(false);
  const rows = (list: CaseRecord[], muted?: boolean) =>
    list.map((c) => <CaseRow key={c.id} c={c} muted={muted} selected={selected === c.id} onOpen={() => setSelected(c.id)} />);
  return (
    <CasesTable>
      <Group label="Precisa de você hoje" count={TODAY.length} hint="Segurança primeiro, depois o prazo mais curto" />
      {rows(TODAY)}
      <Group label="Precisa de você esta semana" count={WEEK.length} hint="Agir entre qua e sex" />
      {rows(WEEK)}
      <Group label="Com a Aurelia ou aguardando alguém" count={OTHERS.length} hint="Volta para você se precisar" />
      {rows(OTHERS, true)}
      <Group label="Concluídos" count={DONE.length} hint="Pela Aurelia, esta noite" toggle={{ open: showDone, onToggle: () => setShowDone((v) => !v) }} />
      {showDone && rows(DONE.slice(0, 5), true)}
    </CasesTable>
  );
}

export function CasesTable({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('overflow-hidden rounded-lg border bg-card', className)}>
      <Table aria-label="Casos por prioridade" className="table-fixed">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-[38%] pl-4 text-muted-foreground">Caso</TableHead>
            <TableHead className="w-[22%] text-muted-foreground">Hóspede</TableHead>
            <TableHead className="w-[15%] text-muted-foreground">Tipo</TableHead>
            <TableHead className="w-[12%] text-muted-foreground">Responsável</TableHead>
            <TableHead className="w-[13%] pr-4 text-right text-muted-foreground">Agir até</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>{children}</TableBody>
      </Table>
    </div>
  );
}

export function Group({ label, count, hint, toggle, dim }: { label: string; count: number; hint: string; toggle?: { open: boolean; onToggle: () => void }; dim?: boolean }) {
  const content = (
    <span className="flex items-center gap-2">
      {toggle && <ChevronRight className={cn('size-3.5 text-muted-foreground transition-transform duration-200', toggle.open && 'rotate-90')} aria-hidden />}
      <span className="text-xs font-medium text-foreground">{label}</span>
      <Badge variant="secondary" className="tabular h-5 min-w-5 rounded-full px-1.5">{count}</Badge>
      <span className="text-xs text-muted-foreground">{hint}</span>
    </span>
  );
  return (
    <TableRow className="lab-dim bg-muted/50 hover:bg-muted/50" data-dim={dim || undefined}>
      <TableCell colSpan={5} className="h-9 py-0 pl-4">
        {toggle
          ? <button type="button" onClick={toggle.onToggle} aria-expanded={toggle.open} className="rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">{content}</button>
          : content}
      </TableCell>
    </TableRow>
  );
}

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
      <TableCell className="lab-dim py-3 pl-4 whitespace-normal" data-dim={dim || undefined}>
        <span className="grid gap-0.5">
          {onOpen
            ? <button type="button" className={cn('truncate text-left font-medium outline-none focus-visible:underline', muted && 'text-foreground/70')} onClick={(e) => { e.stopPropagation(); onOpen(); }}>{c.title}</button>
            : <span className="truncate font-medium">{c.title}</span>}
          <span className="truncate text-muted-foreground">{c.summary}</span>
        </span>
      </TableCell>
      <TableCell className="lab-dim" data-dim={dim || undefined}>
        <span className="flex min-w-0 items-center gap-2.5">
          <GuestAvatar name={g.name} size="lg" />
          <span className="grid min-w-0 leading-tight">
            <span className="truncate">{g.name}</span>
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">{placeOf(c.guestId)}{g.vip && <><span aria-hidden>·</span>VIP</>}</span>
          </span>
        </span>
      </TableCell>
      <TableCell className="relative overflow-visible" >
        <span className="lab-dim inline-flex" data-dim={dim || (inRow && !focus('kind')) || undefined}>
          <span className="lab-focus inline-flex rounded-full" data-focus={focus('kind') || undefined}>
            {c.safety
              ? <Badge variant="destructive" className="border-destructive/20 bg-destructive/10 text-destructive"><ShieldAlert />Segurança</Badge>
              : <span className={cn('text-muted-foreground', muted && 'text-muted-foreground/80')}>{c.kind}</span>}
          </span>
        </span>
        {notes?.kind}
      </TableCell>
      <TableCell className="lab-dim" data-dim={dim || undefined}>
        <span className="flex items-center gap-2 text-muted-foreground">
          {c.base === 'needs-you' ? <><SofiaAvatar size="md" />Você</> : <><AureliaAvatar size="md" />Aurelia</>}
        </span>
      </TableCell>
      <TableCell className="relative overflow-visible pr-4 text-right">
        <span className="lab-dim inline-flex" data-dim={dim || (inRow && !focus('due')) || undefined}>
          <span className="lab-focus inline-flex rounded-md px-1 -mx-1" data-focus={focus('due') || undefined}>
            <Due c={c} />
          </span>
        </span>
        {notes?.due}
      </TableCell>
    </TableRow>
  );
}

function Due({ c }: { c: CaseRecord }) {
  if (c.base === 'needs-you' && c.actBy) {
    const urgent = isUrgent(c.actBy);
    const today = c.actBy.slice(0, 10) === '2027-06-08';
    return (
      <span className="grid justify-items-end leading-tight">
        <span className="tabular font-medium">{today ? hhmm(c.actBy) : dayTime(c.actBy)}</span>
        <span className={cn('tabular flex items-center gap-1 text-xs', urgent ? 'font-medium text-warning' : 'text-muted-foreground')}>
          {urgent && <Clock className="size-3" aria-hidden />}{urgent && <span className="sr-only">Urgente: </span>}{relDue(c.actBy)}
        </span>
      </span>
    );
  }
  // Nada para ela agir: a coluna fica vazia em vez de trocar de significado (a data da experiência mora na Timeline).
  return <span className="text-muted-foreground/60" title="Nenhuma ação sua">—<span className="sr-only">Nenhuma ação sua</span></span>;
}
