// The case: the one entity every view of the workspace is made of.
// A case is a guest request or an exception that Aurelia carries for a guest. Inbox, Timeline and Kanban never
// read anything else: they order and group these records. The live state (who holds it, what it waits on) is
// derived from this base plus what Sofia does in the session (src/product/model.ts).
import {
  exceptions, guestById, handledOvernight, waitingOnSuppliers, type Exception,
} from './scenario';

export type CaseState = 'needs-you' | 'with-aurelia' | 'waiting' | 'done';
export type Who = 'aurelia' | 'sofia' | string; // string = a guest or an outside party, by name
export interface Activity { at: string; who: Who; text: string }
export interface Prop { label: string; value: string; source?: string; simulated?: boolean }
export interface Dependency { label: string; caseId?: string; guestId?: string }

export interface CaseRecord {
  id: string;
  guestId: string;
  title: string;
  kind: string;            // nature of the occurrence, as a label
  safety?: boolean;
  summary: string;         // one line, to scan in a row or a card
  base: CaseState;         // before anything happens in this session
  waitingOn?: string;      // who it waits on, when base = waiting
  nextStep?: string;       // Aurelia's next step, when it holds the case
  actBy?: string;          // deadline to act (ISO)
  expires?: { label: string; at: string };
  experience?: { label: string; at: string }; // when it happens for the guest (ISO)
  service?: string;
  keywords: string[];      // terms of the context, used by the search
  depends?: Dependency[];
  context?: Prop[];
  limits?: string[];       // what Aurelia never does on this case
  activity: Activity[];    // newest first
  needs?: string;          // what a decision requires, when the intervention is not built in this demo
  workspace?: 'hartley' | 'nakamura' | 'okafor'; // a built intervention
}

// ─── Exceptions: the six that need a human ──────────────────────────────────
const X = (id: string) => exceptions.find((e) => e.id === id) as Exception;
const fromException = (e: Exception, extra: Partial<CaseRecord> & Pick<CaseRecord, 'id' | 'keywords' | 'activity'>): CaseRecord => ({
  guestId: e.guestId, title: e.title, kind: e.kind, safety: e.safety, summary: e.short, base: 'needs-you',
  actBy: e.actBy, expires: e.expires, experience: e.experience, ...extra,
});

