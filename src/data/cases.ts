// The case: the one entity every view of the workspace is made of.
// A case is a guest request or an exception that Aurelia carries for a guest. Inbox, Timeline and Kanban never
// read anything else: they order and group these records. The live state (who holds it, what it waits on) is
// derived from this base plus what Sofia does in the session (src/product/model.ts).
import {
  exceptions, guestById, guestRequest, handledOvernight, limits as hartleyLimits, waitingOnSuppliers, type Exception,
} from './scenario';

export type CaseState = 'needs-you' | 'with-aurelia' | 'waiting' | 'done';
export type Who = 'aurelia' | 'sofia' | string; // string = a guest or an outside party, by name
// One event of the case: who did it, what happened, when, and what it led to (when that matters).
// msg: the entry is a message; it links to that message in Comunicação (same time and sender).
export interface Activity { at: string; who: Who; text: string; result?: string; simulated?: boolean; msg?: boolean }
// A piece of context. `group` places it in one of the shared groups of the Contexto tab; `nature` tells a fact from a
// preference or a hypothesis; `source` says where it came from; `simulated` marks data invented for this demo.
export type PropGroup = 'hospede' | 'servico' | 'politica';
export interface Prop { label: string; value: string; group: PropGroup; nature?: 'fato' | 'preferencia' | 'hipotese'; source?: string; simulated?: boolean }
export interface Dependency { label: string; caseId?: string; guestId?: string; room?: string } // room: where that guest is, once confirmed
// What the guest (or a form) actually said, as received. The first inbound message of the case.
export interface Request { at: string; from: string; channel: Channel; text: string; lang?: string }
// Communication: one model for every case. Only the concierge sends to guests; Aurelia writes drafts and talks to
// suppliers and staff within its limits.
export type Channel = 'e-mail' | 'app' | 'formulário' | 'interno';
export interface Message {
  at: string; channel: Channel;
  from: Who; to: string;                    // sender and recipient, by name ('sofia', 'aurelia' or a party)
  direction: 'in' | 'out';                  // in = received by the hotel; out = sent by the hotel
  subject?: string; text: string; lang?: string; simulated?: boolean;
  marks?: string[];                         // phrases Aurelia relied on, highlighted where the message is shown
}

export interface CaseRecord {
  id: string;
  guestId: string;
  title: string;
  kind: string;            // nature of the occurrence, as a label
  safety?: boolean;
  summary: string;         // one line, to scan in a row or a card
  headline?: string;       // passive cases: the result or the next concrete step, said first in the case
  base: CaseState;         // before anything happens in this session
  waitingOn?: string;      // who it waits on, when base = waiting
  nextStep?: string;       // Aurelia's next step, when it holds the case
  actBy?: string;          // deadline to act (ISO)
  expires?: { label: string; at: string };
  experience?: { label: string; at: string }; // when it happens for the guest (ISO)
  whenLabel?: string;      // what that date is for this kind of case: Reserva, Saída pedida, Partida…
  service?: string;
  keywords: string[];      // terms of the context, used by the search
  depends?: Dependency[];
  context?: Prop[];
  limits?: string[];       // limits of autonomy: what Aurelia does not do on this case
  request?: Request;
  requestId?: string;      // the guest request this case came from; cases of the same request share it (one e-mail, many services)
  messages?: Message[];    // recorded communication, oldest first (live messages are added by the model)
  recommendation?: string; // Aurelia's recommendation, when a decision is open
  activity: Activity[];    // newest first
  needs?: string;          // what a decision requires, when the intervention is not built in this demo
  workspace?: 'hartley' | 'nakamura' | 'okafor'; // a built intervention
}

