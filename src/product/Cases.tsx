// "Casos": the workspace's one place. A title, the switch between three organisations of the same cases, Aurelia's
// synthesis with the state of the morning in one line, and the scopes (Precisa de você, Todos…) as one strip of
// filters shared by the three views. Only the body changes with the view; the cases, their
// states and everything Sofia did live in the session, not in a view.
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { ArrowRight, CalendarRange, Clock, Columns3, List, LogIn, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';
import { guestById, guests } from '../data/scenario';
import { CLOCK, PERSPECTIVES, type Perspective } from '../session';
import { AureliaAvatar, Who, hhmm, isUrgent, relDue } from './shared';
import { useCases } from './model';
import { SCOPES, defaultScope, useCaseSheet, useScope, type ScopeId, useEntryIntro } from './caseui';
import { AureliaMark } from '@/components/aurelia-mark';
import { InboxTools } from './Inbox';

const ICONS: Record<Perspective, typeof List> = { inbox: List, timeline: CalendarRange, kanban: Columns3 };
const HINT: Record<Perspective, string> = {
  inbox: 'Por prioridade, risco e prazo',
  timeline: 'Por tempo, hóspedes e estadias',
  kanban: 'Por estado operacional',
};
// Cases that need her AND are due today: worded as a deadline, so it never reads as a second count of the
// "Precisa de você" scope (which also holds tomorrow's).
export const needsYou = (n: number) => (n === 0 ? 'Nada vence hoje' : n === 1 ? '1 vence hoje' : `${n} vencem hoje`);

export function ViewSwitch({ view }: { view: Perspective }) {
  const navigate = useNavigate();
  const { scope } = useScope();
  const [params] = useSearchParams();
  return (
    <ToggleGroup type="single" size="sm" value={view} aria-label="Visualização dos casos" className="w-fit gap-0.5 rounded-lg bg-muted p-0.5"
      onValueChange={(v) => {
        if (!v) return;
        // The open case travels with her: switching the view never closes what she is looking at.
        const keep = new URLSearchParams(); const c = params.get('caso'); const a = params.get('aba'); const e = scope.id;
        if (e !== defaultScope(PERSPECTIVES[v as Perspective].path)) keep.set('escopo', e); for (const k of ['ordem', 'filtro', 'feitos']) { const v = params.get(k); if (v) keep.set(k, v); } if (c) keep.set('caso', c); if (c && a) keep.set('aba', a); if (c && params.get('expandido')) keep.set('expandido', '1');
        navigate(PERSPECTIVES[v as Perspective].path + (keep.size ? `?${keep}` : ''));
      }}>
      {(Object.keys(PERSPECTIVES) as Perspective[]).map((k) => {
        const Icon = ICONS[k];
        return (
          <ToggleGroupItem key={k} value={k} title={HINT[k]} aria-label={PERSPECTIVES[k].label}
            className="h-7 gap-1.5 rounded-md px-3 text-xs text-muted-foreground hover:bg-transparent data-[state=on]:bg-background data-[state=on]:font-semibold data-[state=on]:text-foreground data-[state=on]:shadow-xs">
            <Icon />{PERSPECTIVES[k].label}
          </ToggleGroupItem>
        );
      })}
    </ToggleGroup>
  );
}

// Compact composition: the case open beside the view (drawer) or a narrow work area. One reading for the scope strip
// and the Inbox, so both change together. Never a smaller font: fewer columns and a strip that scrolls on its own.
const Compact = createContext(false);
export const useCompact = () => useContext(Compact);
const WIDE_MIN = 1000; // px of work area for the six columns of the Inbox and the tall scope filters

export function CasesFrame({ view, children }: { view: Perspective; children: ReactNode }) {
  const { today, next, all, now } = useCases();
  const { scope, inScope } = useScope();
  const { id: openId, expanded } = useCaseSheet();
  const n = all.filter(inScope).length;
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1200);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    setWidth(el.clientWidth);
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const intro = useEntryIntro(); // entering from the case study: already the layout it will have next to the case
  const compact = (!!openId && !expanded) || intro || width < WIDE_MIN;
  return (
    <Compact.Provider value={compact}>
      <div ref={ref} className="flex min-h-0 min-w-0 flex-1 flex-col" data-compact={compact ? 'true' : 'false'}>
        <header className="grid min-w-0 gap-3.5 px-6 pt-6 pb-5">
          {/* The cases are the title; the views (same cases, three arrangements) sit on its line, to the right.
              The scope count stays for screen readers only: the scope strip already shows every count. */}
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-2xl font-semibold tracking-tight">Casos</h1>
            <span className="sr-only" data-scope-count={n}>{scope.id === 'todos' ? `${n} casos no total · ${guests.length} hóspedes` : `Neste escopo: ${n} ${n === 1 ? 'caso' : 'casos'}`}</span>
            <div className="flex items-center gap-2"><span className="text-xs text-muted-foreground" aria-hidden>Visualização</span><ViewSwitch view={view} /></div>
          </div>
          {/* The shift's indicators are global (every case, whatever the scope), labelled as such. The synthesis is the
              Aurelia reading all of them: a capability of the workspace, not a fourth view. */}
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <ShiftSynthesis />
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1" aria-label="Indicadores do turno, todos os casos">
              <span>No turno:</span>
              <span className="font-medium text-foreground">{needsYou(today.length)}</span>
              {next?.actBy && (
                // Only the distance shows (Léo, 10/12): the clock says it is a deadline; the hour stays for screen readers and on hover.
                <span className={cn('flex items-center gap-1', isUrgent(next.actBy, now) && 'font-medium text-warning')} title={`Próximo prazo às ${hhmm(next.actBy)}`}>
                  <Clock className="size-3.5" aria-hidden /><span className="sr-only">Próximo prazo às {hhmm(next.actBy)}, </span>{relDue(next.actBy, now)}
                </span>
              )}
            </span>
          </div>
          <Separator className="mt-1" />
          {/* Uma linha: os estados à esquerda; na Inbox, ordenação e Filtros à direita (Léo, 20/12). */}
          <div className="flex min-w-0 items-center gap-3">
            <div className="min-w-0 flex-1"><ScopeFilters /></div>
            {view === 'inbox' && <InboxTools />}
          </div>
        </header>
        <div key={view} className="flex min-h-0 flex-1 flex-col animate-in fade-in-0 slide-in-from-bottom-1 duration-200 motion-reduce:animate-none">
          {children}
        </div>
      </div>
    </Compact.Provider>
  );
}

