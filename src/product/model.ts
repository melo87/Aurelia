// One reading of the cases for every view. Inbox, Timeline, Kanban, the search, the synthesis and the case details
// never compute a state on their own: they all ask here. A change made anywhere is the same change everywhere.
// States follow from the data and from what happened in the session; nothing here can be set by dragging a card.
import { useMemo } from 'react';
import { anniversaryFact, draft as hartleyDraft, exceptions, hartleyConfirmation, minutesLeft } from '../data/scenario';
import {
  CHEF, CHEF_REPLY, CHEF_REQUEST, OKAFOR_DRAFTS, cases,
  type Activity, type CaseRecord, type CaseState, type Message, type OkaforOption, type Prop,
} from '../data/cases';
import { CLOCK, confirmationBody, hartleyBody, simNow, useSession, type Progress, type Session } from '../session';
import { hartleyAhead, type NextStep } from './FollowUp';

// Aurelia's reading of a case, in the parts a decision needs: what is going on, what she recommends, what she does
// next, and when a person has to step in. Only the parts that apply are filled; one sentence is often enough.
// analysis: what Aurelia says under "Aurelia sugere", when the case words it on its own (one or two sentences).
// For Hartley it is the demand at a glance; the way out lives on the alternatives ("Sugerida"). marks: core phrases highlighted.
// recommendation belongs to the current step only: a step without one has none (never an earlier step's).
export interface Brief { situation: string; recommendation?: string; analysis?: string; marks?: string[]; next?: string; human?: string }

export interface LiveCase extends CaseRecord {
  state: CaseState;
  owner: 'aurelia' | 'sofia';
  paused: boolean;         // Sofia took over a case Aurelia was carrying: Aurelia's autonomous actions are paused
  dependency?: { label: string; detail?: string }; // the live external dependency, when the case states its own
  whenNote?: string;       // what the requested date stands on (e.g. a table not confirmed yet)
  status: string;          // the state in words, for the badge
  queuedLeft: number | null;
  today: boolean;          // needs-you, and safety or a deadline today
  log: Activity[];         // all activity, newest first
  returnsWhen?: string;    // when it comes back to Sofia, while someone else holds it
  brief: Brief;
  synthesis: string;       // the situation alone, for one-line uses
  messages: Message[];     // recorded communication, oldest first
  ahead?: NextStep[];      // what is still to come, read as the tail of Atividades (Hartley after the send)
}

export const STATE_LABEL: Record<CaseState, string> = {
  'needs-you': 'Precisa de você',
  'with-aurelia': 'Em andamento com a Aurelia',
  waiting: 'Aguardando resposta ou fornecedor',
  done: 'Concluído',
};
export const STATES: CaseState[] = ['needs-you', 'with-aurelia', 'waiting', 'done'];

const reasonOf = (c: CaseRecord) => exceptions.find((e) => e.guestId === c.guestId && c.base === 'needs-you')?.reason;
const sameDay = (iso: string | undefined, now: string) => !!iso && iso.slice(0, 10) === now.slice(0, 10);
const atOf = (p: Progress | undefined, who: string) => p?.log.find((l) => l.who === who)?.at ?? 'ter 09:10';

