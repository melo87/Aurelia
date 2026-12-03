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
  G('nakamura',  'Nakamura family',         '305', 'in-house', '2027-06-06', '2027-06-12', true),
  G('becker',    'Lena Becker',             '118', 'in-house', '2027-06-05', '2027-06-10'),
  G('duarte',    'Rafael Duarte',           '401', 'in-house', '2027-06-07', '2027-06-10', true),
  G('lindqvist', 'Astrid Lindqvist',        '207', 'in-house', '2027-06-06', '2027-06-13'),
  G('rossi',     'Marco & Giulia Rossi',    '102', 'in-house', '2027-06-05', '2027-06-09'),
  G('chen',      'Wei Chen',                '110', 'in-house', '2027-06-07', '2027-06-11'),
  G('obrien',    'Siobhan O’Brien',         '112', 'in-house', '2027-06-04', '2027-06-09'),
  G('haddad',    'Karim & Nour Haddad',     '120', 'in-house', '2027-06-06', '2027-06-10'),
  G('moreau',    'Élise Moreau',            '201', 'in-house', '2027-06-03', '2027-06-09'),
  G('schmidt',   'Jonas Schmidt',           '203', 'in-house', '2027-06-07', '2027-06-09'),
  G('alvarez',   'Alvarez family',          '210', 'in-house', '2027-06-05', '2027-06-12'),
  G('patel',     'Priya & Arjun Patel',     '212', 'in-house', '2027-06-06', '2027-06-11', true),
  G('kowalski',  'Anna Kowalski',           '216', 'in-house', '2027-06-07', '2027-06-10'),
  G('dubois',    'Henri Dubois',            '218', 'in-house', '2027-06-04', '2027-06-08'),
  G('silva',     'Beatriz Silva',           '301', 'in-house', '2027-06-06', '2027-06-09'),
  G('jensen',    'Mads & Ida Jensen',       '303', 'in-house', '2027-06-05', '2027-06-10'),
  G('kim',       'Ji-woo Kim',              '307', 'in-house', '2027-06-07', '2027-06-12'),
  G('hughes',    'Hughes family',           '309', 'in-house', '2027-06-04', '2027-06-11'),
  G('ferrari',   'Paolo Ferrari',           '311', 'in-house', '2027-06-06', '2027-06-08'),
  G('novak',     'Tereza Novak',            '313', 'in-house', '2027-06-07', '2027-06-10'),
  G('almansour', 'Al-Mansour family',       '403', 'in-house', '2027-06-05', '2027-06-12', true),
  G('walsh',     'Eleanor Walsh',           '405', 'in-house', '2027-06-06', '2027-06-09'),
  G('tanaka',    'Hiro & Mei Tanaka',       '407', 'in-house', '2027-06-07', '2027-06-11'),
  G('larsen',    'Freya Larsen',            '409', 'in-house', '2027-06-04', '2027-06-09'),
  G('costa',     'Inês & Tiago Costa',      '411', 'in-house', '2027-06-06', '2027-06-10'),
  // Arriving within 7 days
  G('hartley',   'James & Claire Hartley',  undefined, 'arriving', '2027-06-11', '2027-06-15', true),
  G('vogel',     'Martin Vogel',            undefined, 'arriving', '2027-06-08', '2027-06-11'),
  G('bianchi',   'Chiara Bianchi',          undefined, 'arriving', '2027-06-08', '2027-06-10'),
  G('morgan',    'Morgan family',           undefined, 'arriving', '2027-06-09', '2027-06-14'),
  G('sato',      'Yuki Sato',               undefined, 'arriving', '2027-06-09', '2027-06-12'),
  G('fischer',   'Klaus & Petra Fischer',   undefined, 'arriving', '2027-06-10', '2027-06-14'),
  G('ortiz',     'Daniela Ortiz',           undefined, 'arriving', '2027-06-10', '2027-06-13'),
  G('nguyen',    'Linh & Bao Nguyen',       undefined, 'arriving', '2027-06-11', '2027-06-14', true),
  G('baker',     'Thomas Baker',            undefined, 'arriving', '2027-06-11', '2027-06-13'),
  G('romano',    'Romano family',           undefined, 'arriving', '2027-06-12', '2027-06-16'),
  G('ivanova',   'Mila Ivanova',            undefined, 'arriving', '2027-06-12', '2027-06-15'),
  G('adeyemi',   'Tunde & Kemi Adeyemi',    undefined, 'arriving', '2027-06-13', '2027-06-17'),
  G('weiss',     'Sarah Weiss',             undefined, 'arriving', '2027-06-14', '2027-06-16'),
  G('laurent',   'Camille Laurent',         undefined, 'arriving', '2027-06-14', '2027-06-18'),
];

