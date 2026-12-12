// The case surface: one anatomy for every case, two compositions of it.
// · Drawer — next to whichever view she came from (Inbox, Timeline, Kanban, search, Recentes). Not modal: the view
//   stays visible and usable, another row opens in the same surface.
// · Expanded — the same surface taking the work area (the sidebar stays). Only the composition changes: same case,
//   same tab, same note, same draft, same actions.
// The anatomy, in this order: (1) type and state, expand/collapse, close · (2) title and the stay · (3) three compact
// properties: Responsável, Agir até, the date of the service · (4) the original request, one expandable line ·
// (5) tabs Contexto, Atividades, Intervenção, Comunicação · (6) the tab · (7) a footer: where the case stands on the
// left, the one action on the right. A critical dependency, a safety risk or a pause stays visible over every tab.
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, CheckCircle2, CornerDownLeft, FileText, FlaskConical, Hand, Hourglass, Link2, Lock, Mail, Maximize2, Minimize2, ShieldAlert, Smartphone, X } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { guestById, relied } from '../data/scenario';
import { requestOf, type Prop as PropData, type PropGroup } from '../data/cases';
import { useNow, useSession } from '../session';
import { AureliaAvatar, SofiaAvatar, WEEKDAYS, Who, dayTime, hhmm, isUrgent, relDue } from './shared';
import { useCases, type LiveCase } from './model';
import { STATE_ICON, SafetyBadge, StateBadge, takeEntrySlide, useCaseSheet, type DetailTab } from './caseui';
import { Block, EmptyState, HartleyComms, NakamuraComms, NakamuraIntervention, NakamuraPedidoEvidence, OkaforComms, OkaforIntervention, Outcome } from './interventions';
import { CommunicationView, Marked, revealMessage, goToRequest } from './communication';
import { HartleyIntervention, Note, Underlined } from './Case';
import { HartleyReview } from './Message';
import { CaseFooter } from './footer';
import { AureliaMark } from '@/components/aurelia-mark';

// Where a case opens from anywhere (Recentes, links): the view she prefers, with the case next to it.
export const pathOf = (c: { id: string }, view = '/aurelia') => `${view}?caso=${c.id}`;
const dayMonth = (d: string) => { const x = new Date(d + 'T12:00'); return `${WEEKDAYS[x.getDay()]} ${x.getDate()} jun`; };

/* ─── (1) State and nature: icon and words, as in the Inbox; safety keeps its mark while the case is open ─── */
export function CaseKind({ c }: { c: LiveCase }) {
  const risk = c.safety && c.state !== 'done';
  return (
    <span className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-sm" aria-label="Status e tipo do caso">
      {/* Filled (soft) badge in the header only, where the state is the case's headline (Léo, 11/12); lists keep icon + word. */}
      <StateBadge c={c} />
      {/* The kind alone ("Serviço indisponível") read as the state of the case; only safety stays in the header. */}
      {risk && <span data-safety className="contents"><SafetyBadge /></span>}
    </span>
  );
}


/* ─── (2) Title and the stay ────────────────────────────────────────────────── */
export function CaseTitle({ c, as: H = 'h2', className, title }: { c: LiveCase; as?: 'h1' | 'h2'; className?: string; title?: string }) {
  const g = guestById(c.guestId);
  return (
    <div className={cn('grid gap-1.5', className)}>
      <H className="text-2xl font-semibold tracking-tight text-balance">{title ?? c.title}</H>
      <span className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground">
        <span className="text-sm font-medium text-foreground">{g.name}</span>
        {g.room && <><span aria-hidden>·</span><span>Quarto {g.room}</span></>}
        <span aria-hidden>·</span><span className="tabular-nums">{dayMonth(g.arrival)} → {dayMonth(g.departure)}</span>
        {g.vip && <><span aria-hidden>·</span><span>VIP</span></>}
      </span>
    </div>
  );
}

/* ─── (3) Three compact properties, always in the same place ───────────────── */
function Fact({ label, children, sub, tone, empty }: { label: string; children: ReactNode; sub?: ReactNode; tone?: 'warning' | 'ai'; empty?: boolean }) {
  return (
    <div className="grid min-w-0 content-start gap-0.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={cn('grid text-sm leading-snug', empty ? 'text-muted-foreground' : 'font-semibold', tone === 'warning' && 'text-warning', tone === 'ai' && 'text-ai')}>
        <span className="flex items-center gap-1.5">{children}</span>
        {/* The sub-line keeps its place even when empty, so the tabs below do not move between states. */}
        <span className="text-xs font-normal text-muted-foreground" aria-hidden={sub ? undefined : true}>{sub ?? '\u00a0'}</span>
      </dd>
    </div>
  );
}

