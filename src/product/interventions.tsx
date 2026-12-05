// Interventions built on the shared case pattern. Hartley is the one flow developed end to end (its own workspace);
// Nakamura and Okafor show that the same components carry other kinds of exception, inside the details panel.
// Replies from the kitchen, the front desk and the guests are simulated, and say so where they appear.
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import {
  ArrowRight, Check, CheckCircle2, ChefHat, CircleX, FlaskConical, Hourglass, Inbox, Lock, Send, ShieldAlert, Undo2,
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, FieldContent, FieldDescription, FieldLabel, FieldTitle } from '@/components/ui/field';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';
import { boatOptions, budgetCapEur, draft as hartleyDraft } from '../data/scenario';
import { CHEF, CHEF_REPLY, CHEF_REQUEST, OKAFOR_DRAFTS } from '../data/cases';
import { PATHS, SEND_WINDOW_S, useSession } from '../session';
import { AureliaAvatar, SofiaAvatar, eur } from './shared';
import type { LiveCase, NakamuraStep, OkaforOption, OkaforStep } from './model';
import type { DetailTab } from './caseui';
import { CommunicationView, Composer, ConversationState } from './communication';

/* ─── Shared pieces ─────────────────────────────────────────────────────────── */
export function Simulate({ children, onClick, note }: { children: ReactNode; onClick: () => void; note: string }) {
  return (
    <div className="grid gap-1.5 rounded-md border border-dashed p-3">
      <Button variant="outline" size="sm" className="w-fit border-dashed" onClick={onClick}><FlaskConical />{children}</Button>
      <span className="text-xs text-muted-foreground">{note}</span>
    </div>
  );
}

function Check3({ ok, children, meta }: { ok: boolean | null; children: ReactNode; meta?: ReactNode }) {
  return (
    <li className="grid grid-cols-[16px_1fr] items-start gap-2 text-sm">
      {ok === true ? <Check className="mt-0.5 size-4 text-success" aria-label="Verificado" />
        : ok === false ? <CircleX className="mt-0.5 size-4 text-warning" aria-label="Em aberto" />
          : <Hourglass className="mt-0.5 size-4 text-muted-foreground" aria-label="Aguardando" />}
      <span className="grid leading-snug">{children}{meta && <span className="text-xs text-muted-foreground">{meta}</span>}</span>
    </li>
  );
}

// A guarded action: visibly unavailable, with the reason next to it. Never a button that seems to work and doesn't.
function Guarded({ label, reason, icon }: { label: string; reason: string; icon?: ReactNode }) {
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
      <h3 className="flex items-center justify-between gap-3 text-xs font-medium text-muted-foreground">{label}{aside && <span className="font-normal">{aside}</span>}</h3>
      {children}
    </section>
  );
}

