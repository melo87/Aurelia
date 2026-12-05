// The shared pattern for a case's details. One model, one set of components, two compositions:
// · CaseSheet — a contextual panel over whichever view she came from (Inbox, Timeline, Kanban, search).
// · CasePage / Hartley's workspace — the same pieces with room to work, when an intervention needs more space.
// Always visible: nature, state, owner, the deadline to act and the experience date, and Aurelia's reading of the
// case. On demand, in tabs: Contexto, Atividades, Intervenção, Comunicação.
import { useEffect, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowLeft, FlaskConical, Link2, Lock, Maximize2, X } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { anniversaryFact, budgetCapEur, guestById, limits as hartleyLimits } from '../data/scenario';
import { PATHS, PERSPECTIVES, useSession } from '../session';
import { AureliaAvatar, GuestAvatar, SofiaAvatar, WEEKDAYS, Who, dayTime, eur, isUrgent, relDue } from './shared';
import { useCases, type LiveCase } from './model';
import { KindBadge, STATE_ICON, StateBadge, useCaseSheet, type DetailTab } from './caseui';
import { HartleyBrief, HartleyComms, NakamuraComms, NakamuraIntervention, OkaforComms, OkaforIntervention } from './interventions';

export const pathOf = (c: { id: string }) => (c.id === 'hartley' ? PATHS.case : `/aurelia/casos/${c.id}`);
const dayMonth = (d: string) => { const x = new Date(d + 'T12:00'); return `${WEEKDAYS[x.getDay()]} ${x.getDate()} jun`; };

/* ─── What stays visible ────────────────────────────────────────────────────── */
function Fact({ label, children, tone }: { label: string; children: ReactNode; tone?: 'warning' }) {
  return (
    <div className="grid min-w-0 gap-0.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={cn('text-sm leading-snug font-medium', tone === 'warning' && 'text-warning')}>{children}</dd>
    </div>
  );
}

export function KeyFacts({ c, className }: { c: LiveCase; className?: string }) {
  const open = c.state === 'needs-you' && c.actBy;
  const hold = c.expires && c.state !== 'done';
  return (
    <dl className={cn('grid gap-4 rounded-lg border px-4 py-3', hold ? 'grid-cols-4' : 'grid-cols-3', className)}>
      {open
        ? <Fact label="Agir até" tone={isUrgent(c.actBy!) ? 'warning' : undefined}><span className="grid"><span className="tabular-nums">{dayTime(c.actBy!)}</span><span className="text-xs font-normal text-muted-foreground">{relDue(c.actBy!)}</span></span></Fact>
        : <Fact label={c.state === 'done' ? 'Concluído' : 'Volta para você'}>{c.state === 'done' ? (c.log[0]?.at ?? '—') : (c.returnsWhen ?? '—')}</Fact>}
      <Fact label="Experiência">{c.experience ? <span className="tabular-nums">{dayTime(c.experience.at)}</span> : 'Sem data'}</Fact>
      <Fact label={c.waitingOn && c.state === 'waiting' ? 'Aguarda' : c.state === 'done' ? 'Fechado por' : 'Responsável'}>
        {c.waitingOn && c.state === 'waiting'
          ? <span>{c.waitingOn}{c.owner === 'sofia' && <span className="text-muted-foreground"> · com você</span>}</span>
          : <span className="flex items-center gap-1.5">{c.owner === 'sofia' ? <SofiaAvatar size="xs" /> : <AureliaAvatar size="xs" />}{c.owner === 'sofia' ? 'Você' : 'Aurelia'}</span>}
      </Fact>
      {hold && <Fact label={c.expires!.label === 'pré-reserva' ? 'Pré-reserva da B' : c.expires!.label}><span className="flex items-center gap-1"><Lock className="size-3.5 shrink-0 text-muted-foreground" aria-hidden /><span className="tabular-nums">vence {dayTime(c.expires!.at)}</span></span></Fact>}
    </dl>
  );
}