// The external party or event the case depends on. Never the owner: who holds the case is its own property.
export function dependencyOf(c: LiveCase): string | null {
  if (c.dependency) return c.dependency.label;
  if (c.state === 'waiting' && c.waitingOn) return `Resposta de ${c.waitingOn}`;
  if (c.expires && c.state !== 'done') return `${c.expires.label === 'pré-reserva' ? 'Pré-reserva do Privativo' : c.expires.label} vence ${dayTime(c.expires.at)}`;
  return c.depends?.find((d) => !d.caseId)?.label ?? null;
}

const actAt = (iso: string, now: string) => (iso.slice(0, 10) === now.slice(0, 10) ? `Hoje, ${hhmm(iso)}` : dayTime(iso));

// Responsável, Agir até and the date of the service under its own name (Passeio, Saída pedida, Reserva…).
// A closed case keeps the positions and says what they mean once it is closed: who closed it, and when.
export function KeyFacts({ c, className }: { c: LiveCase; className?: string }) {
  const now = useNow();
  const act = c.state === 'needs-you' && c.actBy;
  const owner = c.owner === 'sofia' ? 'Você' : 'Aurelia';
  return (
    <dl className={cn('flex flex-wrap gap-x-7 gap-y-2', className)} aria-label="Propriedades do caso">
      <Fact label={c.state === 'done' ? 'Fechado por' : 'Responsável'} tone={c.owner === 'aurelia' ? 'ai' : undefined}>
        {c.owner === 'sofia' ? <SofiaAvatar size="xs" /> : <AureliaAvatar size="xs" />}{owner}
      </Fact>
      {c.state === 'done'
        ? <Fact label="Concluído em"><span className="tabular-nums">{c.log[0]?.at ?? '—'}</span></Fact>
        : act
          ? <Fact label="Agir até" tone={isUrgent(c.actBy!, now) ? 'warning' : undefined} sub={relDue(c.actBy!, now)}><span className="tabular-nums">{actAt(c.actBy!, now)}</span></Fact>
          : <Fact label="Agir até" empty sub="Nenhuma ação sua">—</Fact>}
      {c.experience
        ? <Fact label={c.whenLabel ?? 'Data solicitada'} sub={c.whenNote}><span className="tabular-nums">{dayTime(c.experience.at)}</span></Fact>
        : <Fact label={c.whenLabel ?? 'Data solicitada'} empty>—</Fact>}
    </dl>
  );
}

// What must never disappear behind a tab: a safety risk and what it blocks, a critical dependency or a pause.
// One short line, with words (it must fit the 574 px drawer on one line, so the tabs below never move between states);
// said here once and not repeated in the regions below.
const SAFETY_NOTICE: Record<string, (c: LiveCase) => string | null> = {
  nakamura: (c) => (c.state === 'done' ? null
    : c.dependency?.detail?.startsWith('Recebido') ? 'Alergia grave a castanhas. Protocolo recebido: a mesa só é confirmada por você.'
      : 'Alergia grave a castanhas. Mesa bloqueada até o protocolo escrito do chef.'),
};
export function CaseNotice({ c }: { c: LiveCase }) {
  const open = c.state !== 'done';
  let node: ReactNode = null;
  const safety = c.safety && open ? (SAFETY_NOTICE[c.id]?.(c) ?? null) : null;
  if (safety) {
    node = <p className="flex items-start gap-2 rounded-md bg-destructive-muted px-3 py-2 text-xs leading-5 font-medium text-destructive" data-safety-notice><ShieldAlert className="mt-[3px] size-3.5 shrink-0" aria-hidden />
      <span>{safety}</span></p>;
  } else if (c.paused) {
    node = <p className="flex items-start gap-2 rounded-md bg-muted px-3 py-2 text-xs leading-5"><Hand className="mt-[3px] size-3.5 shrink-0 text-muted-foreground" aria-hidden />
      <span><span className="font-medium">Você assumiu o caso.</span> As ações autônomas da Aurelia estão pausadas: ela não cobra nem envia nada; continua só preparando rascunhos para você revisar.</span></p>;
  } else if (c.dependency && open && !c.safety) {
    node = <p className="flex items-start gap-2 rounded-md bg-warning-muted px-3 py-2 text-xs leading-5 text-warning"><Lock className="mt-[3px] size-3.5 shrink-0" aria-hidden />
      <span><span className="font-medium">{c.dependency.label}</span>{c.dependency.detail && <> · {c.dependency.detail}</>}</span></p>;
  }
  return node ? <div role="note" aria-label="Aviso do caso">{node}</div> : null;
}

