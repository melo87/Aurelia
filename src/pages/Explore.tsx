// Explorar: the three concepts the brief asked for, as they were explored (low-fidelity wireframes), each told
// by four facts: unit of work, interaction principle, where it is worth most, and what it costs.
import { CalendarRange, Inbox, ScrollText, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PageIntro, SiteFrame } from './Site';

const CONCEPTS: { id: string; letter: string; icon: LucideIcon; name: string; img: string; unit: string; principle: string; best: string; cost: string }[] = [
  {
    id: 'a', letter: 'A', icon: Inbox, name: 'Fila de decisões', img: '/concepts/concept-a-decision-queue.svg',
    unit: 'Uma decisão',
    principle: 'Só sobe o que pede julgamento, numa ordem escrita na tela. Cada item diz por que chegou e até quando decidir.',
    best: 'Volume alto e decisões independentes: 40 hóspedes, umas seis exceções por turno.',
    cost: 'Fatia um hóspede em itens separados, e quem não tem exceção some de vista.',
  },
  {
    id: 'b', letter: 'B', icon: CalendarRange, name: 'Dossiê do hóspede', img: '/concepts/concept-b-guest-dossier.svg',
    unit: 'Uma estadia',
    principle: 'Todos os hóspedes em todos os dias. A decisão mora no dia que ela afeta, ao lado do que se sabe do hóspede.',
    best: 'Poucos hóspedes e pedidos ligados entre dias: um fim de semana de aniversário, 8 a 12 VIPs.',
    cost: 'Com 40 hóspedes, achar as três coisas que precisam dela exige varrer a grade.',
  },
  {
    id: 'c', letter: 'C', icon: ScrollText, name: 'Briefing do turno', img: '/concepts/concept-c-shift-briefing.svg',
    unit: 'Uma conversa',
    principle: 'A Aurelia escreve o turno como uma nota de passagem; a concierge responde com as próprias palavras.',
    best: 'Passagem de turno, casos ambíguos, voz ou celular.',
    cost: 'A prosa esconde a estrutura para comparar opções, e um parágrafo fluente soa mais certo que os fatos.',
  },
];

const FACTS: ['principle' | 'best' | 'cost', string][] = [['principle', 'Princípio de interação'], ['best', 'Vale mais quando'], ['cost', 'O que custa']];

export default function Explore() {
  return (
    <SiteFrame title="Explorar" next={{ to: '/decide', label: 'Decidir o padrão' }}>
      <PageIntro eyebrow="Explorar" title="Três conceitos. Uma variável: a unidade de trabalho.">
        <p>As regras do cenário são as mesmas nos três. Muda como a Sofia encontra o trabalho.</p>
      </PageIntro>

      {CONCEPTS.map((c, i) => (
        <section key={c.id} id={`conceito-${c.id}`} aria-labelledby={`h-${c.id}`}
          className={cn('grid items-center gap-10', i % 2 ? 'grid-cols-[minmax(0,5fr)_minmax(0,7fr)]' : 'grid-cols-[minmax(0,7fr)_minmax(0,5fr)]')}>
          <figure className={cn('overflow-hidden rounded-xl border bg-muted/30 shadow-sm', i % 2 && 'order-2')}>
            <img src={c.img} alt={`Conceito ${c.letter}, ${c.name}: wireframe de baixa fidelidade.`} width={1440} height={900} loading="lazy" className="block h-auto w-full" />
          </figure>
          <div className="grid content-start gap-6">
            <div className="grid gap-2">
              <span className="flex items-center gap-2 text-sm text-muted-foreground"><c.icon className="size-4 text-primary" aria-hidden />Conceito {c.letter}</span>
              <h2 id={`h-${c.id}`} className="text-3xl font-semibold tracking-tight">{c.name}</h2>
              <p className="text-lg">Unidade de trabalho: <span className="font-semibold">{c.unit.toLowerCase()}</span>.</p>
            </div>
            <dl className="grid gap-4">
              {FACTS.map(([k, label]) => (
                <div key={k} className="grid gap-1 border-l-2 pl-4" style={{ borderColor: k === 'cost' ? 'var(--border)' : undefined }}>
                  <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
                  <dd className="text-pretty">{c[k]}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      ))}
    </SiteFrame>
  );
}