export const guestById = (id: string) => guests.find((g) => g.id === id)!;

// ─── Exceptions (what needs the concierge) ──────────────────────────────────
export type Risk = 'high' | 'medium' | 'low';

export interface Exception {
  id: string;
  guestId: string;
  title: string;
  reason: string; // one line: why it reached the concierge
  riskLabel: string; // what makes it this risk level
  risk: Risk;
  actBy: string; // ISO local time
}

export const exceptions: Exception[] = [
  { id: 'x-hartley-boat', guestId: 'hartley', risk: 'high', riskLabel: 'Guest must-have', actBy: '2027-06-10T18:00',
    title: 'Sunday sunset boat',
    reason: 'The private option is gone. Each alternative breaks one of their conditions.' },
  { id: 'x-nakamura-allergy', guestId: 'nakamura', risk: 'high', riskLabel: 'Safety', actBy: '2027-06-08T16:00',
    title: 'Chef’s table tonight',
    reason: 'Nut allergy on file; the restaurant has not confirmed its allergen protocol.' },
  { id: 'x-okafor-checkout', guestId: 'okafor', risk: 'medium', riskLabel: 'Room conflict', actBy: '2027-06-08T11:00',
    title: 'Late checkout',
    reason: 'Checkout until 15:00 overlaps an early arrival in the same room.' },
  { id: 'x-becker-room', guestId: 'becker', risk: 'medium', riskLabel: 'Comfort', actBy: '2027-06-09T12:00',
    title: 'Room move',
    reason: 'Second noise complaint; a quieter room is free from tomorrow at a higher rate.' },
  { id: 'x-duarte-heli', guestId: 'duarte', risk: 'medium', riskLabel: 'Weather', actBy: '2027-06-09T14:00',
    title: 'Helicopter to Naples',
    reason: 'Wind forecast for Thursday morning; a car transfer means leaving 2 h earlier.' },
  { id: 'x-lindqvist-table', guestId: 'lindqvist', risk: 'low', riskLabel: 'Nice to have', actBy: '2027-06-10T12:00',
    title: 'Friday table at Da Adolfo',
    reason: 'Fully booked; waitlisted. Two similar places have tables.' },
];

const RISK_ORDER: Record<Risk, number> = { high: 0, medium: 1, low: 2 };
export const RANKING_RULE = 'Due within 2 hours first, then by risk, then by time left.';

export const minutesLeft = (iso: string, now = NOW) =>
  Math.round((new Date(iso).getTime() - new Date(now).getTime()) / 60000);

/** Shown on screen as RANKING_RULE. No hidden weights. */
export function rankExceptions(list: Exception[] = exceptions, now = NOW): Exception[] {
  return [...list].sort((a, b) => {
    const aSoon = minutesLeft(a.actBy, now) <= 120 ? 0 : 1;
    const bSoon = minutesLeft(b.actBy, now) <= 120 ? 0 : 1;
    return (
      aSoon - bSoon ||
      RISK_ORDER[a.risk] - RISK_ORDER[b.risk] ||
      minutesLeft(a.actBy, now) - minutesLeft(b.actBy, now)
    );
  });
}

