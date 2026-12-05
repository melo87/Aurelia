// Inbox: the cases by priority, risk, deadline and need of intervention. The default view for the day.
// Order on screen = order of the decision: what needs you today (safety first, then the deadline), this week,
// what others hold, what closed. Every row opens the same details panel as every other view.
import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { guestById } from '../data/scenario';
import { useCases, type LiveCase } from './model';
import { Due, GuestLine, KindLabel, OwnerState, hitArea, useCaseSheet, useScope } from './caseui';

export function Inbox() {
  const { all: every } = useCases();
  const { scope, inScope } = useScope();
  const all = every.filter(inScope);
  const { id: openId, open } = useCaseSheet();
  const [showDone, setShowDone] = useState(false);
  const all_ = scope.id === 'todos';
  const mine = all.filter((c) => c.state === 'needs-you');
  const today = mine.filter((c) => c.today);
  const week = mine.filter((c) => !c.today);
  const others = all.filter((c) => c.state === 'with-aurelia' || c.state === 'waiting');
  const done = all.filter((c) => c.state === 'done');

  const rows = (list: LiveCase[], muted?: boolean) => list.map((c) => <CaseRow key={c.id} c={c} muted={muted} selected={openId === c.id} onOpen={() => open(c.id)} />);
  return (
    <div className="px-8 pb-8">
      <div className="overflow-hidden rounded-lg border bg-card">
        <Table aria-label="Casos por prioridade" className="table-fixed">
          {/* Data Table do shadcn: cabeçalho é rótulo, não conteúdo. Cada coluna promete uma coisa só. */}
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-[36%] pl-4 text-muted-foreground">Caso</TableHead>
              <TableHead className="w-[22%] text-muted-foreground">Hóspede</TableHead>
              <TableHead className="w-[14%] text-muted-foreground">Tipo</TableHead>
              <TableHead className="w-[16%] text-muted-foreground">Responsável</TableHead>
              <TableHead className="w-[12%] pr-4 text-right text-muted-foreground">Agir até</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {/* Em "Todos os casos" os quatro grupos aparecem sempre; num escopo, só os que têm casos. */}
            {(all_ || today.length > 0) && <GroupRow label="Precisa de você hoje" count={today.length} hint="Segurança primeiro, depois o prazo mais curto" />}
            {rows(today)}
            {(all_ || week.length > 0) && <GroupRow label="Precisa de você esta semana" count={week.length} hint="Agir entre qua e sex" />}
            {rows(week)}
            {(all_ || others.length > 0) && <GroupRow label="Com a Aurelia ou aguardando alguém" count={others.length} hint="Volta para você se precisar" />}
            {rows(others, true)}
            {(all_ || done.length > 0) && <GroupRow label="Concluídos" count={done.length} hint="Pela Aurelia esta noite e por você hoje"
              toggle={all_ ? { open: showDone, onToggle: () => setShowDone((v) => !v) } : undefined} />}
            {(showDone || !all_) && rows(done, true)}
            {all.length === 0 && <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground">Nenhum caso neste escopo</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function GroupRow({ label, count, hint, toggle }: { label: string; count: number; hint: string; toggle?: { open: boolean; onToggle: () => void } }) {
  const content = (
    <span className="flex items-center gap-2">
      {toggle && <ChevronRight className={cn('size-3.5 text-muted-foreground transition-transform duration-200', toggle.open && 'rotate-90')} aria-hidden />}
      <span className="text-xs font-medium text-foreground">{label}</span>
      <Badge variant="secondary" className="tabular-nums h-5 min-w-5 rounded-full px-1.5">{count}</Badge>
      <span className="truncate text-xs text-muted-foreground">{hint}</span>
    </span>
  );
  return (
    <TableRow className="bg-muted/50 hover:bg-muted/50">
      <TableCell colSpan={5} className="h-9 py-0 pl-4">
        {toggle
          ? <button type="button" onClick={toggle.onToggle} aria-expanded={toggle.open} className="rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">{content}</button>
          : content}
      </TableCell>
    </TableRow>
  );
}

function CaseRow({ c, muted, selected, onOpen }: { c: LiveCase; muted?: boolean; selected: boolean; onOpen: () => void }) {
  const g = guestById(c.guestId);
  const plain = c.state === 'needs-you' && c.queuedLeft === null && c.status === 'Precisa de você';
  return (
    <TableRow className="group/row relative" data-state={selected ? 'selected' : undefined}>
      <TableCell className="py-3 pl-4 whitespace-normal">
        <span className="grid min-w-0 gap-0.5">
          <button type="button" className={cn(hitArea, 'text-left', muted && 'text-foreground/80')} onClick={onOpen} aria-label={`Abrir: ${g.name}, ${c.title}`}>{c.title}</button>
          <span className="truncate text-muted-foreground">{c.summary}</span>
        </span>
      </TableCell>
      <TableCell className="whitespace-normal"><GuestLine guestId={c.guestId} wrap /></TableCell>
      <TableCell><KindLabel c={c} /></TableCell>
      <TableCell className="whitespace-normal"><OwnerState c={c} showState={!plain} /></TableCell>
      <TableCell className="pr-4 text-right"><Due c={c} actOnly /></TableCell>
    </TableRow>
  );
}