// ─── Words that travel: drafts and replies used by the interventions and the communication of a case ──────────
export const CHEF = 'Chef Marco Esposito';
export const CHEF_REQUEST = 'Chef, a Aiko Nakamura (9 anos, mesa do chef hoje às 20:00) tem alergia grave a castanhas e oleaginosas. Preciso do protocolo por escrito até 15:00: preparo separado e substituição dos tempos com castanhas ou traços.';
export const CHEF_REPLY = 'Confirmado. Preparo em bancada separada, utensílios dedicados. Pistache, praliné e crosta de amêndoa substituídos por ervas, ganache de chocolate amargo e crosta de pão. Garçom dedicado à mesa.';
export type OkaforOption = 'partial' | 'move' | 'keep';
export const OKAFOR_DRAFTS: Record<OkaforOption, string> = {
  partial: 'Dear Mr and Mrs Okafor,\n\nThank you for your message. We are unable to offer a 15:00 check-out today, as your room is needed for an arriving guest, but we would be glad to extend it to 12:30 at no charge. We can also keep your luggage and welcome you to the lounge until your transfer.\n\nPlease let us know if this works for you.\n\nWarm regards,\nSofia Marchetti\nConcierge, Palazzo Lumen',
  move: 'Dear Mr and Mrs Okafor,\n\nWe are pleased to offer you a late check-out at 15:00 today. A half-day rate of €190 applies; we will arrange it as soon as you reply to accept it.\n\nWarm regards,\nSofia Marchetti\nConcierge, Palazzo Lumen',
  keep: 'Dear Mr and Mrs Okafor,\n\nThank you for your message. Check-out remains at 11:00 today, as your room is needed for an arriving guest. We will gladly keep your luggage, and you are welcome to the lounge until your transfer.\n\nWarm regards,\nSofia Marchetti\nConcierge, Palazzo Lumen',
};

// James Hartley's e-mail of seg 16:02 asked for four services: transfer, Saturday dinner, spa and the boat. One request,
// four cases. The text lives on the boat's case (where the exception is); the others point to it.
export const HARTLEY_REQUEST = 'hartley-email-seg-1602';

// ─── Exceptions: the six that need a human ──────────────────────────────────
const X = (id: string) => exceptions.find((e) => e.id === id) as Exception;
const fromException = (e: Exception, extra: Partial<CaseRecord> & Pick<CaseRecord, 'id' | 'keywords' | 'activity'>): CaseRecord => ({
  guestId: e.guestId, title: e.title, kind: e.kind, safety: e.safety, summary: e.short, base: 'needs-you',
  actBy: e.actBy, expires: e.expires, experience: e.experience, ...extra,
});