// Aurelia's reading of the case, computed from its data and the session. It adds; it never replaces the facts.
export function Synthesis({ c }: { c: LiveCase }) {
  return (
    <p className="flex items-start gap-2 rounded-lg border border-ai/15 bg-ai-muted px-3 py-2.5 text-sm leading-snug" aria-label="Síntese da Aurelia">
      <AureliaAvatar size="sm" className="mt-px" /><span>{c.synthesis}</span>
    </p>
  );
}

export function CaseTitle({ c, as: H = 'h2', className, title }: { c: LiveCase; as?: 'h1' | 'h2'; className?: string; title?: string }) {
  const g = guestById(c.guestId);
  return (
    <div className={cn('grid gap-2', className)}>
      <span className="flex flex-wrap items-center gap-2"><KindBadge c={c} /><StateBadge c={c} />{c.owner === 'sofia' && c.state !== 'needs-you' && c.state !== 'done' && <Badge variant="outline" className="font-normal"><SofiaAvatar size="xs" className="-ml-1" />Com você</Badge>}</span>
      <H className={cn('font-semibold tracking-tight', H === 'h1' ? 'text-2xl' : 'text-xl')}>{title ?? c.title}</H>
      <span className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <GuestAvatar name={g.name} size="sm" /><span className="font-medium text-foreground">{g.name}</span>
        <span aria-hidden>·</span><span>{g.room ? `Quarto ${g.room}` : `Chega ${dayMonth(g.arrival)}`}</span>
        {g.vip && <Badge variant="outline">VIP</Badge>}
      </span>
    </div>
  );
}

/* ─── On demand ─────────────────────────────────────────────────────────────── */
function Prop({ label, children, simulated }: { label: string; children: ReactNode; simulated?: boolean }) {
  return (
    <div className="grid grid-cols-[96px_1fr] items-baseline gap-3 py-1.5 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0">{children}{simulated && <Badge variant="outline" className="ml-1.5 h-4 gap-1 px-1 py-0 align-middle font-normal"><FlaskConical className="size-2.5" />simulado</Badge>}</dd>
    </div>
  );
}

