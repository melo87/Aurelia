// Inbox: the cases by priority, risk, deadline and need of intervention. The default view for the day.
// Order on screen = order of the decision: what needs you today (safety first, then the deadline), this week,
// what others hold, what closed. Every row opens the same details panel as every other view.
import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { guestById } from '../data/scenario';
import { useCases, type LiveCase } from './model';
import { Due, GuestLine, KindLabel, Owner, StateBadge, hitArea, useCaseSheet } from './caseui';

export function Inbox() {
  const { all } = useCases();
  const { id: openId, open } = useCaseSheet();
  const [showDone, setShowDone] = useState(false);
  const mine = all.filter((c) => c.state === 'needs-you');
  const today = mine.filter((c) => c.today);
  const week = mine.filter((c) => !c.today);
  const others = all.filter((c) => c.state === 'with-aurelia' || c.state === 'waiting');
  const done = all.filter((c) => c.state === 'done');

  const rows = (list: LiveCase[], muted?: boolean) => list.map((c) => <CaseRow key={c.id} c={c} muted={muted} selected={openId === c.id} onOpen={() => open(c.id)} />);
  return (
    <div className="px-8 pb-8">
      <div className="overflow-hidden rounded-lg border">
        <Table aria-label="Casos por prioridade">
          {/* Column headers are labels, not content: small, muted, one weight. */}
          <TableHeader className="bg-muted/40 [&_th]:h-9 [&_th]:text-xs [&_th]:font-medium [&_th]:text-muted-foreground">
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-[34%] pl-4">Caso</TableHead>
              <TableHead className="w-[230px]">Hóspede</TableHead>
              <TableHead>Natureza</TableHead>
              <TableHead>Com</TableHead>
              <TableHead className="text-right">Prazo</TableHead>
              <TableHead className="w-10"><span className="sr-only">Abrir</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <GroupRow label="Precisa de você hoje" count={today.length} hint="Segurança primeiro, depois o prazo mais curto" />
            {rows(today)}
            <GroupRow label="Precisa de você esta semana" count={week.length} hint="Prazo entre qua e sex" />
            {rows(week)}
            <GroupRow label="Em andamento ou aguardando" count={others.length} hint="Com a Aurelia ou à espera de alguém. Volta se precisar de você" />
            {rows(others, true)}
            <GroupRow label="Concluídos" count={done.length} hint="Pela Aurelia esta noite e por você hoje"
              toggle={{ open: showDone, onToggle: () => setShowDone((v) => !v) }} />
            {showDone && rows(done, true)}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function GroupRow({ label, count, hint, toggle }: { label: string; count: number; hint: string; toggle?: { open: boolean; onToggle: () => void } }) {
  const content = (
    <span className="flex items-baseline gap-2">
      {toggle && <ChevronRight className={cn('size-3.5 self-center text-muted-foreground transition-transform', toggle.open && 'rotate-90')} aria-hidden />}
      <span className="text-[13px] font-semibold text-foreground">{label}</span>
      <span className="tabular text-xs font-medium text-muted-foreground">{count}</span>
      <span className="text-xs text-muted-foreground/80">{hint}</span>
    </span>
  );
  return (
    <TableRow className="border-t bg-background hover:bg-background">
      <TableCell colSpan={6} className="pt-5 pb-2 pl-4">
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
        <span className="grid gap-0.5">
          <button type="button" className={cn(hitArea, 'text-[15px] leading-snug', muted ? 'text-foreground/80' : 'text-foreground')} onClick={onOpen} aria-label={`Abrir: ${g.name}, ${c.title}`}>{c.title}</button>
          <span className="line-clamp-1 text-[13px] text-muted-foreground">{c.summary}</span>
        </span>
      </TableCell>
      <TableCell><GuestLine guestId={c.guestId} /></TableCell>
      <TableCell><KindLabel c={c} /></TableCell>
      <TableCell>
        <span className="flex items-center gap-2">
          <Owner c={c} />
          {!plain && <StateBadge c={c} />}
        </span>
      </TableCell>
      <TableCell className="text-right"><Due c={c} /></TableCell>
      <TableCell className="pr-3 text-muted-foreground/50 transition-colors group-hover/row:text-foreground"><ChevronRight className="size-4" aria-hidden /></TableCell>
    </TableRow>
  );
}
