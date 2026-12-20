// Single source of scenario data for the prototype.
// Facts mirror aurelia-harness/docs/briefing.md; story copy mirrors docs/script.md.
// Invented details (hotel, names, other guests) are allowed by the brief.

// ─── Story clock ────────────────────────────────────────────────────────────
// The brief only says "Tuesday morning". We pin a week so weekdays and
// countdowns are computable. Only weekday + time are shown in the UI.
export const NOW = '2027-06-08T09:10'; // Tue 09:10, hotel local time
export const hotel = { name: 'Palazzo Lumen', place: 'Amalfi Coast', keys: 38 };
export const concierge = { name: 'Sofia Marchetti', shift: '08:00–16:00' };

// ─── Guests ─────────────────────────────────────────────────────────────────
export type Stay = 'in-house' | 'arriving';

export interface Guest {
  id: string;
  name: string;
  room?: string; // assigned rooms only
  stay: Stay;
  arrival: string; // ISO date
  departure: string;
  vip?: boolean;
}

const G = (id: string, name: string, room: string | undefined, stay: Stay, arrival: string, departure: string, vip = false): Guest =>
  ({ id, name, room, stay, arrival, departure, vip });

// 26 in house + 14 arriving within 7 days = 40.
export const guests: Guest[] = [
  G('okafor',    'Chidi & Ada Okafor',      '214', 'in-house', '2027-06-04', '2027-06-08'),
  G('nakamura',  'Família Nakamura',         '305', 'in-house', '2027-06-06', '2027-06-12', true),
  G('becker',    'Lena Becker',             '118', 'in-house', '2027-06-05', '2027-06-10'),
  G('duarte',    'Rafael Duarte',           '401', 'in-house', '2027-06-07', '2027-06-10', true),
  G('lindqvist', 'Astrid Lindqvist',        '207', 'in-house', '2027-06-06', '2027-06-13'),
  G('rossi',     'Marco & Giulia Rossi',    '102', 'in-house', '2027-06-05', '2027-06-09'),
  G('chen',      'Wei Chen',                '110', 'in-house', '2027-06-07', '2027-06-11'),
  G('obrien',    'Siobhan O’Brien',         '112', 'in-house', '2027-06-04', '2027-06-09'),
  G('haddad',    'Karim & Nour Haddad',     '120', 'in-house', '2027-06-06', '2027-06-10'),
  G('moreau',    'Élise Moreau',            '201', 'in-house', '2027-06-03', '2027-06-09'),
  G('schmidt',   'Jonas Schmidt',           '203', 'in-house', '2027-06-07', '2027-06-09'),
  G('alvarez',   'Família Alvarez',          '210', 'in-house', '2027-06-05', '2027-06-12'),
  G('patel',     'Priya & Arjun Patel',     '212', 'in-house', '2027-06-06', '2027-06-11', true),
  G('kowalski',  'Anna Kowalski',           '216', 'in-house', '2027-06-07', '2027-06-10'),
  G('dubois',    'Henri Dubois',            '218', 'in-house', '2027-06-04', '2027-06-08'),
  G('silva',     'Beatriz Silva',           '301', 'in-house', '2027-06-06', '2027-06-09'),
  G('jensen',    'Mads & Ida Jensen',       '303', 'in-house', '2027-06-05', '2027-06-10'),
  G('kim',       'Ji-woo Kim',              '307', 'in-house', '2027-06-07', '2027-06-12'),
  G('hughes',    'Família Hughes',           '309', 'in-house', '2027-06-04', '2027-06-11'),
  G('ferrari',   'Paolo Ferrari',           '311', 'in-house', '2027-06-06', '2027-06-08'),
  G('novak',     'Tereza Novak',            '313', 'in-house', '2027-06-07', '2027-06-10'),
  G('almansour', 'Família Al-Mansour',       '403', 'in-house', '2027-06-05', '2027-06-12', true),
  G('walsh',     'Eleanor Walsh',           '405', 'in-house', '2027-06-06', '2027-06-09'),
  G('tanaka',    'Hiro & Mei Tanaka',       '407', 'in-house', '2027-06-07', '2027-06-11'),
  G('larsen',    'Freya Larsen',            '409', 'in-house', '2027-06-04', '2027-06-09'),
  G('costa',     'Inês & Tiago Costa',      '411', 'in-house', '2027-06-06', '2027-06-10'),
  // Arriving within 7 days
  G('hartley',   'James & Claire Hartley',  undefined, 'arriving', '2027-06-11', '2027-06-15', true),
  G('vogel',     'Martin Vogel',            undefined, 'arriving', '2027-06-08', '2027-06-11'),
  G('bianchi',   'Chiara Bianchi',          '214',     'arriving', '2027-06-08', '2027-06-10'),
  G('morgan',    'Família Morgan',           undefined, 'arriving', '2027-06-09', '2027-06-14'),
  G('sato',      'Yuki Sato',               undefined, 'arriving', '2027-06-09', '2027-06-12'),
  G('fischer',   'Klaus & Petra Fischer',   undefined, 'arriving', '2027-06-10', '2027-06-14'),
  G('ortiz',     'Daniela Ortiz',           undefined, 'arriving', '2027-06-10', '2027-06-13'),
  G('nguyen',    'Linh & Bao Nguyen',       undefined, 'arriving', '2027-06-11', '2027-06-14', true),
  G('baker',     'Thomas Baker',            undefined, 'arriving', '2027-06-11', '2027-06-13'),
  G('romano',    'Família Romano',           undefined, 'arriving', '2027-06-12', '2027-06-16'),
  G('ivanova',   'Mila Ivanova',            undefined, 'arriving', '2027-06-12', '2027-06-15'),
  G('adeyemi',   'Tunde & Kemi Adeyemi',    undefined, 'arriving', '2027-06-13', '2027-06-17'),
  G('weiss',     'Sarah Weiss',             undefined, 'arriving', '2027-06-14', '2027-06-16'),
  G('laurent',   'Camille Laurent',         undefined, 'arriving', '2027-06-14', '2027-06-18'),
];