/* ─── Hartley: the case developed end to end ─────────────────────────────── */
// The Hartleys' answer, simulated: it arrives while Sofia is on another case (product/notices.tsx).
export const HARTLEY_REPLY = 'Dear Sofia,\n\nThank you for the options. We would love the private cruise, just the two of us. We are happy to go ahead at €1,400 and confirm our approval in writing.\n\nBest regards,\nJames Hartley';
function hartleyLive(s: Session, sendLeft: number | null, confirmLeft: number | null): Partial<LiveCase> {
  const st = s.send.status;
  const reply = st === 'sent' ? s.hartleyReply : undefined;
  const log: Activity[] = [];
  if (reply === 'confirmed') log.push({ at: 'ter 09:33', who: 'sofia', text: 'Enviou a confirmação aos Hartley', result: 'Concluído', msg: true });
  if (reply === 'queued') log.push({ at: 'ter 09:33', who: 'sofia', text: 'Pôs a confirmação na fila de envio', result: 'Pode ser cancelada até sair' });
  if (reply === 'booked' || reply === 'queued' || reply === 'confirmed') log.push(
    { at: 'ter 09:31', who: 'aurelia', text: 'Reservou o Privativo para domingo, 19:00, e escreveu a confirmação', result: reply === 'booked' ? 'Para você revisar e enviar' : 'Reservado' },
    { at: 'ter 09:31', who: 'sofia', text: 'Confirmou o Privativo, €1.400', result: 'Autorização por escrito dos Hartley' });
  if (reply) log.push({ at: 'ter 09:31', who: 'James Hartley', text: 'Respondeu: escolheu o Privativo e autorizou €1.400 por escrito', simulated: true, msg: true });
  // Taking the case over is recorded while it lasts; giving it back restores Aurelia, and the entry goes with it.
  if (st === 'sent' && s.owned) log.push({ at: `ter ${CLOCK[s.clock]}`, who: 'sofia', text: 'Assumiu o caso', result: 'Ações autônomas da Aurelia pausadas' });
  if (st === 'sent') log.push({ at: 'ter 09:24', who: 'sofia', text: 'Enviou a mensagem aos Hartley', result: 'Aguardando a resposta', msg: true });
  if (st === 'queued') log.push({ at: 'ter 09:24', who: 'sofia', text: 'Pôs a mensagem na fila de envio', result: 'Pode ser cancelada até sair' });
  if (s.note) log.push({ at: 'ter 09:18', who: 'sofia', text: 'Adicionou o aniversário ao caso', result: s.profile ? 'Salvo no perfil' : 'Só neste caso' });
  log.push(
    { at: 'seg 23:30', who: 'aurelia', text: 'Reservou o jantar de sábado, 20:30', result: 'Confirmado' },
    { at: 'seg 22:18', who: 'aurelia', text: 'Confirmou o transfer de sexta, 14:20', result: 'Confirmado' },
    { at: 'seg 17:40', who: 'aurelia', text: 'Pediu o tratamento ao spa', result: 'Aguardando o fornecedor' },
    { at: 'seg 16:02', who: 'James Hartley', text: 'Enviou o pedido por e-mail', msg: true },
  );
  const context: Prop[] | undefined = s.note
    ? [{ label: 'Aniversário', value: anniversaryFact.value, source: s.profile ? 'Você · salvo no perfil' : 'Você · só neste caso', group: 'hospede' }, ...(cases.find((c) => c.id === 'hartley')!.context ?? [])]
    : undefined;
  const messages: Message[] = st === 'sent'
    ? [{ at: 'ter 09:24', channel: 'e-mail', from: 'sofia', to: 'James Hartley', direction: 'out', lang: 'en', subject: hartleyDraft.subject, text: s.send.status === 'sent' ? (s.send.body ?? hartleyBody(s)) : '' }]
    : [];
  if (reply) messages.push({ at: 'ter 09:31', channel: 'e-mail', from: 'James Hartley', to: 'Sofia Marchetti', direction: 'in', lang: 'en', simulated: true, text: HARTLEY_REPLY });
  if (reply === 'confirmed') messages.push({ at: 'ter 09:33', channel: 'e-mail', from: 'sofia', to: 'James Hartley', direction: 'out', lang: 'en', subject: hartleyConfirmation.subject, text: s.confirmBody ?? confirmationBody(s.confirmEdits) });
  if (reply === 'chose') return { state: 'needs-you', owner: 'sofia', status: 'Precisa de você', log, context, messages, ahead: hartleyAhead('chose'),
    brief: { situation: 'Os Hartley escolheram o Privativo e autorizaram os €1.400 por escrito.',
      next: 'Confirmar o Privativo: a Aurelia revalida a disponibilidade, reserva e escreve a confirmação aos Hartley.',
      human: 'A confirmação é sua.' } };
  if (reply === 'booked') return { state: 'needs-you', owner: 'sofia', status: 'Precisa de você', log, context, messages, ahead: hartleyAhead('booked'),
    brief: { situation: 'Privativo reservado para domingo, 19:00. A confirmação aos Hartley está pronta.',
      human: 'Só você escreve ao hóspede: revise e envie a confirmação.' } };
  if (reply === 'queued') return { state: 'needs-you', owner: 'sofia', status: 'Aguardando envio', queuedLeft: confirmLeft, log, context, messages, ahead: hartleyAhead('booked'),
    brief: { situation: 'A confirmação está na fila de envio. Até sair, ainda é sua e pode ser cancelada.' } };
  if (reply === 'confirmed') return { state: 'done', owner: 'sofia', status: 'Concluído', log, context, messages,
    brief: { situation: 'Privativo reservado para domingo, 19:00. Você enviou a confirmação aos Hartley.' } };
  if (st === 'draft') {
    return { state: 'needs-you', owner: 'sofia', status: 'Precisa de você', log, context, messages,
      brief: {
        situation: 'Não há privativo livre dentro do orçamento; cada alternativa atende só parte do pedido.',
        recommendation: s.note ? 'Apresentar as duas alternativas, abrindo pelo Privativo: o aniversário reforça a privacidade.' : 'Apresentar as duas alternativas, abrindo pelo Privativo, que preserva a privacidade.',
        // Redone with her context (20/12, Léo): the anniversary enters the summary, and the suggestion says why.
        analysis: s.note
          ? 'Os Hartley querem um barco privativo ao pôr do sol no domingo, até €1.000, como uma experiência íntima. No domingo eles fazem 10 anos de casamento, o que pesa a favor da privacidade. O privativo dentro desse orçamento está esgotado: nenhuma opção atende tudo.'
          : `Os Hartley querem um barco privativo ao pôr do sol no domingo, até €1.000, como uma experiência íntima. O privativo dentro desse orçamento está esgotado: nenhuma opção atende tudo.${s.context ? ' Com o seu contexto adicional, a sugestão continua a mesma.' : ''}`,
        marks: s.note ? ['barco privativo', 'até €1.000', 'experiência íntima', '10 anos de casamento', 'esgotado'] : ['barco privativo', 'até €1.000', 'experiência íntima', 'esgotado'],
        human: 'Você define a abordagem e envia. Os Hartley escolhem; o Privativo exige autorização por escrito.',
      } };
  }
  if (st === 'queued') {
    return { state: 'needs-you', owner: 'sofia', status: 'Aguardando envio', queuedLeft: sendLeft, log, context, messages,
      brief: { situation: 'A mensagem está na fila de envio. Até sair, ainda é sua e pode ser cancelada.' } };
  }
  return { ahead: hartleyAhead('waiting'), state: 'waiting', owner: s.owned ? 'sofia' : 'aurelia', paused: s.owned, status: s.owned ? 'Aguardando os Hartley · Aurelia pausada' : 'Aguardando os Hartley', waitingOn: 'James Hartley', log, context, messages,
    returnsWhen: 'Quando responderem; sem resposta, qua 18:00',
    brief: s.owned
      ? { situation: 'Os Hartley escolhem entre o Privativo e o Compartilhado.', human: 'Quando responderem; sem resposta, qua 18:00.' }
      : { situation: 'Os Hartley escolhem entre o Privativo e o Compartilhado.', next: 'Acompanhar a resposta, cobrar o spa e pedir a extensão da pré-reserva na qua 10:00.', human: 'Quando responderem; sem resposta, qua 18:00.' } };
}

