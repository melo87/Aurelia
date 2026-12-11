// Autonomia proporcional ao risco. Primeiro o Privativo atravessando os mecanismos, do rascunho à reserva (quem
// recomenda, quem decide a abordagem, quem envia, quem autoriza o valor, quem revalida e reserva). Abaixo, para
// aprofundar, os cinco mecanismos como lista discreta (referência, não uma segunda figura): quem age e a regra (o exemplo
// é o fluxo acima; os exemplos por mecanismo ficam no código, para a apresentação).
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
    rule: 'Fora da política do hotel: nenhuma autorização as libera.',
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
  ['ai', 'Aurelia verifica o Privativo, recomenda a abordagem e redige'],
  ['sofia', 'Sofia decide a abordagem, revisa e envia'],
  ['guest', 'Hóspede autoriza €1.400 por escrito'],
  ['ai', 'Aurelia revalida a disponibilidade e reserva'],
];

export function Autonomy() {
  return (
    <div className="grid gap-8">
      <figure className="grid gap-3 rounded-xl border bg-card p-5 shadow-sm">
        <figcaption className="text-sm font-medium">Privativo, do rascunho à reserva</figcaption>
        <ol className="grid grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] items-stretch gap-2">
          {FLOW.map(([who, text], i) => (
            <li key={text} className="contents">
              {i > 0 && <ArrowRight className="size-4 self-center text-muted-foreground" aria-hidden />}
              <span className="grid content-start justify-items-start gap-2 rounded-lg border bg-background px-3 py-3 text-sm text-pretty"><WhoMark who={who} /><span>{text}</span></span>
            </li>
          ))}
        </ol>
      </figure>
      {/* Reference, not a second figure: the flow above already shows the mechanisms at work, so this is a quiet list
          (no cards, no avatars), one line per mechanism: name, who, rule. */}
      <div className="grid gap-2">
        <h4 className="text-xs font-medium text-muted-foreground">Os cinco mecanismos, para aprofundar</h4>
        <dl className="grid grid-cols-[11rem_13rem_minmax(0,1fr)] divide-y border-y text-sm" aria-label="Mecanismos de controle">
          {MECHANISMS.map((m) => (
            <div key={m.name} className="col-span-3 grid grid-cols-subgrid items-baseline gap-x-6 py-2.5">
              <dt className={cn('font-medium', m.who === 'none' && 'text-destructive')}>{m.name}</dt>
              <dd className="text-xs text-muted-foreground">{m.whoLabel}</dd>
              <dd className="text-pretty text-muted-foreground">{m.rule}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