export const guestById = (id: string) => guests.find((g) => g.id === id)!;

// ─── Exceptions (what needs the concierge) ──────────────────────────────────
// `actBy` is the intervention deadline: the last moment the concierge can still act
// and fix it (urgency + recoverability in one date). It is not the external event.
// `expires` is that external event when it differs (e.g. the hold on option B).
export interface Exception {
  id: string;
  guestId: string;
  title: string;
  reason: string; // one line: why it reached the concierge
  kind: string;   // the nature of the problem, as a label
  short: string;  // the facts, compressed to scan in a row
  safety?: boolean; // guest safety: always today, always first
  actBy: string; // ISO local time
  expires?: { label: string; at: string };
  // The experience the exception affects, on the guest's calendar. Not the same as actBy: the boat is on
  // Sunday, but the message has to leave on Tuesday. The Timeline shows both, and the gap between them.
  experience: { label: string; at: string };
}

export const exceptions: Exception[] = [
  { id: 'x-nakamura-allergy', kind: 'Segurança', short: 'Alergia grave a castanhas · protocolo do restaurante não confirmado', guestId: 'nakamura', safety: true, actBy: '2027-06-08T16:00', experience: { label: 'Mesa do chef', at: '2027-06-08T20:00' },
    title: 'Mesa do chef hoje à noite',
    reason: 'Alergia grave a castanhas no perfil; o restaurante ainda não confirmou o protocolo de alérgenos.' },
  { id: 'x-okafor-checkout', kind: 'Conflito de horário', short: 'Pediram saída às 15:00 · próxima hóspede do 214 chega às 14:30', guestId: 'okafor', actBy: '2027-06-08T11:00', experience: { label: 'Saída pedida', at: '2027-06-08T15:00' },
    title: 'Late checkout',
    reason: 'Pediram saída às 15:00; o quarto 214 recebe a Chiara Bianchi às 14:30 e a governança precisa de 90 min para prepará-lo.' },
  { id: 'x-hartley-boat', kind: 'Serviço indisponível', short: 'Sem privativo no orçamento · A compartilhada, B acima da preferência', guestId: 'hartley', actBy: '2027-06-08T18:00', experience: { label: 'Barco ao pôr do sol', at: '2027-06-13T19:00' },
    expires: { label: 'pré-reserva', at: '2027-06-10T18:00' },
    title: 'Barco ao pôr do sol no domingo',
    reason: 'Não há barco privativo livre dentro do orçamento e cada alternativa quebra uma das condições deles. A mensagem precisa sair hoje para darem resposta antes de a pré-reserva vencer.' },
  { id: 'x-becker-room', kind: 'Reclamação', short: '2ª queixa de barulho · quarto silencioso livre amanhã, tarifa maior', guestId: 'becker', actBy: '2027-06-09T12:00', experience: { label: 'Quarto silencioso livre', at: '2027-06-09T14:00' },
    title: 'Troca de quarto',
    reason: 'Segunda reclamação de barulho; um quarto mais silencioso fica livre amanhã, com tarifa maior.' },
  { id: 'x-duarte-heli', kind: 'Clima', short: 'Vento previsto qui de manhã · de carro, sair 2 h antes', guestId: 'duarte', actBy: '2027-06-09T14:00', experience: { label: 'Voo para Nápoles', at: '2027-06-10T09:00' },
    title: 'Helicóptero para Nápoles',
    reason: 'Previsão de vento na quinta de manhã; ir de carro significa sair 2 h antes.' },
  { id: 'x-lindqvist-table', kind: 'Lista de espera', short: 'Lotado · dois lugares parecidos têm mesa', guestId: 'lindqvist', actBy: '2027-06-10T12:00', experience: { label: 'Jantar no Da Adolfo', at: '2027-06-11T20:30' },
    title: 'Mesa no Da Adolfo na sexta',
    reason: 'Lotado; em lista de espera. Dois lugares parecidos têm mesa.' },
];

