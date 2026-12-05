// The shared pattern for a case's details. One model, one set of components, two compositions:
// · CaseSheet — a contextual panel over whichever view she came from (Inbox, Timeline, Kanban, search).
// · CasePage / Hartley's workspace — the same pieces with room to work, when an intervention needs more space.
// Always visible, in fixed positions: type and state, title, guest and stay, then four properties (deadline to act,
// the requested date under its own name, owner, external dependency) and Aurelia's reading in parts.
// On demand, in tabs: Contexto (shared groups), Atividades (actor, event, time, result), Intervenção, Comunicação.
import { useEffect, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowLeft, FlaskConical, Link2, Lock, Maximize2, X } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { guestById } from '../data/scenario';
import type { Prop as PropData, PropGroup } from '../data/cases';
import { PATHS, PERSPECTIVES, useNow, useSession } from '../session';
import { AureliaAvatar, GuestAvatar, SofiaAvatar, WEEKDAYS, Who, dayTime, isUrgent, relDue } from './shared';
import { useCases, type LiveCase } from './model';
import { KindBadge, STATE_ICON, StateBadge, useCaseSheet, type DetailTab } from './caseui';
import { Block, EmptyState, HartleyBrief, HartleyComms, NakamuraComms, NakamuraIntervention, OkaforComms, OkaforIntervention, Outcome } from './interventions';
import { CommunicationView } from './communication';

export const pathOf = (c: { id: string }) => (c.id === 'hartley' ? PATHS.case : `/aurelia/casos/${c.id}`);
const dayMonth = (d: string) => { const x = new Date(d + 'T12:00'); return `${WEEKDAYS[x.getDay()]} ${x.getDate()} jun`; };

/* ─── What stays visible ────────────────────────────────────────────────────── */
function Fact({ label, children, tone, empty }: { label: string; children: ReactNode; tone?: 'warning'; empty?: boolean }) {
  return (
    <div className="grid min-w-0 content-start gap-0.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={cn('text-sm leading-snug', empty ? 'text-muted-foreground' : 'font-medium', tone === 'warning' && 'text-warning')}>{children}</dd>
    </div>
  );
}

// The external party or event the case depends on. Never the owner: who holds the case is its own property.
function dependencyOf(c: LiveCase): string | null {
  if (c.dependency) return c.dependency.label;
  if (c.state === 'waiting' && c.waitingOn) return `Resposta de ${c.waitingOn}`;
  if (c.expires && c.state !== 'done') return `${c.expires.label === 'pré-reserva' ? 'Pré-reserva da B' : c.expires.label} vence ${dayTime(c.expires.at)}`;
  return c.depends?.find((d) => !d.caseId)?.label ?? null;
}

// Four properties, always in the same place and order, in every case and state. An empty one says so with a dash.
// A closed case keeps the positions and says what they mean once it is closed: when, and who closed it.
export function KeyFacts({ c, className }: { c: LiveCase; className?: string }) {
  const now = useNow();
  const act = c.state === 'needs-you' && c.actBy;
  const dep = dependencyOf(c);
  return (
    <dl className={cn('grid grid-cols-4 gap-4 rounded-lg border px-4 py-3', className)}>
      {c.state === 'done'
        ? <Fact label="Concluído em"><span className="tabular-nums">{c.log[0]?.at ?? '—'}</span></Fact>
        : act
        ? <Fact label="Agir até" tone={isUrgent(c.actBy!, now) ? 'warning' : undefined}><span className="grid"><span className="tabular-nums">{dayTime(c.actBy!)}</span><span className="text-xs font-normal text-muted-foreground">{relDue(c.actBy!, now)}</span></span></Fact>
        : <Fact label="Agir até" empty>—<span className="block text-xs">Nenhuma ação sua</span></Fact>}
      {c.experience
        ? <Fact label={c.whenLabel ?? 'Data solicitada'}><span className="grid"><span className="tabular-nums">{dayTime(c.experience.at)}</span>{c.whenNote && <span className="text-xs font-normal text-muted-foreground">{c.whenNote}</span>}</span></Fact>
        : <Fact label={c.whenLabel ?? 'Data solicitada'} empty>—</Fact>}
      <Fact label={c.state === 'done' ? 'Fechado por' : 'Responsável'}><span className="grid"><span className="flex items-center gap-1.5">{c.owner === 'sofia' ? <SofiaAvatar size="xs" /> : <AureliaAvatar size="xs" />}{c.owner === 'sofia' ? 'Você' : 'Aurelia'}</span>{c.paused && <span className="text-xs font-normal text-muted-foreground">Aurelia pausada</span>}</span></Fact>
      {dep
        ? <Fact label="Dependência"><span className="flex items-start gap-1">{(c.expires || c.dependency) && c.state !== 'done' && c.state !== 'waiting' && <Lock className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />}<span className="grid">{dep}{c.dependency?.detail && <span className="text-xs font-normal text-muted-foreground">{c.dependency.detail}</span>}</span></span></Fact>
        : <Fact label="Dependência" empty>—</Fact>}
    </dl>
  );
}

