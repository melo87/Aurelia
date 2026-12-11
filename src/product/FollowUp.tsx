// What is still to come on the boat after the send, read in Atividades as the tail of the same timeline (10/12, Léo:
// "uma timeline só"). Each step says what happens and, where it applies, when the case comes back to the concierge.
export type NextStep = { title: string; meta?: string; text?: string; back?: string; current?: boolean };

const ACCEPT = { title: 'Aceite e reserva',
  text: 'Compartilhado: basta a confirmação. Privativo: autorização por escrito de €1.400. Com o aceite, a Aurelia revalida a disponibilidade e reserva.' };
const CONFIRM = { title: 'Confirmação aos Hartley', back: 'Volta para você revisar e enviar. Depois, o caso fecha.' };
export const hartleyNextSteps: NextStep[] = [
  { title: 'Resposta dos Hartley', meta: 'aguardando', current: true,
    text: 'Nada é reservado antes da resposta. Sem resposta até qua 18:00, a Aurelia prepara um lembrete curto.',
    back: 'Recusam as duas ou não respondem até qui 12:00: o caso volta para a sua fila.' },
  ACCEPT, CONFIRM,
];
// After the answer (11/12): the acceptance is in, the booking waits on the concierge's confirmation.
export const hartleyAhead = (phase: 'waiting' | 'chose' | 'booked'): NextStep[] => phase === 'waiting' ? hartleyNextSteps : phase === 'chose' ? [
  { title: 'Confirmação do Privativo', meta: 'com você', current: true,
    text: 'Os Hartley autorizaram os €1.400 por escrito. Com a sua confirmação, a Aurelia revalida a disponibilidade e reserva.' },
  { title: 'Confirmação aos Hartley', text: 'A Aurelia escreve a confirmação da reserva; você revisa e envia. Depois, o caso fecha.' },
] : [
  { title: 'Confirmação aos Hartley', meta: 'com você', current: true,
    text: 'A Aurelia reservou o Privativo e escreveu a confirmação. Só você envia ao hóspede.' },
  { title: 'Caso fechado', text: 'Com a confirmação enviada, o caso fecha.' },
];