/* ─── Nakamura: a safety exception, investigated and escalated ───────────── */
export type NakamuraStep = 'open' | 'escalated' | 'replied' | 'confirmed';
function nakamuraLive(p: Progress | undefined): Partial<LiveCase> {
  const step = (p?.step ?? 'open') as NakamuraStep;
  const messages: Message[] = [];
  if (step !== 'open') messages.push({ at: atOf(p, 'sofia'), channel: 'interno', from: 'sofia', to: CHEF, direction: 'out', text: CHEF_REQUEST });
  if (step === 'replied' || step === 'confirmed') messages.push({ at: atOf(p, CHEF), channel: 'interno', from: CHEF, to: 'Sofia Marchetti', direction: 'in', text: CHEF_REPLY, simulated: true });
  // The restaurant's safety protocol is the case's dependency until it arrives in writing; the table is not shown as
  // confirmed before Sofia confirms it with that protocol.
  const PROTOCOL = 'Protocolo de segurança alimentar do restaurante';
  const base = cases.find((c) => c.id === 'nakamura')!;
  const pending = step !== 'confirmed';
  const live = {
    dependency: { label: PROTOCOL, detail: step === 'open' ? 'Pendente' : step === 'escalated' ? 'Pendente · com o chef' : step === 'replied' ? 'Recebido · a confirmação é sua' : 'Recebido por escrito' },
    whenNote: step === 'replied' ? 'Protocolo recebido · aguarda sua confirmação' : pending ? 'Não confirmada até o protocolo' : 'Confirmada com o protocolo',
    context: pending ? base.context!.map((p) => (p.label === 'Reserva' ? { ...p, value: `${p.value} · ${step === 'replied' ? 'protocolo recebido, aguarda sua confirmação' : 'não confirmada até o protocolo'}` } : p)) : base.context,
  };
  // Safety never leaves Sofia: whatever the step, she is the one responsible.
  if (step === 'escalated') return { ...live, state: 'waiting', owner: 'sofia', status: 'Aguardando o chef', waitingOn: CHEF, messages,
    returnsWhen: 'Quando o chef responder; sem resposta, às 15:00',
    brief: { situation: 'Encaminhado ao chef. O caso fica com você por ser de segurança alimentar.', human: 'Quando o chef responder; sem resposta, às 15:00.' } };
  if (step === 'replied') return { ...live, state: 'needs-you', owner: 'sofia', status: 'Precisa de você', messages,
    brief: { situation: 'O chef enviou o protocolo por escrito: preparo separado e os 3 tempos substituídos.', next: 'Confirmar a mesa com o protocolo recebido.', human: 'Confirmar a mesa com esse protocolo é decisão sua.' } };
  if (step === 'confirmed') return { ...live, state: 'done', owner: 'sofia', status: 'Concluído', messages,
    brief: { situation: 'Mesa confirmada com o protocolo do chef. A reserva segue marcada com o alerta de alergia grave.' } };
  return { ...live, state: 'needs-you', owner: 'sofia', status: 'Precisa de você', messages,
    brief: { situation: 'O restaurante não mandou o protocolo de alérgenos e a cozinha começa a preparar às 16:00.',
      recommendation: 'Encaminhar o pedido direto ao chef, que decide o preparo.',
      analysis: 'Os Nakamura reservaram a mesa do chef hoje à noite. Aiko, 9 anos, tem alergia grave a castanhas, e 3 dos 7 tempos levam castanhas. A cozinha começa às 16:00 sem o protocolo de alérgenos: se nada mudar, a Aiko pode receber castanhas.',
      marks: ['alergia grave a castanhas', '3 dos 7 tempos', 'sem o protocolo de alérgenos', 'a Aiko pode receber castanhas'],
      human: 'Só você confirma a mesa, e só com o protocolo por escrito.' } };
}

