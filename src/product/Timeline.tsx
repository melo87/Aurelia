// Timeline: the same cases organised by time, guests and stays. Goal: see what is coming, where things collide and
// how far each deadline to act sits from the experience it protects. Every marker opens the same details panel.
// Dependencies between stays (one room, two guests) are drawn as a linked row, not as a separate object.
import { useMemo, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { Check, Clock, Link2, Lock, ShieldAlert } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { guestById, guests, type Guest } from '../data/scenario';
import type { CaseState } from '../data/cases';
import { useCases, type LiveCase } from './model';
import { STATE_ICON, useCaseSheet, useScope } from './caseui';
import { GuestAvatar, SofiaAvatar, WEEKDAYS, dayTime, hhmm, placeOf } from './shared';

const START = new Date('2027-06-08T00:00').getTime();
const DAYS = 8;
const END = START + DAYS * 864e5;
const pct = (iso: string) => Math.min(100, Math.max(0, ((new Date(iso).getTime() - START) / (END - START)) * 100));
const days = Array.from({ length: DAYS }, (_, i) => new Date(START + i * 864e5));

type Filter = 'abertos' | 'chegadas' | 'todas';
const FILTERS: { v: Filter; label: string }[] = [
  { v: 'abertos', label: 'Com casos abertos' },
  { v: 'chegadas', label: 'Chegam esta semana' },
  { v: 'todas', label: 'Todas as estadias' },
];

const TONE: Record<CaseState | 'safety', string> = {
  safety: 'border-destructive/50 bg-destructive-muted text-destructive',
  'needs-you': 'border-warning/50 bg-warning-muted text-warning',
  'with-aurelia': 'border-ai/30 bg-ai-muted text-ai',
  waiting: 'border-border bg-background text-foreground',
  done: 'border-success/40 bg-success-muted text-success',
};
const toneOf = (c: LiveCase) => (c.safety && c.state !== 'done' ? TONE.safety : TONE[c.state]);

export function Timeline() {
  const { all: every, now } = useCases();
  const NOW_PCT = pct(now); // the shared simulation clock, the same the header and the deadlines read
  const { scope, inScope } = useScope();
  const all = every.filter(inScope);
  const { id: openId, open } = useCaseSheet();
  const [params, setParams] = useSearchParams();
  const filter = (FILTERS.some((f) => f.v === params.get('estadias')) ? params.get('estadias') : 'abertos') as Filter;
  const setFilter = (v: Filter) => { const p = new URLSearchParams(params); if (v === 'abertos') p.delete('estadias'); else p.set('estadias', v); setParams(p, { replace: true }); };

  // Num escopo, as linhas são as estadias dos casos dele (Concluídos inclusive); sem escopo, as dos casos abertos.
  const openCases = scope.state ? all : all.filter((c) => c.state !== 'done');
  const byGuest = (id: string) => all.filter((c) => c.guestId === id);
  // Rows: one per stay. "Com casos abertos" keeps the Inbox order, and adds right under a case the stay it depends on.
  const rows: { g: Guest; linkedFrom?: LiveCase }[] = useMemo(() => {
    if (filter === 'abertos') {
      const out: { g: Guest; linkedFrom?: LiveCase }[] = [];
      for (const c of openCases) {
        if (!out.some((r) => r.g.id === c.guestId)) out.push({ g: guestById(c.guestId) });
        for (const d of c.depends ?? []) if (d.guestId && !out.some((r) => r.g.id === d.guestId)) out.push({ g: guestById(d.guestId), linkedFrom: c });
      }
      return out;
    }
    const list = filter === 'chegadas' ? guests.filter((g) => g.stay === 'arriving') : [...guests];
    return list.sort((a, b) => a.arrival.localeCompare(b.arrival)).map((g) => ({ g }));
  }, [filter, openCases]);
  const dense = filter === 'todas';
  const counts: Record<Filter, number> = {
    abertos: new Set(openCases.map((c) => c.guestId)).size,
    chegadas: guests.filter((g) => g.stay === 'arriving').length,
    todas: guests.length,
  };

  return (
    <div className="px-6 pb-6">
      <Card className="min-w-0 gap-0 overflow-hidden rounded-lg py-0 shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
          <ToggleGroup type="single" variant="outline" size="sm" value={filter} aria-label="Estadias" onValueChange={(v) => v && setFilter(v as Filter)}>
            {FILTERS.map((f) => (
              <ToggleGroupItem key={f.v} value={f.v} className="flex-none gap-1.5 px-3 text-xs">{f.v === 'abertos' && scope.state ? 'Com casos no escopo' : f.label}<span className="tabular-nums text-xs text-muted-foreground">{counts[f.v]}</span></ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Legend />
        </div>

        {/* Narrower than the grid needs (a case open next to it), the grid scrolls on its own, never the page. */}
        <div className="overflow-x-auto">
        <div role="grid" aria-label="Casos no tempo, por estadia" aria-rowcount={rows.length + 1} className="relative min-w-[760px]">
          <div role="row" className="grid grid-cols-[240px_minmax(0,1fr)] border-b bg-muted/30">
            <div role="columnheader" className="px-4 py-2 text-xs font-medium text-muted-foreground">Hóspede</div>
            <div className="relative grid" style={{ gridTemplateColumns: `repeat(${DAYS}, minmax(0,1fr))` }}>
              {days.map((d, i) => (
                <div role="columnheader" key={i} className={cn('border-l px-2 py-2 text-xs whitespace-nowrap', i === 0 ? 'font-semibold text-foreground' : 'text-muted-foreground')}>
                  <span className="tabular-nums">{WEEKDAYS[d.getDay()]} {d.getDate()}</span>{i === 0 && <span className="sr-only"> (hoje)</span>}
                </div>
              ))}
            </div>
          </div>
          <div className={cn('relative', dense && 'max-h-[calc(100svh-290px)] overflow-y-auto')}>
            {rows.map(({ g, linkedFrom }) => (
              <StayRow key={g.id} g={g} cases={byGuest(g.id)} dense={dense} linkedFrom={linkedFrom} openId={openId} onOpen={open} nowPct={NOW_PCT} />
            ))}
            <div aria-hidden className="pointer-events-none absolute inset-y-0 left-[240px] right-0">
              <div className="absolute inset-y-0 w-px bg-foreground/70" style={{ left: `${NOW_PCT}%` }} />
              <span className="tabular-nums absolute top-0 -translate-x-1/2 rounded-b-sm bg-foreground px-1 text-xs leading-4 font-medium text-background" style={{ left: `${NOW_PCT}%` }}>{hhmm(now)}</span>
            </div>
          </div>
        </div>
        </div>
      </Card>
    </div>
  );
}

function Legend() {
  const item = (icon: ReactNode, label: string) => <span className="flex items-center gap-1.5">{icon}{label}</span>;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground" aria-label="Legenda">
      {item(<span className="flex size-4 items-center justify-center rounded-full border border-foreground/40 bg-background"><Clock className="size-2.5 text-foreground" /></span>, 'Prazo para agir')}
      {item(<span className="h-3 w-5 rounded-sm border bg-muted" />, 'Estadia')}
      {item(<span className="h-0 w-5 border-t border-dashed border-foreground/50" />, 'Antecedência até a experiência')}
      {item(<Link2 className="size-3.5" />, 'Dependência')}
    </div>
  );
}

function StayRow({ g, cases, dense, linkedFrom, openId, onOpen, nowPct }: {
  g: Guest; cases: LiveCase[]; dense: boolean; linkedFrom?: LiveCase; openId: string | null; onOpen: (id: string) => void; nowPct: number;
}) {
  const from = pct(g.arrival + 'T14:00');
  const to = pct(g.departure + 'T11:00');
  const clippedLeft = new Date(g.arrival + 'T14:00').getTime() < START;
  const open = cases.filter((c) => c.state !== 'done');
  const primary = open[0] ?? cases[0];
  const dated = (c: LiveCase) => !!c.experience;
  const selected = cases.some((c) => c.id === openId);
  // A case she holds while it waits on someone else: the owner is not the obvious one, so it is shown, as in the Inbox.
  const held = open.find((c) => c.state !== 'needs-you' && c.owner === 'sofia');

  return (
    <div role="row" aria-selected={selected}
      className={cn('group/row relative grid grid-cols-[240px_minmax(0,1fr)] border-b last:border-b-0 transition-colors', selected ? 'bg-accent' : 'hover:bg-muted/40', linkedFrom && 'bg-muted/20')}>
      <div role="rowheader" className={cn('flex items-center gap-2 px-4', dense ? 'py-1.5' : 'py-3', linkedFrom && 'pl-8')}>
        {linkedFrom && <Link2 className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />}
        <GuestAvatar name={g.name} size={dense ? 'sm' : 'md'} />
        <span className="grid min-w-0 flex-1 leading-tight">
          {primary
            ? <button type="button" onClick={() => onOpen(primary.id)} aria-label={`Abrir: ${g.name}, ${primary.title}`}
                className="truncate text-left text-sm font-medium outline-none after:absolute after:inset-y-0 after:left-0 after:w-[240px] hover:underline focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50 focus-visible:after:ring-inset">{g.name}</button>
            : <span className="truncate text-sm font-medium">{g.name}</span>}
          {!dense && <span className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
            {linkedFrom ? `Ligada aos ${guestById(linkedFrom.guestId).name.split(' ').slice(-1)[0]} · ${placeOf(g.id)}` : placeOf(g.id)}
            {g.vip && !linkedFrom && <span>· VIP</span>}
            {open.length > 1 && <span>· {open.length} abertos</span>}
          </span>}
        </span>
        {held && <span className="shrink-0" title={`Responsável: Você${held.paused ? ' · Aurelia pausada' : ''}`}><SofiaAvatar size="sm" /><span className="sr-only">Responsável: Você{held.paused ? ', Aurelia pausada' : ''}</span></span>}
      </div>

      <div role="gridcell" className="relative" style={{ minHeight: dense ? 36 : 64 }}>
        <div aria-hidden className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${DAYS}, minmax(0,1fr))` }}>
          {days.map((_, i) => <div key={i} className={cn('border-l', i === 0 && 'bg-muted/30')} />)}
        </div>
        <div aria-hidden className={cn('absolute rounded-md border bg-muted', clippedLeft && 'rounded-l-none border-l-0', dense ? 'top-2.5 h-4' : 'top-[30px] h-6')}
          style={{ left: `${from}%`, width: `${Math.max(1, to - from)}%` }} />

        {/* closed cases with a date: a small mark on the stay */}
        {!dense && cases.filter((c) => c.state === 'done' && dated(c)).map((c) => (
          <Tooltip key={c.id}>
            <TooltipTrigger asChild>
              <button type="button" onClick={() => onOpen(c.id)} aria-label={`${c.title}, ${dayTime(c.experience!.at)}, concluído`}
                className="absolute top-[34px] z-[1] flex size-4 -translate-x-1/2 items-center justify-center rounded-full bg-success text-white outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                style={{ left: `${pct(c.experience!.at)}%` }}><Check className="size-2.5" aria-hidden /></button>
            </TooltipTrigger>
            <TooltipContent>{c.title} · {dayTime(c.experience!.at)} · concluído</TooltipContent>
          </Tooltip>
        ))}

        {open.filter(dated).map((c) => {
          // Safety keeps its own icon until the case closes, not only its colour.
          const Icon = c.safety && c.state !== 'done' ? ShieldAlert : STATE_ICON[c.state];
          const showDeadline = !dense && c.state === 'needs-you' && c.actBy && c.queuedLeft === null;
          return (
            <span key={c.id}>
              {showDeadline && pct(c.experience!.at) - pct(c.actBy!) > 2 && (
                <span aria-hidden className="absolute top-3 h-0 border-t border-dashed border-foreground/40" style={{ left: `${pct(c.actBy!)}%`, width: `${pct(c.experience!.at) - pct(c.actBy!)}%` }} />
              )}
              {showDeadline && (
                <>
                  <span aria-hidden className="absolute top-1 flex size-4 -translate-x-1/2 items-center justify-center rounded-full border border-foreground/40 bg-background" style={{ left: `${pct(c.actBy!)}%` }}><Clock className="size-2.5" /></span>
                  <span className="tabular-nums absolute top-1 z-[1] rounded-sm bg-background px-1 text-xs font-medium whitespace-nowrap" style={{ left: `calc(${pct(c.actBy!)}% + 10px)` }}>agir até {hhmm(c.actBy!)}</span>
                </>
              )}
              {!dense && c.queuedLeft !== null && <span className="tabular-nums absolute top-1 z-[1] rounded-sm bg-background px-1 text-xs font-medium whitespace-nowrap text-warning" style={{ left: `${nowPct}%` }}>sai em {c.queuedLeft} s</span>}
              {!dense && c.expires && c.state === 'needs-you' && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span tabIndex={0} aria-label={`Pré-reserva da B vence ${dayTime(c.expires.at)}`}
                      className="absolute top-1 flex size-4 -translate-x-1/2 items-center justify-center rounded-full border border-foreground/40 bg-background outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                      style={{ left: `${pct(c.expires.at)}%` }}><Lock className="size-2.5" aria-hidden /></span>
                  </TooltipTrigger>
                  <TooltipContent>Pré-reserva da B vence {dayTime(c.expires.at)}</TooltipContent>
                </Tooltip>
              )}
              {dense
                ? <button type="button" onClick={() => onOpen(c.id)} aria-label={`${c.title}: ${c.status}`}
                    className={cn('absolute top-2 z-[1] flex size-5 -translate-x-1/2 items-center justify-center rounded-full border outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50', toneOf(c))}
                    style={{ left: `${pct(c.experience!.at)}%` }}><Icon className="size-3" aria-hidden /></button>
                : <button type="button" onClick={() => onOpen(c.id)} aria-label={`${c.experience!.label}, ${dayTime(c.experience!.at)}: ${c.status} · Responsável: ${c.owner === 'sofia' ? 'Você' : 'Aurelia'}`}
                    className={cn('absolute top-[28px] z-10 flex h-7 max-w-[170px] items-center gap-1 rounded-md border px-1.5 text-xs font-medium whitespace-nowrap shadow-xs outline-none transition-transform hover:-translate-y-px focus-visible:ring-[3px] focus-visible:ring-ring/50', toneOf(c), openId === c.id && 'ring-[3px] ring-ring/30')}
                    style={{ left: `clamp(0px, calc(${pct(c.experience!.at)}% - 10px), calc(100% - 170px))` }}>
                    <Icon className="size-3.5 shrink-0" aria-hidden /><span className="truncate">{c.experience!.label}</span>
                    {c.depends?.some((d) => d.guestId) && <Link2 className="size-3 shrink-0" aria-label="Com dependência" />}
                  </button>}
            </span>
          );
        })}
        {/* the linked stay shows when it starts, the moment the dependency is about */}
        {linkedFrom && !dense && (
          <span className="tabular-nums absolute top-1 z-[1] flex items-center gap-1 rounded-sm bg-background px-1 text-xs whitespace-nowrap text-muted-foreground" style={{ left: `${pct(g.arrival + 'T14:30')}%` }}>
            <Link2 className="size-3" aria-hidden />chega 14:30 · quarto {linkedFrom.depends?.find((d) => d.guestId === g.id)?.room ?? g.room}
          </span>
        )}
      </div>
    </div>
  );
}
