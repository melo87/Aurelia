// Follow-up of the boat after the send, inside Contexto: one stepper from the message to the closed case (10/12, Léo).
// Each step says what happens and, where it applies, when the case comes back to the concierge. It replaces the
// "Situação atual" rows, the next milestone and the two accordions (Quando volta para você, Em andamento).
import { Check, CornerDownLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

type Step = { title: string; meta?: string; text?: string; back?: string; state: 'done' | 'current' | 'next' };

export function HartleyFollowUp({ sentAt }: { sentAt?: string }) {
  const steps: Step[] = [
    { title: 'Mensagem enviada', meta: sentAt, state: 'done' },
    { title: 'Resposta dos Hartley', meta: 'aguardando', state: 'current',
      text: 'Nada é reservado antes da resposta. Sem resposta até qua 18:00, a Aurelia prepara um lembrete curto.',
      back: 'Recusam as duas ou não respondem até qui 12:00: o caso volta para a sua fila.' },
    { title: 'Aceite e reserva', state: 'next',
      text: 'Compartilhado: basta a confirmação. Privativo: autorização por escrito de €1.400. Com o aceite, a Aurelia revalida a disponibilidade e reserva.' },
    { title: 'Confirmação aos Hartley', state: 'next', back: 'Volta para você revisar e enviar. Depois, o caso fecha.' },
  ];
  return (
    <section aria-labelledby="h-follow" className="grid gap-3">
      <h3 id="h-follow" className="text-sm font-semibold">Até fechar o caso</h3>
      <ol className="grid" aria-label="Passos até fechar o caso">
        {steps.map((s, i) => (
          <li key={s.title} aria-current={s.state === 'current' ? 'step' : undefined}
            className="relative grid grid-cols-[20px_1fr] gap-x-3 pb-5 last:pb-0 [&:not(:last-child)]:before:absolute [&:not(:last-child)]:before:top-6 [&:not(:last-child)]:before:bottom-1 [&:not(:last-child)]:before:left-[9.5px] [&:not(:last-child)]:before:w-px [&:not(:last-child)]:before:bg-border">
            <span className={cn('mt-0.5 flex size-5 items-center justify-center rounded-full border text-[10px] tabular-nums',
              s.state === 'done' && 'border-primary bg-primary text-primary-foreground',
              s.state === 'current' && 'border-foreground text-foreground ring-4 ring-muted',
              s.state === 'next' && 'text-muted-foreground')}>
              {s.state === 'done' ? <Check className="size-3" aria-hidden /> : i + 1}
            </span>
            <span className="grid gap-1 text-sm">
              <span className="flex flex-wrap items-baseline gap-x-2">
                <span className={cn('font-medium', s.state === 'next' && 'text-muted-foreground')}>{s.title}</span>
                {s.meta && <span className="tabular-nums text-xs text-muted-foreground">{s.meta}</span>}
              </span>
              {s.text && <span className="text-pretty text-muted-foreground">{s.text}</span>}
              {s.back && <span className="flex items-start gap-1.5 text-xs text-foreground"><CornerDownLeft className="mt-px size-3.5 shrink-0 text-warning" aria-hidden /><span><span className="sr-only">Volta para você: </span>{s.back}</span></span>}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