// Aurelia's reading of the case, in parts. A short case gets one sentence; an open decision separates the diagnosis
// from the recommendation, then what Aurelia does next and when a person must step in.
export function Synthesis({ c }: { c: LiveCase }) {
  const { situation, recommendation, next, human } = c.brief;
  const rows = [
    next && ['Próximo passo da Aurelia', next],
    human && [c.state === 'needs-you' ? 'Decisão humana' : 'Volta para você', human],
  ].filter(Boolean) as [string, string][];
  return (
    <section className="grid gap-2 rounded-lg border border-ai/15 bg-ai-muted px-3 py-2.5 text-sm leading-snug" aria-label="Síntese da Aurelia">
      <p className="flex items-start gap-2"><AureliaAvatar size="sm" className="mt-px" /><span><span className="sr-only">Situação: </span>{situation}</span></p>
      {(recommendation || rows.length > 0) && (
        <dl className="grid gap-1.5 pl-7">
          {recommendation && (
            <div className="grid gap-0.5 rounded-md border border-ai/15 bg-background/70 px-2.5 py-1.5">
              <dt className="text-xs font-medium text-ai">Recomendação</dt><dd>{recommendation}</dd>
            </div>
          )}
          {rows.map(([k, v]) => <div key={k} className="grid grid-cols-[148px_1fr] gap-2"><dt className="text-xs leading-5 text-muted-foreground">{k}</dt><dd>{v}</dd></div>)}
        </dl>
      )}
    </section>
  );
}

export function CaseTitle({ c, as: H = 'h2', className, title }: { c: LiveCase; as?: 'h1' | 'h2'; className?: string; title?: string }) {
  const g = guestById(c.guestId);
  return (
    <div className={cn('grid gap-2', className)}>
      <span className="flex flex-wrap items-center gap-2"><KindBadge c={c} /><StateBadge c={c} /></span>
      <H className={cn('font-semibold tracking-tight', H === 'h1' ? 'text-2xl' : 'text-xl')}>{title ?? c.title}</H>
      <span className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <GuestAvatar name={g.name} size="sm" /><span className="font-medium text-foreground">{g.name}</span>
        {g.room && <><span aria-hidden>·</span><span>Quarto {g.room}</span></>}
        <span aria-hidden>·</span><span className="tabular-nums">{dayMonth(g.arrival)} → {dayMonth(g.departure)}</span>
        {g.vip && <Badge variant="outline">VIP</Badge>}
      </span>
    </div>
  );
}

/* ─── On demand ─────────────────────────────────────────────────────────────── */
const NATURE = { preferencia: 'preferência', hipotese: 'previsão' } as const;
function Prop({ p }: { p: PropData }) {
  return (
    <div className="grid grid-cols-[112px_1fr] items-baseline gap-3 py-1.5 text-sm">
      <dt className="text-muted-foreground">{p.label}</dt>
      <dd className="grid min-w-0 gap-0.5">
        <span className="flex flex-wrap items-center gap-1.5">{p.value}
          {p.nature && p.nature !== 'fato' && <Badge variant="outline" className="h-4 px-1 py-0 font-normal">{NATURE[p.nature]}</Badge>}
          {p.simulated && <Badge variant="outline" className="h-4 gap-1 border-dashed px-1 py-0 font-normal"><FlaskConical className="size-2.5" />simulado</Badge>}
        </span>
        {p.source && <span className="text-xs text-muted-foreground">Fonte: {p.source}</span>}
      </dd>
    </div>
  );
}

const GROUPS: { id: PropGroup; label: string }[] = [
  { id: 'hospede', label: 'Contexto do hóspede' }, { id: 'servico', label: 'Informações do serviço' }, { id: 'politica', label: 'Restrições e políticas' },
];