const exceptionCases: CaseRecord[] = [
  fromException(X('x-nakamura-allergy'), {
    id: 'nakamura', workspace: 'nakamura', service: 'Mesa do chef · Ristorante Lumen',
    keywords: ['alergia', 'alérgeno', 'castanha', 'nozes', 'oleaginosas', 'amêndoa', 'pistache', 'avelã', 'nut', 'allergy', 'restaurante', 'jantar', 'chef', 'cozinha', 'segurança', 'criança'],
    context: [
      { label: 'Alergia', value: 'Castanhas e oleaginosas, grave · Aiko, 9 anos', source: 'Formulário de pré-chegada' },
      { label: 'Reserva', value: 'Mesa do chef · ter 20:00 · 4 pessoas', source: 'Ristorante Lumen' },
      { label: 'Menu', value: '3 dos 7 tempos levam castanhas ou traços', source: 'Cardápio do dia', simulated: true },
      { label: 'Protocolo', value: 'Não confirmado pela cozinha', source: 'Reservas do restaurante' },
      { label: 'Cozinha', value: 'Mise en place começa às 16:00', simulated: true },
    ],
    limits: ['Confirmar a mesa sem o protocolo escrito do chef', 'Dizer ao hóspede que o jantar é seguro', 'Cancelar ou trocar a reserva sozinha'],
    activity: [
      { at: 'ter 09:05', who: 'aurelia', text: 'Cobrou as reservas: sem resposta' },
      { at: 'ter 08:42', who: 'aurelia', text: 'Marcou a reserva com alerta de alergia grave' },
      { at: 'ter 08:40', who: 'aurelia', text: 'Pediu o protocolo de alérgenos ao restaurante' },
      { at: 'sex 18:20', who: 'Família Nakamura', text: 'Declarou a alergia no pré-check-in' },
    ],
  }),
  fromException(X('x-okafor-checkout'), {
    id: 'okafor', workspace: 'okafor', service: 'Late checkout · quarto 214',
    keywords: ['checkout', 'check-out', 'saída', 'late checkout', 'horário', 'quarto', 'governança', 'limpeza', 'bagagem', 'chegada', 'room', 'conflito', 'voo'],
    depends: [{ label: 'Chegada da Chiara Bianchi no 214, ter 14:30', guestId: 'bianchi' }],
    context: [
      { label: 'Pedido', value: 'Saída às 15:00, em vez de 11:00', source: 'Mensagem no app, seg 21:12' },
      { label: 'Motivo', value: 'Voo de Nápoles às 19:30', source: 'Pedido do hóspede' },
      { label: 'Próxima hóspede', value: 'Chiara Bianchi · chega às 14:30', source: 'Transfer confirmado pela Aurelia' },
      { label: 'Preparo do quarto', value: '90 min', source: 'Padrão da governança', simulated: true },
      { label: 'Política', value: 'Até 13:00 sem custo; depois, meia diária (€190)', source: 'Política do hotel', simulated: true },
    ],
    limits: ['Prometer um horário ao hóspede sem você', 'Trocar o quarto de outra hóspede sem a recepção', 'Cobrar a meia diária sem o aceite do hóspede'],
    activity: [
      { at: 'ter 07:30', who: 'aurelia', text: 'Verificou o 315, mesma categoria, livre hoje' },
      { at: 'ter 07:28', who: 'aurelia', text: 'Encontrou o conflito com a chegada da Chiara Bianchi' },
      { at: 'seg 21:12', who: 'Chidi & Ada Okafor', text: 'Pediram saída às 15:00' },
    ],
  }),
  fromException(X('x-hartley-boat'), {
    id: 'hartley', workspace: 'hartley', service: 'Barco ao pôr do sol · dom',
    keywords: ['barco', 'passeio', 'lancha', 'cruzeiro', 'pôr do sol', 'boat', 'cruise', 'sunset', 'privativo', 'compartilhado', 'aniversário', 'pré-reserva', 'orçamento', 'autorização'],
    depends: [{ label: 'Tratamento no spa, aguardando o fornecedor', caseId: 'hartley-spa' }],
    activity: [], // built live from the session (see model.ts)
  }),
  fromException(X('x-becker-room'), {
    id: 'becker', service: 'Troca de quarto',
    keywords: ['barulho', 'ruído', 'reclamação', 'queixa', 'quarto silencioso', 'troca', 'noise', 'tarifa'],
    context: [
      { label: 'Reclamações', value: '2 · seg 23:10 e ter 07:05', source: 'Recepção' },
      { label: 'Alternativa', value: 'Quarto 122, silencioso, livre qua 14:00', source: 'Disponibilidade', simulated: true },
      { label: 'Diferença', value: '€60 por noite', simulated: true },
    ],
    needs: 'Oferecer a troca (a diferença só com o aceite da hóspede) ou manter o quarto e tratar a origem do barulho.',
    activity: [
      { at: 'ter 07:12', who: 'aurelia', text: 'Encontrou o 122 livre a partir de qua 14:00' },
      { at: 'ter 07:05', who: 'Lena Becker', text: 'Reclamou do barulho pela 2ª vez' },
      { at: 'seg 23:10', who: 'Lena Becker', text: 'Reclamou do barulho' },
    ],
  }),
  fromException(X('x-duarte-heli'), {
    id: 'duarte', service: 'Helicóptero para Nápoles · qui 09:00',
    keywords: ['helicóptero', 'heli', 'voo', 'vento', 'clima', 'tempo', 'carro', 'transfer', 'aeroporto', 'Nápoles'],
    context: [
      { label: 'Previsão', value: 'Vento de 35 nós qui de manhã', source: 'Serviço meteorológico', simulated: true },
      { label: 'Alternativa', value: 'Carro, saindo às 07:00 (2 h antes)', source: 'Aurelia' },
    ],
    needs: 'Manter o helicóptero com risco de cancelamento ou trocar para carro, o que muda o horário do hóspede e pede a confirmação dele.',
    activity: [
      { at: 'ter 06:10', who: 'aurelia', text: 'Pediu cotação de carro como alternativa' },
      { at: 'ter 06:00', who: 'aurelia', text: 'Detectou a previsão de vento' },
    ],
  }),
  fromException(X('x-lindqvist-table'), {
    id: 'lindqvist', service: 'Jantar no Da Adolfo · sex 20:30',
    keywords: ['restaurante', 'mesa', 'jantar', 'lista de espera', 'reserva', 'Da Adolfo', 'dinner'],
    context: [
      { label: 'Situação', value: '3ª na lista de espera', source: 'Da Adolfo', simulated: true },
      { label: 'Alternativas', value: 'Lo Scoglio e Il Riccio, com mesa', source: 'Aurelia', simulated: true },
    ],
    needs: 'Seguir na lista de espera ou oferecer um dos dois lugares parecidos que têm mesa.',
    activity: [
      { at: 'ter 08:00', who: 'aurelia', text: 'Encontrou mesa em dois lugares parecidos' },
      { at: 'seg 18:00', who: 'aurelia', text: 'Entrou na lista de espera do Da Adolfo' },
    ],
  }),
];