const exceptionCases: CaseRecord[] = [
  fromException(X('x-nakamura-allergy'), {
    id: 'nakamura', workspace: 'nakamura', service: 'Mesa do chef · Ristorante Lumen', whenLabel: 'Reserva',
    request: { at: 'sex 18:20', from: 'Família Nakamura', channel: 'formulário', text: 'Alergia grave a castanhas e oleaginosas · Aiko, 9 anos' },
    recommendation: 'Encaminhar o pedido direto ao chef, que decide o preparo.',
    messages: [
      { at: 'ter 08:40', channel: 'e-mail', from: 'aurelia', to: 'Reservas do Ristorante Lumen', direction: 'out', text: 'Pedido do protocolo de alérgenos para a mesa do chef de hoje, 20:00, com alergia grave a castanhas.' },
      { at: 'ter 09:05', channel: 'e-mail', from: 'aurelia', to: 'Reservas do Ristorante Lumen', direction: 'out', text: 'Cobrança: sem resposta ao pedido das 08:40.' },
    ],
    keywords: ['alergia', 'alérgeno', 'castanha', 'nozes', 'oleaginosas', 'amêndoa', 'pistache', 'avelã', 'nut', 'allergy', 'restaurante', 'jantar', 'chef', 'cozinha', 'segurança', 'criança'],
    context: [
      { label: 'Reserva', value: 'Mesa do chef · ter 20:00 · 4 pessoas', source: 'Ristorante Lumen', group: 'servico' },
      { label: 'Menu', value: '3 dos 7 tempos levam castanhas ou traços', source: 'Cardápio do dia', group: 'servico', simulated: true },
      { label: 'Cozinha', value: 'Preparo começa às 16:00', source: 'Ristorante Lumen', group: 'servico', simulated: true },
      { label: 'Protocolo', value: 'Confirmação da mesa só com o protocolo de alérgenos por escrito', source: 'Política do hotel', group: 'politica' },
    ],
    limits: ['Confirmar a mesa sem o protocolo escrito do chef', 'Dizer ao hóspede que o jantar é seguro', 'Cancelar ou trocar a reserva sozinha'],
    activity: [
      { at: 'ter 09:05', who: 'aurelia', text: 'Cobrou as reservas do restaurante', result: 'Sem resposta' },
      { at: 'ter 08:42', who: 'aurelia', text: 'Marcou a reserva com alerta de alergia grave' },
      { at: 'ter 08:40', who: 'aurelia', text: 'Pediu o protocolo de alérgenos ao restaurante' },
      { at: 'sex 18:20', who: 'Família Nakamura', text: 'Declarou a alergia no pré-check-in' },
    ],
  }),
  fromException(X('x-okafor-checkout'), {
    id: 'okafor', workspace: 'okafor', service: 'Late checkout · quarto 214', whenLabel: 'Saída pedida',
    request: { at: 'seg 21:12', from: 'Chidi & Ada Okafor', channel: 'app', lang: 'en', text: 'Could we keep the room until 15:00 tomorrow? Our flight leaves Naples at 19:30.' },
    recommendation: 'Propor saída às 12:30, sem custo: cabe no preparo antes da próxima hóspede.',
    keywords: ['checkout', 'check-out', 'saída', 'late checkout', 'horário', 'quarto', 'governança', 'limpeza', 'bagagem', 'chegada', 'room', 'conflito', 'voo'],
    depends: [{ label: 'Chiara Bianchi chega ao 214 às 14:30', guestId: 'bianchi' }],
    context: [
      { label: 'Motivo', value: 'Voo de Nápoles às 19:30', source: 'Pedido do hóspede', group: 'hospede' },
      { label: 'Saída padrão', value: '11:00', source: 'Reserva', group: 'servico' },
      { label: 'Preparo do quarto', value: '90 min', source: 'Padrão da governança', group: 'servico', simulated: true },
      { label: 'Late checkout', value: 'Até 13:00 sem custo; depois, meia diária (€190)', source: 'Política do hotel', group: 'politica', simulated: true },
    ],
    limits: ['Prometer um horário ao hóspede sem você', 'Trocar o quarto de outra hóspede sem a recepção', 'Cobrar a meia diária sem o aceite do hóspede'],
    activity: [
      { at: 'ter 07:30', who: 'aurelia', text: 'Verificou o 315, mesma categoria, livre hoje' },
      { at: 'ter 07:28', who: 'aurelia', text: 'Encontrou o conflito com a chegada da Chiara Bianchi' },
      { at: 'seg 21:12', who: 'Chidi & Ada Okafor', text: 'Pediram saída às 15:00' },
    ],
  }),
  fromException(X('x-hartley-boat'), {
    id: 'hartley', workspace: 'hartley', service: 'Barco ao pôr do sol · dom', whenLabel: 'Passeio', requestId: HARTLEY_REQUEST,
    request: { at: 'seg 16:02', from: 'James Hartley', channel: 'e-mail', lang: 'en', text: guestRequest },
    limits: hartleyLimits,
    context: [
      { label: 'Prefere', value: 'Experiências tranquilas e íntimas', source: 'Pedido', group: 'hospede', nature: 'preferencia' },
      { label: 'Barco até', value: '€1.000', source: 'Pedido · preferência, não limite', group: 'hospede', nature: 'preferencia' },
      { label: 'Histórico', value: '2ª estadia · jun 2024 · e-mail, em inglês', source: 'Perfil', group: 'hospede' },
      { label: 'Privativo', value: 'Em outro operador · €1.400', source: 'Operador', group: 'servico' },
      { label: 'Compartilhado', value: '€700 · até 12 pessoas', source: 'Operador', group: 'servico' },
      { label: 'Autorização', value: 'Privativo: autorização por escrito do valor. Compartilhado: confirmação do hóspede', source: 'Política do hotel', group: 'politica' },
    ],
    keywords: ['barco', 'passeio', 'lancha', 'cruzeiro', 'pôr do sol', 'boat', 'cruise', 'sunset', 'privativo', 'compartilhado', 'aniversário', 'pré-reserva', 'orçamento', 'autorização'],
    activity: [], // built live from the session (see model.ts)
  }),
  fromException(X('x-becker-room'), {
    id: 'becker', service: 'Troca de quarto', whenLabel: 'Troca possível',
    keywords: ['barulho', 'ruído', 'reclamação', 'queixa', 'quarto silencioso', 'troca', 'noise', 'tarifa'],
    context: [
      { label: 'Reclamações', value: '2 · seg 23:10 e ter 07:05', source: 'Recepção', group: 'hospede' },
      { label: 'Alternativa', value: 'Quarto 122, silencioso, livre qua 14:00', source: 'Disponibilidade', group: 'servico', simulated: true },
      { label: 'Diferença', value: '€60 por noite, só com o aceite da hóspede', source: 'Tarifário', group: 'politica', simulated: true },
    ],
    needs: 'Oferecer a troca (a diferença só com o aceite da hóspede) ou manter o quarto e tratar a origem do barulho.',
    activity: [
      { at: 'ter 07:12', who: 'aurelia', text: 'Encontrou o 122 livre a partir de qua 14:00' },
      { at: 'ter 07:05', who: 'Lena Becker', text: 'Reclamou do barulho pela 2ª vez, na recepção' },
      { at: 'seg 23:10', who: 'Lena Becker', text: 'Reclamou do barulho, na recepção' },
    ],
  }),
  fromException(X('x-duarte-heli'), {
    id: 'duarte', service: 'Helicóptero para Nápoles · qui 09:00', whenLabel: 'Partida',
    keywords: ['helicóptero', 'heli', 'voo', 'vento', 'clima', 'tempo', 'carro', 'transfer', 'aeroporto', 'Nápoles'],
    context: [
      { label: 'Previsão', value: 'Vento de 35 nós qui de manhã', source: 'Serviço meteorológico', group: 'servico', nature: 'hipotese', simulated: true },
      { label: 'Alternativa', value: 'Carro, saindo às 07:00 (2 h antes)', source: 'Cotação pedida pela Aurelia', group: 'servico' },
    ],
    needs: 'Manter o helicóptero com risco de cancelamento ou trocar para carro, o que muda o horário do hóspede e pede a confirmação dele.',
    activity: [
      { at: 'ter 06:10', who: 'aurelia', text: 'Pediu cotação de carro como alternativa' },
      { at: 'ter 06:00', who: 'aurelia', text: 'Detectou a previsão de vento' },
    ],
  }),
  fromException(X('x-lindqvist-table'), {
    id: 'lindqvist', service: 'Jantar no Da Adolfo · sex 20:30', whenLabel: 'Reserva',
    keywords: ['restaurante', 'mesa', 'jantar', 'lista de espera', 'reserva', 'Da Adolfo', 'dinner'],
    context: [
      { label: 'Lista de espera', value: '3ª posição', source: 'Da Adolfo', group: 'servico', simulated: true },
      { label: 'Alternativas', value: 'Lo Scoglio e Il Riccio, com mesa', source: 'Disponibilidade verificada pela Aurelia', group: 'servico', simulated: true },
    ],
    needs: 'Seguir na lista de espera ou oferecer um dos dois lugares parecidos que têm mesa.',
    activity: [
      { at: 'ter 08:00', who: 'aurelia', text: 'Encontrou mesa em dois lugares parecidos' },
      { at: 'seg 18:00', who: 'aurelia', text: 'Entrou na lista de espera do Da Adolfo', result: '3ª posição' },
    ],
  }),
];