/** "Needs you now" = due within 24 h or high risk. The rest show as "not urgent". */
export const needsYouNow = (e: Exception, now = NOW) =>
  e.risk === 'high' || minutesLeft(e.actBy, now) <= 24 * 60;

// ─── Background work (collapsed by default) ─────────────────────────────────
export interface LogEntry { at: string; guestId: string; text: string }

// 31 actions Aurelia took on its own since Mon 22:00.
export const handledOvernight: LogEntry[] = ([
  ['Mon 22:04', 'rossi',     'Confirmed taxi to Naples airport, Wed 07:30'],
  ['Mon 22:11', 'chen',      'Booked Path of the Gods guide, Wed 08:00'],
  ['Mon 22:18', 'hartley',   'Confirmed airport transfer, Fri 14:20'],
  ['Mon 22:26', 'patel',     'Moved dinner at La Sponda to 21:00'],
  ['Mon 22:40', 'vogel',     'Sent arrival details to driver, Tue 15:10'],
  ['Mon 22:52', 'haddad',    'Booked Capri ferry, Wed 09:15, 2 adults'],
  ['Mon 23:05', 'moreau',    'Arranged late checkout 12:00 (no conflict)'],
  ['Mon 23:19', 'alvarez',   'Booked kids’ cooking class, Thu 10:00'],
  ['Mon 23:30', 'hartley',   'Booked dinner, Sat 20:30, terrace for two'],
  ['Mon 23:47', 'jensen',    'Confirmed boat to Positano, Tue 11:00'],
  ['Tue 00:02', 'kim',       'Reserved yoga session, Wed 07:00'],
  ['Tue 00:15', 'bianchi',   'Confirmed transfer from Salerno, Tue 13:40'],
  ['Tue 00:31', 'hughes',    'Followed up with pizza class, now confirmed'],
  ['Tue 00:48', 'almansour', 'Booked private car to Ravello, Wed 10:00'],
  ['Tue 01:06', 'tanaka',    'Requested hypoallergenic pillows (housekeeping)'],
  ['Tue 01:22', 'morgan',    'Prepared welcome itinerary draft for review'],
  ['Tue 02:10', 'costa',     'Booked lemon grove tour, Thu 16:00'],
  ['Tue 05:45', 'walsh',     'Confirmed taxi to Sorrento, Tue 10:30'],
  ['Tue 06:02', 'larsen',    'Booked kayak rental, Tue 14:00'],
  ['Tue 06:20', 'fischer',   'Checked crib availability: confirmed'],
  ['Tue 06:41', 'sato',      'Confirmed vegetarian menu with restaurant'],
  ['Tue 07:03', 'novak',     'Booked Pompeii guide, Wed 09:00'],
  ['Tue 07:15', 'silva',     'Confirmed spa massage, Tue 17:00'],
  ['Tue 07:28', 'ferrari',   'Booked car to Rome train, Tue 12:00'],
  ['Tue 07:40', 'kowalski',  'Reserved beach club loungers, Tue–Wed'],
  ['Tue 07:52', 'schmidt',   'Arranged early breakfast box, Wed 06:00'],
  ['Tue 08:05', 'ortiz',     'Booked Amalfi cathedral tour, Thu 11:00'],
  ['Tue 08:19', 'dubois',    'Confirmed luggage storage after checkout'],
  ['Tue 08:33', 'obrien',    'Booked limoncello tasting, Tue 18:00'],
  ['Tue 08:47', 'nguyen',    'Confirmed flight arrival time with driver'],
  ['Tue 09:02', 'baker',     'Reserved golf tee time, Sat 08:30'],
] as const).map(([at, guestId, text]) => ({ at, guestId, text }));

export interface Waiting { guestId: string; what: string; since: string; step: string }