/** Scenario hypothesis (not a universal rule): a guest needs about 48 h to answer
 *  before a hold expires, so the Hartley message must leave by Tue 18:00. */
export const GUEST_REPLY_WINDOW_H = 48;

export const minutesLeft = (iso: string, now = NOW) =>
  Math.round((new Date(iso).getTime() - new Date(now).getTime()) / 60000);

const sameDay = (iso: string, now = NOW) => iso.slice(0, 10) === now.slice(0, 10);

/** Today = safety, or the intervention deadline falls today. */
export const isToday = (e: Exception, now = NOW) => !!e.safety || sameDay(e.actBy, now);

// Kept for the internal /style page.
export const needsYouNow = (e: Exception, now = NOW) => isToday(e, now);
export const RANKING_RULE = 'Segurança primeiro; depois, o último momento em que ainda dá para resolver.';

/** Safety first (a real consequence, not just a colour), then by the last moment it
 *  can still be fixed. No hidden weights. */
export function rankExceptions(list: Exception[] = exceptions, now = NOW): Exception[] {
  return [...list].sort((a, b) =>
    Number(!a.safety) - Number(!b.safety) || minutesLeft(a.actBy, now) - minutesLeft(b.actBy, now));
}

// ─── Background work (collapsed by default) ─────────────────────────────────
export interface LogEntry { at: string; guestId: string; text: string }