export function ContextSection({ c }: { c: LiveCase }) {
  const { s } = useSession();
  const { all } = useCases();
  const { open } = useCaseSheet();
  const g = guestById(c.guestId);
  const nights = Math.round((new Date(g.departure).getTime() - new Date(g.arrival).getTime()) / 864e5);
  const related = all.filter((x) => x.guestId === c.guestId && x.id !== c.id);
  const limits = c.id === 'hartley' ? hartleyLimits : c.limits;
  const isH = c.id === 'hartley';
  return (
    <div className="grid gap-4">
      <dl className="grid divide-y">
        {c.service && <Prop label="Serviço">{c.service}</Prop>}
        {isH && <>
          <Prop label="Prefere">Tranquilo e íntimo <span className="text-muted-foreground">· pedido</span></Prop>
          <Prop label="Barco até">{eur(budgetCapEur)} <span className="text-muted-foreground">· preferência, não limite</span></Prop>
          {s.note && <Prop label="Aniversário"><span className="inline-flex flex-wrap items-center gap-1.5">{anniversaryFact.value}<Badge variant="outline" className="h-5 gap-1 px-1.5 font-normal"><SofiaAvatar size="xs" className="-ml-0.5" />Você</Badge><span className="text-xs text-muted-foreground">{s.profile ? 'salvo no perfil' : 'só neste caso'}</span></span></Prop>}
          <Prop label="Histórico">2ª estadia <span className="text-muted-foreground">· jun 2024 · e-mail, em inglês</span></Prop>
        </>}
        {c.context?.map((p) => <Prop key={p.label} label={p.label} simulated={p.simulated}>{p.value}{p.source && <span className="text-muted-foreground"> · {p.source}</span>}</Prop>)}
        <Prop label="Estadia">{dayMonth(g.arrival)} → {dayMonth(g.departure)} <span className="text-muted-foreground">· {nights} noites · {g.room ? `quarto ${g.room}` : 'quarto a atribuir'}</span></Prop>
        {c.expires && c.state === 'done' && <Prop label="Fornecedor"><span className="flex items-center gap-1.5"><Lock className="size-3.5 text-muted-foreground" aria-hidden />{c.expires.label === 'pré-reserva' ? 'Pré-reserva da B' : c.expires.label} vence {dayTime(c.expires.at)}</span></Prop>}
      </dl>

      {(c.depends?.length || related.length > 0) && (
        <section className="grid gap-1.5" aria-label="Ligações">
          <h3 className="text-xs font-medium text-muted-foreground">Ligações</h3>
          <ul className="grid gap-1">
            {c.depends?.filter((d) => !d.caseId || !related.some((r) => r.id === d.caseId)).map((d) => (
              <li key={d.label} className="flex items-center gap-2 text-sm"><Link2 className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                {d.caseId ? <Button variant="link" className="h-auto p-0" onClick={() => open(d.caseId!)}>{d.label}</Button> : d.label}
              </li>
            ))}
            {related.map((r) => {
              const I = STATE_ICON[r.state];
              return (
                <li key={r.id}>
                  <button type="button" onClick={() => open(r.id)} className="flex w-full items-center gap-2 rounded-md px-1 py-1 text-left text-sm outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50">
                    <I className={cn('size-3.5 shrink-0', r.state === 'done' ? 'text-success' : r.state === 'needs-you' ? 'text-warning' : 'text-muted-foreground')} aria-hidden />
                    <span className="grid min-w-0 flex-1 leading-tight"><span className="truncate">{r.title}</span><span className="truncate text-xs text-muted-foreground">{r.status}</span></span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {limits && limits.length > 0 && (
        <Accordion type="single" collapsible className="rounded-lg border px-3">
          <AccordionItem value="limits" className="border-b-0">
            <AccordionTrigger className="py-2.5 text-sm hover:no-underline">
              <span className="flex items-center gap-2"><Lock className="size-3.5 text-muted-foreground" aria-hidden />A Aurelia nunca, neste caso<Badge variant="secondary" className="tabular-nums h-5 px-1.5">{limits.length}</Badge></span>
            </AccordionTrigger>
            <AccordionContent>
              <ul className="grid gap-1.5">{limits.map((l) => <li key={l} className="flex items-start gap-2 text-sm"><Lock className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />{l}</li>)}</ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )}
    </div>
  );
}

export function ActivitySection({ c }: { c: LiveCase }) {
  return (
    <ol className="relative grid gap-3 before:absolute before:top-2 before:bottom-2 before:left-[9px] before:w-px before:bg-border" aria-label="Atividade do caso">
      {c.log.map((a, i) => (
        <li key={i} className="relative grid grid-cols-[20px_1fr] gap-2.5 text-sm">
          <span className="relative z-10 rounded-full bg-background"><Who who={a.who} size="sm" /></span>
          <span className="grid leading-snug">
            <span><b className="font-medium">{a.who === 'aurelia' ? 'Aurelia' : a.who === 'sofia' ? 'Você' : a.who}</b> · {a.text}</span>
            <span className="tabular-nums text-xs text-muted-foreground">{a.at}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

function NotBuilt({ c }: { c: LiveCase }) {
  return (
    <div className="grid gap-3">
      {c.state === 'needs-you' && c.needs && (
        <section className="grid gap-1.5 rounded-lg border p-4">
          <h3 className="text-sm font-semibold">O que esta decisão exige</h3>
          <p className="text-sm text-muted-foreground">{c.needs}</p>
        </section>
      )}
      {c.state !== 'needs-you' && c.nextStep && (
        <dl className="grid divide-y rounded-lg border px-4 py-1">
          <Prop label="Próximo passo">{c.nextStep}</Prop>
          {c.returnsWhen && <Prop label="Volta para você">{c.returnsWhen}</Prop>}
        </dl>
      )}
      {c.state === 'done'
        ? <p className="text-sm text-muted-foreground">Nada a fazer: a Aurelia fechou este pedido dentro do que o hóspede pediu</p>
        : <p className="flex items-center gap-2 rounded-md border border-dashed px-3 py-2 text-sm text-muted-foreground"><Lock className="size-3.5 shrink-0" aria-hidden />Intervenção não desenvolvida nesta demonstração. Hartley, Nakamura e Okafor têm.</p>}
    </div>
  );
}

export function InterventionSection({ c, onTab }: { c: LiveCase; onTab: (t: DetailTab) => void }) {
  if (c.workspace === 'hartley') return <HartleyBrief />;
  if (c.workspace === 'nakamura') return <NakamuraIntervention />;
  if (c.workspace === 'okafor') return <OkaforIntervention onTab={onTab} />;
  return <NotBuilt c={c} />;
}

export function CommunicationSection({ c, onTab }: { c: LiveCase; onTab: (t: DetailTab) => void }) {
  if (c.workspace === 'hartley') return <HartleyComms />;
  if (c.workspace === 'nakamura') return <NakamuraComms />;
  if (c.workspace === 'okafor') return <OkaforComms onTab={onTab} />;
  return <p className="text-sm text-muted-foreground">Nenhuma mensagem registrada neste caso</p>;
}

const TABS: { v: DetailTab; label: string }[] = [
  { v: 'contexto', label: 'Contexto' }, { v: 'atividades', label: 'Atividades' },
  { v: 'intervencao', label: 'Intervenção' }, { v: 'comunicacao', label: 'Comunicação' },
];
export const defaultTab = (c: LiveCase): DetailTab => (c.workspace && c.state !== 'done' ? 'intervencao' : 'contexto');

function DetailTabs({ c, tab, onTab, only, className }: { c: LiveCase; tab: DetailTab; onTab: (t: DetailTab) => void; only?: DetailTab[]; className?: string }) {
  const list = only ? TABS.filter((t) => only.includes(t.v)) : TABS;
  const value = list.some((t) => t.v === tab) ? tab : list[0].v;
  return (
    <Tabs value={value} onValueChange={(v) => onTab(v as DetailTab)} className={cn('gap-4', className)}>
      <TabsList variant="line" className="w-full justify-start border-b">
        {list.map((t) => (
          <TabsTrigger key={t.v} value={t.v} className="flex-none">
            {t.label}{t.v === 'atividades' && <span className="tabular-nums text-xs text-muted-foreground">{c.log.length}</span>}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="contexto"><ContextSection c={c} /></TabsContent>
      <TabsContent value="atividades"><ActivitySection c={c} /></TabsContent>
      <TabsContent value="intervencao"><InterventionSection c={c} onTab={onTab} /></TabsContent>
      <TabsContent value="comunicacao"><CommunicationSection c={c} onTab={onTab} /></TabsContent>
    </Tabs>
  );
}

// Remembers what she opened, for the sidebar's Recentes. Opening is not work: it never counts as progress.
export function useRemember(id: string | null | undefined) {
  const { update } = useSession();
  useEffect(() => {
    if (!id) return;
    update((p) => (p.recent[0] === id ? {} : { recent: [id, ...p.recent.filter((x) => x !== id)].slice(0, 5) }));
  }, [id, update]);
}

/* ─── The contextual panel, over any view ─────────────────────────────────── */
export function CaseSheet() {
  const { id, tab, setTab, close } = useCaseSheet();
  const { byId } = useCases();
  const c = id ? byId(id) : undefined;
  useRemember(c?.id);
  // Esc closes the panel wherever the focus is (the panel is not modal), unless a layer above it is open:
  // the search, a popover or a menu close first, one at a time.
  useEffect(() => {
    if (!c) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (document.querySelector('[data-radix-popper-content-wrapper], [role="dialog"][data-state="open"]:not([data-slot="sheet-content"]), [role="alertdialog"]')) return;
      close();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [c, close]);
  return (
    <Sheet open={!!c} onOpenChange={(o) => { if (!o) close(); }} modal={false}>
      <SheetContent side="right" showCloseButton={false} aria-describedby={undefined}
        // A peek, not a modal: the view stays visible and usable, and another row opens in the same panel.
        onInteractOutside={(e) => e.preventDefault()}
        className="top-2 right-2 bottom-2 h-auto gap-0 rounded-xl border shadow-lg sm:max-w-[560px] w-[560px]">
        {c && (
          <>
            <div className="flex items-start gap-3 px-6 pt-5 pb-4">
              <SheetTitle asChild><div className="min-w-0 flex-1"><CaseTitle c={c} /></div></SheetTitle>
              <SheetDescription className="sr-only">Detalhes do caso</SheetDescription>
              <div className="flex shrink-0 items-center gap-1">
                <Button variant="ghost" size="icon" className="size-8" asChild title="Abrir em página">
                  <Link to={pathOf(c)} aria-label="Abrir em página"><Maximize2 /></Link>
                </Button>
                <Button variant="ghost" size="icon" className="size-8" onClick={close} aria-label="Fechar detalhes"><X /></Button>
              </div>
            </div>
            <div className="grid gap-3 px-6 pb-4"><KeyFacts c={c} /><Synthesis c={c} /></div>
            <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">
              <DetailTabs key={c.id} c={c} tab={tab ?? defaultTab(c)} onTab={setTab} />
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

/* ─── The side of a case page: context and history, the same tabs ────────── */
export function CaseSide({ c }: { c: LiveCase }) {
  const { tab, setTab } = useCaseSheet();
  const t = tab === 'atividades' ? 'atividades' : 'contexto';
  return (
    <aside aria-label="Detalhes do caso" className="min-h-0 overflow-y-auto border-l px-5 pt-3 pb-6">
      <DetailTabs c={c} tab={t} onTab={setTab} only={['contexto', 'atividades']} />
    </aside>
  );
}

/* ─── A case as a page: the same pieces with room to work ─────────────────── */
export function BackToCases() {
  const { s } = useSession();
  return <Button variant="ghost" size="sm" asChild className="-ml-2 w-fit text-muted-foreground"><Link to={PERSPECTIVES[s.perspective].path}><ArrowLeft />{PERSPECTIVES[s.perspective].label}</Link></Button>;
}

export function CasePage({ id }: { id: string }) {
  const { byId } = useCases();
  const navigate = useNavigate();
  const c = byId(id);
  useRemember(c?.id);
  const onTab = (t: DetailTab) => document.getElementById(`sec-${t}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  useEffect(() => { if (!c) navigate('/aurelia', { replace: true }); }, [c, navigate]);
  if (!c) return null;
  return (
    <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-h-0 overflow-y-auto">
        <div className="mx-auto grid max-w-3xl gap-6 px-8 pt-5 pb-10">
          <CaseTitle c={c} as="h1" />
          <div className="grid gap-3"><KeyFacts c={c} /><Synthesis c={c} /></div>
          <section id="sec-intervencao" aria-labelledby="h-int" className="grid gap-3 scroll-mt-4">
            <h2 id="h-int" className="text-sm font-semibold">Intervenção</h2>
            <InterventionSection c={c} onTab={onTab} />
          </section>
          <section id="sec-comunicacao" aria-labelledby="h-com" className="grid gap-3 scroll-mt-4">
            <h2 id="h-com" className="text-sm font-semibold">Comunicação</h2>
            <CommunicationSection c={c} onTab={onTab} />
          </section>
        </div>
      </div>
      <CaseSide c={c} />
    </div>
  );
}

