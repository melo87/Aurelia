// Interventions built on the shared case pattern. Hartley is the one flow developed end to end (its own workspace);
// Nakamura and Okafor show that the same components carry other kinds of exception, inside the details panel.
// Replies from the kitchen, the front desk and the guests are simulated, and say so where they appear.
import type { ReactNode } from 'react';
import {
  Building2, Check, CheckCircle2, CircleX, ClipboardCheck, FileText, FlaskConical, Hourglass, Inbox, Lock, MessageCircle, Undo2, X,
  Split, Forward,
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, FieldContent, FieldLabel, FieldTitle } from '@/components/ui/field';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';
import { boatOptions, budgetCapEur } from '../data/scenario';
import { CHEF, CHEF_REPLY, CHEF_REQUEST, OKAFOR_DRAFTS } from '../data/cases';
import { SEND_WINDOW_S, useSession } from '../session';
import { AureliaAvatar, SofiaAvatar, eur } from './shared';
import type { LiveCase, NakamuraStep, OkaforOption, OkaforStep } from './model';
import type { DetailTab } from './caseui';
import { CommunicationView, Composer, ConversationState } from './communication';
import { AureliaMark } from '@/components/aurelia-mark';

/* ─── Shared pieces ─────────────────────────────────────────────────────────── */
export function Simulate({ children, onClick, note }: { children: ReactNode; onClick: () => void; note: string }) {
  return (
    <div className="grid gap-1.5 rounded-md border border-dashed p-3">
      <Button variant="outline" size="sm" className="w-fit border-dashed" onClick={onClick}><FlaskConical />{children}</Button>
      <span className="text-xs text-muted-foreground">{note}</span>
    </div>
  );
}

// One line of evidence or of a condition, with one icon grammar for every case:
// fact (neutral FileText: a fact, even a risk, is never "green") · satisfied (green CheckCircle: only a condition met) ·
// external dependency (Hourglass, or Building2 for staff) · guest acceptance (MessageCircle) · authorization or an
// effective block (Lock). The fact in 14/500, the source in 12/400.
type Line = 'fact' | 'satisfied' | 'external' | 'staff' | 'acceptance' | 'authorization';
const LINE: Record<Line, { icon: typeof Check; cls: string; sr: string }> = {
  fact: { icon: FileText, cls: 'text-muted-foreground', sr: 'Evidência' },
  satisfied: { icon: CheckCircle2, cls: 'text-success', sr: 'Condição satisfeita' },
  external: { icon: Hourglass, cls: 'text-muted-foreground', sr: 'Pendente' },
  staff: { icon: Building2, cls: 'text-muted-foreground', sr: 'Pendente com a equipe' },
  acceptance: { icon: MessageCircle, cls: 'text-muted-foreground', sr: 'Depende do aceite' },
  authorization: { icon: Lock, cls: 'text-warning', sr: 'Autorização' },
};
export function Evidence({ kind, children, meta }: { kind: Line; children: ReactNode; meta?: ReactNode }) {
  const L = LINE[kind];
  return (
    <li className="grid grid-cols-[16px_1fr] items-start gap-2 text-sm" data-line={kind}>
      <L.icon className={cn('mt-0.5 size-4', L.cls)} aria-label={L.sr} />
      <span className="grid leading-5"><span className="font-medium">{children}</span>{meta && <span className="text-xs leading-4 text-muted-foreground">{meta}</span>}</span>
    </li>
  );
}

// A decision already taken, read back: one compact line, never a disabled radio, never "Sugerida". The choice is
// history; it does not say that the service is confirmed. action: the existing way to change it, where there is one.
export function DecisionRecord({ title, detail, value, action, id }: { title: ReactNode; detail?: ReactNode; value?: string; action?: ReactNode; id?: string }) {
  return (
    <div id={id} className="flex items-start gap-2.5 rounded-md border px-3 py-3 text-sm" data-decision-record>
      <ClipboardCheck className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="flex items-baseline gap-3"><span className="font-semibold">{title}</span>{value && <span className="tabular-nums ml-auto shrink-0 font-medium">{value}</span>}</span>
        {detail && <span className="text-xs text-muted-foreground">{detail}</span>}
      </span>
      {action}
    </div>
  );
}

