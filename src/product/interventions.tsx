// Interventions built on the shared case pattern. Hartley is the one flow developed end to end (its own workspace);
// Nakamura and Okafor show that the same components carry other kinds of exception, inside the details panel.
// Replies from the kitchen, the front desk and the guests are simulated, and say so where they appear.
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import {
  ArrowRight, Check, CheckCircle2, ChefHat, CircleX, FlaskConical, Hourglass, Languages, Lock, Send, ShieldAlert, Undo2,
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, FieldContent, FieldDescription, FieldLabel, FieldTitle } from '@/components/ui/field';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';
import { boatOptions, budgetCapEur, draft as hartleyDraft } from '../data/scenario';
import { PATHS, SEND_WINDOW_S, useSession } from '../session';
import { AureliaAvatar, GuestAvatar, SofiaAvatar, Who, eur } from './shared';
import type { NakamuraStep, OkaforOption, OkaforStep } from './model';
import type { DetailTab } from './caseui';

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

export function Thread({ items }: { items: { at: string; who: string; to?: string; text: ReactNode; lang?: string; simulated?: boolean }[] }) {
  return (
    <ol className="grid gap-3">
      {items.map((m, i) => (
        <li key={i} className="grid grid-cols-[20px_1fr] gap-2.5">
          <Who who={m.who} size="sm" />
          <div className="grid gap-1">
            <span className="flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
              <b className="font-medium text-foreground">{m.who === 'aurelia' ? 'Aurelia' : m.who === 'sofia' ? 'Você' : m.who}</b>
              {m.to && <span>para {m.to}</span>}<span className="tabular-nums">· {m.at}</span>
              {m.simulated && <Badge variant="outline" className="h-4 gap-1 px-1 py-0 font-normal"><FlaskConical className="size-2.5" />simulado</Badge>}
            </span>
            <p lang={m.lang} className="rounded-md border bg-muted/30 px-3 py-2 text-sm leading-relaxed whitespace-pre-line">{m.text}</p>
          </div>
        </li>
      ))}
    </ol>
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
const CHEF = 'Chef Marco Esposito';
const CHEF_REQUEST = 'Chef, a Aiko Nakamura (9 anos, mesa do chef hoje às 20:00) tem alergia grave a castanhas e oleaginosas. Preciso do protocolo por escrito até 15:00: preparo separado e substituição dos tempos com castanhas ou traços.';
const CHEF_REPLY = 'Confirmado. Preparo em bancada separada, utensílios dedicados. Pistache, praliné e crosta de amêndoa substituídos por ervas, ganache de chocolate amargo e crosta de pão. Garçom dedicado à mesa.';

export function NakamuraIntervention() {
  const { s, progress } = useSession();
  const step = (s.cases.nakamura?.step ?? 'open') as NakamuraStep;
  return (
    <div className="grid gap-5">
      <section className="grid gap-2.5" aria-labelledby="nk-check">
        <h3 id="nk-check" className="text-xs font-medium text-muted-foreground">O que a Aurelia verificou</h3>
        <ul className="grid gap-2">
          <Check3 ok meta="Formulário de pré-chegada">Alergia grave a castanhas · Aiko, 9 anos</Check3>
          <Check3 ok meta={<>Cardápio do dia · <span className="italic">dado simulado</span></>}>3 dos 7 tempos levam castanhas ou traços</Check3>
          <Check3 ok={step === 'replied' || step === 'confirmed' ? true : step === 'escalated' ? null : false}
            meta={step === 'open' ? 'Pedido às 08:40, cobrado às 09:05' : step === 'escalated' ? 'Encaminhado ao chef' : `Por escrito, ${CHEF}`}>
            Protocolo de alérgenos da cozinha
          </Check3>
        </ul>
      </section>

      {step === 'open' && (
        <section className="grid gap-3 rounded-lg border p-4" aria-labelledby="nk-escalate">
          <div className="grid gap-0.5">
            <h3 id="nk-escalate" className="flex items-center gap-2 text-sm font-semibold"><ChefHat className="size-4" aria-hidden />Encaminhar ao chef de cozinha</h3>
            <p className="text-sm text-muted-foreground">As reservas não responderam. O pedido vai direto a quem decide o preparo.</p>
          </div>
          <p className="rounded-md border bg-muted/30 px-3 py-2 text-sm leading-relaxed"><span className="mb-1 flex items-center gap-1.5 text-xs text-muted-foreground"><AureliaAvatar size="xs" />Rascunho da Aurelia · interno, não vai ao hóspede</span>{CHEF_REQUEST}</p>
          <Button className="w-fit" onClick={() => progress('nakamura', { step: 'escalated', event: { who: 'sofia', text: `Encaminhou ao ${CHEF}` } })}><Send />Encaminhar ao chef</Button>
        </section>
      )}

      {step === 'escalated' && (
        <>
          <Alert>
            <Hourglass />
            <AlertTitle>Aguardando o chef, por escrito</AlertTitle>
            <AlertDescription>O caso continua com você. Se ele não responder até 15:00, volta para a sua fila com a opção de trocar a mesa.</AlertDescription>
          </Alert>
          <Simulate onClick={() => progress('nakamura', { step: 'replied', event: { who: CHEF, text: 'Confirmou o protocolo por escrito' } })}
            note="Dado simulado: nesta demonstração não há cozinha real. A resposta abaixo é inventada.">Simular resposta do chef</Simulate>
        </>
      )}

      {step === 'replied' && (
        <section className="grid gap-3 rounded-lg border p-4" aria-labelledby="nk-protocol">
          <h3 id="nk-protocol" className="flex items-center gap-2 text-sm font-semibold"><CheckCircle2 className="size-4 text-success" aria-hidden />Protocolo recebido<Badge variant="outline" className="h-5 gap-1 px-1.5 font-normal"><FlaskConical className="size-3" />simulado</Badge></h3>
          <p className="text-sm text-muted-foreground">{CHEF_REPLY}</p>
          <Button className="w-fit" onClick={() => progress('nakamura', { step: 'confirmed', event: { who: 'sofia', text: 'Confirmou a mesa com o protocolo do chef' } })}><ShieldAlert />Confirmar a mesa com este protocolo</Button>
        </section>
      )}

      {step === 'confirmed' && (
        <Alert variant="success"><CheckCircle2 /><AlertTitle>Mesa confirmada com o protocolo do chef</AlertTitle><AlertDescription>A reserva segue marcada com o alerta. Nada foi dito aos Nakamura sobre segurança além do que a cozinha confirmou.</AlertDescription></Alert>
      )}

      {(step === 'open' || step === 'escalated') && (
        <Guarded label="Confirmar a mesa" reason="Só com o protocolo escrito do chef" />
      )}
    </div>
  );
}

export function NakamuraComms() {
  const { s } = useSession();
  const step = (s.cases.nakamura?.step ?? 'open') as NakamuraStep;
  const items = [
    { at: 'ter 08:40', who: 'aurelia', to: 'Reservas do Ristorante Lumen', text: 'Pedido do protocolo de alérgenos para a mesa do chef de hoje, 20:00, com alergia grave a castanhas.' },
    { at: 'ter 09:05', who: 'aurelia', to: 'Reservas', text: 'Cobrança: sem resposta.' },
    ...(step !== 'open' ? [{ at: s.cases.nakamura!.log.at(-1)?.at ?? 'ter 09:10', who: 'sofia', to: CHEF, text: CHEF_REQUEST }] : []),
    ...(step === 'replied' || step === 'confirmed' ? [{ at: s.cases.nakamura!.log.find((l) => l.who === CHEF)?.at ?? 'ter 09:10', who: CHEF, to: 'você', text: CHEF_REPLY, simulated: true }] : []),
  ];
  return (
    <div className="grid gap-4">
      <Thread items={items.reverse()} />
      <p className="flex items-start gap-2 rounded-md border border-dashed px-3 py-2 text-sm text-muted-foreground"><Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden />Nada foi enviado aos Nakamura. Nenhuma garantia de segurança sai ao hóspede sem o protocolo do chef.</p>
    </div>
  );
}

/* ─── Okafor: two guests, one room, one afternoon ──────────────────────────── */
const OPTIONS: { v: OkaforOption; title: string; aside: string; effect: string; checkout: number; suggested?: boolean }[] = [
  { v: 'partial', title: 'Saída às 12:30', aside: 'sem custo', effect: 'Quarto pronto às 14:00, antes da Chiara Bianchi. Os Okafor precisam aceitar.', checkout: 12.5, suggested: true },
  { v: 'move', title: 'Saída às 15:00, Bianchi no 315', aside: '€190', effect: 'Exige a recepção trocar o quarto da Chiara Bianchi e o aceite da meia diária.', checkout: 15 },
  { v: 'keep', title: 'Manter 11:00', aside: 'sem custo', effect: 'Bagagem guardada e lounge até o transfer. Não atende o pedido.', checkout: 11 },
];
const ARRIVAL = 14.5; // Chiara Bianchi
const PREP = 1.5;     // housekeeping, 90 min
const hh = (h: number) => `${String(Math.floor(h)).padStart(2, '0')}:${h % 1 ? '30' : '00'}`;

// Room 214 from 10:00 to 17:00: when the Okafor leave, the 90 min of preparation, and when the next guest arrives.
function RoomStrip({ checkout, moved }: { checkout: number; moved: boolean }) {
  const from = 10, to = 17, x = (h: number) => `${((h - from) / (to - from)) * 100}%`;
  const ready = checkout + PREP;
  const clash = !moved && ready > ARRIVAL;
  return (
    <figure className="grid gap-2" aria-label={`Quarto 214: saída ${hh(checkout)}, pronto ${hh(ready)}, chegada da Chiara Bianchi ${moved ? 'no 315' : '14:30'}${clash ? ': conflito' : ''}`}>
      <div className="relative h-14 rounded-md border bg-muted/30">
        {Array.from({ length: to - from + 1 }, (_, i) => (
          <span key={i} aria-hidden className="absolute inset-y-0 border-l border-border/70" style={{ left: x(from + i) }}>
            <span className="tabular-nums absolute -bottom-5 -translate-x-1/2 text-xs text-muted-foreground">{from + i}h</span>
          </span>
        ))}
        <span aria-hidden className="absolute top-2 flex h-4 items-center rounded-sm bg-foreground/80 px-1.5 text-xs leading-none text-background" style={{ left: 0, width: x(checkout) }}>Okafor</span>
        <span aria-hidden className={cn('absolute top-2 h-4 rounded-sm border border-dashed', clash ? 'border-warning bg-warning-muted' : 'border-foreground/40 bg-background')} style={{ left: x(checkout), width: `calc(${x(ready)} - ${x(checkout)})` }} />
        {!moved && (
          <span aria-hidden className="absolute top-7 flex -translate-x-1/2 flex-col items-center" style={{ left: x(ARRIVAL) }}>
            <span className={cn('h-5 w-0.5', clash ? 'bg-warning' : 'bg-foreground')} />
          </span>
        )}
      </div>
      <figcaption className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-4 rounded-sm bg-foreground/80" />Okafor até {hh(checkout)}</span>
        <span className="flex items-center gap-1.5"><span className={cn('h-2.5 w-4 rounded-sm border border-dashed', clash && 'border-warning bg-warning-muted')} />Preparo, 90 min</span>
        <span className={cn('flex items-center gap-1.5', clash && 'font-medium text-warning')}>
          <span className={cn('h-3 w-0.5', clash ? 'bg-warning' : 'bg-foreground')} />{moved ? 'Chiara Bianchi vai para o 315' : `Chiara Bianchi chega 14:30${clash ? ` · quarto só às ${hh(ready)}` : ''}`}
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
  const shown = chosen ?? OPTIONS.find((o) => o.v === 'move')!; // with nothing chosen, the strip shows what they asked for

  return (
    <div className="grid gap-5">
      <section className="grid gap-2" aria-labelledby="ok-room">
        <h3 id="ok-room" className="text-xs font-medium text-muted-foreground">Quarto 214, hoje{!chosen && ' · como pedido'}</h3>
        <RoomStrip checkout={chosen ? shown.checkout : 15} moved={option === 'move'} />
      </section>

      <section className="grid gap-2" aria-labelledby="ok-options">
        <h3 id="ok-options" className="text-xs font-medium text-muted-foreground">Como responder</h3>
        <RadioGroup value={option ?? ''} onValueChange={(v) => progress('okafor', { option: v })} aria-label="Como responder" className="gap-2" disabled={locked}>
          {OPTIONS.map((o) => (
            <FieldLabel key={o.v} htmlFor={`ok-${o.v}`} className={cn('bg-background', !locked && 'cursor-pointer hover:bg-accent/50')}>
              <Field orientation="horizontal" className="gap-3 !p-3">
                <RadioGroupItem value={o.v} id={`ok-${o.v}`} aria-label={o.title} />
                <FieldContent className="gap-1">
                  <FieldTitle className="w-full">
                    {o.title}
                    {o.suggested && <Badge variant="ai" className="h-5 px-1.5 font-normal">Sugestão</Badge>}
                    <span className="tabular-nums ml-auto text-sm font-semibold">{o.aside}</span>
                  </FieldTitle>
                  <FieldDescription className="text-xs">{o.effect}</FieldDescription>
                </FieldContent>
              </Field>
            </FieldLabel>
          ))}
        </RadioGroup>
        {locked && step !== 'done' && <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><Lock className="size-3" aria-hidden />Escolha registrada: {step === 'reception' ? 'a recepção já foi acionada' : 'a mensagem já foi preparada a partir dela'}.</span>}
      </section>

      {step === 'open' && (
        option === 'move'
          ? <div className="flex flex-wrap items-center gap-3">
              <Button onClick={() => progress('okafor', { step: 'reception', event: { who: 'aurelia', text: 'Pediu à recepção o 315 para a Chiara Bianchi' } })}><Send />Pedir à recepção</Button>
              <span className="text-xs text-muted-foreground">Nada é prometido aos Okafor antes da resposta</span>
            </div>
          : <Button className="w-fit" disabled={!option} onClick={() => onTab('comunicacao')}>Revisar mensagem<ArrowRight /></Button>
      )}
      {step === 'reception' && (
        <>
          <Alert><Hourglass /><AlertTitle>Aguardando a recepção</AlertTitle><AlertDescription>A Aurelia acompanha. Volta para você quando a recepção responder sobre o 315.</AlertDescription></Alert>
          <Simulate onClick={() => progress('okafor', { step: 'ready', event: { who: 'Recepção', text: 'Confirmou o 315 para a Chiara Bianchi' } })}
            note="Dado simulado: nesta demonstração não há recepção real.">Simular resposta da recepção</Simulate>
        </>
      )}
      {step === 'ready' && <Button className="w-fit" onClick={() => onTab('comunicacao')}>Revisar mensagem<ArrowRight /></Button>}
      {(step === 'queued' || step === 'sent') && <Button variant="outline" className="w-fit" onClick={() => onTab('comunicacao')}>Ver mensagem<ArrowRight /></Button>}
      {step === 'sent' && (
        <Simulate onClick={() => progress('okafor', { step: 'done', event: { who: 'aurelia', text: option === 'move' ? 'Registrou o aceite e avisou a governança' : 'Avisou a governança: saída 12:30' } })}
          note="Dado simulado: a resposta dos Okafor é inventada para mostrar o fechamento do caso.">Simular resposta dos Okafor: aceitam</Simulate>
      )}
      {step === 'done' && <Alert variant="success"><CheckCircle2 /><AlertTitle>Caso concluído</AlertTitle><AlertDescription>{option === 'keep' ? 'Saída às 11:00, com bagagem e lounge.' : option === 'move' ? 'Saída às 15:00 com a meia diária aceita. A Chiara Bianchi fica no 315.' : 'Saída às 12:30. A governança prepara o 214 até as 14:00.'}</AlertDescription></Alert>}
    </div>
  );
}

const OKAFOR_DRAFTS: Record<OkaforOption, string> = {
  partial: 'Dear Mr and Mrs Okafor,\n\nThank you for your message. We are unable to offer a 15:00 check-out today, as your room is needed for an arriving guest, but we would be glad to extend it to 12:30 at no charge. We can also keep your luggage and welcome you to the lounge until your transfer.\n\nPlease let us know if this works for you.\n\nWarm regards,\nSofia Marchetti\nConcierge, Palazzo Lumen',
  move: 'Dear Mr and Mrs Okafor,\n\nWe are pleased to offer you a late check-out at 15:00 today. A half-day rate of €190 applies; we will arrange it as soon as you reply to accept it.\n\nWarm regards,\nSofia Marchetti\nConcierge, Palazzo Lumen',
  keep: 'Dear Mr and Mrs Okafor,\n\nThank you for your message. Check-out remains at 11:00 today, as your room is needed for an arriving guest. We will gladly keep your luggage, and you are welcome to the lounge until your transfer.\n\nWarm regards,\nSofia Marchetti\nConcierge, Palazzo Lumen',
};

export function OkaforComms({ onTab }: { onTab: (t: DetailTab) => void }) {
  const { s, queueCase, cancelCase, leftOf } = useSession();
  const p = s.cases.okafor;
  const step = (p?.step ?? 'open') as OkaforStep;
  const option = p?.option as OkaforOption | undefined;
  const left = leftOf('okafor');
  const history = [{ at: 'seg 21:12', who: 'Chidi & Ada Okafor', to: 'o hotel', text: 'Could we keep the room until 15:00 tomorrow? Our flight leaves Naples at 19:30.', lang: 'en' }];

  if (!option) return (
    <div className="grid gap-4">
      <Thread items={history} />
      <p className="flex items-center gap-2 text-sm text-muted-foreground"><ArrowRight className="size-4" aria-hidden />A mensagem é escrita a partir da resposta escolhida em <Button variant="link" className="h-auto p-0" onClick={() => onTab('intervencao')}>Intervenção</Button>.</p>
    </div>
  );
  const waitingReception = option === 'move' && (step === 'open' || step === 'reception');
  const sent = step === 'sent' || step === 'done';
  return (
    <div className="grid gap-4">
      <Thread items={history} />
      <div className="overflow-hidden rounded-lg border" aria-label="Mensagem aos Okafor">
        <div className="flex items-center gap-2 border-b px-4 py-2.5 text-sm">
          <GuestAvatar name="Chidi Okafor" size="sm" />Para Chidi Okafor <span className="text-muted-foreground">· app</span>
          {sent ? <Badge variant="success" className="ml-auto"><CheckCircle2 />Enviada</Badge> : <Badge variant="ai" className="ml-auto font-normal"><AureliaAvatar size="xs" className="-ml-1" />Rascunho da Aurelia</Badge>}
        </div>
        <p lang="en" className="px-4 py-3 text-sm leading-relaxed whitespace-pre-line">{OKAFOR_DRAFTS[option]}</p>
        <div className="flex items-center gap-1.5 border-t px-4 py-2 text-xs text-muted-foreground"><Languages className="size-3.5" aria-hidden />Em inglês, o idioma dos hóspedes</div>
      </div>
      {step === 'queued' && left !== null && <SendWindow left={left} to="Chidi Okafor" onCancel={() => cancelCase('okafor')} />}
      {!sent && step !== 'queued' && (
        waitingReception
          ? <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Button disabled aria-describedby="ok-guard"><Send />Enviar para Chidi Okafor</Button>
              <span id="ok-guard" className="flex items-center gap-1.5 text-xs text-muted-foreground"><Lock className="size-3" aria-hidden />Só depois de a recepção confirmar o 315</span>
            </div>
          : <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Button onClick={() => queueCase('okafor', option === 'keep' ? 'done' : 'sent')}><Send />Enviar para Chidi Okafor</Button>
              <span className="text-xs text-muted-foreground">Sai {SEND_WINDOW_S} s depois, com opção de cancelar.{option === 'move' && ' A meia diária só é cobrada com o aceite.'}</span>
            </div>
      )}
    </div>
  );
}

/* ─── Hartley, seen from the panel: where it stands, and the way into its workspace ─── */
export function HartleyBrief() {
  const { s, cancelSend } = useSession();
  const [optA, optB] = boatOptions;
  const edited = Object.values(s.edits).filter((x) => x.text !== x.base).length;
  const st = s.send.status;
  const pendingNote = !s.note && s.noteInput.trim();
  const done = [s.note && 'Aniversário usado no caso', s.lead !== 'B' && 'Começar pela A', s.note && s.tone === 'surprise' && 'Aniversário como surpresa', edited > 0 && (edited === 1 ? '1 parágrafo editado' : `${edited} parágrafos editados`)].filter(Boolean) as string[];
  return (
    <div className="grid gap-5">
      <section className="grid gap-2" aria-labelledby="hb-alt">
        <h3 id="hb-alt" className="text-xs font-medium text-muted-foreground">Alternativas · o hóspede escolhe</h3>
        <div className="overflow-hidden rounded-lg border text-sm">
          {[optA, optB].map((o) => (
            <div key={o.id} className="grid grid-cols-[24px_1fr_auto] items-center gap-3 border-b px-3 py-2.5 last:border-b-0">
              <Badge variant="secondary" className="size-5 rounded-sm p-0 font-semibold">{o.id}</Badge>
              <span className="grid leading-tight">
                <span className="font-medium">{o.isPrivate ? 'Privativo' : 'Compartilhado'} <span className="tabular-nums font-normal text-muted-foreground">· {eur(o.priceEur)}</span></span>
                <span className="text-xs text-muted-foreground">{o.isPrivate ? `${eur(o.priceEur - budgetCapEur)} acima da preferência` : 'Até 12 pessoas a bordo'}</span>
              </span>
              {o.isPrivate ? <Badge variant="warning"><Lock />Autorização por escrito</Badge> : <Badge variant="outline">Confirmação do hóspede</Badge>}
            </div>
          ))}
        </div>
      </section>
      {(done.length > 0 || pendingNote) && (
        <section className="grid gap-2" aria-labelledby="hb-you">
          <h3 id="hb-you" className="text-xs font-medium text-muted-foreground">O que você já fez</h3>
          <ul className="grid gap-1.5 text-sm">
            {done.map((d) => <li key={d} className="flex items-center gap-2"><SofiaAvatar size="xs" />{d}</li>)}
            {pendingNote && <li className="flex items-center gap-2 font-medium text-warning"><CircleX className="size-4" aria-hidden />Nota digitada e ainda não usada</li>}
          </ul>
        </section>
      )}
      {st === 'draft' && (
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild><Link to={PATHS.case}>Abrir área de trabalho<ArrowRight /></Link></Button>
          <span className="text-xs text-muted-foreground">Comparar, dizer o que você sabe e revisar a mensagem</span>
        </div>
      )}
      {st === 'queued' && <Button variant="outline" className="w-fit" onClick={cancelSend}><Undo2 />Cancelar envio</Button>}
      {st === 'sent' && <Button variant="outline" asChild className="w-fit"><Link to={PATHS.case}>Ver acompanhamento<ArrowRight /></Link></Button>}
    </div>
  );
}

export function HartleyComms() {
  const { s, sendLeft, cancelSend } = useSession();
  const st = s.send.status;
  return (
    <div className="grid gap-4">
      <Thread items={[{ at: 'seg 16:02', who: 'James Hartley', to: 'o hotel', lang: 'en', text: 'My wife and I are looking forward to our stay! … a private sunset boat excursion on Sunday … Ideally, we’d like to keep the boat excursion under €1,000.' }]} />
      <div className="flex items-center gap-3 rounded-lg border px-4 py-3 text-sm">
        <GuestAvatar name="James Hartley" size="sm" />
        <span className="grid min-w-0 flex-1 leading-tight">
          <span className="truncate font-medium" lang="en">{hartleyDraft.subject}</span>
          <span className="text-xs text-muted-foreground">Para James Hartley · e-mail</span>
        </span>
        {st === 'sent' ? <Badge variant="success"><CheckCircle2 />Enviada ter 09:24</Badge>
          : st === 'queued' ? <Badge variant="warning"><Hourglass />Sai em {sendLeft} s</Badge>
            : <Badge variant="ai" className="font-normal"><AureliaAvatar size="xs" className="-ml-1" />Rascunho, não enviado</Badge>}
      </div>
      {st === 'queued' && sendLeft !== null && <SendWindow left={sendLeft} to="James Hartley" onCancel={cancelSend} />}
      {st === 'draft' && <Button variant="outline" asChild className="w-fit"><Link to={PATHS.message}>Revisar mensagem<ArrowRight /></Link></Button>}
    </div>
  );
}
