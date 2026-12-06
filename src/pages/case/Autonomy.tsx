// Autonomia proporcional ao risco: cinco mecanismos de controle e responsabilidade, não uma escala. Cada um diz
// quem age, a regra e o exemplo do caso Hartley. Abaixo, o Privativo atravessando os mecanismos, do rascunho à reserva.
import { ArrowRight, Ban } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AureliaAvatar, GuestAvatar, SofiaAvatar } from '../../product/shared';

type Who = 'ai' | 'ai+sofia' | 'sofia' | 'guest' | 'none';
// Supervisão, decisão e consentimento não se repetem: a Aurelia propõe, a concierge decide e comunica, o hóspede
// consente. Bloqueio condicional (até uma autorização) e proibição (fora da política) são coisas diferentes.
const MECHANISMS: { name: string; who: Who; whoLabel: string; rule: string; example: string }[] = [
  { name: 'Execução autônoma', who: 'ai', whoLabel: 'Aurelia',
    rule: 'Executa o que é reversível, sem custo ou já autorizado.',
    example: 'Cobra o spa a cada 3 h. Reserva a opção escolhida depois da autorização necessária, revalidando a disponibilidade.' },
  { name: 'Supervisão humana', who: 'ai+sofia', whoLabel: 'Aurelia propõe, concierge revisa',
    rule: 'Nada do que a Aurelia prepara sai sem revisão.',
    example: 'Alternativas verificadas, abordagem sugerida, rascunho da mensagem.' },
  { name: 'Decisão humana', who: 'sofia', whoLabel: 'Concierge',
    rule: 'Escolhe a abordagem e é a única que envia ao hóspede.',
    example: 'Como apresentar o Privativo e o Compartilhado; o envio da mensagem.' },
  { name: 'Consentimento explícito', who: 'guest', whoLabel: 'Hóspede',
    rule: 'Escolhe a alternativa e autoriza o que excede o pedido.',
    example: 'Compartilhado, €700: confirmação. Privativo, €1.400: autorização por escrito; até lá, a reserva do Privativo fica bloqueada.' },
  { name: 'Ações proibidas', who: 'none', whoLabel: 'Ninguém, neste cenário',
    rule: 'Fora da política do hotel: não dependem de autorização, não são permitidas.',
    example: 'Conceder desconto ou assumir os €400 de diferença.' },
];

function WhoMark({ who }: { who: Who }) {
  if (who === 'ai') return <AureliaAvatar size="md" />;
  if (who === 'ai+sofia') return <span className="flex -space-x-1.5"><AureliaAvatar size="md" className="ring-2 ring-card" /><SofiaAvatar size="md" className="ring-2 ring-card" /></span>;
  if (who === 'sofia') return <SofiaAvatar size="md" />;
  if (who === 'guest') return <GuestAvatar name="James Hartley" size="md" />;
  return <span className="flex size-6 items-center justify-center rounded-full bg-destructive-muted text-destructive"><Ban className="size-3.5" aria-hidden /></span>;
}

const FLOW: [Who, string][] = [
  ['ai', 'Aurelia verifica o Privativo e redige'],
  ['sofia', 'Sofia revisa e envia'],
  ['guest', 'Hóspede autoriza €1.400 por escrito'],
  ['ai', 'Aurelia revalida e reserva'],
];

export function Autonomy() {
  return (
    <div className="grid gap-6">
      <ul className="grid grid-cols-5 gap-3" aria-label="Mecanismos de controle">
        {MECHANISMS.map((m) => (
          <li key={m.name} className={cn('grid content-start gap-3 rounded-xl border bg-card p-4 shadow-sm', m.who === 'none' && 'border-destructive/25 bg-destructive-muted/40')}>
            <span className="flex items-center gap-2 text-xs text-muted-foreground"><WhoMark who={m.who} />{m.whoLabel}</span>
            <span className={cn('font-semibold', m.who === 'none' && 'text-destructive')}>{m.name}</span>
            <span className="text-sm text-pretty">{m.rule}</span>
            <span className="border-t pt-3 text-sm text-pretty text-muted-foreground">{m.example}</span>
          </li>
        ))}
      </ul>
      <figure className="grid gap-2 rounded-xl bg-muted/50 p-4">
        <figcaption className="text-xs font-medium text-muted-foreground">Privativo, do rascunho à reserva</figcaption>
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-2 text-sm">
          {FLOW.map(([who, text], i) => (
            <li key={text} className="flex items-center gap-2">
              {i > 0 && <ArrowRight className="size-4 text-muted-foreground" aria-hidden />}
              <span className="flex items-center gap-2 rounded-lg border bg-card px-2.5 py-1.5"><WhoMark who={who} />{text}</span>
            </li>
          ))}
        </ol>
      </figure>
    </div>
  );
}