/* ─── Okafor: a conflict of times on one room ────────────────────────────── */
export type { OkaforOption };
export type OkaforStep = 'open' | 'reception' | 'ready' | 'queued' | 'sent' | 'done';
function okaforLive(p: Progress | undefined, left: number | null): Partial<LiveCase> {
  const step = (p?.step ?? 'open') as OkaforStep;
  const option = p?.option as OkaforOption | undefined;
  const messages: Message[] = [];
  if (step !== 'open' && option === 'move') messages.push({ at: atOf(p, 'aurelia'), channel: 'interno', from: 'aurelia', to: 'Recepção', direction: 'out', text: 'Pedido: levar a Chiara Bianchi ao 315, mesma categoria, para liberar o 214 até as 16:30.' });
  if (option === 'move' && ['ready', 'queued', 'sent', 'done'].includes(step)) messages.push({ at: atOf(p, 'Recepção'), channel: 'interno', from: 'Recepção', to: 'Aurelia', direction: 'in', text: 'Confirmado: a Chiara Bianchi fica no 315.', simulated: true });
  if ((step === 'sent' || step === 'done') && option) messages.push({ at: p?.log.find((l) => l.who === 'sofia')?.at ?? 'ter 09:10', channel: 'app', from: 'sofia', to: 'Chidi & Ada Okafor', direction: 'out', lang: 'en', text: OKAFOR_DRAFTS[option] });
  if (step === 'done' && option !== 'keep') messages.push({ at: atOf(p, 'aurelia'), channel: 'app', from: 'Chidi & Ada Okafor', to: 'Sofia Marchetti', direction: 'in', lang: 'en', text: 'That works for us, thank you.', simulated: true });
  // Choosing an alternative is a proposal, not a fact. The confirmed data change only with the simulated event that
  // confirms them: the reception moves Chiara Bianchi to 315; the Okafor accept the €190 half-day rate. Two conditions.
  const moved = option === 'move' && ['ready', 'queued', 'sent', 'done'].includes(step);
  const live: Partial<LiveCase> = {};
  if (moved) live.depends = [{ label: 'Chiara Bianchi vai para o 315 · confirmado pela recepção', guestId: 'bianchi', room: '315' }];
  if (option === 'move' && (step === 'ready' || step === 'queued')) live.dependency = { label: 'Aceite da meia diária (€190)', detail: 'Pendente · dos Okafor' };
  if (step === 'reception') return { ...live, state: 'waiting', owner: 'aurelia', status: 'Aguardando a recepção', waitingOn: 'Recepção', messages,
    returnsWhen: 'Quando a recepção responder sobre o 315',
    brief: { situation: 'A Aurelia pediu à recepção o 315 para a Chiara Bianchi. Nada foi prometido aos Okafor.', human: 'Quando a recepção responder sobre o 315.' } };
  if (step === 'ready') return { ...live, state: 'needs-you', owner: 'sofia', status: 'Precisa de você', messages,
    brief: { situation: 'A recepção confirmou a Chiara Bianchi no 315. A saída às 15:00 ainda é proposta: depende do aceite dos Okafor à meia diária (€190).', next: 'Enviar aos Okafor a oferta das 15:00, com a meia diária.', human: 'O envio é seu.' } };
  if (step === 'queued') return { ...live, state: 'needs-you', owner: 'sofia', status: 'Aguardando envio', queuedLeft: left, messages,
    brief: { situation: 'A mensagem aos Okafor está na fila de envio. Até sair, pode ser cancelada.' } };
  if (step === 'sent') return { ...live, state: 'waiting', owner: 'aurelia', status: 'Aguardando os Okafor', waitingOn: 'Chidi & Ada Okafor', messages,
    returnsWhen: 'Se recusarem ou pedirem outra coisa',
    brief: option === 'move'
      ? { situation: 'Oferta das 15:00 enviada.', next: 'Registrar o aceite; a meia diária só é cobrada com ele.', human: 'Se recusarem ou pedirem outra coisa.' }
      : { situation: 'Proposta das 12:30 enviada.', next: 'Avisar a governança quando aceitarem.', human: 'Se recusarem ou pedirem outra coisa.' } };
  if (step === 'done') return { ...live, state: 'done', owner: 'sofia', status: 'Concluído', messages,
    brief: { situation: option === 'keep' ? 'Saída às 11:00, com bagagem guardada e lounge até o transfer.'
      : option === 'move' ? 'Saída às 15:00 aceita, com a meia diária. A Chiara Bianchi fica no 315.'
      : 'Saída às 12:30 aceita. A governança prepara o 214 até as 14:00, antes da Chiara Bianchi.' } };
  return { ...live, state: 'needs-you', owner: 'sofia', status: 'Precisa de você', messages,
    brief: { situation: 'Pediram saída às 15:00; a Chiara Bianchi chega ao 214 às 14:30 e o preparo leva 90 min.',
      recommendation: 'Propor saída às 12:30, sem custo: cabe no preparo antes da próxima hóspede.',
      analysis: 'Os Okafor pediram saída às 15:00. Se aceitarmos, a Chiara Bianchi, que chega ao mesmo quarto às 14:30, espera 2 h até ele ficar pronto.',
      marks: ['saída às 15:00', 'chega ao mesmo quarto às 14:30', 'espera 2 h'],
      human: 'Os Okafor precisam aceitar. Você escolhe a resposta e envia.' } };
}