// Alternatives as cards with their consequence visible before choosing. With onChange, a choice; without, a reading.
// Aurelia's recommendation is marked on the option, in iris, never preselected.
export interface Alternative { v: string; title: string; aside?: string; effect: string; suggested?: boolean; requires?: ReactNode }
export function Alternatives({ options, value, onChange, disabled, label }: { options: Alternative[]; value?: string; onChange?: (v: string) => void; disabled?: boolean; label: string }) {
  const body = (o: Alternative) => (
    <FieldContent className="gap-1">
      <FieldTitle className="w-full">
        {o.title}
        {o.suggested && <Badge variant="ai" className="h-5 px-1.5 font-normal">Recomendada</Badge>}
        {o.aside && <span className="tabular-nums ml-auto text-sm font-semibold">{o.aside}</span>}
      </FieldTitle>
      <FieldDescription className="text-xs">{o.effect}</FieldDescription>
      {o.requires && <span className="mt-0.5">{o.requires}</span>}
    </FieldContent>
  );
  if (!onChange) return (
    <ul className="grid gap-2" aria-label={label}>
      {options.map((o) => <li key={o.v} className="rounded-md border p-3"><Field orientation="horizontal" className="gap-3 !p-0">{body(o)}</Field></li>)}
    </ul>
  );
  return (
    <RadioGroup value={value ?? ''} onValueChange={onChange} aria-label={label} className="gap-2" disabled={disabled}>
      {options.map((o) => (
        <FieldLabel key={o.v} htmlFor={`alt-${o.v}`} className={cn('bg-background', !disabled && 'cursor-pointer hover:bg-accent/50')}>
          <Field orientation="horizontal" className="gap-3 !p-3">
            <RadioGroupItem value={o.v} id={`alt-${o.v}`} aria-label={o.title} />
            {body(o)}
          </Field>
        </FieldLabel>
      ))}
    </RadioGroup>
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
export function SendWindow({ left, to, onCancel }: { left: number; to: string; onCancel: () => void }) {
  return (
    <Alert variant="warning" role="status" className="has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr_auto]">
      <Hourglass />
      <AlertTitle>Aguardando envio · sai em {left} s</AlertTitle>
      <AlertDescription className="w-full">
        <span>A mensagem para {to} ainda não saiu.</span>
        <Progress value={((SEND_WINDOW_S - left) / SEND_WINDOW_S) * 100} className="mt-1 h-1 bg-warning/20 [&>div]:bg-warning" aria-label="Tempo até o envio" />
      </AlertDescription>
      <div className="col-start-3 row-span-2 row-start-1 self-center">
        <Button variant="outline" size="sm" className="bg-background" onClick={onCancel} autoFocus><Undo2 />Cancelar envio</Button>
      </div>
    </Alert>
  );
}

/* ─── Nakamura: safety, investigated and escalated, never confirmed unsafely ─── */
export function NakamuraIntervention() {
  const { s, progress } = useSession();
  const step = (s.cases.nakamura?.step ?? 'open') as NakamuraStep;
  return (
    <div className="grid gap-5">
      <Block label="Problema identificado">
        <ul className="grid gap-2">
          <Check3 ok meta="Formulário de pré-chegada">Alergia grave a castanhas · Aiko, 9 anos</Check3>
          <Check3 ok meta={<>Cardápio do dia · <span className="italic">dado simulado</span></>}>3 dos 7 tempos levam castanhas ou traços</Check3>
          <Check3 ok={step === 'replied' || step === 'confirmed' ? true : step === 'escalated' ? null : false}
            meta={step === 'open' ? 'Pedido às 08:40, cobrado às 09:05' : step === 'escalated' ? 'Encaminhado ao chef' : `Por escrito, ${CHEF}`}>
            Protocolo de alérgenos da cozinha
          </Check3>
        </ul>
      </Block>

      {step === 'open' && (
        <Block label="Próxima ação" aside="Recomendação da Aurelia">
          <div className="grid gap-3 rounded-lg border p-4">
            <div className="grid gap-0.5">
              <span className="flex items-center gap-2 text-sm font-semibold"><ChefHat className="size-4" aria-hidden />Encaminhar ao chef de cozinha</span>
              <span className="text-sm text-muted-foreground">As reservas não responderam. O pedido vai direto a quem decide o preparo.</span>
            </div>
            <p className="rounded-md border bg-muted/30 px-3 py-2 text-sm leading-relaxed"><span className="mb-1 flex items-center gap-1.5 text-xs text-muted-foreground"><AureliaAvatar size="xs" />Rascunho da Aurelia · interno, não vai ao hóspede</span>{CHEF_REQUEST}</p>
            <NextAction><Button onClick={() => progress('nakamura', { step: 'escalated', event: { who: 'sofia', text: `Encaminhou ao ${CHEF}`, result: 'Aguardando o protocolo' } })}><Send />Encaminhar ao chef</Button></NextAction>
          </div>
        </Block>
      )}

      {step === 'escalated' && (
        <Block label="Próxima ação">
          <EmptyState kind="waiting" title="Aguardando o chef, por escrito">O caso continua com você. Sem resposta até 15:00, volta para a sua fila com a opção de trocar a mesa.</EmptyState>
          <Simulate onClick={() => progress('nakamura', { step: 'replied', event: { who: CHEF, text: 'Enviou o protocolo por escrito', simulated: true } })}
            note="Dado simulado: nesta demonstração não há cozinha real. A resposta é inventada.">Simular resposta do chef</Simulate>
        </Block>
      )}

      {step === 'replied' && (
        <Block label="Próxima ação">
          <div className="grid gap-3 rounded-lg border p-4">
            <span className="flex items-center gap-2 text-sm font-semibold"><CheckCircle2 className="size-4 text-success" aria-hidden />Protocolo recebido<Badge variant="outline" className="h-5 gap-1 border-dashed px-1.5 font-normal"><FlaskConical className="size-3" />simulado</Badge></span>
            <p className="text-sm text-muted-foreground">{CHEF_REPLY}</p>
            <NextAction><Button onClick={() => progress('nakamura', { step: 'confirmed', event: { who: 'sofia', text: 'Confirmou a mesa com o protocolo do chef', result: 'Concluído' } })}><ShieldAlert />Confirmar a mesa com este protocolo</Button></NextAction>
          </div>
        </Block>
      )}

      {step === 'confirmed' && (
        <Block label="Resultado"><Outcome title="Mesa confirmada com o protocolo do chef">A reserva segue marcada com o alerta. Nada foi dito aos Nakamura sobre segurança além do que a cozinha confirmou.</Outcome></Block>
      )}

      {(step === 'open' || step === 'escalated') && (
        <Block label="Restrições e autorizações"><Guarded label="Confirmar a mesa" reason="Bloqueado até o protocolo escrito do chef" /></Block>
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
  { v: 'partial', title: 'Saída às 12:30', aside: 'sem custo', effect: 'Quarto pronto às 14:00, antes da Chiara Bianchi. Os Okafor precisam aceitar.', checkout: 12.5, suggested: true },
  { v: 'move', title: 'Saída às 15:00, Bianchi no 315', aside: '€190', effect: 'Exige a recepção trocar o quarto da Chiara Bianchi e o aceite da meia diária.', checkout: 15,
    requires: <Badge variant="warning" className="font-normal"><Lock />Recepção e aceite da meia diária</Badge> },
  { v: 'keep', title: 'Manter 11:00', aside: 'sem custo', effect: 'Bagagem guardada e lounge até o transfer. Não atende o pedido.', checkout: 11 },
];
const hh = (h: number) => `${String(Math.floor(h)).padStart(2, '0')}:${h % 1 ? '30' : '00'}`;

// A conflict of times on one resource: who occupies it until when, the preparation it needs, and when the next one
// arrives. Built for the room of the Okafor; any case with the same shape (a table, a car, a guide) can pass its own.
export function TimeConflict({ resource, from = 10, to = 17, holder, until, prep, prepLabel, next, nextAt, nextMoved, proposed }: {
  resource: string; from?: number; to?: number; holder: string; until: number; prep: number; prepLabel: string;
  next: string; nextAt: number; nextMoved?: string; proposed?: boolean; // proposed: a scenario, not the confirmed situation
}) {
  const x = (h: number) => `${((h - from) / (to - from)) * 100}%`;
  const ready = until + prep;
  const clash = !nextMoved && ready > nextAt;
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

export function OkaforIntervention({ onTab }: { onTab: (t: DetailTab) => void }) {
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
  const guestPending = step === 'sent' ? null : false;

  return (
    <div className="grid gap-5">
      <Block label="Problema identificado" aside={closed && chosen ? 'Quarto 214, hoje · confirmado' : 'Quarto 214, hoje · como pedido'}>
        <TimeConflict resource="Quarto 214" holder={closed ? 'Okafor' : 'Okafor, pedido'} until={closed && chosen ? chosen.checkout : 15} prep={1.5} prepLabel="Preparo, 90 min"
          next="Chiara Bianchi" nextAt={14.5} nextMoved={reception ? 'no 315 · confirmado pela recepção' : undefined} />
      </Block>

      <Block label="Alternativas" aside="Você escolhe; os Okafor aceitam">
        <Alternatives label="Como responder" options={OPTIONS} value={option} disabled={locked} onChange={(v) => progress('okafor', { option: v })} />
        {locked && step !== 'done' && <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><Lock className="size-3" aria-hidden />Escolha registrada: {step === 'reception' ? 'a recepção já foi acionada' : 'a mensagem já foi preparada a partir dela'}.</span>}
        {!locked && option && <Button variant="link" size="sm" className="h-auto w-fit p-0 text-xs" onClick={() => progress('okafor', { option: undefined })}><Undo2 />Limpar escolha</Button>}
      </Block>

      {proposal && (
        <Block label="Cenário proposto" aside={<Badge variant="outline" className="border-dashed font-normal"><Hourglass />Proposta · não confirmada</Badge>}>
          <div className="grid gap-4 rounded-lg border border-dashed p-3">
            <TimeConflict proposed resource="Quarto 214" holder="Okafor" until={chosen.checkout} prep={1.5} prepLabel="Preparo, 90 min"
              next="Chiara Bianchi" nextAt={14.5} nextMoved={option === 'move' ? (reception ? 'no 315 · confirmado pela recepção' : 'iria para o 315 · proposto') : undefined} />
            <ul className="grid gap-2" aria-label="Condições da proposta">
              {option === 'move' && (
                <Check3 ok={reception ? true : step === 'reception' ? null : false}
                  meta={reception ? 'Confirmado pela recepção · dado simulado' : step === 'reception' ? 'Pedido à recepção · pendente' : 'Pendente · ainda não pedido'}>
                  Recepção confirma o 315 para a Chiara Bianchi
                </Check3>
              )}
              <Check3 ok={guestPending}
                meta={step === 'sent' ? 'Oferta enviada · aguardando o aceite' : option === 'move' ? 'Pendente · condição financeira, independente da recepção' : 'Pendente · depende da resposta dos Okafor'}>
                {option === 'move' ? 'Okafor aceitam a meia diária de €190' : 'Okafor aceitam a saída às 12:30'}
              </Check3>
            </ul>
          </div>
        </Block>
      )}
      {chosen && !closed && option === 'keep' && (
        <Block label="Cenário proposto"><p className="text-sm text-muted-foreground">Nenhuma mudança no quarto: a saída às 11:00 é a já confirmada e a Chiara Bianchi chega ao 214 às 14:30.</p></Block>
      )}

      {step !== 'done' && (
        <Block label="Próxima ação">
          {step === 'open' && (option === 'move'
            ? <NextAction note="Nada é prometido aos Okafor antes da resposta"><Button onClick={() => progress('okafor', { step: 'reception', event: { who: 'aurelia', text: 'Pediu à recepção o 315 para a Chiara Bianchi', result: 'Aguardando a recepção' } })}><Send />Pedir à recepção</Button></NextAction>
            : <NextAction note={option ? 'A mensagem é escrita a partir da escolha' : 'Escolha uma alternativa'}><Button disabled={!option} onClick={() => onTab('comunicacao')}>Revisar mensagem<ArrowRight /></Button></NextAction>)}
          {step === 'reception' && (
            <>
              <EmptyState kind="waiting" title="Aguardando a recepção">A Aurelia acompanha. Volta para você quando a recepção responder sobre o 315.</EmptyState>
              <Simulate onClick={() => progress('okafor', { step: 'ready', event: { who: 'Recepção', text: 'Confirmou o 315 para a Chiara Bianchi', simulated: true } })}
                note="Dado simulado: nesta demonstração não há recepção real.">Simular resposta da recepção</Simulate>
            </>
          )}
          {step === 'ready' && <NextAction><Button onClick={() => onTab('comunicacao')}>Revisar mensagem<ArrowRight /></Button></NextAction>}
          {step === 'queued' && <NextAction><Button variant="outline" onClick={() => onTab('comunicacao')}>Ver mensagem<ArrowRight /></Button></NextAction>}
          {step === 'sent' && (
            <>
              <EmptyState kind="waiting" title="Aguardando os Okafor">A Aurelia acompanha a resposta.</EmptyState>
              <Simulate onClick={() => progress('okafor', { step: 'done', event: { who: 'aurelia', text: option === 'move' ? 'Registrou o aceite da meia diária (€190) e avisou a governança' : 'Avisou a governança: saída 12:30', result: 'Concluído' } })}
                note="Dado simulado: a resposta dos Okafor é inventada para mostrar o fechamento do caso.">{option === 'move' ? 'Simular resposta dos Okafor: aceitam os €190' : 'Simular resposta dos Okafor: aceitam'}</Simulate>
            </>
          )}
        </Block>
      )}
      {step === 'done' && <Block label="Resultado"><Outcome title="Caso concluído">{option === 'keep' ? 'Saída às 11:00, com bagagem e lounge.' : option === 'move' ? 'Saída às 15:00 com a meia diária aceita. A Chiara Bianchi fica no 315.' : 'Saída às 12:30. A governança prepara o 214 até as 14:00.'}</Outcome></Block>}
    </div>
  );
}

export function OkaforComms({ c, onTab }: { c: LiveCase; onTab: (t: DetailTab) => void }) {
  const { s, queueCase, cancelCase, leftOf } = useSession();
  const p = s.cases.okafor;
  const step = (p?.step ?? 'open') as OkaforStep;
  const option = p?.option as OkaforOption | undefined;
  const left = leftOf('okafor');
  const sent = step === 'sent' || step === 'done';
  const waitingReception = option === 'move' && (step === 'open' || step === 'reception');
  let composer: ReactNode;
  if (!option) composer = <ConversationState kind="approach">Escolha a resposta em <Button variant="link" className="h-auto p-0" onClick={() => onTab('intervencao')}>Intervenção</Button>: o rascunho é escrito a partir dela.</ConversationState>;
  else if (step === 'queued' && left !== null) composer = <SendWindow left={left} to="Chidi Okafor" onCancel={() => cancelCase('okafor')} />;
  else if (!sent) composer = (
    <Composer to="Chidi & Ada Okafor" channel="app" state="draft" lang="en" footer={waitingReception
      ? <NextAction note={<span className="flex items-center gap-1.5"><Lock className="size-3" aria-hidden />Bloqueado até a recepção confirmar o 315</span>}><Button size="sm" disabled><Send />Enviar para Chidi Okafor</Button></NextAction>
      : <NextAction note={`Sai ${SEND_WINDOW_S} s depois, com opção de cancelar. Só você envia ao hóspede.${option === 'move' ? ' A meia diária só é cobrada com o aceite.' : ''}`}><Button size="sm" onClick={() => queueCase('okafor', option === 'keep' ? 'done' : 'sent')}><Send />Enviar para Chidi Okafor</Button></NextAction>}>
      {OKAFOR_DRAFTS[option]}
    </Composer>
  );
  return <CommunicationView c={c} composer={composer} />;
}

/* ─── Hartley, seen from the panel: where it stands, and the way into its workspace ─── */
export function HartleyBrief() {
  const { s, cancelSend } = useSession();
  const [optA, optB] = boatOptions;
  const edited = Object.values(s.edits).filter((x) => x.text !== x.base).length;
  const st = s.send.status;
  const pendingNote = !s.note && s.noteInput.trim();
  const done = [s.note && 'Aniversário usado no caso', s.lead !== 'B' && 'Começar pela A', s.note && s.tone === 'surprise' && 'Aniversário como surpresa', edited > 0 && (edited === 1 ? '1 parágrafo editado' : `${edited} parágrafos editados`)].filter(Boolean) as string[];
  const opts: Alternative[] = [optA, optB].map((o) => ({
    v: o.id, title: `${o.id} · ${o.isPrivate ? 'Privativo' : 'Compartilhado'}`, aside: eur(o.priceEur),
    effect: o.isPrivate ? `${eur(o.priceEur - budgetCapEur)} acima da preferência · em outro operador` : 'Até 12 pessoas a bordo · perde a privacidade',
    requires: o.isPrivate ? <Badge variant="warning" className="font-normal"><Lock />Reserva bloqueada até autorização por escrito</Badge> : <Badge variant="outline" className="font-normal">Confirmação do hóspede</Badge>,
  }));
  return (
    <div className="grid gap-5">
      <Block label="Alternativas" aside="O hóspede escolhe">
        <Alternatives label="Alternativas apresentadas ao hóspede" options={opts} />
      </Block>
      {(done.length > 0 || pendingNote) && (
        <Block label="Sua contribuição">
          <ul className="grid gap-1.5 text-sm">
            {done.map((d) => <li key={d} className="flex items-center gap-2"><SofiaAvatar size="xs" />{d}</li>)}
            {pendingNote && <li className="flex items-center gap-2 font-medium text-warning"><CircleX className="size-4" aria-hidden />Nota digitada e ainda não usada</li>}
          </ul>
        </Block>
      )}
      <Block label="Próxima ação">
        {st === 'draft' && <NextAction note="Comparar, dizer o que você sabe e revisar a mensagem"><Button asChild><Link to={PATHS.case}>Abrir área de trabalho<ArrowRight /></Link></Button></NextAction>}
        {st === 'queued' && <NextAction><Button variant="outline" onClick={cancelSend}><Undo2 />Cancelar envio</Button></NextAction>}
        {st === 'sent' && <NextAction note="A Aurelia acompanha a resposta"><Button variant="outline" asChild><Link to={PATHS.case}>Ver acompanhamento<ArrowRight /></Link></Button></NextAction>}
      </Block>
    </div>
  );
}

export function HartleyComms({ c }: { c: LiveCase }) {
  const { s, sendLeft, cancelSend } = useSession();
  const st = s.send.status;
  const composer = st === 'queued' && sendLeft !== null
    ? <SendWindow left={sendLeft} to="James Hartley" onCancel={cancelSend} />
    : st === 'draft'
      ? <Composer to="James Hartley" channel="e-mail" state="draft" lang="en"
          footer={<NextAction note="Só você envia ao hóspede"><Button size="sm" variant="outline" asChild><Link to={PATHS.message}>Revisar mensagem<ArrowRight /></Link></Button></NextAction>}>
          <span className="font-medium">{hartleyDraft.subject}</span>
          <span className="block text-muted-foreground">As opções A e B, com a abordagem definida no caso.</span>
        </Composer>
      : undefined;
  return <CommunicationView c={c} composer={composer} />;
}