// A guarded action: visibly unavailable, with the reason next to it. Never a button that seems to work and doesn't.
export function Guarded({ label, reason, icon }: { label: string; reason: string; icon?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <Button size="sm" variant="outline" disabled aria-describedby="guard-reason">{icon ?? <Lock />}{label}</Button>
      <span id="guard-reason" className="flex items-center gap-1.5 text-xs text-muted-foreground"><Lock className="size-3" aria-hidden />{reason}</span>
    </div>
  );
}

// One part of an intervention, always with the same name for the same role: Problema identificado, Alternativas,
// Próxima ação, Resultado. Cases differ in what goes inside, not in how it is named or ordered.
export function Block({ label, children, aside }: { label: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="grid gap-2" aria-label={label}>
      <h3 className="flex items-center justify-between gap-3 text-sm font-semibold">{label}{aside && <span className="text-xs font-normal text-muted-foreground">{aside}</span>}</h3>
      {children}
    </section>
  );
}

// Alternatives: one card per option, the evidence and the choice in the same place. Every card has the same parts,
// each only when the option has it: the selection control (only when there is something to choose), the title, the
// value, Aurelia's suggestion (iris, never preselected), what it gains and loses, its conditions and dependencies,
// and complementary information. Default border discreet; the one chosen by her, in the institutional green.
export type Condition = { text: string; kind: 'authorization' | 'confirmation' | 'hold' | 'internal' };
export interface Alternative {
  v: string; title: string; label?: string; value?: string; suggested?: boolean;
  pros?: string[]; cons?: string[]; conditions?: Condition[]; extra?: ReactNode;
}
const CONDITION_ICON = { authorization: Lock, confirmation: MessageCircle, hold: Hourglass, internal: Building2 } as const;

function AlternativeBody({ o, radio }: { o: Alternative; radio?: ReactNode }) {
  const lines = (o.pros?.length ?? 0) + (o.cons?.length ?? 0) > 0;
  return (
    <Field orientation="horizontal" className="items-start gap-3 !px-4 !py-3">
      {radio && <span className="flex h-6 items-center">{radio}</span>}
      <FieldContent className="gap-2">
        <FieldTitle className="w-full items-center text-sm leading-5 font-semibold">
          {o.title}
          {o.suggested && <span className="flex items-center gap-1 text-xs font-normal text-ai"><AureliaMark className="size-3.5" aria-hidden /><span>Sugerida<span className="sr-only"> pela Aurelia</span></span></span>}
          {o.value && <span className="tabular-nums ml-auto shrink-0 text-base leading-5 font-semibold">{o.value}</span>}
        </FieldTitle>
        {lines && (
          <span className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {o.pros?.map((t) => <span key={t} className="flex items-center gap-1.5"><Check className="size-3.5 shrink-0 text-success" aria-hidden /><span className="sr-only">A favor: </span>{t}</span>)}
            {o.cons?.map((t) => <span key={t} className="flex items-center gap-1.5 text-muted-foreground"><X className="size-3.5 shrink-0 text-warning" aria-hidden /><span className="sr-only">Contra: </span>{t}</span>)}
          </span>
        )}
        {/* What the option requires, apart from what it is: its own zone under a rule, so the trade-off above and the
            condition below never read as the same kind of line. */}
        {!!o.conditions?.length && (
          <span className="grid gap-1 border-t pt-2">
            {o.conditions.map((x) => {
              const I = CONDITION_ICON[x.kind];
              return <span key={x.text} className={cn('flex items-start gap-1.5 text-sm', x.kind === 'authorization' ? 'font-medium text-warning' : 'text-muted-foreground')}><I className="mt-0.5 size-3.5 shrink-0" aria-hidden />{x.text}</span>;
            })}
          </span>
        )}
        {o.extra}
      </FieldContent>
    </Field>
  );
}