export const waitingOnSuppliers: Waiting[] = [
  { guestId: 'hartley', what: 'Spa treatment',           since: 'Mon 17:40', step: 'Following up every 3 h' },
  { guestId: 'patel',   what: 'Private cooking class',   since: 'Mon 19:15', step: 'Following up at 11:00' },
  { guestId: 'morgan',  what: 'Family boat to Capri',    since: 'Tue 07:50', step: 'Quotes requested from 2 operators' },
  { guestId: 'weiss',   what: 'Ravello concert tickets', since: 'Tue 08:30', step: 'Box office opens at 10:00' },
];

// ─── The Hartley case ───────────────────────────────────────────────────────
export type ServiceStatus = 'confirmed' | 'waiting' | 'needs-judgment';

export interface Service {
  id: string;
  name: string;
  when: string;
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

export const guestRequest =
  "My wife and I are looking forward to our stay! We'd love airport transportation, a nice dinner on Saturday, a spa treatment, and a private sunset boat excursion on Sunday. We prefer quiet, intimate experiences rather than crowded ones. Ideally, we'd like to keep the boat excursion under €1,000.";

/** Phrases Aurelia relied on (underlined in the UI). */
export const relied = ['private sunset boat excursion', 'quiet, intimate experiences', 'under €1,000'];

export const budgetCapEur = 1000;

export const services: Service[] = [
  { id: 'transfer', name: 'Airport transfer', when: 'Fri 14:20', status: 'confirmed' },
  { id: 'dinner', name: 'Dinner', when: 'Sat 20:30', status: 'confirmed', note: 'Terrace, table for two' },
  { id: 'spa', name: 'Spa treatment', when: 'To be set', status: 'waiting', note: 'Waiting on provider since Mon 17:40; Aurelia is following up.' },
  { id: 'boat', name: 'Sunset boat', when: 'Sun', status: 'needs-judgment', note: 'Preferred private option unavailable.' },
];

export const boatOptions: BoatOption[] = [
  { id: 'A', name: 'Shared sunset cruise', priceEur: 700, isPrivate: false, capacity: 'Up to 12 guests', requires: 'Guest must confirm a shared boat' },
  { id: 'B', name: 'Private sunset cruise', priceEur: 1400, isPrivate: true, capacity: 'Just the two of them', requires: 'Guest must explicitly authorize €1,400', holdUntil: '2027-06-10T18:00' },
];

export interface ProfileFact { label: string; value: string; source: string }

export const hartleyProfile = {
  guestId: 'hartley',
  previousStays: ['June 2024 · 5 nights'],
  channel: 'Email',
  facts: [
    { label: 'Prefers', value: 'Quiet, intimate experiences', source: 'Guest request' },
    { label: 'Boat budget', value: 'Under €1,000', source: 'Guest request' },
  ] as ProfileFact[],
};

/** Not in the system until the concierge records it (Moment 2). */
export const anniversaryFact: ProfileFact = {
  label: 'Wedding anniversary',
  value: 'Sunday (10th)',
  source: 'Sofia, from stay in June 2024',
};

export const recommendation = {
  before: { text: 'Present both. Lead with B, because they asked for private and intimate.', basedOn: ['Guest request'] },
  after: {
    text: 'Present both. Lead with B, because they asked for private and intimate, and Sunday is their 10th anniversary.',
    basedOn: ['Guest request', 'Sofia’s note'],
  },
  doesNotChange: [
    'The €1,000 cap and the €400 difference',
    'B still needs the guest’s explicit authorization',
    'No hotel budget: no discount, no complimentary upgrade',
  ],
};

// Draft as paragraphs; `added` marks text Aurelia changed after Sofia's note.
export interface DraftPart { text: string; added?: boolean }
export type DraftParagraph = DraftPart[];

const greeting: DraftParagraph = [{ text: 'Dear Mr. and Mrs. Hartley,' }];
const status: DraftParagraph = [{ text: 'Your airport transfer and Saturday dinner are confirmed. We are finalizing your spa treatment and will be in touch shortly.' }];
const intro: DraftParagraph = [{ text: 'For Sunday, the private sunset excursion we first looked at is no longer available, so we would like to offer you two alternatives:' }];
const optionA: DraftParagraph = [{ text: 'A shared sunset cruise for €700, within your budget, with up to ten other guests on board.' }];
const close: DraftParagraph = [{ text: 'Please let us know which you prefer, and we will take care of the rest.' }];
const signature: DraftParagraph = [{ text: 'Warm regards,\nSofia Marchetti\nConcierge, Palazzo Lumen' }];
const holdLine = ' for €1,400. This is above the €1,000 you mentioned, so we would only book it with your explicit approval. We are holding it for you, free of charge, until Thursday at 18:00.';

export const draft = {
  subject: 'Your Sunday sunset excursion',
  to: 'James Hartley',
  v1: [
    greeting,
    [{ text: 'We are delighted to welcome you back to Palazzo Lumen on Friday.' }],
    status, intro,
    [{ text: 'A private sunset cruise aboard a classic wooden launch, just the two of you,' + holdLine }],
    optionA, close, signature,
  ] as DraftParagraph[],
  v2Mention: [
    greeting,
    [
      { text: 'We are delighted to welcome you back to Palazzo Lumen on Friday, ' },
      { text: 'and we have not forgotten that Sunday marks your tenth wedding anniversary. Congratulations from all of us.', added: true },
    ],
    status, intro,
    [
      { text: 'A private sunset cruise aboard a classic wooden launch, just the two of you, ' },
      { text: 'a quiet way to mark the evening,', added: true },
      { text: holdLine },
    ],
    optionA, close, signature,
  ] as DraftParagraph[],
  // "Keep it a surprise": message = v1, plus an internal note.
  surpriseNote: 'Arrival note for front desk: 10th anniversary on Sunday. Do not mention before Sunday.',
  sendConsequence: 'Aurelia will keep the hold on B until Thu 18:00 and draft a reminder for you on Wed 18:00 if there is no reply.',
};

// ─── Aurelia's plan after sending (Moment 3) ────────────────────────────────
export interface PlanBranch { when: string; then: string }
export interface PlanItem { id: string; title: string; owner: string; since: string; branches: PlanBranch[] }

export const plan: PlanItem[] = [
  { id: 'reply', title: 'Guest reply', owner: 'James Hartley', since: 'Sent Tue 09:24', branches: [
    { when: 'They choose B and authorize €1,400', then: 'Aurelia books B with the operator and drafts a confirmation for you to send.' },
    { when: 'They choose A', then: 'Their reply is the confirmation. Aurelia books A, releases the hold on B, and drafts a confirmation for you to send.' },
    { when: 'They decline both or ask for something else', then: 'Back to you, with alternatives Aurelia has already checked.' },
    { when: 'No reply by Wed 18:00', then: 'Aurelia drafts a short reminder and asks you to send it.' },
    { when: 'Still no reply by Thu 12:00', then: 'Back at the top of your queue, 6 h before the hold ends.' },
  ] },
  { id: 'spa', title: 'Spa provider', owner: 'Thermae Spa', since: 'Asked Mon 17:40', branches: [
    { when: 'Now', then: 'Following up every 3 h. With the anniversary on file, asking for a couple’s treatment on Saturday so Sunday stays free.' },
    { when: 'No answer by Wed 12:00', then: 'Aurelia books an equivalent couple’s treatment at the hotel spa, same price range, and tells you.' },
  ] },
  { id: 'hold', title: 'Hold on Option B', owner: 'Operator', since: 'Expires Thu 18:00', branches: [
    { when: 'Wed 10:00', then: 'Aurelia asks the operator whether the hold can be extended to Fri 12:00.' },
    { when: 'Always', then: 'Aurelia never confirms or pays for B without the guest’s written authorization.' },
  ] },
];