// ─── With Aurelia, waiting on an outside party ──────────────────────────────
const W = (guestId: string) => waitingOnSuppliers.find((w) => w.guestId === guestId)!;
const supplierCases: CaseRecord[] = [
  { id: 'hartley-spa', guestId: 'hartley', title: 'Tratamento no spa', kind: 'Spa', summary: 'Pedido ao Thermae Spa · cobrando a cada 3 h', headline: 'Aurelia cobra o Thermae Spa a cada 3 h.',
    base: 'waiting', waitingOn: 'Thermae Spa', nextStep: W('hartley').step, service: 'Spa · data a definir', whenLabel: 'Agendamento', requestId: HARTLEY_REQUEST,
    keywords: ['spa', 'massagem', 'tratamento', 'bem-estar', 'Thermae'],
    depends: [{ label: 'Faz parte da estadia com o barco de domingo', caseId: 'hartley' }],
    activity: [{ at: W('hartley').since, who: 'aurelia', text: 'Pediu o tratamento ao Thermae Spa' }] },
  { id: 'patel-aula', guestId: 'patel', title: 'Aula de culinária privativa', kind: 'Experiência', summary: 'Aguardando a escola · cobra de novo às 11:00', headline: 'Aurelia volta a cobrar a escola às 11:00.',
    base: 'waiting', waitingOn: 'Escola de culinária', nextStep: W('patel').step, whenLabel: 'Aula', experience: { label: 'Aula de culinária', at: '2027-06-10T10:00' },
    keywords: ['aula', 'culinária', 'cozinha', 'experiência', 'cooking'],
    activity: [{ at: W('patel').since, who: 'aurelia', text: 'Pediu a aula privativa' }] },
  { id: 'morgan-barco', guestId: 'morgan', title: 'Barco em família para Capri', kind: 'Experiência', summary: 'Orçamentos pedidos a 2 operadores', headline: 'Aurelia compara os orçamentos quando os 2 operadores responderem.',
    base: 'waiting', waitingOn: '2 operadores de barco', nextStep: 'Comparar os orçamentos quando chegarem', whenLabel: 'Passeio', experience: { label: 'Barco para Capri', at: '2027-06-11T09:30' },
    keywords: ['barco', 'passeio', 'lancha', 'Capri', 'família', 'boat'],
    activity: [{ at: W('morgan').since, who: 'aurelia', text: 'Pediu orçamentos a 2 operadores' }] },
  { id: 'weiss-concerto', guestId: 'weiss', title: 'Ingressos para concerto em Ravello', kind: 'Experiência', summary: 'A Aurelia compra quando a bilheteria abrir, 10:00', headline: 'Aurelia comprará os dois ingressos às 10:00.',
    base: 'with-aurelia', nextStep: 'Comprar 2 ingressos às 10:00, dentro do pedido', whenLabel: 'Concerto', experience: { label: 'Concerto em Ravello', at: '2027-06-14T21:00' },
    keywords: ['concerto', 'ingressos', 'música', 'Ravello', 'bilheteria', 'tickets'],
    activity: [{ at: W('weiss').since, who: 'aurelia', text: 'Agendou a compra para a abertura da bilheteria' }] },
];