// Context in shared groups, in the same order in every case. A group appears only when the case has something for it.
export function ContextSection({ c }: { c: LiveCase }) {
  const { all } = useCases();
  const { open } = useCaseSheet();
  const g = guestById(c.guestId);
  const nights = Math.round((new Date(g.departure).getTime() - new Date(g.arrival).getTime()) / 864e5);
  const related = all.filter((x) => x.guestId === c.guestId && x.id !== c.id);
  const deps = c.depends?.filter((d) => !d.caseId || !related.some((r) => r.id === d.caseId)) ?? [];
  const props = c.context ?? [];
  const limits = c.limits ?? [];
  return (
    <div className="grid gap-5">
      {c.request && (
        <Block label="Solicitação original" aside={`${c.request.from} · ${c.request.channel} · ${c.request.at}`}>
          <blockquote lang={c.request.lang} className="border-l-2 pl-3 text-sm leading-relaxed">{c.request.text}</blockquote>
        </Block>
      )}
      {GROUPS.map(({ id, label }) => {
        const items = props.filter((p) => p.group === id);
        if (id !== 'hospede' && !items.length && !(id === 'politica' && limits.length) && !(id === 'servico' && c.service)) return null;
        return (
          <Block key={id} label={label}>
            <dl className="grid divide-y">
              {id === 'hospede' && <Prop p={{ label: 'Estadia', value: `${dayMonth(g.arrival)} → ${dayMonth(g.departure)} · ${nights} noites · ${g.room ? `quarto ${g.room}` : 'quarto a atribuir'}${g.vip ? ' · VIP' : ''}`, group: 'hospede' }} />}
              {id === 'servico' && c.service && <Prop p={{ label: 'Serviço', value: c.service, group: 'servico' }} />}
              {items.map((p) => <Prop key={p.label} p={p} />)}
            </dl>
            {id === 'politica' && limits.length > 0 && (
              <Accordion type="single" collapsible className="rounded-lg border px-3">
                <AccordionItem value="limits" className="border-b-0">
                  <AccordionTrigger className="py-2.5 text-sm hover:no-underline">
                    <span className="flex items-center gap-2"><Lock className="size-3.5 text-muted-foreground" aria-hidden />Limites de autonomia da Aurelia<Badge variant="secondary" className="tabular-nums h-5 px-1.5">{limits.length}</Badge></span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <ul className="grid gap-1.5">{limits.map((l) => <li key={l} className="flex items-start gap-2 text-sm"><Lock className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />{l}</li>)}</ul>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            )}
          </Block>
        );
      })}
      {deps.length > 0 && (
        <Block label="Dependências">
          <ul className="grid gap-1">
            {deps.map((d) => (
              <li key={d.label} className="flex items-center gap-2 text-sm"><Link2 className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                {d.caseId ? <Button variant="link" className="h-auto p-0" onClick={() => open(d.caseId!)}>{d.label}</Button> : d.label}
              </li>
            ))}
          </ul>
        </Block>
      )}
      {related.length > 0 && (
        <Block label="Casos relacionados" aside="Mesmo hóspede">
          <ul className="grid gap-1">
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
        </Block>
      )}
    </div>
  );
}

// History: actor, event, time and, when it matters, what it led to. Aurelia, the concierge and outside parties are
// told apart by avatar and by role; simulated replies are marked.
export function ActivitySection({ c }: { c: LiveCase }) {
  const g = guestById(c.guestId);
  const surname = g.name.split(' ').at(-1)!;
  const role = (who: string) => (who === 'aurelia' ? 'IA' : who === 'sofia' ? 'Concierge' : who.includes(surname) ? 'Hóspede' : 'Externo');
  if (!c.log.length) return <EmptyState kind="none" title="Nenhuma atividade registrada" />;
  return (
    <ol className="relative grid gap-3 before:absolute before:top-2 before:bottom-2 before:left-[9px] before:w-px before:bg-border" aria-label="Atividade do caso">
      {c.log.map((a, i) => (
        <li key={i} className="relative grid grid-cols-[20px_1fr_auto] gap-x-2.5 text-sm">
          <span className="relative z-10 rounded-full bg-background"><Who who={a.who} size="sm" /></span>
          <span className="grid min-w-0 leading-snug">
            <span className="flex flex-wrap items-center gap-x-1.5"><b className="font-medium">{a.who === 'aurelia' ? 'Aurelia' : a.who === 'sofia' ? 'Você' : a.who}</b><span className="text-xs text-muted-foreground">{role(a.who)}</span>
              {a.simulated && <Badge variant="outline" className="h-4 gap-1 border-dashed px-1 py-0 font-normal"><FlaskConical className="size-2.5" />simulado</Badge>}</span>
            <span>{a.text}</span>
            {a.result && <span className="text-xs text-muted-foreground">→ {a.result}</span>}
          </span>
          <span className="tabular-nums text-xs leading-5 text-muted-foreground">{a.at}</span>
        </li>
      ))}
    </ol>
  );
}

// A case without a built intervention keeps the same structure: what the decision requires, or why nothing is needed.
function NotBuilt({ c }: { c: LiveCase }) {
  if (c.state === 'done') return <Block label="Resultado"><Outcome title="Concluído pela Aurelia">{c.summary}</Outcome></Block>;
  if (c.state === 'waiting') return <EmptyState kind="waiting" title={`Aguardando ${c.waitingOn}`}>Nenhuma ação sua até haver resposta.</EmptyState>;
  if (c.state === 'with-aurelia') return <EmptyState kind="no-action" title="Nenhuma ação sua agora">A Aurelia executa dentro do que o hóspede pediu.</EmptyState>;
  return (
    <div className="grid gap-5">
      {c.needs && <Block label="Decisão necessária"><p className="text-sm">{c.needs}</p></Block>}
      <EmptyState kind="not-simulated" title="Intervenção não simulada nesta demonstração">Hartley, Nakamura e Okafor têm o fluxo completo; este caso segue as mesmas regras de autorização.</EmptyState>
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
  if (c.workspace === 'hartley') return <HartleyComms c={c} />;
  if (c.workspace === 'nakamura') return <NakamuraComms c={c} />;
  if (c.workspace === 'okafor') return <OkaforComms c={c} onTab={onTab} />;
  return <CommunicationView c={c} goIntervention={() => onTab('intervencao')} />;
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