// The five scopes as one strip of filters, always one size, the small one (Léo, 20/12): icon, label, live count,
// selected state; opening a case no longer resizes them. The counts are the model's states
// (the same the views read), so they move with what happens in the session; they never follow the Inbox's own
// complementary filters. Changing the scope keeps the open case when it belongs there; otherwise the case closes.
export function ScopeFilters() {
  const { all, byId } = useCases();
  const { scope } = useScope();
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const choose = (v: string) => {
    if (!v) return;
    const next = SCOPES.find((x) => x.id === v)!;
    const p = new URLSearchParams(params);
    if (next.id === defaultScope(pathname)) p.delete('escopo'); else p.set('escopo', next.id);
    const open = p.get('caso') ? byId(p.get('caso')!) : undefined;
    if (open && next.state && open.state !== next.state) { p.delete('caso'); p.delete('aba'); p.delete('expandido'); }
    setParams(p);
  };
  // In a narrow area the five filters may not fit: the strip scrolls locally and fades at the edge that has more,
  // so the hidden ones are perceptible (and every one stays reachable by keyboard).
  const strip = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState<{ l: boolean; r: boolean }>({ l: false, r: false });
  useLayoutEffect(() => {
    const el = strip.current; if (!el) return;
    const read = () => setMore({ l: el.scrollLeft > 1, r: el.scrollLeft + el.clientWidth < el.scrollWidth - 1 });
    read();
    const ro = new ResizeObserver(read); ro.observe(el);
    el.addEventListener('scroll', read, { passive: true });
    return () => { ro.disconnect(); el.removeEventListener('scroll', read); };
  }, []);
  const fade = more.l && more.r ? '[mask-image:linear-gradient(to_right,transparent,black_40px,black_calc(100%-40px),transparent)]'
    : more.r ? '[mask-image:linear-gradient(to_right,black_calc(100%-40px),transparent)]'
      : more.l ? '[mask-image:linear-gradient(to_right,transparent,black_40px)]' : '';
  return (
    <div ref={strip} className={cn('-ml-6 min-w-0 overflow-x-auto pl-6 [scrollbar-width:none]', fade)} data-scope-strip data-more={more.r ? 'right' : more.l ? 'left' : undefined}
      onFocus={(e) => (e.target as HTMLElement).scrollIntoView?.({ block: 'nearest', inline: 'nearest' })}>
      <ToggleGroup type="single" value={scope.id} onValueChange={choose} aria-label="Escopo dos casos"
        className="w-max gap-2 rounded-none">
        {SCOPES.map((x) => {
          const n = x.state ? all.filter((c) => c.state === x.state).length : all.length;
          return (
            <ToggleGroupItem key={x.id} value={x.id as ScopeId} aria-label={`${x.label}: ${n}`} data-scope={x.id}
              className={cn(
                'rounded-lg border bg-background text-foreground shadow-none first:rounded-lg last:rounded-lg hover:bg-muted/60 hover:text-foreground data-[state=on]:border-foreground/15 data-[state=on]:bg-muted',
                'h-8 flex-none gap-1.5 px-3 text-sm',
              )}>
              <x.icon className={cn('size-4', x.tone)} aria-hidden />
              <span>{x.label}</span><span className="tabular-nums font-medium text-muted-foreground">{n}</span>
            </ToggleGroupItem>
          );
        })}
      </ToggleGroup>
    </div>
  );
}

/* ─── The synthesis: what the old Briefing view did, as a capability of the workspace ───
   Computed from the cases and the session: one sentence, what changed, the rest in numbers that lead somewhere.
   It does not retell the cases and it takes no free-form question: the prototype does not interpret one. */