// ─── Closed by Aurelia overnight ────────────────────────────────────────────
// Each line of the night log is a request that Aurelia closed within what the guest asked. Same record, state done.
const DONE_TITLES: Record<string, [string, string]> = {
  'seg 22:04': ['Táxi para o aeroporto de Nápoles', 'Transporte'],
  'seg 22:11': ['Guia para a Trilha dos Deuses', 'Experiência'],
  'seg 22:18': ['Transfer do aeroporto', 'Transporte'],
  'seg 22:26': ['Jantar no La Sponda', 'Restaurante'],
  'seg 22:40': ['Dados de chegada ao motorista', 'Transporte'],
  'seg 22:52': ['Balsa para Capri', 'Transporte'],
  'seg 23:05': ['Late checkout às 12:00', 'Quarto'],
  'seg 23:19': ['Aula de culinária infantil', 'Experiência'],
  'seg 23:30': ['Jantar de sábado', 'Restaurante'],
  'seg 23:47': ['Barco para Positano', 'Experiência'],
  'ter 00:02': ['Aula de yoga', 'Bem-estar'],
  'ter 00:15': ['Transfer de Salerno', 'Transporte'],
  'ter 00:31': ['Aula de pizza', 'Experiência'],
  'ter 00:48': ['Carro privativo para Ravello', 'Transporte'],
  'ter 01:06': ['Travesseiros hipoalergênicos', 'Quarto'],
  'ter 01:22': ['Roteiro de boas-vindas', 'Preparação'],
  'ter 02:10': ['Visita ao limoal', 'Experiência'],
  'ter 05:45': ['Táxi para Sorrento', 'Transporte'],
  'ter 06:02': ['Aluguel de caiaque', 'Experiência'],
  'ter 06:20': ['Berço no quarto', 'Quarto'],
  'ter 06:41': ['Menu vegetariano', 'Restaurante'],
  'ter 07:03': ['Guia em Pompeia', 'Experiência'],
  'ter 07:15': ['Massagem no spa', 'Spa'],
  'ter 07:28': ['Carro até o trem para Roma', 'Transporte'],
  'ter 07:40': ['Espreguiçadeiras no beach club', 'Experiência'],
  'ter 07:52': ['Café da manhã para viagem', 'Restaurante'],
  'ter 08:05': ['Visita à catedral de Amalfi', 'Experiência'],
  'ter 08:19': ['Guarda de bagagem', 'Quarto'],
  'ter 08:33': ['Degustação de limoncello', 'Experiência'],
  'ter 08:47': ['Horário do voo com o motorista', 'Transporte'],
  'ter 09:02': ['Horário no golfe', 'Experiência'],
};
// The result of a closed request, said as a result when the log line reads as an action.
const DONE_RESULT: Record<string, string> = { 'ter 09:02': 'Golfe reservado para sábado, 8h30.' };
const DAY: Record<string, string> = { ter: '08', qua: '09', qui: '10', sex: '11', 'sáb': '12', dom: '13', seg: '14' };
// "qua 07:30" in the log text becomes the date of the experience; entries without a time have no date.
const whenOf = (text: string) => {
  const m = text.match(/(seg|ter|qua|qui|sex|sáb|dom) (\d\d:\d\d)/);
  return m ? `2027-06-${DAY[m[1]]}T${m[2]}` : undefined;
};
const KIND_WORDS: Record<string, string[]> = {
  Transporte: ['transfer', 'táxi', 'carro', 'motorista', 'transporte', 'aeroporto'],
  Restaurante: ['jantar', 'restaurante', 'mesa', 'comida'],
  Experiência: ['experiência'],
  Quarto: ['quarto', 'room', 'governança'],
  'Bem-estar': ['yoga', 'bem-estar'],
  Spa: ['spa', 'massagem', 'tratamento'],
  Preparação: ['roteiro', 'boas-vindas'],
};
// What the date of a closed request is, by its nature: never "experiência" for a taxi or a pillow.
const WHEN_LABEL: Record<string, string> = { Transporte: 'Partida', Restaurante: 'Reserva', Experiência: 'Experiência', Quarto: 'Horário', 'Bem-estar': 'Horário', Spa: 'Horário', Preparação: 'Data' };
const doneCases: CaseRecord[] = handledOvernight.map((l, i) => {
  const [title, kind] = DONE_TITLES[l.at] ?? [l.text, 'Pedido'];
  const at = whenOf(l.text);
  return {
    id: `feito-${i + 1}`, guestId: l.guestId, title, kind, summary: l.text, headline: DONE_RESULT[l.at], base: 'done' as const, whenLabel: WHEN_LABEL[kind] ?? 'Data',
    experience: at ? { label: title, at } : undefined,
    keywords: KIND_WORDS[kind] ?? [],
    depends: l.guestId === 'hartley' ? [{ label: 'Faz parte da estadia com o barco de domingo', caseId: 'hartley' }] : undefined,
    // The transfer and the Saturday dinner were asked in the same e-mail as the boat and the spa.
    requestId: l.guestId === 'hartley' ? HARTLEY_REQUEST : undefined,
    activity: [{ at: l.at, who: 'aurelia', text: l.text }],
  };
});