// 31 actions Aurelia took on its own since Mon 22:00. Labels in pt-BR (seg, ter...).
export const handledOvernight: LogEntry[] = ([
  ['seg 22:04', 'rossi',     'Confirmou táxi para o aeroporto de Nápoles, qua 07:30'],
  ['seg 22:11', 'chen',      'Reservou guia para a Trilha dos Deuses, qua 08:00'],
  ['seg 22:18', 'hartley',   'Confirmou transfer do aeroporto, sex 14:20'],
  ['seg 22:26', 'patel',     'Mudou o jantar no La Sponda para 21:00'],
  ['seg 22:40', 'vogel',     'Enviou dados de chegada ao motorista, ter 15:10'],
  ['seg 22:52', 'haddad',    'Reservou balsa para Capri, qua 09:15, 2 adultos'],
  ['seg 23:05', 'moreau',    'Combinou late checkout às 12:00 (sem conflito)'],
  ['seg 23:19', 'alvarez',   'Reservou aula de culinária infantil, qui 10:00'],
  ['seg 23:30', 'hartley',   'Reservou jantar, sáb 20:30, terraço para dois'],
  ['seg 23:47', 'jensen',    'Confirmou barco para Positano, ter 11:00'],
  ['ter 00:02', 'kim',       'Reservou aula de yoga, qua 07:00'],
  ['ter 00:15', 'bianchi',   'Confirmou transfer de Salerno, ter 13:40'],
  ['ter 00:31', 'hughes',    'Cobrou a aula de pizza, agora confirmada'],
  ['ter 00:48', 'almansour', 'Reservou carro privativo para Ravello, qua 10:00'],
  ['ter 01:06', 'tanaka',    'Pediu travesseiros hipoalergênicos (governança)'],
  ['ter 01:22', 'morgan',    'Preparou rascunho de roteiro de boas-vindas para revisão'],
  ['ter 02:10', 'costa',     'Reservou visita ao limoal, qui 16:00'],
  ['ter 05:45', 'walsh',     'Confirmou táxi para Sorrento, ter 10:30'],
  ['ter 06:02', 'larsen',    'Reservou aluguel de caiaque, ter 14:00'],
  ['ter 06:20', 'fischer',   'Verificou berço disponível: confirmado'],
  ['ter 06:41', 'sato',      'Confirmou menu vegetariano com o restaurante'],
  ['ter 07:03', 'novak',     'Reservou guia em Pompeia, qua 09:00'],
  ['ter 07:15', 'silva',     'Confirmou massagem no spa, ter 17:00'],
  ['ter 07:28', 'ferrari',   'Reservou carro até o trem para Roma, ter 12:00'],
  ['ter 07:40', 'kowalski',  'Reservou espreguiçadeiras no beach club, ter–qua'],
  ['ter 07:52', 'schmidt',   'Providenciou café da manhã para viagem, qua 06:00'],
  ['ter 08:05', 'ortiz',     'Reservou visita à catedral de Amalfi, qui 11:00'],
  ['ter 08:19', 'dubois',    'Confirmou guarda de bagagem após o checkout'],
  ['ter 08:33', 'obrien',    'Reservou degustação de limoncello, ter 18:00'],
  ['ter 08:47', 'nguyen',    'Confirmou horário do voo com o motorista'],
  ['ter 09:02', 'baker',     'Reservou horário no golfe, sáb 08:30'],
] as const).map(([at, guestId, text]) => ({ at, guestId, text }));

export interface Waiting { guestId: string; what: string; since: string; step: string }

export const waitingOnSuppliers: Waiting[] = [
  { guestId: 'hartley', what: 'Tratamento no spa',            since: 'seg 17:40', step: 'Cobrando a cada 3 h' },
  { guestId: 'patel',   what: 'Aula de culinária privativa',   since: 'seg 19:15', step: 'Cobra de novo às 11:00' },
  { guestId: 'morgan',  what: 'Barco em família para Capri',   since: 'ter 07:50', step: 'Orçamentos pedidos a 2 operadores' },
  { guestId: 'weiss',   what: 'Ingressos para concerto em Ravello', since: 'ter 08:30', step: 'Bilheteria abre às 10:00' },
];

// ─── The Hartley case ───────────────────────────────────────────────────────
export type ServiceStatus = 'confirmed' | 'waiting' | 'needs-judgment';

export interface Service {
  id: string;
  name: string;
  when: string;
  at?: string; // ISO, when the service has a date (the spa has none yet)
  status: ServiceStatus;
  note?: string;
}

export interface BoatOption {
  id: 'A' | 'B';
  name: string;
  priceEur: number;
  isPrivate: boolean;
  capacity: string;
  requires: string;
  holdUntil?: string;
}