// ─── With Aurelia, waiting on an outside party ──────────────────────────────
const W = (guestId: string) => waitingOnSuppliers.find((w) => w.guestId === guestId)!;
const supplierCases: CaseRecord[] = [
  { id: 'hartley-spa', guestId: 'hartley', title: 'Tratamento no spa', kind: 'Spa', summary: 'Pedido ao Thermae Spa · cobrando a cada 3 h',
    base: 'waiting', waitingOn: 'Thermae Spa', nextStep: W('hartley').step, service: 'Spa · data a definir',
    keywords: ['spa', 'massagem', 'tratamento', 'bem-estar', 'Thermae'],
    depends: [{ label: 'Faz parte da estadia com o barco de domingo', caseId: 'hartley' }],
    activity: [{ at: W('hartley').since, who: 'aurelia', text: 'Pediu o tratamento ao Thermae Spa' }] },
  { id: 'patel-aula', guestId: 'patel', title: 'Aula de culinária privativa', kind: 'Experiência', summary: 'Aguardando a escola · cobra de novo às 11:00',
    base: 'waiting', waitingOn: 'Escola de culinária', nextStep: W('patel').step, experience: { label: 'Aula de culinária', at: '2027-06-10T10:00' },
    keywords: ['aula', 'culinária', 'cozinha', 'experiência', 'cooking'],
    activity: [{ at: W('patel').since, who: 'aurelia', text: 'Pediu a aula privativa' }] },
  { id: 'morgan-barco', guestId: 'morgan', title: 'Barco em família para Capri', kind: 'Experiência', summary: 'Orçamentos pedidos a 2 operadores',
    base: 'waiting', waitingOn: '2 operadores de barco', nextStep: 'Comparar os orçamentos quando chegarem', experience: { label: 'Barco para Capri', at: '2027-06-11T09:30' },
    keywords: ['barco', 'passeio', 'lancha', 'Capri', 'família', 'boat'],
    activity: [{ at: W('morgan').since, who: 'aurelia', text: 'Pediu orçamentos a 2 operadores' }] },
  { id: 'weiss-concerto', guestId: 'weiss', title: 'Ingressos para concerto em Ravello', kind: 'Experiência', summary: 'A Aurelia compra quando a bilheteria abrir, 10:00',
    base: 'with-aurelia', nextStep: 'Comprar 2 ingressos às 10:00, dentro do pedido', experience: { label: 'Concerto em Ravello', at: '2027-06-14T21:00' },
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
const doneCases: CaseRecord[] = handledOvernight.map((l, i) => {
  const [title, kind] = DONE_TITLES[l.at] ?? [l.text, 'Pedido'];
  const at = whenOf(l.text);
  return {
    id: `feito-${i + 1}`, guestId: l.guestId, title, kind, summary: l.text, base: 'done' as const,
    experience: at ? { label: title, at } : undefined,
    keywords: KIND_WORDS[kind] ?? [],
    depends: l.guestId === 'hartley' ? [{ label: 'Faz parte da estadia com o barco de domingo', caseId: 'hartley' }] : undefined,
    activity: [{ at: l.at, who: 'aurelia', text: l.text }],
  };
});

export const cases: CaseRecord[] = [...exceptionCases, ...supplierCases, ...doneCases];
export const caseById = (id: string) => cases.find((c) => c.id === id);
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
