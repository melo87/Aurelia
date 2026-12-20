// Inbox: the cases by priority, risk, deadline and need of intervention. The default view for the day.
// One continuous table, the status explicit on every row: the order on screen is still the order of the decision
// (what needs you, safety first, then the deadline; then what others hold; then what closed), without fixed groups.
// Every row opens the same details panel as every other view.
import { useSearchParams } from 'react-router';
import { ArrowDownUp, ChevronDown, ListFilter, Pin, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup,
  DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { guestById, minutesLeft } from '../data/scenario';
import { placeOf } from './shared';
import { useCases, type LiveCase } from './model';
import { Due, OwnerLabel, StatusLabel, hitArea, useCaseSheet, useScope } from './caseui';
import { useCompact } from './Cases';
import { AureliaMark } from '@/components/aurelia-mark';

// Ordering. Prioridade is the model's own rank (safety before the deadline, closed after open). Prazo de ação puts the
// open cases with a deadline to act first, soonest first. There is no "most recent": the model does not record when
// every case was received, and the prototype does not invent timestamps to offer it.
type Sort = 'prioridade' | 'prazo';
const SORTS: { v: Sort; label: string }[] = [
  { v: 'prioridade', label: 'Prioridade' },
  { v: 'prazo', label: 'Prazo de ação' },
];
// Complementary filters: properties the cases already have. They narrow the scope chosen above; they never change
// the shift's indicators or the scope counts.
type Extra = 'hoje' | 'seguranca' | 'vip';
const EXTRAS: { v: Extra; label: string; test: (c: LiveCase) => boolean }[] = [
  { v: 'hoje', label: 'Agir hoje', test: (c) => c.today },
  { v: 'seguranca', label: 'Segurança', test: (c) => !!c.safety && c.state !== 'done' },
  { v: 'vip', label: 'VIP', test: (c) => !!guestById(c.guestId).vip },
];

// Pinned above the priority order: the briefing's case (the Hartley's boat), so whoever opens the prototype meets it
// first. Marked with a pin, so the order below still reads as the rule (safety, then deadline).
// Also after the send (10/12, Léo): the demo's case stays on top while open; closed, it follows the rule.
const PINNED = ['hartley'];
const isPinned = (c: LiveCase) => PINNED.includes(c.id) && c.state !== 'done';

// What the Aurelia closed on her own (the night's requests): nothing for Sofia to do, so in Todos they are hidden by
// default (20/12, feedback da apresentação: a lista total pesava com eles). One click shows them, and the Concluídos
// scope always lists them. Counts and indicators never change with it.
const byAurelia = (c: LiveCase) => c.state === 'done' && c.owner === 'aurelia';

// What the case needs next, in a few words: Aurelia's recommendation or what the decision requires when it is hers,
// Aurelia's next step when she holds it. Closed cases have none. The details panel carries the full reading.
const nextOf = (c: LiveCase) =>
  c.state === 'done' ? undefined
    : c.state === 'needs-you' ? (c.brief.next ?? c.brief.recommendation ?? c.needs ?? c.brief.human)
      : (c.brief.next ?? c.nextStep ?? c.returnsWhen);

export function Inbox() {
  const { all: every, now, s } = useCases();
  const { inScope, scope } = useScope();
  const { id: openId, open } = useCaseSheet();
  const compact = useCompact();
  const [params, setParams] = useSearchParams();
  const sort: Sort = params.get('ordem') === 'prazo' ? 'prazo' : 'prioridade';
  const extras = (params.get('filtro') ?? '').split(',').filter((x): x is Extra => EXTRAS.some((e) => e.v === x));
  const setParam = (k: string, v: string | null) => { const p = new URLSearchParams(params); if (v) p.set(k, v); else p.delete(k); setParams(p, { replace: true }); };
  const toggleExtra = (v: Extra, on: boolean) => setParam('filtro', (on ? [...extras, v] : extras.filter((x) => x !== v)).join(',') || null);

  const scoped = every.filter(inScope);
  // Only Todos hides them: in Concluídos they are the point of the scope.
  const hideable = scope.id === 'todos' ? scoped.filter(byAurelia).length : 0;
  const showAurelia = params.get('feitos') === '1';
  const hidden = showAurelia ? 0 : hideable;
  const filtered = scoped.filter((c) => (showAurelia || scope.id !== 'todos' || !byAurelia(c)) && extras.every((x) => EXTRAS.find((e) => e.v === x)!.test(c)));
  const key = (c: LiveCase) => (c.state === 'needs-you' && c.actBy ? minutesLeft(c.actBy, now) : Infinity);
  const closed = (c: LiveCase) => Number(c.state === 'done');
  // Prioridade: the model's rank as it comes, with the pinned case above it. Prazo: a stable sort, so ties keep the
  // priority order (no pin: ordering by deadline means exactly that).
  const rows = sort === 'prioridade'
    ? [...filtered.filter(isPinned), ...filtered.filter((c) => !isPinned(c))]
    : [...filtered].sort((a, b) => closed(a) - closed(b) || key(a) - key(b));

  const cols = compact ? 3 : 6;
  return (
    <div className="grid min-w-0 gap-3 px-6 pb-6">
      <div className="flex flex-wrap items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-8 gap-1.5 font-normal" aria-label={`Ordenar: ${SORTS.find((x) => x.v === sort)!.label}`}>
              <ArrowDownUp className="text-muted-foreground" />{SORTS.find((x) => x.v === sort)!.label}<ChevronDown className="text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-52">
            <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Ordenar por</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={sort} onValueChange={(v) => setParam('ordem', v === 'prioridade' ? null : v)}>
              {SORTS.map((x) => <DropdownMenuRadioItem key={x.v} value={x.v}>{x.label}</DropdownMenuRadioItem>)}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-8 gap-1.5 font-normal" aria-label={extras.length ? `Filtros: ${extras.length} ativos` : 'Filtros'}>
              <ListFilter className="text-muted-foreground" />Filtros
              {extras.length > 0 && <span className="tabular-nums rounded-sm bg-muted px-1 text-xs font-medium">{extras.length}</span>}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-52">
            <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Dentro do escopo</DropdownMenuLabel>
            {EXTRAS.map((x) => (
              <DropdownMenuCheckboxItem key={x.v} checked={extras.includes(x.v)} onCheckedChange={(on) => toggleExtra(x.v, on)} onSelect={(e) => e.preventDefault()}>
                {x.label}
              </DropdownMenuCheckboxItem>
            ))}
            {hideable > 0 && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuCheckboxItem checked={showAurelia} onCheckedChange={(on) => setParam('feitos', on ? '1' : null)} onSelect={(e) => e.preventDefault()}>
                  Mostrar concluídos pela Aurelia
                </DropdownMenuCheckboxItem>
              </>
            )}
            {extras.length > 0 && <><DropdownMenuSeparator /><DropdownMenuItem onSelect={() => setParam('filtro', null)}>Limpar filtros</DropdownMenuItem></>}
          </DropdownMenuContent>
        </DropdownMenu>
        {extras.length > 0 && (
          <span className="tabular-nums text-xs text-muted-foreground" data-filtered-count={rows.length}>{rows.length} de {scoped.length} neste escopo</span>
        )}
      </div>

      <div className="@container min-w-0 overflow-x-auto">
        <Table aria-label="Casos por prioridade" data-layout={compact ? 'compact' : 'wide'} className="table-fixed">
          {/* Data Table do shadcn: cabeçalho é rótulo, não conteúdo. Cada coluna promete uma coisa só.
              Compacta (caso aberto ao lado): Responsável e Agir até têm largura fixa, a do próprio rótulo e a do prazo
              relativo, para não encostarem quando a lista estreita; o título do caso quebra no espaço que sobra. Em janelas
              estreitas (container), Status sai abaixo de 28rem (1280 com a lateral aberta) e Agir até abaixo de 20rem: o caso nunca se sobrepõe. */}
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="h-10 pl-3 font-normal text-muted-foreground">Caso</TableHead>
              {!compact && <TableHead className="h-10 w-[17%] font-normal text-muted-foreground">Hóspede</TableHead>}
              <TableHead className={cn('h-10 font-normal text-muted-foreground', compact ? 'w-[11rem] @max-[28rem]:hidden' : 'w-[19%]')}>Status</TableHead>
              {!compact && <TableHead className="h-10 w-[11%] font-normal text-muted-foreground">Responsável</TableHead>}
              <TableHead className={cn('h-10 font-normal text-muted-foreground', compact ? 'w-[6.25rem] pr-3 @max-[20rem]:hidden' : 'w-[10%]')}>Agir até</TableHead>
              {!compact && <TableHead className="h-10 w-[21%] pr-3 font-normal text-muted-foreground">Próxima ação</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((c) => <CaseRow key={c.id} c={c} compact={compact} pinned={sort === 'prioridade' && isPinned(c)} unread={s.unread.includes(c.id)} selected={openId === c.id} onOpen={() => open(c.id)} />)}
            {hideable > 0 && (
              <TableRow className="hover:bg-transparent" data-aurelia-done={showAurelia ? 'shown' : 'hidden'}>
                <TableCell colSpan={cols} className="py-3 pl-3 text-xs text-muted-foreground">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <AureliaMark className="size-3.5 text-ai" />
                    {showAurelia
                      ? <span>Acima, {hideable === 1 ? '1 pedido concluído' : `${hideable} pedidos concluídos`} pela Aurelia, sem nada para você.</span>
                      : <span>{hidden === 1 ? '1 pedido concluído' : `${hidden} pedidos concluídos`} pela Aurelia, sem nada para você.</span>}
                    <Button variant="link" size="sm" className="h-auto p-0 text-xs" onClick={() => setParam('feitos', showAurelia ? null : '1')}>
                      {showAurelia ? 'Ocultar' : 'Mostrar'}
                    </Button>
                  </span>
                </TableCell>
              </TableRow>
            )}
            {rows.length === 0 && <TableRow><TableCell colSpan={cols} className="h-24 text-center text-muted-foreground">{extras.length ? 'Nenhum caso com esses filtros neste escopo' : 'Nenhum caso neste escopo'}</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

// One row, one case, the same for every state. Wide: case (title, nature, safety), guest, status, owner, deadline to
// act, next action (one line; the full reading is in the details). Compact (the case open beside it): the guest's
// name goes inside the case cell; owner and next action stay in the details panel, so status reads on one line. The title button covers the row; the selected case stays marked while it is open.
function CaseRow({ c, compact, pinned, unread, selected, onOpen }: { c: LiveCase; compact: boolean; pinned: boolean; unread: boolean; selected: boolean; onOpen: () => void }) {
  const g = guestById(c.guestId);
  const place = placeOf(c.guestId);
  const risk = c.safety && c.state !== 'done';
  const nature = risk
    ? <span className="flex items-center gap-1 font-medium text-destructive" data-safety><ShieldAlert className="size-3.5" aria-hidden />Segurança</span>
    : <span className="text-muted-foreground">{c.kind}</span>;
  const next = nextOf(c);
  return (
    // Unread (11/12): changed while she was elsewhere. A dot and a bold title, like a new message; the row arrives with a
    // short fade so the move between scopes is seen. Opening the case clears it.
    <TableRow className={cn('group/row relative align-top', unread && 'bg-primary/[0.04] animate-in fade-in-0 slide-in-from-top-1 duration-500 motion-reduce:animate-none')} data-state={selected ? 'selected' : undefined} data-case={c.id} data-unread={unread ? '' : undefined}>
      <TableCell className="py-3.5 align-top pl-3 whitespace-normal">
        <span className="grid min-w-0 gap-0.5">
          <span className="flex items-start gap-1.5">
            {pinned && <Pin className="mt-0.5 size-3.5 shrink-0 rotate-45 text-muted-foreground" aria-label="Fixado" />}
            {unread && <span aria-hidden data-unread-dot className={cn('mt-1.5 size-2 shrink-0 rounded-full', c.safety && c.state !== 'done' ? 'bg-destructive' : 'bg-primary')} />}
            <button type="button" className={cn(hitArea, 'text-left', unread ? 'font-semibold' : 'font-medium')} onClick={onOpen} aria-label={`Abrir: ${g.name}, ${c.title}${unread ? ', novo' : ''}`}>{c.title}</button>
          </span>
          {compact && <span className="text-muted-foreground">{g.name}</span>}
          {/* Compact: a routine category adds nothing next to the guest line; safety and conflicts always stay. */}
          {(!compact || risk || /conflito/i.test(c.kind)) && <span className="text-xs">{nature}</span>}
        </span>
      </TableCell>
      {!compact && (
        <TableCell className="py-3.5 align-top whitespace-normal">
          <span className="grid gap-0.5"><span>{g.name}</span><span className="text-xs text-muted-foreground">{place}{g.vip && ' · VIP'}</span></span>
        </TableCell>
      )}
      <TableCell className={cn('py-3.5 align-top whitespace-normal', compact && '@max-[28rem]:hidden')}><StatusLabel c={c} short /></TableCell>
      {!compact && <TableCell className="py-3.5 align-top whitespace-normal"><OwnerLabel c={c} /></TableCell>}
      <TableCell className={cn('py-3.5 align-top', compact && 'pr-3 @max-[20rem]:hidden')}><Due c={c} align="start" actOnly /></TableCell>
      {!compact && <TableCell className="py-3.5 align-top pr-3 whitespace-normal text-muted-foreground">{next ? <span className="line-clamp-1" title={next}>{next}</span> : <span className="text-muted-foreground/60">—</span>}</TableCell>}
    </TableRow>
  );
}