export const cases: CaseRecord[] = [...exceptionCases, ...supplierCases, ...doneCases];
export const caseById = (id: string) => cases.find((c) => c.id === id);
// The original request of a case: its own, or the one of the request it came from. Absent when nothing was recorded.
export const requestOf = (c: CaseRecord): Request | undefined => c.request ?? (c.requestId ? cases.find((x) => x.requestId === c.requestId && x.request)?.request : undefined);
export const casesOfGuest = (guestId: string) => cases.filter((c) => c.guestId === guestId);
export const roomOf = (c: CaseRecord) => guestById(c.guestId).room;

// ─── Search: words and simple synonyms from this scenario, nothing more ──────
// Not semantic search: a term matches when it, or a synonym listed here, appears in the case's own words.
export const SYNONYMS: Record<string, string[]> = {
  alergia: ['alérgeno', 'alergico', 'alérgico', 'castanha', 'nozes', 'oleaginosas', 'amendoim', 'allergy', 'nut'],
  barco: ['lancha', 'cruzeiro', 'iate', 'boat', 'cruise', 'veleiro'],
  checkout: ['check-out', 'saída', 'saida', 'late checkout', 'sair'],
  chegada: ['check-in', 'checkin', 'chega', 'entrada', 'arrival'],
  jantar: ['restaurante', 'mesa', 'dinner', 'comer', 'reserva de mesa'],
  spa: ['massagem', 'tratamento', 'bem-estar', 'massage'],
  transfer: ['táxi', 'taxi', 'carro', 'motorista', 'transporte', 'traslado'],
  helicóptero: ['heli', 'voo', 'helicoptero'],
  barulho: ['ruído', 'ruido', 'reclamação', 'queixa', 'noise', 'silencioso'],
  aniversário: ['aniversario', 'casamento', 'anniversary', 'bodas'],
  segurança: ['seguranca', 'risco', 'safety'],
  quarto: ['room', 'suíte', 'suite'],
  ingresso: ['ingressos', 'bilhete', 'tickets', 'concerto', 'show'],
  aula: ['curso', 'class', 'oficina'],
};