// The guest wrote in English; shown verbatim (original language) in the pt-BR UI.
export const guestRequest =
  "My wife and I are looking forward to our stay! We'd love airport transportation, a nice dinner on Saturday, a spa treatment, and a private sunset boat excursion on Sunday. We prefer quiet, intimate experiences rather than crowded ones. Ideally, we'd like to keep the boat excursion under €1,000.";

/** Phrases Aurelia relied on (underlined in the UI). */
export const relied = ['private sunset boat excursion', 'quiet, intimate experiences', 'under €1,000'];

export const budgetCapEur = 1000;

export const services: Service[] = [
  { id: 'transfer', name: 'Transfer do aeroporto', when: 'sex 14:20', at: '2027-06-11T14:20', status: 'confirmed' },
  { id: 'dinner', name: 'Jantar', when: 'sáb 20:30', at: '2027-06-12T20:30', status: 'confirmed', note: 'Terraço, mesa para dois' },
  { id: 'spa', name: 'Tratamento no spa', when: 'A definir', status: 'waiting', note: 'Aguardando o fornecedor desde seg 17:40; a Aurelia está cobrando.' },
  { id: 'boat', name: 'Barco ao pôr do sol', when: 'dom', at: '2027-06-13T19:00', status: 'needs-judgment', note: 'A opção privativa preferida está indisponível.' },
];

export const boatOptions: BoatOption[] = [
  { id: 'A', name: 'Passeio compartilhado ao pôr do sol', priceEur: 700, isPrivate: false, capacity: 'Até 12 pessoas', requires: 'O hóspede precisa confirmar um barco compartilhado' },
  { id: 'B', name: 'Passeio privativo ao pôr do sol', priceEur: 1400, isPrivate: true, capacity: 'Só os dois', requires: 'O hóspede precisa autorizar os €1.400 por escrito', holdUntil: '2027-06-10T18:00' },
];

export interface ProfileFact { label: string; value: string; source: string }

export const hartleyProfile = {
  guestId: 'hartley',
  previousStays: ['junho de 2024 · 5 noites'],
  channel: 'E-mail',
  facts: [
    { label: 'Prefere', value: 'Experiências tranquilas e íntimas', source: 'Pedido do hóspede' },
    { label: 'Preferência para o barco', value: 'Até €1.000', source: 'Pedido do hóspede' },
  ] as ProfileFact[],
};

/** Not in the system until the concierge records it (Moment 2). */
export const anniversaryFact: ProfileFact = {
  label: 'Aniversário de casamento',
  value: 'Domingo (10 anos)',
  source: 'Sofia, da estadia de junho de 2024',
};

export const recommendation = {
  before: { text: 'Apresentar as duas. Começar pela B, porque pediram algo privativo e íntimo.', basedOn: ['Pedido do hóspede'] },
  after: {
    text: 'Apresentar as duas. Começar pela B, porque pediram algo privativo e íntimo, e domingo é o aniversário de 10 anos de casamento.',
    basedOn: ['Pedido do hóspede', 'Nota da Sofia'],
  },
  doesNotChange: [
    'A preferência de até €1.000 e a diferença de €400',
    'O Privativo continua exigindo autorização expressa do hóspede',
    'Sem verba do hotel: nada de desconto ou cortesia',
  ],
};

// The message to the guest stays in English: international guests (see decisoes.md).
// Paragraphs have stable ids so the concierge's edits survive a change of approach.
// `added` marks text Aurelia changed after Sofia's note.
export interface DraftPart { text: string; added?: boolean }
export interface DraftParagraph { id: string; parts: DraftPart[] }
export type Lead = 'B' | 'A';
export type Tone = 'mention' | 'surprise';

const P = (id: string, ...parts: DraftPart[]): DraftParagraph => ({ id, parts });

/** Builds the message from the approach Sofia chose. Aurelia's suggestion: lead with B, mention it.
 *  Written as a concierge would: short, warm, only what the guests need to decide. */