/* ─── Every other case: its base state, as recorded ──────────────────────── */
function baseLive(c: CaseRecord): Partial<LiveCase> {
  if (c.base === 'needs-you') return { state: 'needs-you', owner: 'sofia', status: 'Precisa de você',
    brief: { situation: reasonOf(c) ?? c.summary, recommendation: c.recommendation, human: 'A decisão é sua.' } };
  // Passive cases lead with the result or the next concrete step (headline), then the rest; never a generic line first.
  if (c.base === 'waiting') return { state: 'waiting', owner: 'aurelia', status: `Aguardando ${c.waitingOn}`,
    returnsWhen: 'Só se houver algo para decidir', brief: { situation: c.headline ?? c.summary, next: c.headline || c.summary.toLowerCase().includes(c.nextStep?.toLowerCase() ?? '') ? undefined : c.nextStep, human: 'Só se houver algo para decidir.' } };
  if (c.base === 'with-aurelia') return { state: 'with-aurelia', owner: 'aurelia', status: 'Em andamento',
    returnsWhen: 'Só se houver algo para decidir', brief: { situation: c.headline ?? c.summary, next: c.headline ? undefined : c.nextStep, human: 'Só se houver algo para decidir.' } };
  return { state: 'done', owner: 'aurelia', status: 'Concluído', brief: { situation: c.headline ?? `${c.summary}.` } };
}

