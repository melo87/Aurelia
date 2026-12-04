// One reading of the cases for every view. Inbox, Timeline, Kanban, the search, the synthesis and the case details
// never compute a state on their own: they all ask here. A change made anywhere is the same change everywhere.
// States follow from the data and from what happened in the session; nothing here can be set by dragging a card.
import { useMemo } from 'react';
import { NOW, exceptions, minutesLeft } from '../data/scenario';
import { cases, type Activity, type CaseRecord, type CaseState } from '../data/cases';
import { useSession, type Progress, type Session } from '../session';

export interface LiveCase extends CaseRecord {
  state: CaseState;
  owner: 'aurelia' | 'sofia';
  status: string;          // the state in words, for the badge
  queuedLeft: number | null;
  today: boolean;          // needs-you, and safety or a deadline today
  log: Activity[];         // all activity, newest first
  returnsWhen?: string;    // when it comes back to Sofia, while someone else holds it
  synthesis: string;       // Aurelia's reading of the case as it stands now
}

export const STATE_LABEL: Record<CaseState, string> = {
  'needs-you': 'Precisa de você',
  'with-aurelia': 'Em andamento com a Aurelia',
  waiting: 'Aguardando resposta ou fornecedor',
  done: 'Concluído',
};
export const STATES: CaseState[] = ['needs-you', 'with-aurelia', 'waiting', 'done'];

const reasonOf = (c: CaseRecord) => exceptions.find((e) => e.guestId === c.guestId && c.base === 'needs-you')?.reason;
const sameDay = (iso?: string) => !!iso && iso.slice(0, 10) === NOW.slice(0, 10);

/* ─── Hartley: the case developed end to end ─────────────────────────────── */
function hartleyLive(s: Session, sendLeft: number | null): Partial<LiveCase> {
  const st = s.send.status;
  const log: Activity[] = [];
  if (st === 'sent') log.push({ at: 'ter 09:24', who: 'sofia', text: 'Enviou a mensagem aos Hartley' });
  if (st === 'queued') log.push({ at: 'ter 09:24', who: 'sofia', text: 'Pôs a mensagem na fila de envio' });
  if (s.note) log.push({ at: 'ter 09:18', who: 'sofia', text: `Adicionou o aniversário${s.profile ? ', salvo no perfil' : ''}` });
  log.push(
    { at: 'seg 23:30', who: 'aurelia', text: 'Reservou o jantar, sáb 20:30' },
    { at: 'seg 22:18', who: 'aurelia', text: 'Confirmou o transfer, sex 14:20' },
    { at: 'seg 17:40', who: 'aurelia', text: 'Pediu o tratamento ao spa' },
    { at: 'seg 16:02', who: 'James Hartley', text: 'Enviou o pedido' },
  );
  if (st === 'draft') {
    return { state: 'needs-you', owner: 'sofia', status: 'Precisa de você', log,
      synthesis: s.note
        ? 'Com a sua nota, a sugestão passa a abrir pela B citando o aniversário. A mensagem sai hoje, para responderem antes de a pré-reserva vencer.'
        : 'O privativo esgotou e cada alternativa quebra uma condição do pedido. A mensagem sai hoje, para responderem antes de a pré-reserva vencer.' };
  }
  if (st === 'queued') {
    return { state: 'needs-you', owner: 'sofia', status: `Aguardando envio · ${sendLeft} s`, queuedLeft: sendLeft, log,
      synthesis: `A mensagem sai em ${sendLeft} s. Até lá, ainda é sua e dá para cancelar.` };
  }
  return { state: 'waiting', owner: s.owned ? 'sofia' : 'aurelia', status: 'Aguardando os Hartley', waitingOn: 'James Hartley', log,
    returnsWhen: 'Quando responderem; sem resposta, qua 18:00',
    synthesis: s.owned
      ? 'Mensagem enviada às 09:24. Você assumiu o caso: a Aurelia parou de agir e só prepara rascunhos.'
      : 'Mensagem enviada às 09:24. A Aurelia acompanha a resposta, cobra o spa e pede a extensão da pré-reserva na qua 10:00.' };
}

/* ─── Nakamura: a safety exception, investigated and escalated ───────────── */
export type NakamuraStep = 'open' | 'escalated' | 'replied' | 'confirmed';
function nakamuraLive(p: Progress | undefined): Partial<LiveCase> {
  const step = (p?.step ?? 'open') as NakamuraStep;
  // Safety never leaves Sofia: whatever the step, she is the one responsible.
  if (step === 'escalated') return { state: 'waiting', owner: 'sofia', status: 'Aguardando o chef', waitingOn: 'Chef Marco Esposito',
    returnsWhen: 'Quando o chef responder; sem resposta, às 15:00',
    synthesis: 'Encaminhado ao chef. Sem o protocolo escrito, a mesa não é confirmada; se ele não responder até 15:00, volta para você.' };
  if (step === 'replied') return { state: 'needs-you', owner: 'sofia', status: 'Protocolo recebido',
    synthesis: 'O chef respondeu por escrito: preparo separado e os 3 tempos substituídos. Falta você confirmar a mesa com esse protocolo.' };
  if (step === 'confirmed') return { state: 'done', owner: 'sofia', status: 'Concluído',
    synthesis: 'Mesa confirmada com o protocolo do chef. A reserva segue marcada com o alerta de alergia grave.' };
  return { state: 'needs-you', owner: 'sofia', status: 'Precisa de você',
    synthesis: 'Alergia grave a castanhas e 3 dos 7 tempos as levam. O restaurante não respondeu, e a cozinha começa a preparar às 16:00.' };
}