export function buildDraft({ note, tone, lead }: { note: boolean; tone: Tone; lead: Lead }): DraftParagraph[] {
  const mention = note && tone === 'mention';
  const welcome = mention
    ? P('welcome', { text: 'We look forward to welcoming you on Friday' },
        { text: ', and wish you a very happy tenth anniversary on Sunday.', added: true })
    : P('welcome', { text: 'We look forward to welcoming you on Friday.' });
  const optB = P('optB',
    { text: 'A private sunset cruise' },
    ...(mention ? [{ text: ' on your anniversary evening', added: true }] : []),
    { text: ', just the two of you, at €1,400. It is above your €1,000 budget, so we need your written approval; we are holding it free until Thursday, 18:00.' });
  const optA = P('optA', { text: 'A shared sunset cruise at €700, within budget, with up to ten other guests. A short reply confirms it.' });
  return [
    P('greeting', { text: 'Dear Mr and Mrs Hartley,' }),
    welcome,
    // 10/12 (Léo): shorter. The transfer, dinner and spa already have their own cases; the message is only the choice.
    P('intro', { text: 'The private cruises within your budget are fully booked on Sunday, so we have two alternatives:' }),
    ...(lead === 'B' ? [optB, optA] : [optA, optB]),
    P('close', { text: 'Which would you prefer?' }),
    P('signature', { text: 'Warm regards,\nSofia Marchetti\nConcierge, Palazzo Lumen' }),
  ];
}

// Aurelia's suggestion for one paragraph (20/12, feedback da apresentação): offered on hover, next to the pencil, only
// where she has a better wording for the text as it stands. Same facts, same commitments (price, approval, hold):
// only the wording changes. Keyed by the exact current text, so an edited paragraph gets none.
const OPT_B_TAIL = ', just the two of you, at €1,400. It is above your €1,000 budget, so we need your written approval; we are holding it free until Thursday, 18:00.';
const OPT_B_BETTER = ' for just the two of you, at €1,400. As this is above your €1,000 budget, we would need your written approval; we are holding it for you, at no charge, until Thursday at 18:00.';
const SUGGESTIONS: Record<string, string> = {
  'We look forward to welcoming you on Friday.': 'We are delighted to welcome you to Palazzo Lumen on Friday.',
  'We look forward to welcoming you on Friday, and wish you a very happy tenth anniversary on Sunday.':
    'We are delighted to welcome you on Friday, and we wish you a very happy tenth anniversary on Sunday.',
  'The private cruises within your budget are fully booked on Sunday, so we have two alternatives:':
    'Sunday’s private cruises within your budget are fully booked, but we have found two lovely alternatives:',
  [`A private sunset cruise${OPT_B_TAIL}`]: `A private sunset cruise${OPT_B_BETTER}`,
  [`A private sunset cruise on your anniversary evening${OPT_B_TAIL}`]: `A private sunset cruise on your anniversary evening${OPT_B_BETTER}`,
  'A shared sunset cruise at €700, within budget, with up to ten other guests. A short reply confirms it.':
    'A shared sunset cruise at €700, within your budget, with up to ten other guests. Simply reply to confirm.',
  'Which would you prefer?': 'Please let us know which you would prefer, and we will take care of the rest.',
  'Thank you for your approval. Your private sunset cruise is confirmed for Sunday at 19:00, just the two of you, at €1,400.':
    'Thank you for your approval. We are pleased to confirm your private sunset cruise on Sunday at 19:00, just the two of you, at €1,400.',
  'We will send you the boarding details on Saturday.': 'We will send you the boarding details on Saturday, and we are here should you need anything before then.',
};
export const suggestionFor = (text: string): string | undefined => SUGGESTIONS[text];

export const draft = {
  subject: 'Sunday evening on the water',
  to: 'James Hartley',
  // "Keep it a surprise": neutral message, plus an internal note for arrival.
  surpriseNote: 'Nota de chegada para a recepção: 10 anos de casamento no domingo. Não mencionar antes de domingo.',
  sendConsequence: 'A Aurelia acompanha a resposta, mantém a pré-reserva do Privativo até qui 18:00 e só volta a chamar você quando houver algo para enviar ou decidir.',
};