const short = (name: string) => name.replace('Família ', '').split(' ').slice(-1)[0];

export function ShiftSynthesis() {
  const { all, today, next, inState, s } = useCases();
  const { open: openCase } = useCaseSheet();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState(false);
  // /aurelia/briefing and ?sintese=1 arrive here: the synthesis opens over the view she prefers.
  useEffect(() => {
    if (params.get('sintese') !== '1') return;
    setOpen(true);
    const p = new URLSearchParams(params); p.delete('sintese'); setParams(p, { replace: true });
  }, [params, setParams]);

  const safety = today.find((c) => c.safety);
  const n = ['Nada precisa', 'Um caso precisa', 'Dois casos precisam', 'Três casos precisam', 'Quatro casos precisam'][today.length] ?? `${today.length} casos precisam`;
  // What happened since the shift began (09:10): the only events the data cannot know in advance.
  const changes = all.flatMap((c) => c.log.filter((a) => a.at.startsWith('ter') && a.at >= 'ter 09:10').map((a) => ({ c, a })))
    .sort((x, y) => y.a.at.localeCompare(x.a.at)).slice(0, 4);
  const arrivals = guests.filter((g) => g.arrival === '2027-06-08').length;
  const departures = guests.filter((g) => g.departure === '2027-06-08').length;
  const go = (path: string) => { setOpen(false); navigate(path); };
  const counts: { label: string; n: number; to: string; icon?: ReactNode }[] = [
    { label: 'Em andamento com a Aurelia', n: inState('with-aurelia').length, to: PERSPECTIVES.kanban.path },
    { label: 'Aguardando resposta ou fornecedor', n: inState('waiting').length, to: PERSPECTIVES.kanban.path },
    { label: 'Concluídos', n: inState('done').length, to: PERSPECTIVES.kanban.path },
  ];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="h-6 gap-1 rounded-md bg-ai-muted px-2 text-xs text-ai hover:bg-ai-muted/70 hover:text-ai data-[state=open]:ring-1 data-[state=open]:ring-ai/30 [&_svg:not([class*='size-'])]:size-3.5" title="O que a Aurelia lê em todos os casos agora">
          <AureliaMark />Síntese
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[420px] p-0" aria-label="Síntese da Aurelia">
        <div className="grid gap-3 p-4">
          <p className="flex items-center gap-2 text-xs text-muted-foreground"><AureliaAvatar size="xs" />Síntese da Aurelia · ter {CLOCK[s.clock]}</p>
          <p className="text-base leading-snug font-medium text-balance">
            {n} de você hoje.
            {safety && <> O mais sensível é a <button type="button" className="text-destructive underline-offset-2 hover:underline" onClick={() => { setOpen(false); openCase(safety.id); }}>alergia dos {short(guestById(safety.guestId).name)}</button>.</>}
            {next?.actBy && <> O próximo prazo é {next.id === 'hartley' ? 'o barco dos Hartley' : `o ${next.title.toLowerCase()} dos ${short(guestById(next.guestId).name)}`}, às {hhmm(next.actBy)}.</>}
          </p>
        </div>
        {changes.length > 0 && (
          <>
            <Separator />
            <div className="grid gap-2 p-4">
              <p className="text-xs font-medium text-muted-foreground">Desde o início do turno</p>
              <ul className="grid gap-1">
                {changes.map(({ c, a }, i) => (
                  <li key={i}>
                    <button type="button" onClick={() => { setOpen(false); openCase(c.id); }}
                      className="grid w-full grid-cols-[20px_1fr_auto] items-center gap-2 rounded-md px-1 py-1 text-left text-sm outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50">
                      <Who who={a.who} size="sm" /><span className="truncate">{short(guestById(c.guestId).name)} · {a.text}</span><span className="tabular-nums text-xs text-muted-foreground">{a.at.slice(4)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
        <Separator />
        <div className="grid gap-1 p-2">
          {counts.map((k) => (
            <button key={k.label} type="button" onClick={() => go(k.to)}
              className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50">
              <span>{k.label}</span><span className="flex items-center gap-1.5"><span className="tabular-nums font-medium">{k.n}</span><ArrowRight className="size-3.5 text-muted-foreground" aria-hidden /></span>
            </button>
          ))}
          <button type="button" onClick={() => go(`${PERSPECTIVES.timeline.path}?estadias=chegadas`)}
            className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50">
            <span>Movimento de hoje</span><span className="tabular-nums flex items-center gap-1.5 text-muted-foreground"><LogIn className="size-3.5" aria-hidden />{arrivals}<LogOut className="ml-1 size-3.5" aria-hidden />{departures}<ArrowRight className="size-3.5" aria-hidden /></span>
          </button>
        </div>
        <Separator />
        <p className="px-4 py-2.5 text-xs text-muted-foreground">Escrita a partir dos casos e do que você fez nesta sessão. Não responde perguntas livres.</p>
      </PopoverContent>
    </Popover>
  );
}