// With onChange, a choice (RadioGroup); without, a reading of the same cards. A single action is a card without a control.
export function Alternatives({ options, value, onChange, disabled, label, labelledBy, dense, id = 'case-choice', idPrefix = 'alt' }: {
  options: Alternative[]; value?: string; onChange?: (v: string) => void; disabled?: boolean; label?: string; labelledBy?: string; id?: string; idPrefix?: string;
  dense?: boolean; // the same cards reduced to title, value and suggestion, where the evidence is already one tab away
}) {
  if (dense) options = options.map(({ v, title, label: l, value: x, suggested }) => ({ v, title, label: l, value: x, suggested }));
  if (!onChange) return (
    <ul className="grid gap-2.5" aria-label={label} aria-labelledby={labelledBy}>
      {options.map((o) => <li key={o.v} className="rounded-md border"><AlternativeBody o={o} /></li>)}
    </ul>
  );
  return (
    <RadioGroup id={id} value={value ?? ''} onValueChange={onChange} aria-label={label} aria-labelledby={labelledBy} className="gap-3" disabled={disabled}>
      {options.map((o) => (
        <FieldLabel key={o.v} htmlFor={`${idPrefix}-${o.v}`} className={cn('bg-background', !disabled && 'cursor-pointer hover:bg-accent/50')}>
          <AlternativeBody o={o} radio={<RadioGroupItem value={o.v} id={`${idPrefix}-${o.v}`} aria-label={o.label ?? o.title} />} />
        </FieldLabel>
      ))}
    </RadioGroup>
  );
}

