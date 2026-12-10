// What is still to come on the boat after the send, read in Atividades as the tail of the same timeline (10/12, Léo:
// "uma timeline só"). Each step says what happens and, where it applies, when the case comes back to the concierge.
export type NextStep = { title: string; meta?: string; text?: string; back?: string; current?: boolean };

export const hartleyNextSteps: NextStep[] = [
  { title: 'Resposta dos Hartley', meta: 'aguardando', current: true,
    text: 'Nada é reservado antes da resposta. Sem resposta até qua 18:00, a Aurelia prepara um lembrete curto.',
    back: 'Recusam as duas ou não respondem até qui 12:00: o caso volta para a sua fila.' },
  { title: 'Aceite e reserva',
    text: 'Compartilhado: basta a confirmação. Privativo: autorização por escrito de €1.400. Com o aceite, a Aurelia revalida a disponibilidade e reserva.' },
  { title: 'Confirmação aos Hartley', back: 'Volta para você revisar e enviar. Depois, o caso fecha.' },
];
