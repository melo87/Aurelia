// Timeline: the same shift, organised by guests and stays in time. Goal: see what is coming, where things collide
// and how far each deadline sits from the experience it protects. It is not a property management system: it shows
// stays, the services Aurelia holds and the exceptions, and every exception opens the same case as the Inbox.
import { useMemo, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import {
  ArrowRight, CalendarClock, Check, CircleAlert, Clock, Hourglass, Lock, LogIn, LogOut, Send, ShieldAlert, Sparkles, X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import {
  NOW, exceptions, guestById, guests, handledOvernight, rankExceptions, services, type Exception, type Guest,
} from '../data/scenario';
import { PATHS } from '../session';
import { GuestAvatar, UNAVAILABLE, WEEKDAYS, dayTime, hhmm, placeOf, relDue, useShift, type CaseStage } from './shared';

// Eight days from this morning: the Hartley boat (Sunday) and their departure (next Tuesday) both fit.
const START = new Date('2027-06-08T00:00').getTime();
const DAYS = 8;
const END = START + DAYS * 864e5;
const pct = (iso: string) => Math.min(100, Math.max(0, ((new Date(iso).getTime() - START) / (END - START)) * 100));
const days = Array.from({ length: DAYS }, (_, i) => new Date(START + i * 864e5));
const NOW_PCT = pct(NOW);
const dayMonth = (d: string) => { const x = new Date(d + 'T12:00'); return `${WEEKDAYS[x.getDay()]} ${x.getDate()}`; };

type Filter = 'ocorrencias' | 'chegadas' | 'todas';
const FILTERS: { v: Filter; label: string }[] = [
  { v: 'ocorrencias', label: 'Com ocorrências' },
  { v: 'chegadas', label: 'Chegam esta semana' },
  { v: 'todas', label: 'Todas as estadias' },
];

const excOf = (guestId: string) => exceptions.find((e) => e.guestId === guestId);

// The state of an exception, read from the same session as the Inbox. Only Hartley's can change here.
function excState(e: Exception, stage: CaseStage): 'safety' | 'needs-you' | 'queued' | 'with-aurelia' | 'owned' {
  if (e.guestId !== 'hartley') return e.safety ? 'safety' : 'needs-you';
  return stage;
}

export function Timeline() {
  const { stage, sendLeft } = useShift();
  const [params, setParams] = useSearchParams();
  const filter = (FILTERS.some((f) => f.v === params.get('estadias')) ? params.get('estadias') : 'ocorrencias') as Filter;
  const selected = params.get('hospede');
  const set = (next: { estadias?: Filter; hospede?: string | null }) => {
    const p = new URLSearchParams(params);
    if (next.estadias !== undefined) { if (next.estadias === 'ocorrencias') p.delete('estadias'); else p.set('estadias', next.estadias); }
    if (next.hospede !== undefined) { if (next.hospede) p.set('hospede', next.hospede); else p.delete('hospede'); }
    setParams(p, { replace: true });
  };

  const rows: Guest[] = useMemo(() => {
    if (filter === 'ocorrencias') return rankExceptions().map((e) => guestById(e.guestId));
    if (filter === 'chegadas') return guests.filter((g) => g.stay === 'arriving').sort((a, b) => a.arrival.localeCompare(b.arrival));
    return [...guests].sort((a, b) => a.arrival.localeCompare(b.arrival));
  }, [filter]);
  const dense = filter === 'todas';
  const counts: Record<Filter, number> = { ocorrencias: exceptions.length, chegadas: guests.filter((g) => g.stay === 'arriving').length, todas: guests.length };

  return (
    <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_320px] gap-6 px-8 pb-8">
      <Card className="min-w-0 gap-0 self-start overflow-hidden py-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
          <ToggleGroup type="single" variant="outline" size="sm" value={filter} aria-label="Estadias"
            onValueChange={(v) => v && set({ estadias: v as Filter })}>
            {FILTERS.map((f) => (
              <ToggleGroupItem key={f.v} value={f.v} className="flex-none gap-1.5 px-3">
                {f.label}<span className="tabular text-xs text-muted-foreground">{counts[f.v]}</span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Legend />
        </div>

        <div role="grid" aria-label="Estadias no tempo" aria-rowcount={rows.length + 1} className="relative">
          {/* Day header */}
          <div role="row" className="grid grid-cols-[220px_minmax(0,1fr)] border-b bg-muted/40">
            <div role="columnheader" className="px-4 py-2 text-xs font-medium text-muted-foreground">Hóspede</div>
            <div className="relative grid" style={{ gridTemplateColumns: `repeat(${DAYS}, minmax(0,1fr))` }}>
              {days.map((d, i) => (
                <div role="columnheader" key={i} className={cn('border-l px-2 py-2 text-xs whitespace-nowrap', i === 0 ? 'font-semibold text-foreground' : 'text-muted-foreground')}>
                  <span className="tabular">{WEEKDAYS[d.getDay()]} {d.getDate()}</span>{i === 0 && <span className="sr-only"> (hoje)</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Rows */}
          <div className={cn('relative', dense && 'max-h-[calc(100svh-290px)] overflow-y-auto')}>
            {rows.map((g) => (
              <StayRow key={g.id} g={g} dense={dense} stage={stage} sendLeft={sendLeft}
                selected={selected === g.id} onSelect={() => set({ hospede: selected === g.id ? null : g.id })} />
            ))}
            {/* Now: a single line through every row, so "today" reads the same on each stay. */}
            <div aria-hidden className="pointer-events-none absolute inset-y-0 left-[220px] right-0">
              <div className="absolute inset-y-0 w-px bg-foreground/70" style={{ left: `${NOW_PCT}%` }} />
              <span className="tabular absolute top-0 -translate-x-1/2 rounded-b-sm bg-foreground px-1 text-xs leading-4 font-medium text-background" style={{ left: `${NOW_PCT}%` }}>
                {hhmm(NOW)}
              </span>
            </div>
          </div>
        </div>
      </Card>

      <aside aria-label="Detalhes da estadia" className="grid content-start gap-4">
        {selected ? <StayPanel g={guestById(selected)} stage={stage} sendLeft={sendLeft} onClose={() => set({ hospede: null })} />
          : <WeekPanel onSelect={(id) => set({ hospede: id })} stage={stage} />}
      </aside>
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
    </div>
  );
}

/* ─── One stay ─────────────────────────────────────────────────────────────── */
const TONE = {
  safety: 'border-destructive/50 bg-destructive-muted text-destructive',
  'needs-you': 'border-warning/50 bg-warning-muted text-warning',
  queued: 'border-warning/50 bg-warning-muted text-warning',
  'with-aurelia': 'border-ai/30 bg-ai-muted text-ai',
  owned: 'border-border bg-background text-foreground',
} as const;
const STATE_ICON = { safety: ShieldAlert, 'needs-you': CircleAlert, queued: Hourglass, 'with-aurelia': Sparkles, owned: Hourglass } as const;
const STATE_WORD = { safety: 'Segurança', 'needs-you': 'Precisa de você', queued: 'Aguardando envio', 'with-aurelia': 'Com a Aurelia', owned: 'Com você' } as const;

function StayRow({ g, dense, stage, sendLeft, selected, onSelect }: {
  g: Guest; dense: boolean; stage: CaseStage; sendLeft: number | null; selected: boolean; onSelect: () => void;
}) {
  const e = excOf(g.id);
  const st = e ? excState(e, stage) : null;
  const from = pct(g.arrival + 'T14:00');
  const to = pct(g.departure + 'T11:00');
  const clippedLeft = new Date(g.arrival + 'T14:00').getTime() < START;
  const hartleyServices = g.id === 'hartley' ? services.filter((x) => x.at && x.id !== 'boat') : [];
  const done = st === 'queued' || st === 'with-aurelia' || st === 'owned';
  const Icon = st ? STATE_ICON[st] : null;

  return (
    <div role="row" aria-selected={selected}
      className={cn('group/row relative grid grid-cols-[220px_minmax(0,1fr)] border-b last:border-b-0 transition-colors', selected ? 'bg-accent' : 'hover:bg-muted/40')}>
      <div role="rowheader" className={cn('flex items-center gap-2 px-4', dense ? 'py-1.5' : 'py-3')}>
        <GuestAvatar name={g.name} size={dense ? 'sm' : 'md'} />
        <button type="button" onClick={onSelect} aria-pressed={selected} aria-label={`Ver estadia: ${g.name}`}
          className="grid min-w-0 text-left leading-tight outline-none after:absolute after:inset-y-0 after:left-0 after:w-[220px] focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50 focus-visible:after:ring-inset">
          <span className="truncate text-sm font-medium">{g.name}</span>
          {!dense && <span className="flex items-center gap-1.5 text-xs text-muted-foreground">{placeOf(g.id)}{g.vip && <Badge variant="outline" className="py-0">VIP</Badge>}</span>}
        </button>
      </div>

      <div role="gridcell" className="relative" style={{ minHeight: dense ? 36 : 64 }}>
        {/* day lines */}
        <div aria-hidden className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${DAYS}, minmax(0,1fr))` }}>
          {days.map((_, i) => <div key={i} className={cn('border-l', i === 0 && 'bg-muted/30')} />)}
        </div>
        {/* the stay */}
        <div aria-hidden className={cn('absolute rounded-md border bg-muted', clippedLeft && 'rounded-l-none border-l-0', dense ? 'top-2.5 h-4' : 'top-[30px] h-6')}
          style={{ left: `${from}%`, width: `${Math.max(1, to - from)}%` }} />

        {/* services Aurelia already holds (Hartley) */}
        {hartleyServices.map((x) => (
          <Tooltip key={x.id}>
            <TooltipTrigger asChild>
              <span tabIndex={0} aria-label={`${x.name}, ${x.when}, confirmado`}
                className="absolute top-[34px] flex size-4 -translate-x-1/2 items-center justify-center rounded-full bg-success text-white outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                style={{ left: `${pct(x.at!)}%` }}>
                <Check className="size-2.5" aria-hidden />
              </span>
            </TooltipTrigger>
            <TooltipContent>{x.name} · {x.when} · confirmado</TooltipContent>
          </Tooltip>
        ))}

        {e && st && Icon && !dense && (
          <>
            {/* lead time: from the moment to act to the experience it protects */}
            {!done && pct(e.experience.at) - pct(e.actBy) > 2 && (
              <span aria-hidden className="absolute top-[14px] h-0 border-t border-dashed border-foreground/40"
                style={{ left: `${pct(e.actBy)}%`, width: `${pct(e.experience.at) - pct(e.actBy)}%` }} />
            )}
            {/* deadline to act, above the stay */}
            <span className="absolute top-[6px] flex -translate-x-1/2 items-center gap-1" style={{ left: `${pct(done ? '2027-06-08T09:24' : e.actBy)}%` }}>
              <span className={cn('flex size-4 items-center justify-center rounded-full border bg-background', done ? 'border-success text-success' : 'border-foreground/40 text-foreground')} aria-hidden>
                {done ? <Send className="size-2.5" /> : <Clock className="size-2.5" />}
              </span>
            </span>
            <span className="tabular absolute top-[5px] z-[1] rounded-sm bg-background px-1 text-xs font-medium whitespace-nowrap" style={{ left: `calc(${pct(done ? '2027-06-08T09:24' : e.actBy)}% + 10px)` }}>
              {done ? (st === 'queued' ? `sai em ${sendLeft} s` : 'enviada 09:24') : `agir até ${hhmm(e.actBy)}`}
            </span>
            {/* supplier expiry (the hold on B) */}
            {e.expires && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <span tabIndex={0} aria-label={`${e.expires.label} vence ${dayTime(e.expires.at)}`}
                    className="absolute top-[6px] flex size-4 -translate-x-1/2 items-center justify-center rounded-full border border-foreground/40 bg-background outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    style={{ left: `${pct(e.expires.at)}%` }}>
                    <Lock className="size-2.5" aria-hidden />
                  </span>
                </TooltipTrigger>
                <TooltipContent>Pré-reserva da B vence {dayTime(e.expires.at)}</TooltipContent>
              </Tooltip>
            )}
            {/* the experience, on the stay */}
            <button type="button" onClick={onSelect} aria-label={`${e.experience.label}, ${dayTime(e.experience.at)}: ${STATE_WORD[st]}`}
              className={cn('absolute top-[28px] z-10 flex h-7 max-w-[160px] items-center gap-1 rounded-md border px-1.5 text-xs font-medium whitespace-nowrap shadow-xs outline-none transition-transform hover:-translate-y-px focus-visible:ring-[3px] focus-visible:ring-ring/50', TONE[st])}
              style={{ left: `clamp(0px, calc(${pct(e.experience.at)}% - 10px), calc(100% - 160px))` }}>
              <Icon className="size-3.5 shrink-0" aria-hidden /><span className="truncate">{e.experience.label}</span>
            </button>
          </>
        )}
        {e && st && Icon && dense && (
          <span aria-label={`${e.experience.label}: ${STATE_WORD[st]}`} className={cn('absolute top-2 flex size-5 -translate-x-1/2 items-center justify-center rounded-full border', TONE[st])} style={{ left: `${pct(e.experience.at)}%` }}>
            <Icon className="size-3" aria-hidden />
          </span>
        )}
      </div>
    </div>
  );
}

/* ─── Side panel: the week when nothing is selected, the stay when one is ──── */
function WeekPanel({ onSelect, stage }: { onSelect: (id: string) => void; stage: CaseStage }) {
  const deadlines = [...exceptions].sort((a, b) => a.actBy.localeCompare(b.actBy));
  const arrivals = days.map((d) => ({ d, n: guests.filter((g) => g.stay === 'arriving' && g.arrival === d.toISOString().slice(0, 10)).length })).filter((x) => x.n > 0);
  return (
    <>
      <Card className="gap-3 py-4">
        <CardHeader className="px-4">
          <CardTitle className="text-sm">Prazos para agir</CardTitle>
          <CardDescription className="text-xs">Antes da data de cada experiência</CardDescription>
        </CardHeader>
        <CardContent className="px-2">
          <ul className="grid">
            {deadlines.map((e) => {
              const st = excState(e, stage);
              const closed = st === 'with-aurelia' || st === 'owned' || st === 'queued';
              return (
                <li key={e.id}>
                  <button type="button" onClick={() => onSelect(e.guestId)}
                    className="grid w-full grid-cols-[64px_1fr] items-baseline gap-2 rounded-md px-2 py-1.5 text-left text-sm outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50">
                    <span className={cn('tabular text-xs', closed ? 'text-muted-foreground line-through' : 'font-medium')}>{dayTime(e.actBy)}</span>
                    <span className="grid leading-tight">
                      <span className={cn('truncate', closed && 'text-muted-foreground')}>{guestById(e.guestId).name.replace('Família ', '')}</span>
                      <span className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                        {st === 'safety' && <ShieldAlert className="size-3 text-destructive" aria-label="Segurança" />}
                        {closed ? STATE_WORD[st] : `${e.experience.label} · ${dayTime(e.experience.at)}`}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>
      <Card className="gap-3 py-4">
        <CardHeader className="px-4"><CardTitle className="text-sm">Chegadas</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-1.5 px-4">
          {arrivals.map(({ d, n }) => <Badge key={d.getTime()} variant="outline" className="tabular font-normal"><LogIn />{WEEKDAYS[d.getDay()]} {d.getDate()} · {n}</Badge>)}
        </CardContent>
      </Card>
    </>
  );
}

function StayPanel({ g, stage, sendLeft, onClose }: { g: Guest; stage: CaseStage; sendLeft: number | null; onClose: () => void }) {
  const e = excOf(g.id);
  const st = e ? excState(e, stage) : null;
  const isHartley = g.id === 'hartley';
  type Ev = { at: string; icon: ReactNode; text: ReactNode; meta?: string; muted?: boolean };
  const evs: Ev[] = [];
  const arrive = g.arrival + 'T14:00';
  if (new Date(arrive).getTime() >= START) evs.push({ at: arrive, icon: <LogIn />, text: 'Chegada' });
  evs.push({ at: g.departure + 'T11:00', icon: <LogOut />, text: 'Saída' });
  if (e && st) {
    const closed = st !== 'needs-you' && st !== 'safety';
    evs.push({ at: e.actBy, icon: closed ? <Check /> : <Clock />, muted: closed,
      text: closed ? <span className="line-through">Agir até {hhmm(e.actBy)}</span> : <b className="font-medium">Agir até {hhmm(e.actBy)}</b>,
      meta: closed ? (st === 'queued' ? `Aguardando envio · ${sendLeft} s` : 'Mensagem enviada ter 09:24') : relDue(e.actBy) });
    if (e.expires) evs.push({ at: e.expires.at, icon: <Lock />, text: `Pré-reserva da B vence`, meta: 'Fornecedor' });
    evs.push({ at: e.experience.at, icon: <CalendarClock />, text: <b className="font-medium">{e.experience.label}</b>, meta: STATE_WORD[st] });
  }
  if (isHartley) services.filter((x) => x.at && x.id !== 'boat').forEach((x) => evs.push({ at: x.at!, icon: <Check className="text-success" />, text: x.name, meta: 'Confirmado pela Aurelia' }));
  evs.sort((a, b) => a.at.localeCompare(b.at));
  const log = handledOvernight.filter((l) => l.guestId === g.id);

  return (
    <Card className="relative gap-4 py-4 animate-in fade-in-0 slide-in-from-right-1 duration-200 motion-reduce:animate-none">
      <CardHeader className="px-4">
        <CardTitle className="flex items-center gap-2"><GuestAvatar name={g.name} size="md" />{g.name}</CardTitle>
        <CardDescription className="flex flex-wrap items-center gap-1.5 text-xs">{g.room ? `Quarto ${g.room}` : 'Quarto a atribuir'} · {dayMonth(g.arrival)} → {dayMonth(g.departure)}{g.vip && <Badge variant="outline" className="py-0">VIP</Badge>}</CardDescription>
        <Button variant="ghost" size="icon" className="absolute top-3 right-3 size-7" onClick={onClose} aria-label="Fechar detalhes"><X /></Button>
      </CardHeader>
      <CardContent className="relative grid gap-4 px-4">
        {e && st && (
          <div className="grid gap-1.5">
            <span className="flex items-center gap-2">
              <Badge variant={st === 'safety' ? 'destructive' : st === 'with-aurelia' ? 'ai' : st === 'owned' ? 'outline' : 'warning'}>
                {(() => { const I = STATE_ICON[st]; return <I />; })()}{STATE_WORD[st]}
              </Badge>
              <span className="text-xs text-muted-foreground">{e.kind}</span>
            </span>
            <p className="text-sm font-medium">{e.title}</p>
            <p className="text-sm text-muted-foreground">{e.short}</p>
          </div>
        )}
        <ol className="relative grid gap-2.5 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-px before:bg-border" aria-label="Na linha do tempo">
          {evs.map((x, i) => (
            <li key={i} className={cn('relative grid grid-cols-[16px_1fr_auto] items-start gap-2 text-sm', x.muted && 'text-muted-foreground')}>
              <span className="relative z-10 mt-0.5 flex size-4 items-center justify-center bg-card [&>svg]:size-3.5" aria-hidden>{x.icon}</span>
              <span className="grid leading-snug">{x.text}{x.meta && <span className="text-xs text-muted-foreground">{x.meta}</span>}</span>
              <span className="tabular text-xs text-muted-foreground">{dayTime(x.at)}</span>
            </li>
          ))}
        </ol>
        {log.length > 0 && (
          <>
            <Separator />
            <div className="grid gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">Feito pela Aurelia esta noite</span>
              {log.map((l) => <span key={l.at} className="flex items-start gap-2 text-sm"><Check className="mt-0.5 size-3.5 shrink-0 text-success" aria-hidden />{l.text}</span>)}
            </div>
          </>
        )}
        {e && (isHartley ? (
          <Button asChild className="w-full"><Link to={PATHS.case}>{st === 'needs-you' ? 'Abrir caso' : 'Ver acompanhamento'}<ArrowRight /></Link></Button>
        ) : (
          <p className="flex items-center gap-1.5 rounded-md border border-dashed px-3 py-2 text-sm text-muted-foreground"><Lock className="size-3.5" aria-hidden />{UNAVAILABLE}</p>
        ))}
      </CardContent>
    </Card>
  );
}

