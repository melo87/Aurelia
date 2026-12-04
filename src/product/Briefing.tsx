// Briefing: the same shift as a written handover. Goal: start or resume the shift knowing what matters, in what
// order and why, without opening every case. Aurelia writes it from the queue, the stays and the night's log; every
// sentence is computed from the same session as the Inbox and the Timeline, and every action leads into the same
// case. There is no free-text box: the prototype does not interpret open questions, so it does not pretend to.
import { type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  ArrowRight, CheckCircle2, Clock, Hourglass, Lock, LogIn, LogOut, PenLine, Send, ShieldAlert, Sparkles,
} from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import {
  GUEST_REPLY_WINDOW_H, guestById, guests, handledOvernight, returns, waitingOnSuppliers, type Exception,
} from '../data/scenario';
import { CLOCK, PATHS } from '../session';
import { AureliaAvatar, SofiaAvatar, UNAVAILABLE, dayTime, eur, hartley, hhmm, isUrgent, relDue, useShift } from './shared';
import { useUnavailable } from './Shift';

const short = (name: string) => name.replace('Família ', '').split(' ').slice(-1)[0];
export function Briefing() {
  const { s, stage, sendLeft, today, week, next } = useShift();
  const navigate = useNavigate();
  const [unavailable, setUnavailable] = useUnavailable();
  const safety = today.find((e) => e.safety);
  const arrivals = guests.filter((g) => g.arrival === '2027-06-08');
  const departures = guests.filter((g) => g.departure === '2027-06-08');
  const withAurelia = waitingOnSuppliers.length + (stage === 'with-aurelia' || stage === 'owned' ? 1 : 0);
  const hartleyInToday = today.some((e) => e.guestId === 'hartley');
  const n = ['Nenhuma coisa', 'Uma coisa', 'Duas coisas', 'Três coisas'][today.length] ?? `${today.length} coisas`;

  const openCase = (e: Exception) => (e.guestId === 'hartley' ? navigate(PATHS.case) : setUnavailable(e.id));
  const addNote = () => { navigate(PATHS.case); setTimeout(() => document.getElementById('know')?.focus(), 350); };

  return (
    <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_300px] items-start gap-6 px-8 pb-8">
      <div className="grid min-w-0 gap-6">
        {/* The handover itself */}
        <Card className="gap-5 py-5">
          <CardHeader className="px-6">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <AureliaAvatar size="sm" />Passagem de turno, escrita pela Aurelia
            </CardTitle>
            <CardAction><Badge variant="outline" className="tabular font-normal"><Clock />Atualizado ter {CLOCK[s.clock]}</Badge></CardAction>
          </CardHeader>
          <CardContent className="grid gap-4 px-6">
            <p className="text-xl leading-snug font-medium tracking-tight text-balance">
              {n} {today.length === 1 ? 'precisa' : 'precisam'} de você hoje.
              {safety && <> A mais sensível é a <span className="text-destructive">alergia dos {short(guestById(safety.guestId).name)}</span>.</>}
              {next && <> A próxima a vencer é {next.guestId === 'hartley' ? 'o barco dos Hartley' : `o ${next.title.toLowerCase()} dos ${short(guestById(next.guestId).name)}`}, às {hhmm(next.actBy)}.</>}
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Durante a noite, a Aurelia concluiu {handledOvernight.length} tarefas e segue aguardando {waitingOnSuppliers.length} fornecedores.
              Hoje chegam {arrivals.length} hóspedes e saem {departures.length}.
              {stage === 'with-aurelia' && ' A mensagem aos Hartley saiu às 09:24 e o caso está com a Aurelia.'}
              {stage === 'owned' && ' A mensagem aos Hartley saiu às 09:24; você assumiu o caso.'}
              {stage === 'queued' && ` A mensagem aos Hartley está aguardando envio, sai em ${sendLeft} s.`}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" asChild><Link to={`${PATHS.shift}?vista=concluidas`}><CheckCircle2 className="text-success" />{handledOvernight.length} concluídas</Link></Button>
              <Button variant="outline" size="sm" asChild><Link to={`${PATHS.shift}?vista=aurelia`}><Hourglass />{withAurelia} com a Aurelia</Link></Button>
              <Button variant="outline" size="sm" asChild><Link to={PATHS.timeline}><LogIn />{arrivals.length} chegadas · <LogOut />{departures.length} saídas</Link></Button>
            </div>
          </CardContent>
        </Card>

        {/* What needs her today, in the Inbox order */}
        <section aria-labelledby="hoje" className="grid gap-3">
          <h2 id="hoje" className="flex items-center gap-2 text-sm font-semibold">Precisa de você hoje <span className="tabular rounded-md bg-muted px-1.5 text-xs font-medium text-muted-foreground">{today.length}</span></h2>
          <Card className="gap-0 py-0">
            {today.map((e, i) => (
              <div key={e.id}>
                {i > 0 && <Separator />}
                {e.guestId === 'hartley'
                  ? <HartleyItem n={i + 1} onAddNote={addNote} />
                  : <Item n={i + 1} e={e} unavailable={unavailable === e.id} onOpen={() => openCase(e)} />}
              </div>
            ))}
          </Card>
          {!hartleyInToday && <HartleyHandedOver />}
        </section>

        {/* Later this week, compressed */}
        <section aria-labelledby="semana" className="grid gap-3">
          <h2 id="semana" className="flex items-center gap-2 text-sm font-semibold">Mais adiante na semana <span className="tabular rounded-md bg-muted px-1.5 text-xs font-medium text-muted-foreground">{week.length}</span></h2>
          <ul className="grid gap-2 text-sm">
            {week.map((e) => (
              <li key={e.id} className="grid grid-cols-[88px_1fr] gap-3">
                <span className="tabular text-muted-foreground">{dayTime(e.actBy)}</span>
                <span><b className="font-medium">{e.title}</b> · {guestById(e.guestId).name}. <span className="text-muted-foreground">{e.short}.</span></span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* The rest of the hotel, at a glance */}
      <aside aria-label="Resto do turno" className="grid gap-4">
        <Card className="gap-3 py-4">
          <CardHeader className="px-4"><CardTitle className="text-sm">Com a Aurelia</CardTitle><CardDescription className="text-xs">Nada aqui precisa de você agora</CardDescription></CardHeader>
          <CardContent className="grid gap-2 px-4">
            {(stage === 'with-aurelia' || stage === 'owned') && (
              <Row icon={<Send className="size-3.5" />} title="Resposta dos Hartley" meta={stage === 'owned' ? 'Pausado: você assumiu' : 'Desde ter 09:24'} />
            )}
            {waitingOnSuppliers.map((w) => <Row key={w.what} icon={<Hourglass className="size-3.5" />} title={`${w.what}`} meta={`${guestById(w.guestId).name} · ${w.step}`} />)}
          </CardContent>
        </Card>
        <Card className="gap-3 py-4">
          <CardHeader className="px-4"><CardTitle className="text-sm">Movimento de hoje</CardTitle></CardHeader>
          <CardContent className="grid gap-2 px-4">
            {arrivals.map((g) => <Row key={g.id} icon={<LogIn className="size-3.5" />} title={g.name} meta="Chega hoje" />)}
            {departures.map((g) => <Row key={g.id} icon={<LogOut className="size-3.5" />} title={g.name} meta={`Sai hoje · Quarto ${g.room}`} />)}
          </CardContent>
        </Card>
        <p className="flex items-start gap-2 px-1 text-xs text-muted-foreground"><Sparkles className="mt-0.5 size-3.5 shrink-0 text-ai" aria-hidden />Escrito a partir da fila, das estadias e do registro da noite. As ações levam ao mesmo caso da Inbox.</p>
      </aside>
    </div>
  );
}

function Row({ icon, title, meta }: { icon: ReactNode; title: string; meta: string }) {
  return (
    <div className="grid grid-cols-[16px_1fr] items-start gap-2 text-sm">
      <span className="mt-0.5 text-muted-foreground" aria-hidden>{icon}</span>
      <span className="grid leading-tight"><span className="truncate">{title}</span><span className="truncate text-xs text-muted-foreground">{meta}</span></span>
    </div>
  );
}

function Deadline({ e }: { e: Exception }) {
  const urgent = isUrgent(e.actBy);
  return <Badge variant={urgent ? 'warning' : 'outline'} className="tabular font-normal"><Clock />Até {hhmm(e.actBy)} · {relDue(e.actBy)}</Badge>;
}

function Num({ n }: { n: number }) {
  return <span className="tabular flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium text-muted-foreground" aria-hidden>{n}</span>;
}

// Any case other than Hartley: one sentence, the facts, one action. The action answers in place, like the Inbox.
function Item({ n, e, unavailable, onOpen }: { n: number; e: Exception; unavailable: boolean; onOpen: () => void }) {
  const g = guestById(e.guestId);
  return (
    <article className="grid grid-cols-[24px_1fr_auto] items-start gap-4 px-5 py-4" aria-label={`${g.name}, ${e.title}`}>
      <Num n={n} />
      <div className="grid gap-1.5">
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-medium">{e.title} · {g.name}</span>
          {e.safety && <Badge variant="destructive"><ShieldAlert />Segurança</Badge>}
        </span>
        <p className="text-sm text-muted-foreground">{e.reason}</p>
        <span className="flex flex-wrap items-center gap-2"><Deadline e={e} /></span>
        {unavailable && <span role="status" className="flex items-center gap-1.5 text-sm"><Lock className="size-3.5" aria-hidden />{UNAVAILABLE}</span>}
      </div>
      <Button variant="outline" size="sm" onClick={onOpen} aria-label={`Abrir: ${g.name}, ${e.title}`}>Abrir caso</Button>
    </article>
  );
}

// The one case developed end to end. Its sentence follows what Sofia has done so far, wherever she did it.
function HartleyItem({ n, onAddNote }: { n: number; onAddNote: () => void }) {
  const { s, stage, sendLeft } = useShift();
  const e = hartley;
  const edited = Object.values(s.edits).filter((x) => x.text !== x.base).length;
  const pendingNote = !s.note && s.noteInput.trim();
  const touched = s.note || edited > 0 || s.lead !== 'B' || s.tone !== 'mention';

  let line: ReactNode = <>O barco privativo esgotou no domingo. A compartilhada ({eur(700)}) cabe na preferência mas não é privativa; a privativa ({eur(1400)}) fica {eur(400)} acima. A mensagem sai hoje para dar {GUEST_REPLY_WINDOW_H} h de resposta antes de a pré-reserva vencer.</>;
  if (stage === 'queued') line = <>A mensagem está na fila de envio e sai em {sendLeft} s. Ainda dá para cancelar.</>;
  else if (touched) line = <>Você já começou: {[s.note && 'adicionou o aniversário de 10 anos', s.lead !== 'B' && 'escolheu começar pela A', s.note && s.tone === 'surprise' && 'decidiu guardar a surpresa', edited > 0 && (edited === 1 ? 'editou 1 parágrafo' : `editou ${edited} parágrafos`)].filter(Boolean).join(', ')}. Falta revisar e enviar a mensagem.</>;

  return (
    <article className="grid grid-cols-[24px_1fr_auto] items-start gap-4 px-5 py-4" aria-label="James & Claire Hartley, Barco ao pôr do sol no domingo">
      <Num n={n} />
      <div className="grid gap-2">
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-medium">{e.title} · James &amp; Claire Hartley</span>
          <Badge variant="outline" className="py-0">VIP</Badge>
        </span>
        <p className="text-sm text-muted-foreground">{line}</p>
        <span className="flex flex-wrap items-center gap-2">
          {stage === 'queued'
            ? <Badge variant="warning"><Hourglass />Aguardando envio · {sendLeft} s</Badge>
            : <Deadline e={e} />}
          <Badge variant="outline" className="font-normal"><Lock />Pré-reserva da B vence {dayTime(e.expires!.at)}</Badge>
          {s.note && <Badge variant="outline" className="font-normal"><SofiaAvatar size="xs" className="-ml-1" />Aniversário no domingo</Badge>}
        </span>
        {pendingNote && (
          <Alert variant="warning" className="py-2">
            <PenLine />
            <AlertTitle>Nota digitada e ainda não usada</AlertTitle>
            <AlertDescription>Está no campo do caso. A mensagem não a considera até você usá-la.</AlertDescription>
          </Alert>
        )}
        {stage === 'needs-you' && (
          <Accordion type="single" collapsible className="-mb-2 border-t">
            <AccordionItem value="why">
              <AccordionTrigger className="py-2.5 text-muted-foreground">Por que precisa sair hoje, se a pré-reserva vence na quinta?</AccordionTrigger>
              <AccordionContent className="grid gap-1 text-muted-foreground">
                <p>A pré-reserva da B vence {dayTime(e.expires!.at)}. Para os Hartley terem cerca de {GUEST_REPLY_WINDOW_H} h para responder, a mensagem precisa sair até ter {hhmm(e.actBy)}.</p>
                <p className="text-xs">A janela de {GUEST_REPLY_WINDOW_H} h é uma hipótese deste cenário.</p>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="rules">
              <AccordionTrigger className="py-2.5 text-muted-foreground">O que cada opção exige do hóspede?</AccordionTrigger>
              <AccordionContent className="grid gap-1 text-muted-foreground">
                <p><b className="font-medium text-foreground">A · compartilhado, {eur(700)}:</b> uma resposta curta confirmando.</p>
                <p><b className="font-medium text-foreground">B · privativo, {eur(1400)}:</b> autorização por escrito dos {eur(1400)}. Sem verba do hotel para cobrir a diferença.</p>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="done">
              <AccordionTrigger className="py-2.5 text-muted-foreground">O que a Aurelia já fez pelos Hartley?</AccordionTrigger>
              <AccordionContent className="grid gap-1 text-muted-foreground">
                {handledOvernight.filter((l) => l.guestId === 'hartley').map((l) => <p key={l.at}><span className="tabular">{l.at}</span> · {l.text}</p>)}
                <p>Pediu o tratamento ao spa (seg 17:40) e está cobrando a cada 3 h.</p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        )}
      </div>
      <div className="grid justify-items-end gap-2">
        {stage === 'queued'
          ? <Button size="sm" variant="outline" asChild><Link to={PATHS.case}>Ver envio<ArrowRight /></Link></Button>
          : touched
            ? <Button size="sm" asChild><Link to={PATHS.message}>Revisar mensagem<ArrowRight /></Link></Button>
            : <Button size="sm" asChild><Link to={PATHS.case} aria-label="Abrir: James & Claire Hartley, Barco ao pôr do sol no domingo">Abrir caso<ArrowRight /></Link></Button>}
        {stage === 'needs-you' && !s.note && (
          <Button size="sm" variant="ghost" onClick={onAddNote} className={cn(pendingNote && 'hidden')}><PenLine />Adicionar o que você sabe</Button>
        )}
      </div>
    </article>
  );
}

// After the send, Hartley leaves "today" and the handover says so, with the conditions that bring it back.
function HartleyHandedOver() {
  const { stage } = useShift();
  return (
    <Alert variant={stage === 'owned' ? 'default' : 'ai'} className="has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr_auto]">
      {stage === 'owned' ? <PenLine /> : <Sparkles />}
      <AlertTitle>{stage === 'owned' ? 'Hartley: enviado às 09:24, com você' : 'Hartley: enviado às 09:24, com a Aurelia'}</AlertTitle>
      <AlertDescription>
        <span>Volta para você em {returns.length} situações: {returns.map((r) => r.trigger.toLowerCase()).join('; ')}.</span>
      </AlertDescription>
      <div className="col-start-3 row-span-2 row-start-1 self-center">
        <Button size="sm" variant="outline" className="bg-background" asChild><Link to={PATHS.case}>Ver acompanhamento<ArrowRight /></Link></Button>
      </div>
    </Alert>
  );
}