// The question the alternatives answer, and in one line who decides. Same heading wherever there is a decision.
// The decision block. Its kind is a system property, not per-case copy: Opções when she chooses among alternatives
// for the guest (Split), Encaminhamento when she decides who takes the case next (Forward). Icon in muted grey, the
// same size as Aurelia's mark on the Pedido: what Aurelia understood, then what you decide.
export const DECISION_KINDS = {
  options: { title: 'Opções', Icon: Split },
  routing: { title: 'Encaminhamento', Icon: Forward },
} as const;
export function Decision({ id, kind, description, children }: { id: string; kind: keyof typeof DECISION_KINDS; description?: ReactNode; children: ReactNode }) {
  const { title, Icon } = DECISION_KINDS[kind];
  return (
    <section className="grid gap-3" aria-labelledby={id} data-decision-kind={kind}>
      <div className="grid gap-0.5">
        <h3 id={id} className="flex items-center gap-2 text-base font-semibold"><Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />{title}</h3>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}

// The next action: the button, and in one line what it does or why it is not available.
export function NextAction({ children, note }: { children: ReactNode; note?: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-x-3 gap-y-1">{children}{note && <span className="text-xs text-muted-foreground">{note}</span>}</div>;
}

export function Outcome({ title, children }: { title: string; children: ReactNode }) {
  return <Alert variant="success"><CheckCircle2 /><AlertTitle>{title}</AlertTitle><AlertDescription>{children}</AlertDescription></Alert>;
}

// Four different absences, never confused: nothing recorded, nothing to do, waiting on someone, not simulated here.
export function EmptyState({ kind, title, children }: { kind: 'none' | 'no-action' | 'waiting' | 'not-simulated'; title: string; children?: ReactNode }) {
  const Icon = { none: Inbox, 'no-action': CheckCircle2, waiting: Hourglass, 'not-simulated': FlaskConical }[kind];
  return (
    <div className={cn('flex items-start gap-3 rounded-lg px-4 py-3', kind === 'not-simulated' || kind === 'none' ? 'border border-dashed' : 'bg-muted/50')}>
      <Icon className={cn('mt-0.5 size-4 shrink-0', kind === 'no-action' ? 'text-success' : 'text-muted-foreground')} aria-hidden />
      <div className="grid gap-0.5 text-sm"><span className="font-medium">{title}</span>{children && <span className="text-muted-foreground">{children}</span>}</div>
    </div>
  );
}

// The send window, the same in every case: 10 s, visible, cancelable from wherever she is.
export function SendWindow({ left, to, onCancel }: { left: number; to: string; onCancel?: () => void }) {
  return (
    <Alert variant="warning" role="status" className="has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr_auto]">
      <Hourglass />
      <AlertTitle>Aguardando envio · sai em {left} s</AlertTitle>
      <AlertDescription className="w-full">
        <span>A mensagem para {to} ainda não saiu.</span>
        <Progress value={((SEND_WINDOW_S - left) / SEND_WINDOW_S) * 100} className="mt-1 h-1 bg-warning/20 [&>div]:bg-warning" aria-label="Tempo até o envio" />
      </AlertDescription>
      {onCancel && (
        <div className="col-start-3 row-span-2 row-start-1 self-center">
          <Button variant="outline" size="sm" className="bg-background" onClick={onCancel} autoFocus><Undo2 />Cancelar envio</Button>
        </div>
      )}
    </Alert>
  );
}

/* ─── What goes inside the Pedido, under Aurelia's summary (open step only) ─── */
// The evidence that used to sit in "Problema identificado", without repeating the summary: for the Nakamura, where the
// protocol stands and where the facts come from; for the Okafor, the conflict drawn once, labels on the marks.
export function NakamuraPedidoEvidence() {
  return <p className="text-xs text-muted-foreground">Protocolo pedido às 08:40 e cobrado às 09:05 · cardápio do dia simulado</p>;
}
export function OkaforPedidoEvidence() {
  return <TimeConflict compact resource="Quarto 214" holder="Okafor" until={15} prep={1.5} prepLabel="Preparo, 90 min" next="Chiara" nextAt={14.5} />;
}

/* ─── Nakamura: safety, investigated and escalated, never confirmed unsafely ─── */
export function NakamuraIntervention() {
  const { s, progress } = useSession();
  const step = (s.cases.nakamura?.step ?? 'open') as NakamuraStep;
  return (
    <div className="grid gap-5">
      {step !== 'open' && <Block label="Problema identificado">
        <ul className="grid gap-2">
          <Evidence kind="fact" meta="Formulário de pré-chegada">Alergia grave a castanhas · Aiko, 9 anos</Evidence>
          <Evidence kind="fact" meta={<>Cardápio do dia · <span className="italic">dado simulado</span></>}>3 dos 7 tempos levam castanhas ou traços</Evidence>
          <Evidence kind={step === 'replied' || step === 'confirmed' ? 'satisfied' : 'external'}
            meta={step === 'escalated' ? 'Encaminhado ao chef · pendente' : `Recebido por escrito, ${CHEF}`}>
            Protocolo de alérgenos da cozinha
          </Evidence>
        </ul>
      </Block>}

      {step === 'open' && (
        <Decision id="nakamura-action" kind="routing">
          <Alternatives labelledBy="nakamura-action" options={[{
            v: 'chef', title: 'Encaminhar ao chef de cozinha', suggested: true,
            conditions: [{ kind: 'internal', text: 'Interno: não vai ao hóspede' }],
            extra: <p className="grid gap-1 text-sm leading-relaxed"><span className="flex items-center gap-1.5 text-xs text-muted-foreground"><AureliaAvatar size="xs" />Rascunho da Aurelia · para {CHEF}</span>{CHEF_REQUEST}</p>,
          }]} />
        </Decision>
      )}

      {step === 'escalated' && (
        <Block label="Próxima ação">
          <EmptyState kind="waiting" title="Aguardando o chef, por escrito">O caso fica com você por ser de segurança. Sem resposta até 15:00, volta para a sua fila com a opção de trocar a mesa.</EmptyState>
          <Simulate onClick={() => progress('nakamura', { step: 'replied', event: { who: CHEF, text: 'Enviou o protocolo por escrito', simulated: true } })}
            note="Dado simulado: nesta demonstração não há cozinha real. A resposta é inventada.">Simular resposta do chef</Simulate>
        </Block>
      )}

      {step === 'replied' && (
        <Block label="Próxima ação">
          <div className="grid gap-2 rounded-md border p-3">
            <span className="flex items-center gap-2 text-sm font-semibold"><FileText className="size-4 text-muted-foreground" aria-hidden />Protocolo do chef, por escrito<Badge variant="outline" className="h-5 gap-1 border-dashed px-1.5 font-normal"><FlaskConical className="size-3" />simulado</Badge></span>
            <p className="text-sm leading-5">{CHEF_REPLY}</p>
            <span className="text-xs text-muted-foreground">{CHEF} · confirmar a mesa com este protocolo é decisão sua.</span>
          </div>
        </Block>
      )}

      {step === 'confirmed' && (
        <Block label="Resultado"><Outcome title="Mesa confirmada com o protocolo do chef">A reserva segue marcada com o alerta. Nada foi dito aos Nakamura sobre segurança além do que a cozinha confirmou.</Outcome></Block>
      )}

    </div>
  );
}

export function NakamuraComms({ c }: { c: LiveCase }) {
  const step = (useSession().s.cases.nakamura?.step ?? 'open') as NakamuraStep;
  return (
    <CommunicationView c={c} guestEnd={
      <ConversationState kind={step === 'confirmed' ? 'none' : 'approach'}>
        {step === 'confirmed'
          ? 'Nenhuma mensagem ao hóspede: a reserva segue com o alerta, sem promessa de segurança além do protocolo.'
          : 'Nada sai aos Nakamura antes do protocolo do chef: nenhuma garantia de segurança sem ele.'}
      </ConversationState>} />
  );
}

/* ─── Okafor: two guests, one room, one afternoon ──────────────────────────── */
const OPTIONS: (Alternative & { v: OkaforOption; checkout: number })[] = [
  { v: 'partial', title: 'Saída às 12:30', value: 'Sem custo', checkout: 12.5, suggested: true,
    pros: ['Quarto pronto às 14:00, antes da chegada de Chiara'], conditions: [{ kind: 'confirmation', text: 'Aguardando aceite dos Okafor' }] },
  { v: 'move', title: 'Saída às 15:00, Bianchi no 315', value: '€190', checkout: 15,
    pros: ['Atende o horário pedido'],
    conditions: [{ kind: 'internal', text: 'Recepção confirma a mudança da Chiara Bianchi para o 315' }, { kind: 'authorization', text: 'Aguardando aceite da meia diária de €190' }] },
  { v: 'keep', title: 'Manter 11:00', value: 'Sem custo', checkout: 11,
    pros: ['Horário original, bagagem guardada e lounge até o transfer'], cons: ['Não atende o pedido'] },
];
const hh = (h: number) => `${String(Math.floor(h)).padStart(2, '0')}:${h % 1 ? '30' : '00'}`;

// A conflict of times on one resource: who occupies it until when, the preparation it needs, and when the next one
// arrives. Built for the room of the Okafor; any case with the same shape (a table, a car, a guide) can pass its own.
export function TimeConflict({ resource, from = 10, to = 17, holder, until, prep, prepLabel, next, nextAt, nextMoved, proposed, compact }: {
  resource: string; from?: number; to?: number; holder: string; until: number; prep: number; prepLabel: string;
  next: string; nextAt: number; nextMoved?: string; proposed?: boolean; // proposed: a scenario, not the confirmed situation
  compact?: boolean; // inside the Pedido: no hour grid, no legend; each mark carries its own label
}) {
  const x = (h: number) => `${((h - from) / (to - from)) * 100}%`;
  const ready = until + prep;
  const clash = !nextMoved && ready > nextAt;
  if (compact) return (
    <figure className="relative h-11" aria-label={`${resource}: ${holder} até ${hh(until)}, pronto ${hh(ready)}, ${next} chega ${hh(nextAt)}${clash ? ': conflito' : ''}`}>
      <span aria-hidden className="absolute top-0 flex h-5 items-center rounded-sm bg-foreground/80 px-2 text-xs leading-none text-background" style={{ left: 0, width: x(until) }}>{holder} até {hh(until)}</span>
      <span aria-hidden className={cn('absolute top-0 flex h-5 items-center justify-center rounded-sm border border-dashed text-xs leading-none', clash ? 'border-warning bg-warning-muted text-warning' : 'border-foreground/40')} style={{ left: x(until), width: `calc(${x(ready)} - ${x(until)})` }}>pronto {hh(ready)}</span>
      <span aria-hidden className="absolute top-0 flex -translate-x-1/2 flex-col items-center" style={{ left: x(nextAt) }}>
        <span className={cn('block h-7 w-0.5', clash ? 'bg-warning' : 'bg-foreground')} />
        <span className={cn('mt-0.5 whitespace-nowrap text-xs leading-none', clash ? 'font-medium text-warning' : 'text-muted-foreground')}>{next} chega {hh(nextAt)}</span>
      </span>
    </figure>
  );
  return (
    <figure className="grid gap-2" aria-label={`${proposed ? 'Cenário proposto, não confirmado. ' : ''}${resource}: ${holder} até ${hh(until)}, pronto ${hh(ready)}, ${next} ${nextMoved ?? hh(nextAt)}${clash ? ': conflito' : ''}`}>
      <div className="relative h-14 rounded-md border bg-muted/30">
        {Array.from({ length: to - from + 1 }, (_, i) => (
          <span key={i} aria-hidden className="absolute inset-y-0 border-l border-border/70" style={{ left: x(from + i) }}>
            <span className="tabular-nums absolute -bottom-5 -translate-x-1/2 text-xs text-muted-foreground">{from + i}h</span>
          </span>
        ))}
        <span aria-hidden className={cn('absolute top-2 flex h-4 items-center rounded-sm px-1.5 text-xs leading-none', proposed ? 'border border-dashed border-foreground/60 bg-background text-foreground' : 'bg-foreground/80 text-background')} style={{ left: 0, width: x(until) }}>{holder}</span>
        <span aria-hidden className={cn('absolute top-2 h-4 rounded-sm border border-dashed', clash ? 'border-warning bg-warning-muted' : 'border-foreground/40 bg-background')} style={{ left: x(until), width: `calc(${x(ready)} - ${x(until)})` }} />
        {!nextMoved && <span aria-hidden className="absolute top-7 -translate-x-1/2" style={{ left: x(nextAt) }}><span className={cn('block h-5 w-0.5', clash ? 'bg-warning' : 'bg-foreground')} /></span>}
      </div>
      <figcaption className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><span className={cn('h-2.5 w-4 rounded-sm', proposed ? 'border border-dashed border-foreground/60' : 'bg-foreground/80')} />{holder} até {hh(until)}{proposed && ' (proposto)'}</span>
        <span className="flex items-center gap-1.5"><span className={cn('h-2.5 w-4 rounded-sm border border-dashed', clash && 'border-warning bg-warning-muted')} />{prepLabel}</span>
        <span className={cn('flex items-center gap-1.5', clash && 'font-medium text-warning')}>
          <span className={cn('h-3 w-0.5', clash ? 'bg-warning' : 'bg-foreground')} />{nextMoved ? `${next} ${nextMoved}` : `${next} chega ${hh(nextAt)}${clash ? ` · pronto só às ${hh(ready)}` : ''}`}
        </span>
      </figcaption>
    </figure>
  );
}

export function OkaforIntervention() {
  const { s, progress } = useSession();
  const p = s.cases.okafor;
  const step = (p?.step ?? 'open') as OkaforStep;
  const option = p?.option as OkaforOption | undefined;
  const locked = step !== 'open';
  const chosen = OPTIONS.find((o) => o.v === option);
  // Three things never confused: choosing an alternative (a proposal), the reception confirming room 315 (operational)
  // and the Okafor accepting €190 (financial). The confirmed situation changes only with the event that confirms it.
  const reception = option === 'move' && ['ready', 'queued', 'sent', 'done'].includes(step);
  const closed = step === 'done';
  const proposal = chosen && !closed && option !== 'keep';

  return (
    <div className="grid gap-5">
      {step !== 'open' && <Block label="Problema identificado" aside={closed && chosen ? 'Quarto 214, hoje · confirmado' : 'Quarto 214, hoje · como pedido'}>
        <TimeConflict resource="Quarto 214" holder={closed ? 'Okafor' : 'Okafor, pedido'} until={closed && chosen ? chosen.checkout : 15} prep={1.5} prepLabel="Preparo, 90 min"
          next="Chiara Bianchi" nextAt={14.5} nextMoved={reception ? 'no 315 · confirmado pela recepção' : undefined} />
      </Block>}

      <Decision id="okafor-choice" kind="options">
        {locked && chosen
          ? <DecisionRecord title={`Resposta escolhida · ${chosen.title}`} value={chosen.value}
              detail={step === 'done' ? 'Aceita pelos Okafor' : step === 'reception' ? 'Recepção acionada · nada prometido aos Okafor' : step === 'sent' ? 'Proposta enviada aos Okafor · não confirmada' : 'Proposta aos Okafor · não confirmada'} />
          : <Alternatives labelledBy="okafor-choice" options={OPTIONS} value={option} onChange={(v) => progress('okafor', { option: v })} />}
        {!locked && option && <Button variant="link" size="sm" className="h-auto w-fit p-0 text-xs" onClick={() => progress('okafor', { option: undefined })}><Undo2 />Limpar escolha</Button>}
      </Decision>

      {proposal && (
        <Block label="Cenário proposto" aside={<Badge variant="outline" className="border-dashed font-normal"><Hourglass />Proposta · não confirmada</Badge>}>
          <div className="grid gap-4 rounded-lg border border-dashed p-3">
            <TimeConflict proposed resource="Quarto 214" holder="Okafor" until={chosen.checkout} prep={1.5} prepLabel="Preparo, 90 min"
              next="Chiara Bianchi" nextAt={14.5} nextMoved={option === 'move' ? (reception ? 'no 315 · confirmado pela recepção' : 'iria para o 315 · proposto') : undefined} />
            <ul className="grid gap-2" aria-label="Condições da proposta">
              {option === 'move' && (
                <Evidence kind={reception ? 'satisfied' : 'staff'}
                  meta={reception ? 'Confirmado pela recepção · dado simulado' : step === 'reception' ? 'Pedido à recepção · pendente' : 'Pendente · ainda não pedido'}>
                  {reception ? 'Recepção confirmou o 315 para a Chiara Bianchi' : 'Aguardando a recepção confirmar o 315 para a Chiara Bianchi'}
                </Evidence>
              )}
              <Evidence kind={option === 'move' ? 'authorization' : 'acceptance'}
                meta={step === 'sent' ? 'Oferta enviada · aguardando o aceite' : option === 'move' ? 'Pendente · condição financeira, independente da recepção' : 'Pendente · depende da resposta dos Okafor'}>
                {option === 'move' ? 'Aguardando aceite da meia diária de €190' : 'Aguardando aceite dos Okafor'}
              </Evidence>
            </ul>
          </div>
        </Block>
      )}
      {chosen && !closed && option === 'keep' && (
        <Block label="Cenário proposto"><p className="text-sm text-muted-foreground">Nenhuma mudança no quarto: a saída às 11:00 é a já confirmada e a Chiara Bianchi chega ao 214 às 14:30.</p></Block>
      )}

      {(step === 'reception' || step === 'sent') && (
        <Block label="Próxima ação">
          {step === 'reception' && (
            <>
              <EmptyState kind="waiting" title="Aguardando a recepção">A Aurelia acompanha. Volta para você quando a recepção responder sobre o 315.</EmptyState>
              <Simulate onClick={() => progress('okafor', { step: 'ready', event: { who: 'Recepção', text: 'Confirmou o 315 para a Chiara Bianchi', simulated: true } })}
                note="Dado simulado: nesta demonstração não há recepção real.">Simular resposta da recepção</Simulate>
            </>
          )}
          {step === 'sent' && (
            <>
              <EmptyState kind="waiting" title="Aguardando os Okafor">A Aurelia acompanha a resposta.</EmptyState>
              <Simulate onClick={() => progress('okafor', { step: 'done', event: { who: 'aurelia', text: option === 'move' ? 'Registrou o aceite da meia diária (€190) e avisou a governança' : 'Avisou a governança: saída 12:30', result: 'Concluído' } })}
                note="Dado simulado: a resposta dos Okafor é inventada para mostrar o fechamento do caso.">{option === 'move' ? 'Simular resposta dos Okafor: aceitam os €190' : 'Simular resposta dos Okafor: aceitam'}</Simulate>
            </>
          )}
        </Block>
      )}
      {!locked && option === 'move' && <p className="text-xs text-muted-foreground">A confirmação da recepção não substitui o aceite financeiro dos Okafor. Nada é prometido antes das duas.</p>}
      {step === 'done' && <Block label="Resultado"><Outcome title="Caso concluído">{option === 'keep' ? 'Saída às 11:00, com bagagem e lounge.' : option === 'move' ? 'Saída às 15:00 com a meia diária aceita. A Chiara Bianchi fica no 315.' : 'Saída às 12:30. A governança prepara o 214 até as 14:00.'}</Outcome></Block>}
    </div>
  );
}

export function OkaforComms({ c, onTab }: { c: LiveCase; onTab: (t: DetailTab) => void }) {
  const { s, leftOf } = useSession();
  const p = s.cases.okafor;
  const step = (p?.step ?? 'open') as OkaforStep;
  const option = p?.option as OkaforOption | undefined;
  const left = leftOf('okafor');
  const sent = step === 'sent' || step === 'done';
  const waitingReception = option === 'move' && (step === 'open' || step === 'reception');
  let composer: ReactNode;
  if (!option) composer = <ConversationState kind="approach">Nenhuma resposta escolhida. <Button variant="link" className="h-auto p-0" onClick={() => onTab('intervencao')}>Ir para Intervenção</Button></ConversationState>;
  else if (step === 'queued' && left !== null) composer = <SendWindow left={left} to="Chidi Okafor" />;
  else if (!sent) composer = (
    <Composer to="Chidi & Ada Okafor" channel="app" state="draft" lang="en" footer={waitingReception
      ? <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><Lock className="size-3" aria-hidden />Envio bloqueado até a recepção confirmar o 315</span>
      : <span className="text-xs text-muted-foreground">{`Sai ${SEND_WINDOW_S} s depois de enviar, com opção de cancelar. Só você envia ao hóspede.${option === 'move' ? ' A meia diária só é cobrada com o aceite.' : ''}`}</span>}>
      {OKAFOR_DRAFTS[option]}
    </Composer>
  );
  return <CommunicationView c={c} composer={composer} collapseHistory={!!option && !sent && step !== 'queued'} />;
}

/* ─── Hartley's two boats, in the shared grammar: one list for the choice, the review and the reading after sending ─── */
const shortDay = (iso: string) => { const d = new Date(iso); return `${d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')} ${d.getHours()}h`; };
export function hartleyOptions(): Alternative[] {
  const [optA, optB] = boatOptions;
  return [
    { v: 'B', title: 'Privativo', label: 'Privativo primeiro', value: eur(optB.priceEur), suggested: true,
      pros: ['Exclusivo para o casal'], cons: [`${eur(optB.priceEur - budgetCapEur)} acima do orçamento`],
      conditions: [{ kind: 'authorization', text: 'Autorização por escrito necessária' }, { kind: 'hold', text: `Pré-reserva grátis até ${shortDay(optB.holdUntil!)}` }] },
    { v: 'A', title: 'Compartilhado', label: 'Compartilhado primeiro', value: eur(optA.priceEur),
      pros: ['Dentro do orçamento'], cons: ['Não é privativo'],
      conditions: [{ kind: 'confirmation', text: 'Requer confirmação do hóspede' }] },
  ];
}

// The Hartley decision read back, the same words in Intervenção, Comunicação and after sending.
export function HartleyRecord({ action }: { action?: ReactNode }) {
  const { s } = useSession();
  const opts = hartleyOptions();
  if (s.lead === 'A') opts.reverse();
  return <DecisionRecord title={`Apresentar ambas · ${opts[0].title} primeiro`} detail={`${opts.map((o) => `${o.title} ${o.value}`).join(' · ')}. Ambas serão apresentadas ao hóspede, que decide.`} action={action} />;
}

/* ─── Hartley, seen from the panel: where it stands, and the way into its workspace ─── */
export function HartleyBrief() {
  const { s } = useSession();
  const edited = Object.values(s.edits).filter((x) => x.text !== x.base).length;
  const st = s.send.status;
  const pendingNote = !s.note && s.noteInput.trim();
  const done = [s.note && 'Aniversário usado no caso', s.lead !== 'B' && 'Compartilhado primeiro', s.note && s.tone === 'surprise' && 'Aniversário como surpresa', edited > 0 && (edited === 1 ? '1 parágrafo editado' : `${edited} parágrafos editados`)].filter(Boolean) as string[];
  return (
    <div className="grid gap-5">
      <Decision id="hartley-presented" kind="options">
        <HartleyRecord />
      </Decision>
      {(done.length > 0 || pendingNote) && (
        <Block label="Sua contribuição">
          <ul className="grid gap-1.5 text-sm">
            {done.map((d) => <li key={d} className="flex items-center gap-2"><SofiaAvatar size="xs" />{d}</li>)}
            {pendingNote && <li className="flex items-center gap-2 font-medium text-warning"><CircleX className="size-4" aria-hidden />Nota digitada e ainda não usada</li>}
          </ul>
        </Block>
      )}
      {st !== 'draft' && <Block label="Resultado">{st === 'sent'
        ? <Outcome title="Mensagem enviada aos Hartley · ter 09:24 · e-mail">Os Hartley escolhem; nada é reservado antes da resposta.</Outcome>
        : <p className="text-sm text-muted-foreground">A mensagem está na fila de envio.</p>}</Block>}
    </div>
  );
}

export function HartleyComms({ c, collapse }: { c: LiveCase; collapse?: boolean }) {
  const { s, sendLeft } = useSession();
  const st = s.send.status;
  const composer = st === 'queued' && sendLeft !== null
    ? <SendWindow left={sendLeft} to="James Hartley" />
    : undefined;
  return <CommunicationView c={c} composer={composer} collapseHistory={collapse} />;
}