// ─── After sending (Moment 3) ───────────────────────────────────────────────
// Answers three questions: what is pending, what Aurelia is doing, when Sofia is needed.
export const pending = [
  { what: 'Resposta dos Hartley', detail: 'Enviada ter 09:24, por e-mail' },
  { what: 'Confirmação do spa', detail: 'Thermae Spa, pedida seg 17:40' },
  { what: 'Pré-reserva do Privativo', detail: 'Vence qui 18:00' },
];

export const aureliaDoing =
  'Acompanhando a resposta dos Hartley, cobrando o spa a cada 3 h e pedindo ao operador, na qua 10:00, que estenda a pré-reserva até sex 12:00.';

/** When Sofia is needed again. `decide` = a judgment call; otherwise only to send what Aurelia prepared. */
export const callbacks: { when: string; then: string; decide?: boolean }[] = [
  { when: 'Quando os Hartley escolherem', then: 'A Aurelia confirma que a opção segue disponível, reserva e prepara a confirmação; você revisa e envia. Se escolherem o Privativo sem autorizar o valor, ela prepara o pedido de autorização.' },
  { when: 'Se não responderem até qua 18:00', then: 'A Aurelia prepara um lembrete curto; você revisa e envia.' },
  { when: 'Se o spa não confirmar até qua 12:00', then: 'A Aurelia segue cobrando e traz alternativas. Trocar o tratamento ou o lugar é decisão sua.', decide: true },
  { when: 'Se recusarem as duas, se a opção escolhida não estiver mais disponível ou se não houver resposta até qui 12:00', then: 'O caso volta para a sua fila, com as alternativas que a Aurelia já verificou.', decide: true },
];

export interface PlanBranch { when: string; then: string }
export interface PlanItem { id: string; title: string; waitingOn: string; branches: PlanBranch[] }

/** Operational detail, collapsed by default. */
export const plan: PlanItem[] = [
  { id: 'reply', title: 'Resposta dos Hartley', waitingOn: 'Aguardando James Hartley', branches: [
    { when: 'Escolhem o Privativo e autorizam €1.400', then: 'A Aurelia confirma com o operador que o Privativo segue disponível pelo mesmo valor e só então reserva. Prepara a confirmação para você enviar.' },
    { when: 'Escolhem o Compartilhado', then: 'A resposta já é a confirmação. A Aurelia confirma que ainda há lugar, reserva o Compartilhado, libera a pré-reserva do Privativo e prepara a confirmação para você enviar.' },
    { when: 'Escolhem o Privativo sem autorizar o valor', then: 'A Aurelia não reserva. Prepara um pedido de autorização para você enviar.' },
    { when: 'A opção escolhida não está mais disponível como foi oferecida', then: 'A Aurelia não reserva nem oferece outra coisa ao hóspede. Busca alternativas e volta para você decidir.' },
    { when: 'Recusam as duas ou pedem outra coisa', then: 'Volta para você, com alternativas já verificadas.' },
    { when: 'Sem resposta até qua 18:00', then: 'A Aurelia prepara um lembrete para você enviar.' },
    { when: 'Ainda sem resposta até qui 12:00', then: 'Volta para você, 6 h antes de a pré-reserva vencer.' },
  ] },
  { id: 'spa', title: 'Tratamento no spa', waitingOn: 'Aguardando Thermae Spa', branches: [
    { when: 'Agora', then: 'Cobrando a cada 3 h o tratamento que eles pediram.' },
    { when: 'O spa confirma', then: 'A Aurelia registra e a confirmação aparece em “Com a Aurelia”. Nada para você fazer.' },
    { when: 'Sem resposta até qua 12:00', then: 'A Aurelia segue cobrando e chama você com as alternativas que verificou. Trocar tratamento ou lugar só com a sua decisão.' },
  ] },
  { id: 'hold', title: 'Pré-reserva do Privativo', waitingOn: 'Aguardando o operador', branches: [
    { when: 'qua 10:00', then: 'A Aurelia pede a extensão da pré-reserva até sex 12:00. Se o operador aceitar, é só margem: a mensagem e os prazos acima não mudam.' },
    { when: 'O operador recusa a extensão', then: 'Nada muda para os Hartley: a pré-reserva vence qui 18:00, como diz a mensagem, e os prazos acima continuam valendo.' },
    { when: 'A autorização chega depois de a pré-reserva vencer', then: 'A autorização não garante mais a vaga. A Aurelia revalida disponibilidade e valor antes de reservar; se o Privativo não estiver mais disponível nas condições autorizadas, volta para você.' },
    { when: 'Sempre', then: 'A Aurelia nunca confirma nem paga o Privativo sem a autorização por escrito do hóspede.' },
  ] },
];