/* ─── Okafor: a conflict of times on one room ────────────────────────────── */
export type OkaforOption = 'partial' | 'move' | 'keep';
export type OkaforStep = 'open' | 'reception' | 'ready' | 'queued' | 'sent' | 'done';
function okaforLive(p: Progress | undefined, left: number | null): Partial<LiveCase> {
  const step = (p?.step ?? 'open') as OkaforStep;
  if (step === 'reception') return { state: 'waiting', owner: 'aurelia', status: 'Aguardando a recepção', waitingOn: 'Recepção',
    returnsWhen: 'Quando a recepção responder sobre o 315',
    synthesis: 'A Aurelia pediu à recepção para levar a Chiara Bianchi ao 315. Nada foi prometido aos Okafor.' };
  if (step === 'ready') return { state: 'needs-you', owner: 'sofia', status: 'Recepção confirmou',
    synthesis: 'A recepção levou a Chiara Bianchi ao 315. Falta enviar aos Okafor a oferta das 15:00, com a meia diária.' };
  if (step === 'queued') return { state: 'needs-you', owner: 'sofia', status: `Aguardando envio · ${left} s`, queuedLeft: left,
    synthesis: `A mensagem aos Okafor sai em ${left} s. Até lá, dá para cancelar.` };
  if (step === 'sent') return { state: 'waiting', owner: 'aurelia', status: 'Aguardando os Okafor', waitingOn: 'Chidi & Ada Okafor',
    returnsWhen: 'Se recusarem ou pedirem outra coisa',
    synthesis: p?.option === 'move'
      ? 'Oferta das 15:00 enviada. A meia diária só é cobrada com o aceite deles; a Aurelia acompanha a resposta.'
      : 'Proposta das 12:30 enviada. Se aceitarem, a Aurelia avisa a governança; se recusarem, volta para você.' };
  if (step === 'done') return { state: 'done', owner: 'aurelia', status: 'Concluído',
    synthesis: p?.option === 'keep' ? 'Saída às 11:00, com bagagem guardada e lounge até o transfer.'
      : p?.option === 'move' ? 'Saída às 15:00 aceita, com a meia diária. A Chiara Bianchi fica no 315.'
      : 'Saída às 12:30 aceita. A governança prepara o 214 até as 14:00, antes da Chiara Bianchi.' };
  return { state: 'needs-you', owner: 'sofia', status: 'Precisa de você',
    synthesis: 'Pediram 15:00, mas a Chiara Bianchi chega ao 214 às 14:30 e o preparo leva 90 min. Saída às 12:30 atende os dois, sem custo.' };
}

/* ─── Every other case: its base state, as recorded ──────────────────────── */
function baseLive(c: CaseRecord): Partial<LiveCase> {
  if (c.base === 'needs-you') return { state: 'needs-you', owner: 'sofia', status: 'Precisa de você', synthesis: reasonOf(c) ?? c.summary };
  if (c.base === 'waiting') return { state: 'waiting', owner: 'aurelia', status: `Aguardando ${c.waitingOn}`,
    returnsWhen: 'Só se houver algo para decidir', synthesis: `Aguardando ${c.waitingOn} desde ${c.activity.at(-1)?.at}. Próximo passo: ${c.nextStep?.toLowerCase()}.` };
  if (c.base === 'with-aurelia') return { state: 'with-aurelia', owner: 'aurelia', status: 'Em andamento',
    returnsWhen: 'Só se houver algo para decidir', synthesis: `${c.nextStep}. Nada aqui precisa de você agora.` };
  return { state: 'done', owner: 'aurelia', status: 'Concluído', synthesis: `Feito pela Aurelia, dentro do que o hóspede pediu (${c.activity[0]?.at}).` };
}

// Safety first, then the last moment it can still be fixed; then what others hold, by date; then what closed.
const ORDER: Record<CaseState, number> = { 'needs-you': 0, 'with-aurelia': 1, waiting: 2, done: 3 };
export function rank(a: LiveCase, b: LiveCase) {
  return ORDER[a.state] - ORDER[b.state]
    || (a.state === 'needs-you' ? Number(!a.safety) - Number(!b.safety) : 0)
    || (a.state === 'needs-you' ? minutesLeft(a.actBy ?? '2099-01-01') - minutesLeft(b.actBy ?? '2099-01-01') : 0)
    || (a.state === 'done' ? b.log[0]?.at.localeCompare(a.log[0]?.at ?? '') ?? 0 : (a.experience?.at ?? '9').localeCompare(b.experience?.at ?? '9'));
}

export function useCases() {
  const { s, sendLeft, leftOf } = useSession();
  return useMemo(() => {
    const all: LiveCase[] = cases.map((c) => {
      let live: Partial<LiveCase>;
      if (c.id === 'hartley') live = hartleyLive(s, sendLeft);
      else if (c.id === 'nakamura') live = nakamuraLive(s.cases.nakamura);
      else if (c.id === 'okafor') live = okaforLive(s.cases.okafor, leftOf('okafor'));
      else live = baseLive(c);
      const extra = s.cases[c.id]?.log ?? [];
      const log = live.log ?? [...extra, ...c.activity];
      const state = live.state!;
      return {
        ...c, queuedLeft: null, ...live, log, state,
        today: state === 'needs-you' && (!!c.safety || sameDay(c.actBy)),
      } as LiveCase;
    }).sort(rank);
    const byId = (id: string) => all.find((c) => c.id === id);
    const inState = (st: CaseState) => all.filter((c) => c.state === st);
    const today = all.filter((c) => c.today);
    const next = today.filter((c) => !c.safety && c.actBy).sort((a, b) => minutesLeft(a.actBy!) - minutesLeft(b.actBy!))[0];
    return { all, byId, inState, today, next, s };
  }, [s, sendLeft, leftOf]);
}