// Safety first, then the last moment it can still be fixed; then what others hold, by date; then what closed.
const ORDER: Record<CaseState, number> = { 'needs-you': 0, 'with-aurelia': 1, waiting: 2, done: 3 };
export function rank(a: LiveCase, b: LiveCase, now: string) {
  return ORDER[a.state] - ORDER[b.state]
    || (a.state === 'needs-you' ? Number(!a.safety) - Number(!b.safety) : 0)
    || (a.state === 'needs-you' ? minutesLeft(a.actBy ?? '2099-01-01', now) - minutesLeft(b.actBy ?? '2099-01-01', now) : 0)
    || (a.state === 'done' ? b.log[0]?.at.localeCompare(a.log[0]?.at ?? '') ?? 0 : (a.experience?.at ?? '9').localeCompare(b.experience?.at ?? '9'));
}

export function useCases() {
  const { s, sendLeft, confirmLeft, leftOf } = useSession();
  return useMemo(() => {
    const now = simNow(s.clock); // the one time reference of the simulation
    const all: LiveCase[] = cases.map((c) => {
      let live: Partial<LiveCase>;
      if (c.id === 'hartley') live = hartleyLive(s, sendLeft, confirmLeft);
      else if (c.id === 'nakamura') live = nakamuraLive(s.cases.nakamura);
      else if (c.id === 'okafor') live = okaforLive(s.cases.okafor, leftOf('okafor'));
      else live = baseLive(c);
      const extra = s.cases[c.id]?.log ?? [];
      const log = live.log ?? [...extra, ...c.activity];
      const state = live.state!;
      const brief = live.brief!;
      return {
        ...c, queuedLeft: null, paused: false, ...live, log, state, brief, synthesis: brief.situation,
        context: live.context ?? c.context,
        messages: [...(c.messages ?? []), ...(live.messages ?? []), ...(s.free?.[c.id] ?? [])],
        today: state === 'needs-you' && (!!c.safety || sameDay(c.actBy, now)),
      } as LiveCase;
    }).sort((a, b) => rank(a, b, now));
    const byId = (id: string) => all.find((c) => c.id === id);
    const inState = (st: CaseState) => all.filter((c) => c.state === st);
    const today = all.filter((c) => c.today);
    const next = today.filter((c) => !c.safety && c.actBy).sort((a, b) => minutesLeft(a.actBy!, now) - minutesLeft(b.actBy!, now))[0];
    return { all, byId, inState, today, next, s, now };
  }, [s, sendLeft, confirmLeft, leftOf]);
}