// ─── Follow-up as structured work (Moment 3) ────────────────────────────────
/** What Aurelia is carrying after the send: one line per workstream. Detail = the plan item with the same id. */
export const workstreams: {
  id: string; title: string; status: string; expires?: string; next: string; nextAt: string;
  back: { at: string; type: 'send' | 'decide'; why?: string };
}[] = [
  { id: 'reply', title: 'Resposta dos Hartley', status: 'Aguardando hóspede', next: 'Acompanhar a resposta', nextAt: 'contínuo',
    back: { at: 'Quando responderem', type: 'send', why: 'ou qua 18:00, se não responderem' } },
  { id: 'spa', title: 'Tratamento no spa', status: 'Aguardando fornecedor', next: 'Cobrar o spa', nextAt: 'a cada 3 h',
    back: { at: 'qua 12:00', type: 'decide', why: 'se o spa não confirmar' } },
  { id: 'hold', title: 'Pré-reserva do Privativo', status: 'Pré-reservado', expires: 'vence qui 18:00', next: 'Pedir extensão até sex 12:00', nextAt: 'qua 10:00',
    back: { at: 'Só se o Privativo ficar indisponível', type: 'decide' } },
];

/** The four conditions that bring the case back to Sofia. Always visible. */
export const returns: { trigger: string; at: string; type: 'send' | 'decide'; then: string }[] = [
  { trigger: 'Os Hartley escolhem', at: 'quando responderem', type: 'send', then: 'O Compartilhado requer confirmação dos Hartley. O Privativo exige autorização por escrito de €1.400. Com o aceite necessário, a Aurelia revalida a disponibilidade, reserva e prepara a confirmação para você enviar. Se os Hartley escolherem o Privativo sem autorizar o valor, a Aurelia prepara o pedido de autorização para você revisar e enviar.' },
  { trigger: 'Sem resposta', at: 'qua 18:00', type: 'send', then: 'A Aurelia prepara um lembrete curto.' },
  { trigger: 'O spa não confirma', at: 'qua 12:00', type: 'decide', then: 'A Aurelia traz alternativas verificadas. Trocar tratamento ou lugar é decisão sua.' },
  { trigger: 'Recusam as duas, a opção não está mais disponível ou não respondem', at: 'qui 12:00', type: 'decide', then: 'O caso volta para a sua fila, com alternativas já verificadas.' },
];

/** What Aurelia never does on this case, whatever happens. */
export const limits = [
  'Enviar qualquer coisa ao hóspede sem você',
  'Reservar o Privativo sem autorização por escrito',
  'Trocar o spa ou o tratamento sozinha',
  'Usar verba do hotel (desconto ou cortesia)',
];

// The confirmation the Aurelia drafts once Sofia confirms the Privativo (11/12, Léo). Editable like the first message,
// paragraph by paragraph; only she sends it to the guest.
export const hartleyConfirmation = { subject: 'Your private sunset cruise is confirmed', paragraphs: [
  P('c1', { text: 'Dear Mr and Mrs Hartley,' }),
  P('c2', { text: 'Thank you for your approval. Your private sunset cruise is confirmed for Sunday at 19:00, just the two of you, at €1,400.' }),
  P('c3', { text: 'We will send you the boarding details on Saturday.' }),
  P('c4', { text: 'Warm regards,\nSofia Marchetti\nConcierge, Palazzo Lumen' }),
] };