/* ─── (4) The original request: one line, the full text and the services it asked for on demand ─── */
export const CHANNEL_LABEL = { 'e-mail': 'E-mail', app: 'App do hotel', 'formulário': 'Formulário', interno: 'Interno' } as const;
const CHANNEL_ICON = { 'e-mail': Mail, app: Smartphone, 'formulário': FileText, interno: FileText } as const;
export function Origin({ c }: { c: LiveCase }) {
  const { all } = useCases();
  const { open } = useCaseSheet();
  const r = requestOf(c);
  const services = c.requestId ? all.filter((x) => x.requestId === c.requestId) : [];
  if (!r) {
    return (
      <div className="flex items-center gap-2 border-t py-2.5 text-sm" aria-label="Solicitação original">
        <FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden /><span className="font-medium">Solicitação original</span><span className="text-muted-foreground">Não registrada nesta demonstração</span>
      </div>
    );
  }
  const Icon = CHANNEL_ICON[r.channel];
  return (
    <Accordion type="single" collapsible className="min-w-0 border-t">
      <AccordionItem value="origem" className="min-w-0 border-b-0">
        {/* Collapsed, the request shows its own words, not a label: for the Hartley, the two phrases that make the conflict
            (what they asked, the price they set). Open, the label returns above the full text. */}
        <AccordionTrigger className="group min-w-0 items-center py-2.5 hover:no-underline" aria-label={`Solicitação original de ${r.from}`}>
          <span className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden text-sm font-normal">
            <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            <span className="hidden font-medium group-data-[state=open]:inline">Solicitação original</span>
            <q lang={r.lang} className="min-w-0 truncate group-data-[state=open]:hidden">
              {c.id === 'hartley'
                ? [relied[0], relied[2]].map((m, i) => <Fragment key={m}>{i > 0 && ' … '}<mark className="rounded-sm bg-ai-highlight px-0.5 text-foreground underline decoration-ai-accent underline-offset-[3px]">{m}</mark></Fragment>)
                : r.text}
            </q>
            <span className="shrink-0 text-muted-foreground group-data-[state=open]:hidden">{r.from}</span>
          </span>
        </AccordionTrigger>
        <AccordionContent className="grid gap-3 pb-3">
          <span className="text-xs text-muted-foreground">{CHANNEL_LABEL[r.channel]} · {r.from} · {r.at}{services.length > 1 && ` · ${services.length} serviços no mesmo pedido`}</span>
          <blockquote lang={r.lang} className="border-l-2 pl-3 leading-relaxed whitespace-pre-line">{c.id === 'hartley' ? <Underlined text={r.text} marks={relied} /> : r.text}</blockquote>
          <span className="text-xs text-muted-foreground">{c.id === 'hartley' ? 'Em destaque, o que a Aurelia usou. ' : ''}{r.lang === 'en' ? 'Em inglês, como recebido.' : 'Como recebido.'}</span>
          {services.length > 1 && (
            <div className="grid gap-1" aria-label="Serviços deste pedido">
              <span className="text-xs text-muted-foreground">Serviços deste pedido</span>
              <ul className="grid">
                {services.map((x) => {
                  const I = STATE_ICON[x.state];
                  return (
                    <li key={x.id}>
                      <button type="button" disabled={x.id === c.id} onClick={() => open(x.id)}
                        className="flex w-full items-center gap-2 rounded-md px-1 py-1 text-left text-sm outline-none enabled:hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-default">
                        <I className={cn('size-3.5 shrink-0', x.state === 'done' ? 'text-success' : x.state === 'needs-you' ? 'text-warning' : x.state === 'with-aurelia' ? 'text-ai' : 'text-muted-foreground')} aria-hidden />
                        <span className={cn('min-w-0 flex-1 truncate', x.id === c.id && 'font-medium')}>{x.title}{x.id === c.id && <span className="font-normal text-muted-foreground"> · este caso</span>}</span>
                        <span className="shrink-0 text-xs text-muted-foreground">{x.status}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

// The opening of Intervenção: the problem Aurelia read and what she recommends, in plain text, no container.
// What each alternative gains or loses stays on the alternatives, never repeated here.
// Only the current step's reading: a step without a recommendation shows none, never an earlier one.
// Whether she opened each case's Pedido in this visit: it stays as she left it when she changes tab or case.
const pedidoOpen = new Map<string, boolean>();

export function Analysis({ c, extra, onTab }: { c: LiveCase; extra?: ReactNode; onTab?: (t: DetailTab) => void }) {
  const [open, setOpen] = useState(() => pedidoOpen.get(c.id) ?? false);
  const seen = pedidoOpen.has(c.id);
  const toggle = (v: string) => { const on = v === 'pedido'; pedidoOpen.set(c.id, on); setOpen(on); };
  const rec = c.brief.recommendation;
  const text = c.brief.analysis ?? <>{c.brief.situation}{rec && <> Sugiro {rec[0].toLowerCase()}{rec.slice(1)}</>}</>;
  // A case that words the demand (marks) opens with it, in an accordion named Pedido, closed on arrival and breathing
  // with Aurelia's mark breathing softly until she opens it (Léo, 10/12: open, it was noise at first sight): Aurelia's summary
  // of the request, its core phrases highlighted, and right under it what Sofia knows (Contexto adicional). The way out
  // stays on the alternatives ("Sugerida: …").
  if (c.brief.analysis && c.brief.marks) return (
    <Accordion type="single" collapsible value={open ? 'pedido' : ''} onValueChange={toggle} className="min-w-0 rounded-lg border" data-unseen={seen ? undefined : ''} aria-label="Resumo do caso">
      <AccordionItem value="pedido" className="relative min-w-0 border-b-0">
        {/* Hover fills the whole bar (Léo, 10/12): the trigger carries the padding, so the tint reaches the border.
            Closed, the summary already shows its first two lines and "Ver mais" (Léo, 12/12): the context that justifies
            the options never depends on a click; opening reveals the rest of it, then Contexto adicional. */}
        <AccordionTrigger className="group items-start rounded-[calc(var(--radius-lg)-1px)] px-4 py-2.5 text-sm font-medium transition-colors hover:bg-muted/60 hover:no-underline data-[state=open]:rounded-b-none">
          <span className="grid min-w-0 gap-1.5">
            <span className="flex items-center gap-2"><AureliaMark className={cn('size-4 shrink-0 text-ai', !seen && 'pedido-pulse')} aria-hidden />Resumo do caso</span>
            <span className="line-clamp-2 text-sm leading-relaxed font-normal text-muted-foreground group-data-[state=open]:line-clamp-none" data-pedido-summary><Marked text={c.brief.analysis} marks={c.brief.marks} /></span>
            <span className="text-xs font-medium text-primary underline-offset-4 group-hover:underline group-data-[state=open]:hidden" aria-hidden>Ver mais</span>
          </span>
        </AccordionTrigger>
        {/* The guest's own words, one click away from the header in every state (Léo, 12/12): a sibling of the trigger,
            never inside it, so it is its own button. */}
        {onTab && <Button variant="link" size="sm" className="absolute top-2.5 right-11 h-5 gap-1 p-0 text-xs font-normal text-muted-foreground hover:text-foreground hover:no-underline" onClick={() => { onTab('comunicacao'); setTimeout(goToRequest, 80); }}>Mensagem original<ArrowRight className="size-3.5" aria-hidden /></Button>}
        <AccordionContent className="grid gap-3 px-4 pt-1 pb-3 empty:hidden">
          {extra}
          {c.workspace === 'hartley' && <div className="flex flex-wrap items-center"><Note inline /></div>}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
  return (
    <section className="grid gap-1.5" aria-label="Aurelia sugere">
      <p className="flex items-center gap-1.5 text-sm font-medium text-ai"><AureliaMark className="size-4" aria-hidden />Aurelia sugere</p>
      <p className="text-sm leading-relaxed">{text}</p>
    </section>
  );
}

/* ─── Contexto ──────────────────────────────────────────────────────────────── */
const NATURE = { preferencia: 'preferência', hipotese: 'previsão' } as const;
function Prop({ p }: { p: PropData }) {
  return (
    <div className="grid grid-cols-[120px_1fr] items-baseline gap-3 py-2 text-sm">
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
function Row({ label, children }: { label: string; children: ReactNode }) {
  return <div className="grid grid-cols-[120px_1fr] items-baseline gap-3 py-2 text-sm"><dt className="text-muted-foreground">{label}</dt><dd className="min-w-0">{children}</dd></div>;
}

const GROUPS: { id: PropGroup; label: string }[] = [
  { id: 'hospede', label: 'Contexto do hóspede' }, { id: 'servico', label: 'Informações do serviço' }, { id: 'politica', label: 'Restrições e políticas' },
];

// Where the case stands while someone else holds it, or once it closed: the follow-up of every case, in one place.
// Follow-up: one operational line first (the next action, or the result once closed), then only what adds to it.
// Never the same time or action twice; never the dependency the header already names; a generic return condition
// ("só se houver algo para decidir") is not repeated. The full history stays in Atividades.
export function Situation({ c }: { c: LiveCase }) {
  const done = c.state === 'done';
  const named = c.state === 'waiting' && !!c.waitingOn && c.status.toLowerCase().includes(c.waitingOn.toLowerCase().replace(/^(a|o) /, ''));
  const dep = !done && !named ? dependencyOf(c) : null;
  const next = c.paused ? undefined : c.brief.next ?? (!c.headline && (c.state === 'with-aurelia' || c.state === 'waiting') ? c.nextStep : undefined);
  const back = done ? undefined : (c.returnsWhen && !/^Só se houver/.test(c.returnsWhen) ? c.returnsWhen : undefined);
  const last = c.log[0];
  const lastMeta = last && (done
    ? `${last.who === 'aurelia' ? 'Concluído pela Aurelia' : 'Concluído'} · ${last.at}`
    : last.text === c.brief.situation ? last.at : `Última atividade: ${last.text} · ${last.at}`);
  const Icon = done ? CheckCircle2 : c.state === 'with-aurelia' ? AureliaMark : Hourglass;
  return (<>
    <Block label="Situação">{/* One name in every state, apart from the Status of the lists (Léo, 11/12); the card says whether it is open or done. */}
      {/* A card, set apart from the guest's file below it (Léo, 10/12): the case's state, not a record about the guest. */}
      <p className="flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm" data-follow-up>
        <Icon className={cn('mt-0.5 size-4 shrink-0', done ? 'text-success' : c.state === 'with-aurelia' ? 'text-ai' : 'text-primary')} aria-hidden />
        <span className="grid gap-0.5"><span className={cn('leading-5', done ? 'font-semibold' : 'font-medium')}>{c.brief.situation}</span>
          {lastMeta && <span className="text-xs leading-4 tabular-nums text-muted-foreground">{lastMeta}</span>}</span>
      </p>
    </Block>
    {/* Its own titled section, like the ones below (Léo, 11/12): who it depends on, what the Aurelia does next, when it returns. */}
    {(dep || next || back) && (
      <Block label="Acompanhamento">
        <dl className="grid divide-y">
          {dep && <Row label="Dependência">{dep}{c.dependency?.detail && <span className="block text-xs text-muted-foreground">{c.dependency.detail}</span>}</Row>}
          {next && <Row label="Próximo passo da Aurelia">{next}</Row>}
          {back && <Row label="Volta para você">{back}</Row>}
        </dl>
      </Block>
    )}
  </>);
}

// Context in shared groups, in the same order in every case. A group appears only when the case has something for it.
export function ContextSection({ c }: { c: LiveCase }) {
  const { open } = useCaseSheet();
  const g = guestById(c.guestId);
  const nights = Math.round((new Date(g.departure).getTime() - new Date(g.arrival).getTime()) / 864e5);
  // Other requests of the same guest are not listed here: the Timeline gathers them on the stay.
  const deps = c.depends ?? [];
  const props = c.context ?? [];
  const limits = c.limits ?? [];
  return (
    <div className="grid gap-6">
      {c.state !== 'needs-you' && <Situation c={c} />}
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
    </div>
  );
}

/* ─── Atividades ───────────────────────────────────────────────────────────── */
// One timeline, read top to bottom (Léo, 10/12): what happened, oldest first, then, while the case is open on a known
// path, what is still to come. Actor, event, time and, when it matters, what it led to. Aurelia, the concierge and
// outside parties are told apart by avatar and by role; simulated replies are marked. Done segments of the rail are
// solid; the stretch still ahead is dashed.
const RAIL = 'relative grid grid-cols-[20px_1fr_auto] gap-x-2.5 text-sm [&:not(:last-child)]:before:absolute [&:not(:last-child)]:before:top-5 [&:not(:last-child)]:before:-bottom-3 [&:not(:last-child)]:before:left-[9.5px] [&:not(:last-child)]:before:w-px';
// What happened since she last looked comes in one entry at a time, so the timeline reads as updating (Léo, 11/12).
// "Last looked" starts when the case is opened; entries that already existed then appear as they are.
const seenLog = new Map<string, number>();
export const markCaseOpened = (c: LiveCase) => { if (!seenLog.has(c.id)) seenLog.set(c.id, c.log.length); };
const STAGGER_MS = 220;
export function ActivitySection({ c, onTab }: { c: LiveCase; onTab?: (t: DetailTab) => void }) {
  const fresh = useRef(new Map<number, number>());
  const seen = seenLog.get(c.id) ?? c.log.length;
  for (let i = seen; i < c.log.length; i++) if (!fresh.current.has(i)) fresh.current.set(i, (fresh.current.size % 8) * STAGGER_MS + 150);
  useEffect(() => { seenLog.set(c.id, c.log.length); }, [c.id, c.log.length]);
  // Any entry that is a message (same time and sender as one in Comunicação) links to it, in every case (11/12).
  const req = requestOf(c);
  const msgKeys = new Set([...(req ? [`${req.at}|${req.from}`] : []), ...c.messages.map((m) => `${m.at}|${m.from}`)]);
  const g = guestById(c.guestId);
  const surname = g.name.split(' ').at(-1)!;
  const role = (who: string) => (who === 'aurelia' ? 'IA' : who === 'sofia' ? 'Concierge' : who.includes(surname) ? 'Hóspede' : 'Externo');
  const ahead = c.ahead ?? [];
  if (!c.log.length) return <EmptyState kind="none" title="Nenhuma atividade registrada" />;
  const past = [...c.log].reverse();
  // One link per message: the oldest entry with its time and sender (two entries can share a clock minute).
  const linked = new Set<number>(); const used = new Set<string>();
  past.forEach((a, i) => { const k = `${a.at}|${a.who}`; if ((a.msg || msgKeys.has(k)) && !used.has(k)) { used.add(k); linked.add(i); } });
  return (
    <ol className="grid gap-3" aria-label="Atividade do caso">
      {past.map((a, i) => (
        <li key={i} data-fresh={fresh.current.has(i) || undefined} style={fresh.current.has(i) ? { animationDelay: `${fresh.current.get(i)}ms`, animationFillMode: 'both' } : undefined}
          className={cn(RAIL, fresh.current.has(i) && 'animate-in fade-in slide-in-from-top-2 duration-500 motion-reduce:animate-none', i === past.length - 1 && ahead.length ? '[&:not(:last-child)]:before:border-l [&:not(:last-child)]:before:border-dashed [&:not(:last-child)]:before:border-border' : '[&:not(:last-child)]:before:bg-border')}>
          <span className="flex size-5 items-center justify-center self-start"><Who who={a.who} size="sm" /></span>
          <span className="grid min-w-0 leading-snug">
            <span className="flex flex-wrap items-center gap-x-1.5"><b className="font-medium">{a.who === 'aurelia' ? 'Aurelia' : a.who === 'sofia' ? 'Você' : a.who}</b><span className="text-xs text-muted-foreground">{role(a.who)}</span>
</span>
            {linked.has(i) && onTab
              ? <button type="button" data-to-message className="w-fit text-left underline decoration-border underline-offset-4 outline-none hover:decoration-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  onClick={() => { onTab('comunicacao'); revealMessage(`${a.at}|${a.who}`); }} title="Ver a mensagem na Comunicação">{a.text}</button>
              : <span>{a.text}</span>}
            {a.result && <span className="text-xs text-muted-foreground">→ {a.result}</span>}
          </span>
          <span className="tabular-nums text-xs leading-5 text-muted-foreground">{a.at}</span>
        </li>
      ))}
      {ahead.map((n) => (
        <li key={n.title} data-next aria-current={n.current ? 'step' : undefined}
          className={cn(RAIL, '[&:not(:last-child)]:before:border-l [&:not(:last-child)]:before:border-dashed [&:not(:last-child)]:before:border-border')}>
          <span className="flex size-5 items-center justify-center self-start">
            <span className={cn('size-2.5 rounded-full border-[1.5px]', n.current ? 'border-foreground ring-4 ring-muted' : 'border-muted-foreground/60')} aria-hidden />
          </span>
          <span className="grid min-w-0 gap-0.5 leading-snug">
            <span className={cn('font-medium', !n.current && 'text-muted-foreground')}><span className="sr-only">A seguir: </span>{n.title}</span>
            {n.text && <span className="text-pretty text-muted-foreground">{n.text}</span>}
            {n.back && <span className="flex items-start gap-1.5 text-xs"><CornerDownLeft className="mt-px size-3.5 shrink-0 text-warning" aria-hidden /><span><span className="sr-only">Volta para você: </span>{n.back}</span></span>}
          </span>
          <span className="text-xs leading-5 text-muted-foreground">{n.meta ?? ''}</span>
        </li>
      ))}
    </ol>
  );
}

/* ─── Intervenção ─────────────────────────────────────────────────────────── */
// A case without a built intervention keeps the same structure: what the decision requires, or why nothing is needed.
function NotBuilt({ c }: { c: LiveCase }) {
  if (c.state === 'done') return <Block label="Resultado"><Outcome title="Concluído pela Aurelia">{c.summary}</Outcome></Block>;
  if (c.state === 'waiting') return <EmptyState kind="waiting" title={`Aguardando ${c.waitingOn}`}>Nenhuma ação sua até haver resposta.</EmptyState>;
  if (c.state === 'with-aurelia') return <EmptyState kind="no-action" title="Nenhuma ação sua agora">A Aurelia executa dentro do que o hóspede pediu.</EmptyState>;
  return (
    <div className="grid gap-5">
      <Analysis c={c} />
      {c.needs && <Block label="Decisão necessária"><p className="text-sm">{c.needs}</p></Block>}
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground" data-demo-limit><FlaskConical className="size-3.5" aria-hidden />Intervenção não simulada nesta demonstração.</p>
    </div>
  );
}

export function InterventionSection({ c, onTab }: { c: LiveCase; onTab: (t: DetailTab) => void }) {
  const { s } = useSession();
  // Hartley after the send reads back what was decided and what came of it: the Pedido summary belongs to the decision.
  const open = c.state === 'needs-you' && !(c.workspace === 'hartley' && s.send.status !== 'draft');
  let body: ReactNode;
  if (c.workspace === 'hartley') body = <HartleyIntervention c={c} onTab={onTab} />;
  else if (c.workspace === 'nakamura') body = <NakamuraIntervention />;
  else if (c.workspace === 'okafor') body = <OkaforIntervention />;
  else return <NotBuilt c={c} />;
  const extra = c.workspace === 'nakamura' ? <NakamuraPedidoEvidence /> : undefined;
  return <div className="grid gap-5">{open && c.queuedLeft === null && <Analysis c={c} extra={extra} onTab={onTab} />}{body}</div>;
}

/* ─── Comunicação ─────────────────────────────────────────────────────────── */
export function CommunicationSection({ c, onTab, expanded }: { c: LiveCase; onTab: (t: DetailTab) => void; expanded: boolean }) {
  const { s } = useSession();
  // Once the message has left, Comunicação moves on to the conversation, with the message just sent in view.
  const sendSt = s.send.status;
  const prevSend = useRef(sendSt);
  // The confirmation (11/12): drafted, it comes into view. Once it has left the case closes, and closing goes to the top (Notices).
  const conf = s.hartleyReply;
  const prevConf = useRef(conf);
  useEffect(() => {
    const smooth = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    const toLast = () => [...document.querySelectorAll<HTMLElement>('[data-case-panel] [data-message-body]')].at(-1)?.scrollIntoView({ block: 'start', behavior: smooth });
    if (prevSend.current === 'queued' && sendSt === 'sent') requestAnimationFrame(toLast);
    if (prevConf.current === 'chose' && conf === 'booked') requestAnimationFrame(() => document.getElementById('hartley-confirmation')?.scrollIntoView({ block: 'start', behavior: smooth }));
    prevSend.current = sendSt;
    prevConf.current = conf;
  }, [sendSt, conf]);
  // Arriving on Comunicação with the confirmation still to send (from Confirmar or Revisar confirmação): the draft in view.
  useEffect(() => {
    if (conf !== 'booked') return;
    const t = window.setTimeout(() => document.getElementById('hartley-confirmation')?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }), 60);
    return () => window.clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (c.workspace === 'hartley') {
    const review = s.send.status === 'draft' || s.send.status === 'queued';
    return (
      <div className="grid gap-8">
        {review && <HartleyReview expanded={expanded} onTab={onTab} />}
        {review && <h3 className="-mb-4 text-sm font-semibold">Histórico</h3>}
        <HartleyComms c={c} collapse={review && s.leadChosen} />
      </div>
    );
  }
  if (c.workspace === 'nakamura') return <NakamuraComms c={c} />;
  if (c.workspace === 'okafor') return <OkaforComms c={c} onTab={onTab} />;
  return <CommunicationView c={c} goIntervention={() => onTab('intervencao')} />;
}

/* ─── (5–6) Tabs: places to consult and work, never mandatory steps ─────────── */
const TABS: { v: DetailTab; label: string }[] = [
  // The work first (decide, then communicate), then what follows from it (Atividades), then the
  // reference (Contexto). Same order in every case (Léo, 10/12).
  { v: 'intervencao', label: 'Intervenção' }, { v: 'comunicacao', label: 'Comunicação' },
  { v: 'atividades', label: 'Atividades' }, { v: 'contexto', label: 'Contexto' },
];
// Something to do opens on Intervenção; a case someone else holds, or a closed one, opens on its follow-up (Contexto).
export const defaultTab = (c: LiveCase): DetailTab => (c.state === 'needs-you' ? 'intervencao' : 'contexto');

function DetailTabs({ c, tab, onTab, expanded }: { c: LiveCase; tab: DetailTab; onTab: (t: DetailTab) => void; expanded: boolean }) {
  markCaseOpened(c);
  return (
    <Tabs value={tab} onValueChange={(v) => onTab(v as DetailTab)} className="gap-5">
      <TabsList variant="line" className="h-auto w-full justify-start gap-5 border-b p-0">
        {TABS.map((t) => (
          <TabsTrigger key={t.v} value={t.v}
            className="h-auto flex-none rounded-none px-0 pt-1 pb-2.5 font-normal text-muted-foreground group-data-[orientation=horizontal]/tabs:after:-bottom-px data-[state=active]:font-semibold">
            {t.label}{t.v === 'atividades' && <span className="tabular-nums text-xs font-normal text-muted-foreground">{c.log.length}</span>}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="contexto"><ContextSection c={c} /></TabsContent>
      <TabsContent value="atividades"><ActivitySection c={c} onTab={onTab} /></TabsContent>
      <TabsContent value="intervencao"><InterventionSection c={c} onTab={onTab} /></TabsContent>
      <TabsContent value="comunicacao"><CommunicationSection c={c} onTab={onTab} expanded={expanded} /></TabsContent>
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

/* ─── The surface, as a drawer or expanded ─────────────────────────────────── */
export function CasePanel() {
  const { id, tab, setTab, close, expanded, setExpanded } = useCaseSheet();
  const { byId } = useCases();
  const { s, update } = useSession();
  const c = id ? byId(id) : undefined;
  // Right after the entry intro, the case takes a longer, softer slide (once; reopening it is the usual one).
  const slideFor = useRef<string | null>(null);
  if (!c) slideFor.current = null;
  else if (slideFor.current === null && takeEntrySlide()) slideFor.current = c.id;
  const entrySlide = !!c && slideFor.current === c.id;
  // The default tab is decided when the case opens; a change of state while it is open never moves her to another tab.
  const first = useRef<{ id: string; tab: DetailTab } | null>(null);
  if (c && first.current?.id !== c.id) first.current = { id: c.id, tab: defaultTab(c) };
  const t = c ? (tab && TABS.some((x) => x.v === tab) ? tab : first.current!.tab) : null;
  useRemember(c?.id);
  // The simulated morning moves with the work on the boat: reading the case (09:18), reviewing the message (09:22).
  const reached = c?.id === 'hartley' && s.send.status === 'draft' ? (t === 'comunicacao' && s.leadChosen ? 2 : 1) : 0;
  useEffect(() => { if (reached) update((p) => (p.clock >= reached ? {} : { clock: reached })); }, [reached, update]);
  // Esc closes the case wherever the focus is (the surface is not modal), unless a layer above it is open:
  // the search, a popover or a menu close first, one at a time.
  useEffect(() => {
    if (!c) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if (document.querySelector('[data-radix-popper-content-wrapper], [role="dialog"][data-state="open"], [role="alertdialog"]')) return;
      if ((e.target as HTMLElement | null)?.closest('textarea')) return; // Esc in an editor ends the edit, not the case
      close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [c, close]);
  // A case that changes is announced by moving the focus to its title; the same case keeps its place and scroll.
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (c?.id) head.current?.focus({ preventScroll: true }); }, [c?.id]);
  if (!c || !t) return null;
  // Expand and close belong to the surface, not to the reading column: in the drawer they sit at its top right, beside
  // the status; expanded, they stay in the surface's corner (Léo, 11/12), where the hand already finds them.
  const controls = (
    <span className={cn('flex shrink-0 items-center', expanded ? 'absolute top-5 right-4 z-20' : '-mr-2')}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon" className="size-8 text-muted-foreground" onClick={() => setExpanded(!expanded)} aria-label={expanded ? 'Recolher' : 'Expandir'}>{expanded ? <Minimize2 /> : <Maximize2 />}</Button>
        </TooltipTrigger>
        <TooltipContent>{expanded ? 'Recolher ao lado da lista' : 'Expandir na área de trabalho'}</TooltipContent>
      </Tooltip>
      <Button variant="ghost" size="icon" className="size-8 text-muted-foreground" onClick={close} aria-label="Fechar caso"><X /></Button>
    </span>
  );
  return (
    <section aria-label="Detalhes do caso" data-case-panel={expanded ? 'expanded' : 'drawer'}
      className={cn('relative flex min-h-0 min-w-0 flex-col bg-background', expanded ? 'flex-1' : cn('w-[574px] max-w-[70%] shrink-0 border-l shadow-[-4px_0_16px_-12px_rgb(0_0_0/0.12)] animate-in fade-in-0 motion-reduce:animate-none', entrySlide ? 'slide-in-from-right-[35%] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]' : 'slide-in-from-right-4 duration-200'))}>
      {expanded && controls}
      <div className="min-h-0 flex-1 overflow-y-auto" data-case-scroll>
        <div className={cn('grid gap-4', expanded ? 'mx-auto max-w-[1020px] px-8.5 py-6' : 'px-6 py-5')}>
          {/* Status sits close to the title it qualifies (Léo, 10/12): the 32 px controls no longer push the title down. */}
          <div className="-mb-2.5 flex items-center justify-between gap-3">
            <CaseKind c={c} />
            {!expanded && controls}
          </div>
          <div className="grid gap-4">
            <div ref={head} tabIndex={-1} className="outline-none"><CaseTitle c={c} /></div>
            <KeyFacts c={c} />
          </div>
          <CaseNotice c={c} />
          <DetailTabs c={c} tab={t} onTab={setTab} expanded={expanded} />
        </div>
      </div>
      <CaseFooter c={c} tab={t} onTab={setTab} expanded={expanded} />
    </section>
  );
}
